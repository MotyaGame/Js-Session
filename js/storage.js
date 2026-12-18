const FAVORITES_KEY = "exam_shop_favorites_v1";
const TOKEN_KEY = "exam_shop_token_v1";

export function getFavorites() {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(Number).filter(Number.isFinite) : [];
  } catch {
    return [];
  }
}

export function toggleFavoriteId(id) {
  const numId = Number(id);
  const current = getFavorites();
  const next = current.includes(numId) ? current.filter((x) => x !== numId) : [...current, numId];
  localStorage.setItem(FAVORITES_KEY, JSON.stringify([...new Set(next)]));
  return next;
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || "";
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}
