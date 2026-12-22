import { useEffect, useMemo, useRef, useState } from "react";
import { adminFetch, API_BASE_URL } from "../../utils/adminApi.js";
import { useAuth } from "../../context/AuthContext.jsx";
import AdminPagination, { ADMIN_PAGE_SIZE } from "./AdminPagination.jsx";
import DeleteConfirmationCard from "./DeleteConfirmationCard.jsx";

const DEFAULT_CATEGORIES = ["Produk", "Pengiriman", "Pembayaran", "Retur", "Umum"];

const EMPTY_FORM = {
  category: "Produk",
  customCategory: "",
  question: "",
  answer: "",
};

function FaqsManager() {
  const { token, logout } = useAuth();
  const [faqs, setFaqs] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [status, setStatus] = useState("loading");
  const [errorMsg, setErrorMsg] = useState("");
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const formRef = useRef(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  async function loadFaqs() {
    setStatus("loading");
    setErrorMsg("");
    try {
      const res = await fetch(`${API_BASE_URL}/api/faqs`);
      if (!res.ok) throw new Error("Gagal memuat daftar FAQ.");
      const data = await res.json();
      setFaqs(Array.isArray(data) ? data : []);
      setStatus("success");
    } catch (err) {
      setErrorMsg(err.message || "Terjadi kesalahan saat memuat FAQ.");
      setStatus("error");
    }
  }

  useEffect(() => {
    loadFaqs();
  }, []);

  useEffect(() => {
    if (formOpen && editingId !== null) {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [formOpen, editingId]);

  useEffect(() => {
    if (
      categoryFilter &&
      !faqs.some(
        (faq) => String(faq.category || "Umum").trim() === categoryFilter
      )
    ) {
      setCategoryFilter("");
      setCurrentPage(1);
    }
  }, [faqs, categoryFilter]);

  const categoryOptions = useMemo(() => {
    const set = new Set(DEFAULT_CATEGORIES);
    faqs.forEach((item) => {
      const cat = (item.category || "").trim();
      if (cat) set.add(cat);
    });
    return Array.from(set);
  }, [faqs]);

  const filteredFaqs = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return faqs.filter((faq) => {
      const matchesCategory =
        !categoryFilter || String(faq.category || "Umum").trim() === categoryFilter;
      const matchesSearch =
        !query ||
        [faq.question, faq.answer, faq.category]
          .some((value) => String(value || "").toLowerCase().includes(query));
      return matchesCategory && matchesSearch;
    });
  }, [faqs, searchTerm, categoryFilter]);

  const pageCount = Math.max(1, Math.ceil(filteredFaqs.length / ADMIN_PAGE_SIZE));
  const visibleFaqs = filteredFaqs.slice(
    (currentPage - 1) * ADMIN_PAGE_SIZE,
    currentPage * ADMIN_PAGE_SIZE
  );

  useEffect(() => {
    if (currentPage > pageCount) setCurrentPage(pageCount);
  }, [currentPage, pageCount]);

  function openAddForm() {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      category: categoryOptions[0] || "Produk",
    });
    setFeedback({ type: "", text: "" });
    setFormOpen(true);
  }

  function openEditForm(faq) {
    const cat = (faq.category || "Umum").trim() || "Umum";
    const isKnown = categoryOptions.includes(cat);
    setEditingId(faq.id);
    setForm({
      category: isKnown ? cat : "__custom__",
      customCategory: isKnown ? "" : cat,
      question: faq.question || "",
      answer: faq.answer || "",
    });
    setFeedback({ type: "", text: "" });
    setFormOpen(true);
  }

  function closeForm() {
    if (saving) return;
    setFormOpen(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  function resolveCategoryValue() {
    if (form.category === "__custom__") {
      return form.customCategory.trim() || "Umum";
    }
    return form.category.trim() || "Umum";
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFeedback({ type: "", text: "" });

    const question = form.question.trim();
    const answer = form.answer.trim();
    const category = resolveCategoryValue();

    if (!question || !answer) {
      setFeedback({ type: "error", text: "Pertanyaan dan jawaban wajib diisi." });
      return;
    }

    setSaving(true);
    try {
      const isEdit = editingId !== null && editingId !== undefined;
      const endpoint = isEdit ? `/api/faqs/${editingId}` : "/api/faqs";
      const method = isEdit ? "PUT" : "POST";

      await adminFetch(endpoint, token, {
        method,
        body: JSON.stringify({ category, question, answer }),
      });

      await loadFaqs();
      setFormOpen(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      setFeedback({
        type: "success",
        text: isEdit ? "FAQ berhasil diperbarui." : "FAQ baru berhasil ditambahkan.",
      });
    } catch (err) {
      if (err.message.includes("Sesi login")) logout();
      setFeedback({
        type: "error",
        text: err.message || "Gagal menyimpan FAQ.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setFeedback({ type: "", text: "" });
    setDeletingId(deleteTarget.id);
    try {
      await adminFetch(`/api/faqs/${deleteTarget.id}`, token, {
        method: "DELETE",
      });

      setFaqs((prev) =>
        prev.filter((item) => String(item.id) !== String(deleteTarget.id))
      );
      setDeleteTarget(null);
      setFeedback({ type: "success", text: "FAQ berhasil dihapus." });
    } catch (err) {
      if (err.message.includes("Sesi login")) logout();
      setFeedback({
        type: "error",
        text: err.message || "Gagal menghapus FAQ.",
      });
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="rounded-xl border border-line bg-white p-5 sm:p-6">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-ink">Manajemen FAQ</h2>
          <p className="text-xs text-muted">
            Kelola daftar pertanyaan yang tampil di halaman FAQ publik.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary self-start sm:self-auto"
          onClick={openAddForm}
        >
          + Tambah FAQ
        </button>
      </div>

      {feedback.text && (!deleteTarget || feedback.type !== "error") && (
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

      {deleteTarget && (
        <DeleteConfirmationCard
          itemLabel={`FAQ "${deleteTarget.question}"`}
          onConfirm={handleDelete}
          onCancel={() => {
            setDeleteTarget(null);
            setFeedback({ type: "", text: "" });
          }}
          isDeleting={deletingId === deleteTarget.id}
          error={feedback.type === "error" ? feedback.text : ""}
        />
      )}

      {formOpen && (
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="mb-6 rounded-xl border border-line bg-cream/60 p-4 sm:p-5"
        >
          <h3 className="mb-4 text-base font-semibold text-ink">
            {editingId !== null ? "Edit FAQ" : "Tambah FAQ Baru"}
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-ink">
                Kategori
              </label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, category: e.target.value }))
                }
                className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink"
              >
                {categoryOptions.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
                <option value="__custom__">+ Kategori Baru...</option>
              </select>
            </div>

            {form.category === "__custom__" && (
              <div>
                <label className="mb-1 block text-xs font-medium text-ink">
                  Nama Kategori Baru
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Pemesanan"
                  value={form.customCategory}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, customCategory: e.target.value }))
                  }
                  className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink"
                />
              </div>
            )}
          </div>

          <div className="mt-4">
            <label className="mb-1 block text-xs font-medium text-ink">
              Pertanyaan
            </label>
            <input
              type="text"
              placeholder="Contoh: Apakah parfum Oase tahan lama?"
              value={form.question}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, question: e.target.value }))
              }
              className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink"
              required
            />
          </div>

          <div className="mt-4">
            <label className="mb-1 block text-xs font-medium text-ink">
              Jawaban
            </label>
            <textarea
              rows={4}
              placeholder="Tulis jawaban yang jelas dan ramah untuk pelanggan..."
              value={form.answer}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, answer: e.target.value }))
              }
              className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink"
              required
            />
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={saving}
              className="btn btn-primary disabled:opacity-60"
            >
              {saving
                ? "Menyimpan..."
                : editingId !== null
                ? "Simpan Perubahan"
                : "Simpan FAQ"}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={closeForm}
              className="btn btn-outline disabled:opacity-60"
            >
              Batal
            </button>
          </div>
        </form>
      )}

      {status === "loading" && (
        <p className="py-6 text-sm text-muted">Memuat daftar FAQ...</p>
      )}

      {status === "error" && (
        <div className="py-6">
          <p className="mb-3 text-sm text-red-600">{errorMsg}</p>
          <button type="button" onClick={loadFaqs} className="btn btn-outline">
            Coba Muat Ulang
          </button>
        </div>
      )}

      {status === "success" && faqs.length === 0 && (
        <p className="py-6 text-sm text-muted">
          Belum ada data FAQ. Klik <strong>+ Tambah FAQ</strong> untuk menambahkan.
        </p>
      )}

      {status === "success" && faqs.length > 0 && (
        <>
          <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="search"
              aria-label="Cari data FAQ"
              placeholder="Cari pertanyaan, jawaban, atau kategori..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink"
            />
            <select
              aria-label="Filter kategori FAQ"
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink"
            >
              <option value="">Semua kategori</option>
              {categoryOptions.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          {filteredFaqs.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted">
              Tidak ada FAQ yang cocok dengan pencarian atau kategori tersebut.
            </p>
          ) : (
            <div className="divide-y divide-line">
              {visibleFaqs.map((faq) => (
                <div
                  key={faq.id}
                  className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between"
                >
                  <div className="min-w-0 flex-1 pr-2">
                    <span className="mb-1.5 inline-block rounded-full bg-sand px-2.5 py-0.5 text-[11px] font-medium text-primary">
                      {faq.category || "Umum"}
                    </span>
                    <p className="text-sm font-semibold text-ink">{faq.question}</p>
                    <p className="mt-1 whitespace-pre-line [overflow-wrap:anywhere] text-xs leading-relaxed text-muted">
                      {faq.answer}
                    </p>
                  </div>

                  <div className="flex flex-shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() => openEditForm(faq)}
                      className="btn btn-outline px-3 py-1.5 text-xs"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={deletingId === faq.id}
                      onClick={() => {
                        setDeleteTarget(faq);
                        setFeedback({ type: "", text: "" });
                      }}
                      className="btn btn-outline border-red-200 px-3 py-1.5 text-xs text-red-600 hover:bg-red-50 disabled:opacity-60"
                    >
                      {deletingId === faq.id ? "Menghapus..." : "Hapus"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
          {filteredFaqs.length > 0 && (
            <AdminPagination
              currentPage={currentPage}
              pageCount={pageCount}
              totalItems={filteredFaqs.length}
              onPageChange={setCurrentPage}
            />
          )}
        </>
      )}
    </div>
  );
}

export default FaqsManager;