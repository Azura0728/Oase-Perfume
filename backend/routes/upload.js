import { Router } from "express";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { requireAuth } from "../middleware/auth.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS_ROOT = path.join(__dirname, "..", "uploads");

const ALLOWED_TYPES = new Set(["products", "testimonials"]);
const MIME_TO_EXT = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

const router = Router();

router.post("/:type", requireAuth, async (req, res) => {
  try {
    const { type } = req.params;
    if (!ALLOWED_TYPES.has(type)) {
      return res.status(400).json({ message: "Tipe upload tidak dikenali." });
    }

    const { image } = req.body || {};
    if (!image || typeof image !== "string" || !image.startsWith("data:")) {
      return res.status(400).json({ message: "Data foto tidak valid." });
    }

    const match = image.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
    if (!match) {
      return res.status(400).json({ message: "Format foto harus JPG, PNG, WEBP, atau GIF." });
    }

    const mimeType = match[1].toLowerCase();
    const ext = MIME_TO_EXT[mimeType];
    if (!ext) {
      return res.status(400).json({ message: "Format foto harus JPG, PNG, WEBP, atau GIF." });
    }

    const buffer = Buffer.from(match[2], "base64");
    if (!buffer.length || buffer.length > 5 * 1024 * 1024) {
      return res.status(400).json({ message: "Ukuran foto maksimal 5MB." });
    }

    const filename = `${Date.now()}-${Math.round(Math.random() * 1e9)}.${ext}`;
    const dest = path.join(UPLOADS_ROOT, type);
    await fs.mkdir(dest, { recursive: true });
    await fs.writeFile(path.join(dest, filename), buffer);

    return res.status(201).json({ url: `/uploads/${type}/${filename}` });
  } catch (err) {
    console.error("Upload error:", err);
    return res.status(500).json({ message: "Gagal menyimpan foto di server." });
  }
});

export default router;