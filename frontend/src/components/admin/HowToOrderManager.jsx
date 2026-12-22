import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import { DEFAULT_HOW_TO_ORDER } from "../../utils/defaultHowToOrder.js";
import { adminFetch, API_BASE_URL } from "../../utils/adminApi.js";

function HowToOrderManager() {
  const { token, logout } = useAuth();
  const [steps, setSteps] = useState([]);
  const [status, setStatus] = useState("loading");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });
  const [pendingDeleteIndex, setPendingDeleteIndex] = useState(null);

  async function loadSteps() {
    setStatus("loading");
    try {
      const response = await fetch(`${API_BASE_URL}/api/settings/how-to-order`);
      if (!response.ok) throw new Error("Gagal memuat cara pemesanan.");
      const data = await response.json();
      setSteps(Array.isArray(data) && data.length > 0 ? data : DEFAULT_HOW_TO_ORDER);
      setStatus("success");
    } catch (err) {
      setFeedback({ type: "error", text: err.message || "Gagal memuat cara pemesanan." });
      setStatus("error");
    }
  }

  useEffect(() => {
    loadSteps();
  }, []);

  function updateStep(index, key, value) {
    setSteps((current) =>
      current.map((step, stepIndex) =>
        stepIndex === index ? { ...step, [key]: value } : step
      )
    );
  }

  function addStep() {
    setSteps((current) => [
      ...current,
      {
        number: String(current.length + 1).padStart(2, "0"),
        title: "",
        desc: "",
      },
    ]);
  }

  function removeStep(index) {
    setSteps((current) => current.filter((_, stepIndex) => stepIndex !== index));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFeedback({ type: "", text: "" });
    const cleanedSteps = steps.map((step) => ({
      number: String(step.number || "").trim(),
      title: String(step.title || "").trim(),
      desc: String(step.desc || "").trim(),
    }));

    if (cleanedSteps.length === 0) {
      setFeedback({
        type: "error",
        text: "Minimal satu langkah pemesanan wajib diisi.",
      });
      return;
    }

    if (cleanedSteps.some((step) => !step.number || !step.title || !step.desc)) {
      setFeedback({
        type: "error",
        text: "Nomor, judul, dan deskripsi wajib diisi untuk setiap langkah.",
      });
      return;
    }

    setSaving(true);
    try {
      const savedSteps = await adminFetch("/api/settings/how-to-order", token, {
        method: "PUT",
        body: JSON.stringify(cleanedSteps),
      });
      setSteps(savedSteps);
      setFeedback({ type: "success", text: "Cara pemesanan berhasil diperbarui." });
    } catch (err) {
      if (err.message.includes("Sesi login")) logout();
      setFeedback({
        type: "error",
        text: err.message || "Gagal menyimpan cara pemesanan.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-xl border border-line bg-white p-5 sm:p-6">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-ink">Kelola Cara Pemesanan</h2>
          <p className="text-xs text-muted">
            Atur langkah-langkah pemesanan yang tampil di halaman publik.
          </p>
        </div>
        <button
          type="button"
          onClick={addStep}
          disabled={status !== "success"}
          className="btn btn-outline self-start disabled:opacity-60"
        >
          + Tambah Langkah
        </button>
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

      {status === "loading" && (
        <p className="py-6 text-sm text-muted">Memuat langkah pemesanan...</p>
      )}

      {status === "error" && (
        <button type="button" onClick={loadSteps} className="btn btn-outline">
          Coba Muat Ulang
        </button>
      )}

      {status === "success" && (
        <form onSubmit={handleSubmit}>
          <div className="divide-y divide-line">
            {steps.map((step, index) => (
              <article key={index} className="grid grid-cols-1 gap-3 py-4 sm:grid-cols-[100px_1fr_auto]">
                <label className="text-xs font-medium text-ink">
                  Nomor
                  <input
                    value={step.number || ""}
                    onChange={(event) => updateStep(index, "number", event.target.value)}
                    className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm font-normal"
                    required
                  />
                </label>
                <div className="grid grid-cols-1 gap-3">
                  <label className="text-xs font-medium text-ink">
                    Judul
                    <input
                      value={step.title || ""}
                      onChange={(event) => updateStep(index, "title", event.target.value)}
                      className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm font-normal"
                      required
                    />
                  </label>
                  <label className="text-xs font-medium text-ink">
                    Deskripsi
                    <textarea
                      rows={2}
                      value={step.desc || ""}
                      onChange={(event) => updateStep(index, "desc", event.target.value)}
                      className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm font-normal"
                      required
                    />
                  </label>
                </div>
                <div className="flex flex-col items-start gap-3">
                  <button
                    type="button"
                    onClick={() => setPendingDeleteIndex(index)}
                    className="btn btn-outline h-fit border-red-200 px-3 py-1.5 text-xs text-red-600 hover:bg-red-50"
                  >
                    Hapus
                  </button>
                </div>
                {pendingDeleteIndex === index && (
                  <div
                    role="alertdialog"
                    aria-label={`Konfirmasi hapus langkah ${step.number}`}
                    className="flex flex-col gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-ink sm:col-span-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <p>
                      Hapus langkah “{step.title}”? Langkah akan dihapus dari daftar setelah
                      dikonfirmasi.
                    </p>
                    <div className="flex flex-shrink-0 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          removeStep(index);
                          setPendingDeleteIndex(null);
                        }}
                        className="btn btn-primary px-3 py-1.5 text-xs"
                      >
                        Ya, hapus
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDeleteIndex(null)}
                        className="btn btn-outline px-3 py-1.5 text-xs"
                      >
                        Tidak
                      </button>
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>

          {steps.length === 0 && (
            <p className="py-5 text-sm text-muted">
              Belum ada langkah. Tambahkan langkah sebelum menyimpan.
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="btn btn-primary mt-4 disabled:opacity-60"
          >
            {saving ? "Menyimpan..." : "Simpan Cara Pemesanan"}
          </button>
        </form>
      )}
    </section>
  );
}

export default HowToOrderManager;
