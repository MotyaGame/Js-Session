import { createProduct, fetchCategories, fetchCurrentUser, fetchProductById, fetchProducts, fetchProductsByCategory, loginUser, searchProducts } from "./api.js";
import { filterProducts, normalizeCategories, normalizeProduct } from "./data.js";
import { getFavorites, getToken, setToken, toggleFavoriteId } from "./storage.js";
import { closeModal, openModal, renderAuthBox, renderCategories, renderCreateView, renderLoginView, renderNotFoundModal, renderProductDetails, renderProductsGrid, setFavoritesCount, setResultsCount, setStatus, toggleControls } from "./ui.js";

const state = {
  view: "catalog",
  products: [],
  searchQuery: "",
  categorySlug: "",
  favorites: new Set(getFavorites()),
  user: null,
  debounceTimer: null,
  createDraft: { title: "", price: "", description: "" }
};

function renderView() {
  setFavoritesCount(state.favorites.size);
  setStatus("");
  if (state.view === "favorites") {
    toggleControls(false);
    renderProductsGrid(state.products.filter((p) => state.favorites.has(p.id)), state.favorites, "В избранном пусто");
    return;
  }
  if (state.view === "login") { toggleControls(false); renderLoginView(); return; }
  if (state.view === "create") {
    toggleControls(false);
    if (!state.user) { state.view = "login"; renderLoginView("Войдите в аккаунт, чтобы создать товар."); return; }
    renderCreateView({}, state.createDraft, false);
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
    const raw = q ? await searchProducts(q, 30) : state.categorySlug ? await fetchProductsByCategory(state.categorySlug, 30) : await fetchProducts(30);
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

function validateCreate(values) {
  const errors = {};
  const title = values.title.trim();
  const price = Number(values.price);
  const desc = values.description.trim();
  if (title.length < 3 || title.length > 60) errors.title = "Название: 3–60 символов.";
  if (!Number.isFinite(price) || price <= 0) errors.price = "Цена должна быть больше 0.";
  if (desc.length < 20) errors.description = "Описание: не короче 20 символов.";
  return errors;
}

document.addEventListener("click", async (event) => {
  const nav = event.target.closest("[data-nav]");
  if (nav) { state.view = nav.dataset.nav; renderView(); return; }
  if (event.target.id === "logout-btn") {
    setToken(""); state.user = null; renderAuthBox(null);
    if (state.view === "create") { state.view = "login"; renderLoginView("Вы вышли из аккаунта."); }
    return;
  }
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
  if (event.target.closest("[data-action='favorite']")) { state.favorites = new Set(toggleFavoriteId(id)); renderView(); return; }
  if (event.target.closest("[data-action='details']")) {
    openModal("<p>Загрузка...</p>");
    try { renderProductDetails(normalizeProduct(await fetchProductById(id)), state.favorites.has(id)); }
    catch (err) { renderNotFoundModal(err?.status === 404 ? "Товар с таким ID не найден." : "Ошибка загрузки."); }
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

document.addEventListener("submit", async (event) => {
  if (event.target.id === "login-form") {
    event.preventDefault();
    const form = event.target;
    const username = form.username.value.trim();
    const password = form.password.value;
    const btn = document.getElementById("login-submit");
    btn.disabled = true;
    try {
      const auth = await loginUser(username, password);
      const token = auth.accessToken || auth.token || "";
      if (!token) throw new Error("NO_TOKEN");
      setToken(token);
      state.user = await fetchCurrentUser(token);
      renderAuthBox(state.user);
      state.view = "catalog";
      renderView();
    } catch {
      renderLoginView("", "неверный логин или пароль", username);
    } finally {
      const nextBtn = document.getElementById("login-submit");
      if (nextBtn) nextBtn.disabled = false;
    }
    return;
  }
  if (event.target.id === "create-form") {
    event.preventDefault();
    if (!state.user) { state.view = "login"; renderLoginView("Войдите в аккаунт, чтобы создать товар."); return; }
    const form = event.target;
    const values = { title: form.title.value, price: form.price.value, description: form.description.value };
    state.createDraft = values;
    const errors = validateCreate(values);
    if (Object.keys(errors).length) { renderCreateView(errors, values, false); return; }
    renderCreateView({}, values, true);
    try {
      const created = await createProduct({ title: values.title.trim(), price: Number(values.price), description: values.description.trim() });
      state.products = [normalizeProduct({ ...created, id: created?.id ?? Date.now() }), ...state.products];
      state.createDraft = { title: "", price: "", description: "" };
      state.view = "catalog";
      renderView();
      setStatus("Товар добавлен в начало списка.");
    } catch {
      renderCreateView({ description: "Не удалось отправить товар." }, values, false);
    }
  }
});

(async function init() {
  setFavoritesCount(state.favorites.size);
  const token = getToken();
  if (token) {
    try { state.user = await fetchCurrentUser(token); } catch { setToken(""); }
  }
  renderAuthBox(state.user);
  try { renderCategories(normalizeCategories(await fetchCategories()), ""); } catch {}
  await loadCatalog();
})();
