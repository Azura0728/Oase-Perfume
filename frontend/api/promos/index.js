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

function normalizeTerms(terms) {
  if (Array.isArray(terms)) {
    return terms.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof terms === "string") {
    return terms
      .split(/\r?\n|,/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

export default async function handler(req, res) {
  if (applyCors(req, res)) return;

  if (req.method === "GET") {
    try {
      const raw = await getCollection("promos");
      const list = Array.isArray(raw) ? raw : [];

      if (req.query?.all === "true") {
        const admin = requireAuth(req, res);
        if (!admin) return;
        return res.status(200).json(list);
      }

      return res.status(200).json(list.filter((promo) => Boolean(promo?.active)));
    } catch (err) {
      console.error("GET /api/promos error:", err);
      return res.status(500).json({ message: "Gagal memuat data promo." });
    }
  }

  if (req.method === "POST") {
    const admin = requireAuth(req, res);
    if (!admin) return;

    try {
      const rawBody =
        typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};

      const title = typeof rawBody.title === "string" ? rawBody.title.trim() : "";
      const description =
        typeof rawBody.description === "string" ? rawBody.description.trim() : "";
      const code = typeof rawBody.code === "string" ? rawBody.code.trim().toUpperCase() : "";
      const validUntil =
        typeof rawBody.validUntil === "string" && rawBody.validUntil.trim()
          ? rawBody.validUntil.trim()
          : null;
      const terms = normalizeTerms(rawBody.terms);
      const active = rawBody.active !== undefined ? Boolean(rawBody.active) : true;

      if (!title || !code) {
        return res.status(400).json({ message: "Judul dan kode promo wajib diisi." });
      }

      const raw = await getCollection("promos");
      const list = Array.isArray(raw) ? [...raw] : [];

      const baseSlug = slugify(code || title) || "promo";
      let id = baseSlug;
      let suffix = 1;
      while (list.some((item) => String(item.id) === id)) {
        id = `${baseSlug}-${suffix++}`;
      }

      const newPromo = {
        id,
        title,
        description,
        code,
        validUntil,
        terms,
        active,
      };

      list.push(newPromo);
      await setCollection("promos", list);
      return res.status(201).json(newPromo);
    } catch (err) {
      console.error("POST /api/promos error:", err);
      return res.status(500).json({ message: "Gagal menyimpan promo baru." });
    }
  }

  res.setHeader("Allow", "GET, POST");
  return res.status(405).json({ message: "Method tidak didukung." });
}