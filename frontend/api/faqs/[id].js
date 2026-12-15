import { getCollection, setCollection } from "../_lib/db.js";
import { requireAuth } from "../_lib/auth.js";
import { applyCors } from "../_lib/cors.js";

function normalizeCategory(category) {
  const trimmed = typeof category === "string" ? category.trim() : "";
  return trimmed || "Umum";
}

export default async function handler(req, res) {
  if (applyCors(req, res)) return;
  const { id } = req.query;

  const admin = requireAuth(req, res);
  if (!admin) return;

  if (req.method === "PUT") {
    const current = await getCollection("faqs");
    const list = Array.isArray(current) ? current : [];
    const index = list.findIndex((item) => String(item.id) === String(id));

    if (index === -1) {
      return res.status(404).json({ message: "FAQ tidak ditemukan." });
    }

    const existing = list[index];
    const body = req.body || {};

    const nextQuestion =
      body.question !== undefined ? String(body.question).trim() : existing.question;
    const nextAnswer =
      body.answer !== undefined ? String(body.answer).trim() : existing.answer;
    const nextCategory =
      body.category !== undefined ? normalizeCategory(body.category) : normalizeCategory(existing.category);

    if (!nextQuestion || !nextAnswer) {
      return res.status(400).json({ message: "Pertanyaan dan jawaban wajib diisi." });
    }

    list[index] = {
      ...existing,
      id: existing.id,
      category: nextCategory,
      question: nextQuestion,
      answer: nextAnswer,
    };

    await setCollection("faqs", list);
    return res.status(200).json(list[index]);
  }

  if (req.method === "DELETE") {
    const current = await getCollection("faqs");
    const list = Array.isArray(current) ? current : [];
    const filtered = list.filter((item) => String(item.id) !== String(id));

    if (filtered.length === list.length) {
      return res.status(404).json({ message: "FAQ tidak ditemukan." });
    }

    await setCollection("faqs", filtered);
    return res.status(204).end();
  }

  res.setHeader("Allow", "PUT, DELETE");
  return res.status(405).json({ message: "Method tidak didukung." });
}