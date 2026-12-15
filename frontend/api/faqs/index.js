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

function normalizeCategory(category) {
  const trimmed = typeof category === "string" ? category.trim() : "";
  return trimmed || "Umum";
}

export default async function handler(req, res) {
  if (applyCors(req, res)) return;

  if (req.method === "GET") {
    const faqs = await getCollection("faqs");
    return res.status(200).json(Array.isArray(faqs) ? faqs : []);
  }

  if (req.method === "POST") {
    const admin = requireAuth(req, res);
    if (!admin) return;

    const current = await getCollection("faqs");
    const list = Array.isArray(current) ? current : [];
    const body = req.body || {};

    const question = typeof body.question === "string" ? body.question.trim() : "";
    const answer = typeof body.answer === "string" ? body.answer.trim() : "";
    const category = normalizeCategory(body.category);

    if (!question || !answer) {
      return res.status(400).json({ message: "Pertanyaan dan jawaban wajib diisi." });
    }

    const baseSlug = slugify(question) || "faq";
    let id = baseSlug;
    let suffix = 1;
    while (list.some((item) => String(item.id) === id)) {
      id = `${baseSlug}-${suffix++}`;
    }

    const newFaq = {
      id,
      category,
      question,
      answer,
    };

    list.push(newFaq);
    await setCollection("faqs", list);
    return res.status(201).json(newFaq);
  }

  res.setHeader("Allow", "GET, POST");
  return res.status(405).json({ message: "Method tidak didukung." });
}