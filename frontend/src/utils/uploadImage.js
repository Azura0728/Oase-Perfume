import { API_BASE_URL } from "./adminApi.js";

const MAX_DIMENSION = 1600;
const JPEG_QUALITY = 0.82;
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

function resizeImage(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      let { width, height } = img;
      if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
        if (width > height) {
          height = Math.round((height * MAX_DIMENSION) / width);
          width = MAX_DIMENSION;
        } else {
          width = Math.round((width * MAX_DIMENSION) / height);
          height = MAX_DIMENSION;
        }
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Browser tidak mendukung pemrosesan gambar."));
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL("image/jpeg", JPEG_QUALITY));
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Gagal membaca file foto. Pastikan formatnya JPG, PNG, WEBP, atau GIF."));
    };

    img.src = objectUrl;
  });
}

// type harus "products" atau "testimonials"
export async function uploadImage(file, type, token) {
  if (!file || !ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error("File harus berupa foto (JPG, PNG, WEBP, atau GIF).");
  }

  const base64 = await resizeImage(file);
  const rawBase64 = base64.split(",")[1] || "";
  const approxBytes = Math.floor((rawBase64.length * 3) / 4);

  if (approxBytes > 4 * 1024 * 1024) {
    throw new Error("Foto masih terlalu besar setelah dikompres. Coba pakai foto lain.");
  }

  const res = await fetch(`${API_BASE_URL}/api/upload/${type}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ image: base64, filename: file.name }),
  });

  if (res.status === 401) {
    throw new Error("Sesi login sudah berakhir. Silakan login ulang.");
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || "Upload foto gagal.");
  }

  if (!data.url || typeof data.url !== "string") {
    throw new Error("Respons server tidak menyertakan URL foto.");
  }

  return data.url;
}