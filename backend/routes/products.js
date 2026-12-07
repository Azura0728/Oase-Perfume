import { Router } from "express";
import { readData, writeData } from "../utils/dataStore.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
const FILE = "products.json";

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

// GET /api/products              -> semua produk
// GET /api/products?bestseller=true -> hanya produk best seller
// GET /api/products?category=Woody  -> filter kategori
router.get("/", (req, res) => {
  try {
    const { bestseller, category } = req.query;
    let result = readData(FILE);

    if (!Array.isArray(result)) {
      return res.json([]);
    }

    if (bestseller === "true") {
      result = result.filter((p) => Boolean(p.bestseller));
    }
    if (category) {
      const targetCat = String(category).trim().toLowerCase();
      result = result.filter(
        (p) => String(p.category || "").trim().toLowerCase() === targetCat
      );
    }

    return res.json(result);
  } catch (err) {
    console.error("GET /api/products error:", err);
    return res.status(500).json({ message: "Gagal memuat data produk." });
  }
});

// GET /api/products/:id -> detail 1 produk
router.get("/:id", (req, res) => {
  try {
    const products = readData(FILE);
    const product = Array.isArray(products)
      ? products.find((p) => p.id === req.params.id)
      : null;

    if (!product) {
      return res.status(404).json({ message: "Produk tidak ditemukan" });
    }

    return res.json(product);
  } catch (err) {
    console.error("GET /api/products/:id error:", err);
    return res.status(500).json({ message: "Gagal memuat detail produk." });
  }
});

// POST /api/products -> tambah produk baru (butuh login admin)
router.post("/", requireAuth, (req, res) => {
  try {
    const products = readData(FILE);
    const list = Array.isArray(products) ? products : [];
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
    while (list.some((p) => p.id === id)) {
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

    list.push(newProduct);
    writeData(FILE, list);
    return res.status(201).json(newProduct);
  } catch (err) {
    console.error("POST /api/products error:", err);
    return res.status(500).json({ message: "Gagal menyimpan produk baru." });
  }
});

// PUT /api/products/:id -> update produk (butuh login admin)
router.put("/:id", requireAuth, (req, res) => {
  try {
    const products = readData(FILE);
    const list = Array.isArray(products) ? products : [];
    const index = list.findIndex((p) => p.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({ message: "Produk tidak ditemukan" });
    }

    const current = list[index];
    const body = req.body || {};
    const { id: _ignoredId, ...safeBody } = body;

    const nextSizes =
      safeBody.sizes !== undefined
        ? normalizeSizes(safeBody.sizes)
        : normalizeSizes(current.sizes);
    const priceFallback =
      safeBody.price !== undefined ? Number(safeBody.price) : Number(current.price);
    const sizePrices =
      safeBody.sizePrices !== undefined
        ? normalizeSizePrices(safeBody.sizePrices, nextSizes)
        : current.sizePrices
          ? normalizeSizePrices(current.sizePrices, nextSizes, priceFallback)
          : undefined;
    const nextPrice = sizePrices ? sizePrices[nextSizes[0]] : priceFallback;
    if (safeBody.sizePrices !== undefined && !sizePrices) {
      return res.status(400).json({ message: "Harga tiap ukuran tidak valid." });
    }
    if (!Number.isFinite(nextPrice) || nextPrice <= 0) {
      return res.status(400).json({ message: "Harga produk tidak valid." });
    }

    list[index] = {
      ...current,
      ...safeBody,
      id: current.id,
      name:
        typeof safeBody.name === "string" && safeBody.name.trim()
          ? safeBody.name.trim()
          : current.name,
      category:
        typeof safeBody.category === "string" && safeBody.category.trim()
          ? safeBody.category.trim()
          : current.category,
      character:
        typeof safeBody.character === "string"
          ? safeBody.character.trim()
          : current.character || "",
      notes: {
        top:
          safeBody.notes?.top !== undefined
            ? normalizeNotesList(safeBody.notes.top)
            : normalizeNotesList(current.notes?.top),
        middle:
          safeBody.notes?.middle !== undefined
            ? normalizeNotesList(safeBody.notes.middle)
            : normalizeNotesList(current.notes?.middle),
        base:
          safeBody.notes?.base !== undefined
            ? normalizeNotesList(safeBody.notes.base)
            : normalizeNotesList(current.notes?.base),
      },
      price: nextPrice,
      sizes: nextSizes,
      sizePrices,
      shopeeUrl:
        typeof safeBody.shopeeUrl === "string"
          ? safeBody.shopeeUrl.trim()
          : current.shopeeUrl || "",
      image:
        typeof safeBody.image === "string" && safeBody.image.trim()
          ? safeBody.image.trim()
          : current.image || "/images/products/placeholder.jpg",
      bestseller:
        safeBody.bestseller !== undefined
          ? Boolean(safeBody.bestseller)
          : Boolean(current.bestseller),
    };

    writeData(FILE, list);
    return res.json(list[index]);
  } catch (err) {
    console.error("PUT /api/products/:id error:", err);
    return res.status(500).json({ message: "Gagal memperbarui produk." });
  }
});

// DELETE /api/products/:id -> hapus produk (butuh login admin)
router.delete("/:id", requireAuth, (req, res) => {
  try {
    const products = readData(FILE);
    const list = Array.isArray(products) ? products : [];
    const filtered = list.filter((p) => p.id !== req.params.id);

    if (filtered.length === list.length) {
      return res.status(404).json({ message: "Produk tidak ditemukan" });
    }

    writeData(FILE, filtered);
    return res.status(204).end();
  } catch (err) {
    console.error("DELETE /api/products/:id error:", err);
    return res.status(500).json({ message: "Gagal menghapus produk." });
  }
});

export default router;