import jwt from "jsonwebtoken";
import { applyCors } from "../_lib/cors.js";
import { requireAuth } from "../_lib/auth.js";

const JWT_SECRET = process.env.JWT_SECRET || "oase-perfume-secret-change-in-prod";

export default async function handler(req, res) {
  if (applyCors(req, res)) return;

  const { action } = req.query;

  if (action === "login") {
    if (req.method !== "POST") {
      res.setHeader("Allow", "POST");
      return res.status(405).json({ message: "Method tidak didukung." });
    }

    const adminUser = process.env.ADMIN_USERNAME || "admin";
    const adminPass = process.env.ADMIN_PASSWORD || "oaseadmin123";
    const { username, password } = req.body || {};

    if (!username || !password) {
      return res.status(400).json({ message: "Username dan password wajib diisi." });
    }

    if (username !== adminUser || password !== adminPass) {
      return res.status(401).json({ message: "Username atau password salah." });
    }

    const token = jwt.sign({ username, role: "admin" }, JWT_SECRET, { expiresIn: "7d" });
    return res.status(200).json({ token, username });
  }

  if (action === "me") {
    if (req.method !== "GET") {
      res.setHeader("Allow", "GET");
      return res.status(405).json({ message: "Method tidak didukung." });
    }

    const admin = requireAuth(req, res);
    if (!admin) return;
    return res.status(200).json({ username: admin.username, role: admin.role });
  }

  return res.status(404).json({ message: "Endpoint auth tidak ditemukan." });
}