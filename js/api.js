const BASE_URL = "https://dummyjson.com";

async function request(path, options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, options);
  if (!response.ok) {
    const error = new Error(`HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

export async function fetchProducts(limit = 30) {
  const data = await request(`/products?limit=${limit}`);
  return Array.isArray(data.products) ? data.products : [];
}

export async function fetchProductById(id) {
  return request(`/products/${encodeURIComponent(id)}`);
}

export async function searchProducts(query, limit = 30) {
  const data = await request(`/products/search?q=${encodeURIComponent(query)}&limit=${limit}`);
  return Array.isArray(data.products) ? data.products : [];
}

export async function fetchCategories() {
  const data = await request("/products/categories");
  return Array.isArray(data) ? data : [];
}

export async function fetchProductsByCategory(slug, limit = 30) {
  const data = await request(`/products/category/${encodeURIComponent(slug)}?limit=${limit}`);
  return Array.isArray(data.products) ? data.products : [];
}

export async function loginUser(username, password) {
  return request("/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password })
  });
}

export async function fetchCurrentUser(accessToken) {
  return request("/auth/me", {
    headers: { Authorization: `Bearer ${accessToken}` }
  });
}

export async function createProduct(payload) {
  return request("/products/add", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
}
