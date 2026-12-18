function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function setStatus(message = "", type = "info") {
  const box = document.getElementById("status-box");
  if (!message) { box.hidden = true; box.textContent = ""; box.className = "status-box"; return; }
  box.hidden = false;
  box.textContent = message;
  box.className = type === "error" ? "status-box status-box--error" : "status-box";
}

export function setFavoritesCount(count) {
  document.getElementById("fav-count").textContent = String(count);
}

export function setResultsCount(text) {
  document.getElementById("results-count").textContent = text;
}

export function toggleControls(visible) {
  document.getElementById("controls").hidden = !visible;
}

export function renderCategories(categories, selectedSlug) {
  const select = document.getElementById("category-select");
  select.innerHTML = ['<option value="">Все категории</option>', ...categories.map((c) =>
    `<option value="${escapeHtml(c.slug)}"${c.slug === selectedSlug ? " selected" : ""}>${escapeHtml(c.name)}</option>`
  )].join("");
}

export function renderProductsGrid(products, favoritesSet, emptyText) {
  const container = document.getElementById("view-container");
  if (!products.length) {
    container.innerHTML = `<div class="empty">${escapeHtml(emptyText)}</div>`;
    return;
  }
  container.innerHTML = `<div class="grid">${products.map((item) => {
    const isFav = favoritesSet.has(item.id);
    return `
      <article class="card" data-id="${item.id}">
        <img class="card__media" src="${escapeHtml(item.thumbnail)}" alt="${escapeHtml(item.title)}" data-action="details" />
        <div class="card__body">
          <h2 class="card__title" data-action="details">${escapeHtml(item.title)}</h2>
          <div class="card__meta"><strong>$${item.price}</strong><span>★ ${escapeHtml(item.rating)}</span></div>
          <div class="card__actions">
            <button type="button" class="btn" data-action="details">Подробнее</button>
            <button type="button" class="btn ${isFav ? "btn--active" : ""}" data-action="favorite">${isFav ? "В избранном" : "В избранное"}</button>
          </div>
        </div>
      </article>
    `;
  }).join("")}</div>`;
}

export function openModal(html) {
  const modal = document.getElementById("modal");
  document.getElementById("modal-content").innerHTML = html;
  modal.hidden = false;
}

export function closeModal() {
  const modal = document.getElementById("modal");
  modal.hidden = true;
  document.getElementById("modal-content").innerHTML = "";
}

export function renderProductDetails(product, isFavorite) {
  openModal(`
    <img class="detail__img" src="${escapeHtml(product.thumbnail)}" alt="${escapeHtml(product.title)}" />
    <h2>${escapeHtml(product.title)}</h2>
    <p>${escapeHtml(product.description)}</p>
    <ul class="detail__list">
      <li><strong>Цена:</strong> $${product.price}</li>
      <li><strong>Рейтинг:</strong> ★ ${escapeHtml(product.rating)}</li>
      <li><strong>Бренд:</strong> ${escapeHtml(product.brand)}</li>
      <li><strong>Категория:</strong> ${escapeHtml(product.category)}</li>
      <li><strong>Остаток:</strong> ${product.stock}</li>
    </ul>
    <button type="button" class="btn ${isFavorite ? "btn--active" : ""}" id="modal-fav-btn" data-id="${product.id}">
      ${isFavorite ? "Убрать из избранного" : "В избранное"}
    </button>
  `);
}

export function renderNotFoundModal(message = "Товар не найден") {
  openModal(`<h2>Не найдено</h2><p>${escapeHtml(message)}</p><button type="button" class="btn" data-close="modal">Назад к списку</button>`);
}
