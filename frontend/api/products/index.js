import { getCollection, setCollection } from "../_lib/db.js";
import { requireAuth } from "../_lib/auth.js";
import { applyCors } from "../_lib/cors.js";

function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function normalizeSizes(sizes) {
  if (!Array.isArray(sizes) || sizes.length === 0) return ["30ml", "50ml"];
  const cleaned = sizes.map((s) => String(s).trim()).filter(Boolean);
  return cleaned.length > 0 ? cleaned : ["30ml", "50ml"];
}

function normalizeSizePrices(sizePrices, sizes) {
  if (!sizePrices || typeof sizePrices !== "object" || Array.isArray(sizePrices)) {
    return null;
  }

  const normalized = {};
  for (const size of sizes) {
    const value = Number(sizePrices[size]);
    if (!Number.isFinite(value) || value <= 0) return null;
    normalized[size] = value;
  }
  return normalized;
}

function normalizeNotesList(list) {
  if (Array.isArray(list)) {
    return list.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof list === "string") {
    return list
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

export default async function handler(req, res) {
  if (applyCors(req, res)) return;

  if (req.method === "GET") {
    let products = await getCollection("products");
    if (!Array.isArray(products)) {
      return res.status(200).json([]);
    }

    if (req.query.bestseller === "true") {
      products = products.filter((p) => Boolean(p.bestseller));
    }
    if (req.query.category) {
      const targetCat = String(req.query.category).trim().toLowerCase();
      products = products.filter(
        (p) => String(p.category || "").trim().toLowerCase() === targetCat
      );
    }

    return res.status(200).json(products);
  }

  if (req.method === "POST") {
    const admin = requireAuth(req, res);
    if (!admin) return;

    const existing = await getCollection("products");
    const products = Array.isArray(existing) ? existing : [];
    const body = req.body || {};

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const category = typeof body.category === "string" ? body.category.trim() : "";
    const sizes = normalizeSizes(body.sizes);
    const sizePrices =
      body.sizePrices !== undefined
        ? normalizeSizePrices(body.sizePrices, sizes)
        : undefined;
    const price = sizePrices ? sizePrices[sizes[0]] : Number(body.price);

    if (
      !name ||
      !category ||
      (body.sizePrices !== undefined && !sizePrices) ||
      !Number.isFinite(price) ||
      price <= 0
    ) {
      return res
        .status(400)
        .json({ message: "Nama, kategori, dan harga valid wajib diisi." });
    }

    const baseSlug = slugify(name) || "produk";
    let id = baseSlug;
    let suffix = 1;
    while (products.some((p) => p.id === id)) {
      id = `${baseSlug}-${suffix++}`;
    }

    const newProduct = {
      id,
      name,
      category,
      character: typeof body.character === "string" ? body.character.trim() : "",
      notes: {
        top: normalizeNotesList(body.notes?.top),
        middle: normalizeNotesList(body.notes?.middle),
        base: normalizeNotesList(body.notes?.base),
      },
      price,
      sizes,
      ...(sizePrices ? { sizePrices } : {}),
      shopeeUrl: typeof body.shopeeUrl === "string" ? body.shopeeUrl.trim() : "",
      image:
        typeof body.image === "string" && body.image.trim()
          ? body.image.trim()
          : "/images/products/placeholder.jpg",
      bestseller: Boolean(body.bestseller),
    };

    products.push(newProduct);
    await setCollection("products", products);
    return res.status(201).json(newProduct);
  }

  res.setHeader("Allow", "GET, POST");
  return res.status(405).json({ message: "Method tidak didukung." });
}