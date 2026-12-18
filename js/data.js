const PLACEHOLDER_IMG =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='260' viewBox='0 0 400 260'%3E%3Crect width='400' height='260' fill='%23e5e7eb'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%236b7280' font-family='sans-serif' font-size='18'%3ENo Image%3C/text%3E%3C/svg%3E";

export function normalizeProduct(item) {
  const price = Number(item?.price);
  const rating = Number(item?.rating);
  const stock = Number(item?.stock);
  return {
    id: Number(item?.id ?? 0),
    title: String(item?.title ?? "").trim() || "Без названия",
    description: String(item?.description ?? "").trim() || "Описание отсутствует",
    category: String(item?.category ?? "").trim() || "Без категории",
    brand: String(item?.brand ?? "").trim() || "Не указан",
    price: Number.isFinite(price) ? price : 0,
    rating: Number.isFinite(rating) ? rating.toFixed(1) : "—",
    stock: Number.isFinite(stock) ? stock : 0,
    thumbnail: typeof item?.thumbnail === "string" && item.thumbnail.trim() ? item.thumbnail : PLACEHOLDER_IMG
  };
}

export function normalizeCategories(rawList) {
  return rawList.map((entry) => {
    if (typeof entry === "string") return { slug: entry, name: entry };
    const slug = String(entry?.slug ?? entry?.name ?? "").trim();
    const name = String(entry?.name ?? entry?.slug ?? "").trim();
    return slug ? { slug, name: name || slug } : null;
  }).filter(Boolean);
}

export function filterProducts(items, categorySlug) {
  return categorySlug ? items.filter((item) => item.category === categorySlug) : items;
}
