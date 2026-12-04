import { API_BASE_URL } from "./adminApi.js";

export function resolveImageUrl(path) {
  if (!path || typeof path !== "string") return null;
  const trimmed = path.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
    return trimmed;
  }

  if (trimmed.startsWith("/uploads/")) {
    const base = (API_BASE_URL || "").replace(/\/+$/, "");
    return `${base}${trimmed}`;
  }

  return null;
}