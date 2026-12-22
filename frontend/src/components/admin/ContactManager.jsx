import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import { useSiteSettings, normalizeWaNumber } from "../../context/SiteSettingsContext.jsx";
import { adminFetch } from "../../utils/adminApi.js";

const CONTACT_FIELDS = [
  { key: "whatsappNumber", label: "Nomor WhatsApp", type: "tel" },
  { key: "whatsappDisplay", label: "Tampilan Nomor WhatsApp" },
  { key: "instagramHandle", label: "Username Instagram" },
  { key: "instagramUrl", label: "URL Instagram", type: "url" },
  { key: "email", label: "Email", type: "email" },
  { key: "address", label: "Alamat Toko", multiline: true },
  { key: "hoursMonday", label: "Jam Operasional Senin" },
  { key: "hoursOtherDays", label: "Jam Operasional Selasa - Minggu" },
  { key: "mapsUrl", label: "URL Google Maps", type: "url" },
  { key: "mapEmbedUrl", label: "URL Embed Google Maps", type: "url" },
];

function ContactManager() {
  const { token, logout } = useAuth();
  const { contact, refreshContact } = useSiteSettings();
  const [form, setForm] = useState(contact);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  useEffect(() => {
    setForm(contact);
  }, [contact]);

  async function handleSubmit(event) {
    event.preventDefault();
    setFeedback({ type: "", text: "" });

    if (!String(form.whatsappNumber || "").trim()) {
      setFeedback({ type: "error", text: "Nomor WhatsApp wajib diisi." });
      return;
    }

    const updatedContact = {
      ...form,
      whatsappNumber: normalizeWaNumber(form.whatsappNumber),
    };

    setSaving(true);
    try {
      await adminFetch("/api/settings/contact", token, {
        method: "PUT",
        body: JSON.stringify(updatedContact),
      });
      await refreshContact();
      setFeedback({ type: "success", text: "Kontak berhasil diperbarui." });
    } catch (err) {
      if (err.message.includes("Sesi login")) logout();
      setFeedback({
        type: "error",
        text: err.message || "Gagal menyimpan kontak.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-xl border border-line bg-white p-5 sm:p-6">
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-ink">Kelola Kontak</h2>
        <p className="text-xs text-muted">
          Perbarui informasi kontak dan lokasi yang tampil di website.
        </p>
      </div>

      {feedback.text && (
        <div
          className={`mb-4 rounded-lg px-4 py-3 text-sm ${
            feedback.type === "error"
              ? "border border-red-200 bg-red-50 text-red-700"
              : "border border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {CONTACT_FIELDS.map(({ key, label, type = "text", multiline }) => (
            <label key={key} className="block text-xs font-medium text-ink">
              {label}
              {multiline ? (
                <textarea
                  rows={3}
                  value={form[key] || ""}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, [key]: event.target.value }))
                  }
                  className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm font-normal text-ink"
                />
              ) : (
                <input
                  type={type}
                  required={key === "whatsappNumber"}
                  value={form[key] || ""}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, [key]: event.target.value }))
                  }
                  className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm font-normal text-ink"
                />
              )}
            </label>
          ))}
        </div>

        <button
          type="submit"
          disabled={saving}
          className="btn btn-primary mt-5 disabled:opacity-60"
        >
          {saving ? "Menyimpan..." : "Simpan Kontak"}
        </button>
      </form>
    </section>
  );
}

export default ContactManager;
