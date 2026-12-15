import { Router } from "express";
import { readData, writeData } from "../utils/dataStore.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
const FILE = "faqs.json";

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

router.get("/", (req, res) => {
  try {
    const data = readData(FILE);
    return res.json(Array.isArray(data) ? data : []);
  } catch (err) {
    console.error("GET /api/faqs error:", err);
    return res.status(500).json({ message: "Gagal memuat data FAQ." });
  }
});

router.post("/", requireAuth, (req, res) => {
  try {
    const raw = readData(FILE);
    const list = Array.isArray(raw) ? [...raw] : [];
    const body = req.body && typeof req.body === "object" ? req.body : {};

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

    const newFaq = { id, category, question, answer };
    list.push(newFaq);
    writeData(FILE, list);

    return res.status(201).json(newFaq);
  } catch (err) {
    console.error("POST /api/faqs error:", err);
    return res.status(500).json({ message: err.message || "Gagal menyimpan FAQ baru." });
  }
});

router.put("/:id", requireAuth, (req, res) => {
  try {
    const raw = readData(FILE);
    const list = Array.isArray(raw) ? [...raw] : [];
    const index = list.findIndex((item) => String(item.id) === String(req.params.id));

    if (index === -1) {
      return res.status(404).json({ message: "FAQ tidak ditemukan." });
    }

    const existing = list[index];
    const body = req.body && typeof req.body === "object" ? req.body : {};

    const nextQuestion =
      body.question !== undefined ? String(body.question).trim() : existing.question;
    const nextAnswer =
      body.answer !== undefined ? String(body.answer).trim() : existing.answer;
    const nextCategory =
      body.category !== undefined
        ? normalizeCategory(body.category)
        : normalizeCategory(existing.category);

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

    writeData(FILE, list);
    return res.json(list[index]);
  } catch (err) {
    console.error("PUT /api/faqs/:id error:", err);
    return res.status(500).json({ message: err.message || "Gagal memperbarui FAQ." });
  }
});

router.delete("/:id", requireAuth, (req, res) => {
  try {
    const raw = readData(FILE);
    const list = Array.isArray(raw) ? raw : [];
    const filtered = list.filter((item) => String(item.id) !== String(req.params.id));

    if (filtered.length === list.length) {
      return res.status(404).json({ message: "FAQ tidak ditemukan." });
    }

    writeData(FILE, filtered);
    return res.status(204).end();
  } catch (err) {
    console.error("DELETE /api/faqs/:id error:", err);
    return res.status(500).json({ message: err.message || "Gagal menghapus FAQ." });
  }
});

export default router;