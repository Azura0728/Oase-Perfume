import { getCollection, setCollection } from "../_lib/db.js";
import { requireAuth } from "../_lib/auth.js";
import { applyCors } from "../_lib/cors.js";

function normalizeSizes(sizes) {
  if (!Array.isArray(sizes) || sizes.length === 0) return ["30ml", "50ml"];
  const cleaned = sizes.map((size) => String(size).trim()).filter(Boolean);
  return cleaned.length > 0 ? cleaned : ["30ml", "50ml"];
}

function normalizeSizePrices(sizePrices, sizes, fallbackPrice) {
  if (!sizePrices || typeof sizePrices !== "object" || Array.isArray(sizePrices)) {
    return null;
  }

  const normalized = {};
  for (const size of sizes) {
    const value = Number(sizePrices[size] ?? fallbackPrice);
    if (!Number.isFinite(value) || value <= 0) return null;
    normalized[size] = value;
  }
  return normalized;
}

export default async function handler(req, res) {
  if (applyCors(req, res)) return;
  const { id } = req.query;

  if (req.method === "GET") {
    const products = await getCollection("products");
    const product = products.find((p) => p.id === id);
    if (!product) {
      return res.status(404).json({ message: "Produk tidak ditemukan" });
    }
    return res.status(200).json(product);
  }

  if (req.method === "PUT") {
    const admin = requireAuth(req, res);
    if (!admin) return;

    const products = await getCollection("products");
    const index = products.findIndex((p) => p.id === id);
    if (index === -1) {
      return res.status(404).json({ message: "Produk tidak ditemukan" });
    }

    const body = req.body || {};
    const sizes =
      body.sizes !== undefined
        ? normalizeSizes(body.sizes)
        : normalizeSizes(products[index].sizes);
    const priceFallback =
      body.price !== undefined ? Number(body.price) : Number(products[index].price);
    const sizePrices =
      body.sizePrices !== undefined
        ? normalizeSizePrices(body.sizePrices, sizes)
        : products[index].sizePrices
          ? normalizeSizePrices(products[index].sizePrices, sizes, priceFallback)
          : undefined;
    const price = sizePrices ? sizePrices[sizes[0]] : priceFallback;
    if (
      (body.sizePrices !== undefined && !sizePrices) ||
      !Number.isFinite(price) ||
      price <= 0
    ) {
      return res.status(400).json({ message: "Harga produk atau harga tiap ukuran tidak valid." });
    }

    products[index] = {
      ...products[index],
      ...body,
      notes: {
        top: body.notes?.top ?? products[index].notes.top,
        middle: body.notes?.middle ?? products[index].notes.middle,
        base: body.notes?.base ?? products[index].notes.base,
      },
      price,
      sizes,
      sizePrices,
    };

    await setCollection("products", products);
    return res.status(200).json(products[index]);
  }

  if (req.method === "DELETE") {
    const admin = requireAuth(req, res);
    if (!admin) return;

    const products = await getCollection("products");
    const filtered = products.filter((p) => p.id !== id);
    if (filtered.length === products.length) {
      return res.status(404).json({ message: "Produk tidak ditemukan" });
    }

    await setCollection("products", filtered);
    return res.status(204).end();
  }

  res.setHeader("Allow", "GET, PUT, DELETE");
  return res.status(405).json({ message: "Method tidak didukung." });
}
