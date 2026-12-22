import { Router } from "express";
import { readData, writeData } from "../utils/dataStore.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
const SETTINGS = new Map([
  ["contact", "contact.json"],
  ["how-to-order", "how-to-order.json"],
]);

router.get("/:key", (req, res) => {
  const fileName = SETTINGS.get(req.params.key);
  if (!fileName) {
    return res.status(404).json({ message: "Pengaturan tidak ditemukan." });
  }

  res.json(readData(fileName));
});

router.put("/:key", requireAuth, (req, res) => {
  const fileName = SETTINGS.get(req.params.key);
  if (!fileName) {
    return res.status(404).json({ message: "Pengaturan tidak ditemukan." });
  }

  const value = req.body;
  const valid =
    req.params.key === "contact"
      ? value !== null && typeof value === "object" && !Array.isArray(value)
      : Array.isArray(value);

  if (!valid) {
    return res.status(400).json({
      message:
        req.params.key === "contact"
          ? "Data kontak harus berupa objek."
          : "Cara pemesanan harus berupa array.",
    });
  }

  writeData(fileName, value);
  res.json(value);
});

router.all("/:key", (req, res) => {
  res.setHeader("Allow", "GET, PUT");
  res.status(405).json({ message: "Method tidak didukung." });
});

export default router;
