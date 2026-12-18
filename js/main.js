import { fetchProductById, fetchProducts } from "./api.js";
import { normalizeProduct } from "./data.js";
import { closeModal, openModal, renderNotFoundModal, renderProductDetails, renderProductsGrid, setStatus } from "./ui.js";

async function loadProducts() {
  setStatus("Загрузка товаров...");
  try {
    const raw = await fetchProducts(30);
    renderProductsGrid(raw.map(normalizeProduct));
    setStatus("");
  } catch {
    setStatus("Ошибка загрузки данных.", "error");
    renderProductsGrid([], "Список недоступен");
  }
}

async function openDetails(id) {
  openModal("<p>Загрузка...</p>");
  try {
    const raw = await fetchProductById(id);
    renderProductDetails(normalizeProduct(raw));
  } catch (err) {
    renderNotFoundModal(err?.status === 404 ? "Товар с таким ID не найден." : "Не удалось загрузить товар.");
  }
}

document.addEventListener("click", (event) => {
  if (event.target.dataset.close === "modal") {
    closeModal();
    return;
  }
  const card = event.target.closest(".card[data-id]");
  if (!card) return;
  if (event.target.closest("[data-action='details']")) {
    openDetails(card.dataset.id);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeModal();
});

loadProducts();
