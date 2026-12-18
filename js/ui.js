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

export function renderAuthBox(user) {
  const box = document.getElementById("auth-box");
  if (!user) {
    box.innerHTML = '<button type="button" class="btn btn--primary" data-nav="login">Войти</button>';
    return;
  }
  const fullName = `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.username || "Пользователь";
  box.innerHTML = `
    <span class="user-chip">
      ${user.image ? `<img src="${escapeHtml(user.image)}" alt="${escapeHtml(fullName)}" />` : ""}
      <span>${escapeHtml(fullName)}</span>
    </span>
    <button type="button" class="btn" id="logout-btn">Выйти</button>
  `;
}

export function renderLoginView(notice = "", errorText = "", username = "") {
  document.getElementById("view-container").innerHTML = `
    <form class="form-card" id="login-form" novalidate>
      <h2>Вход</h2>
      ${notice ? `<div class="status-box">${escapeHtml(notice)}</div>` : ""}
      <div class="form-group">
        <label for="login-username">Логин</label>
        <input id="login-username" name="username" class="input" type="text" value="${escapeHtml(username)}" />
      </div>
      <div class="form-group">
        <label for="login-password">Пароль</label>
        <input id="login-password" name="password" class="input" type="password" />
      </div>
      <div class="form-error">${escapeHtml(errorText)}</div>
      <button type="submit" class="btn btn--primary" id="login-submit">Войти</button>
    </form>
  `;
}

export function renderCreateView(errors = {}, values = {}, isSubmitting = false) {
  document.getElementById("view-container").innerHTML = `
    <form class="form-card" id="create-form" novalidate>
      <h2>Новый товар</h2>
      <div class="form-group">
        <label for="create-title">Название (3–60 символов)</label>
        <input id="create-title" name="title" class="input" type="text" value="${escapeHtml(values.title || "")}" />
        <div class="form-error">${escapeHtml(errors.title || "")}</div>
      </div>
      <div class="form-group">
        <label for="create-price">Цена (больше 0)</label>
        <input id="create-price" name="price" class="input" type="number" step="0.01" value="${escapeHtml(values.price || "")}" />
        <div class="form-error">${escapeHtml(errors.price || "")}</div>
      </div>
      <div class="form-group">
        <label for="create-description">Описание (от 20 символов)</label>
        <textarea id="create-description" name="description" class="textarea" rows="4">${escapeHtml(values.description || "")}</textarea>
        <div class="form-error">${escapeHtml(errors.description || "")}</div>
      </div>
      <button type="submit" class="btn btn--primary" id="create-submit" ${isSubmitting ? "disabled" : ""}>
        ${isSubmitting ? "Сохранение..." : "Добавить товар"}
      </button>
    </form>
  `;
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
