const BASE_URL = "https://dummyjson.com";

async function request(path) {
  const response = await fetch(`${BASE_URL}${path}`);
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
