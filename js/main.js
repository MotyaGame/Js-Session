import { fetchCategories, fetchProductById, fetchProducts, fetchProductsByCategory, searchProducts } from "./api.js";
import { filterProducts, normalizeCategories, normalizeProduct } from "./data.js";
import { getFavorites, toggleFavoriteId } from "./storage.js";
import { closeModal, openModal, renderCategories, renderNotFoundModal, renderProductDetails, renderProductsGrid, setFavoritesCount, setResultsCount, setStatus, toggleControls } from "./ui.js";

const state = {
  view: "catalog",
  products: [],
  searchQuery: "",
  categorySlug: "",
  favorites: new Set(getFavorites()),
  debounceTimer: null
};

function renderView() {
  setFavoritesCount(state.favorites.size);
  if (state.view === "favorites") {
    toggleControls(false);
    renderProductsGrid(state.products.filter((p) => state.favorites.has(p.id)), state.favorites, "В избранном пусто");
    return;
  }
  toggleControls(true);
  const items = filterProducts(state.products, state.categorySlug);
  setResultsCount(`Показано: ${items.length}`);
  renderProductsGrid(items, state.favorites, "Ничего не найдено");
}

async function loadCatalog() {
  setStatus("Загрузка...");
  try {
    const q = state.searchQuery.trim();
    const raw = q
      ? await searchProducts(q, 30)
      : state.categorySlug
        ? await fetchProductsByCategory(state.categorySlug, 30)
        : await fetchProducts(30);
    state.products = raw.map(normalizeProduct);
    setStatus("");
    renderView();
  } catch {
    state.products = [];
    setStatus("Ошибка загрузки.", "error");
    setResultsCount("Показано: 0");
    renderProductsGrid([], state.favorites, "Список недоступен");
  }
}

document.addEventListener("click", async (event) => {
  const nav = event.target.closest("[data-nav]");
  if (nav) { state.view = nav.dataset.nav; renderView(); return; }
  if (event.target.dataset.close === "modal") { closeModal(); return; }
  const modalFav = event.target.closest("#modal-fav-btn");
  if (modalFav) {
    const id = Number(modalFav.dataset.id);
    state.favorites = new Set(toggleFavoriteId(id));
    renderView();
    const raw = await fetchProductById(id);
    renderProductDetails(normalizeProduct(raw), state.favorites.has(id));
    return;
  }
  const card = event.target.closest(".card[data-id]");
  if (!card) return;
  const id = Number(card.dataset.id);
  if (event.target.closest("[data-action='favorite']")) {
    state.favorites = new Set(toggleFavoriteId(id));
    renderView();
    return;
  }
  if (event.target.closest("[data-action='details']")) {
    openModal("<p>Загрузка...</p>");
    try {
      const raw = await fetchProductById(id);
      renderProductDetails(normalizeProduct(raw), state.favorites.has(id));
    } catch (err) {
      renderNotFoundModal(err?.status === 404 ? "Товар с таким ID не найден." : "Ошибка загрузки.");
    }
  }
});

document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

document.getElementById("search-input").addEventListener("input", (e) => {
  clearTimeout(state.debounceTimer);
  const val = e.target.value;
  state.debounceTimer = setTimeout(() => { state.searchQuery = val; loadCatalog(); }, 400);
});

document.getElementById("category-select").addEventListener("change", (e) => {
  state.categorySlug = e.target.value;
  loadCatalog();
});

(async function init() {
  setFavoritesCount(state.favorites.size);
  try { renderCategories(normalizeCategories(await fetchCategories()), ""); } catch {}
  await loadCatalog();
})();
