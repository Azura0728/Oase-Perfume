import { getCollection, setCollection } from "../_lib/db.js";
import { requireAuth } from "../_lib/auth.js";
import { applyCors } from "../_lib/cors.js";

const SETTING_KEYS = new Map([
  ["contact", "settings:contact"],
  ["how-to-order", "settings:how-to-order"],
]);

export default async function handler(req, res) {
  if (applyCors(req, res)) return;

  const key = Array.isArray(req.query.key) ? req.query.key[0] : req.query.key;
  const redisKey = SETTING_KEYS.get(key);
  if (!redisKey) {
    return res.status(404).json({ message: "Pengaturan tidak ditemukan." });
  }

  if (req.method === "GET") {
    const value = await getCollection(redisKey);
    if (key === "contact") {
      return res.status(200).json(
        value !== null && typeof value === "object" && !Array.isArray(value) ? value : {}
      );
    }
    return res.status(200).json(Array.isArray(value) ? value : []);
  }

  if (req.method === "PUT") {
    const admin = requireAuth(req, res);
    if (!admin) return;

    const value = req.body;
    const valid =
      key === "contact"
        ? value !== null && typeof value === "object" && !Array.isArray(value)
        : Array.isArray(value);

    if (!valid) {
      return res.status(400).json({
        message:
          key === "contact"
            ? "Data kontak harus berupa objek."
            : "Cara pemesanan harus berupa array.",
      });
    }

    await setCollection(redisKey, value);
    return res.status(200).json(value);
  }

  res.setHeader("Allow", "GET, PUT");
  return res.status(405).json({ message: "Method tidak didukung." });
}
