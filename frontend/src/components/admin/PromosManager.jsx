import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import { adminFetch } from "../../utils/adminApi.js";
import AdminPagination, { ADMIN_PAGE_SIZE } from "./AdminPagination.jsx";
import DeleteConfirmationCard from "./DeleteConfirmationCard.jsx";

const EMPTY_FORM = {
  title: "",
  description: "",
  code: "",
  validUntil: "",
  terms: "",
  active: true,
};

function PromosManager() {
  const { token, logout } = useAuth();
  const [promos, setPromos] = useState([]);
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  function loadPromos() {
    setCurrentPage(1);
    setStatus("loading");
    adminFetch("/api/promos?all=true", token)
      .then((data) => {
        setPromos(Array.isArray(data) ? data : []);
        setStatus("success");
      })
      .catch((err) => {
        if (err.message.includes("Sesi login")) logout();
        setStatus("error");
      });
  }

  const searchTerm = search.trim().toLowerCase();
  const filteredPromos = promos.filter((promo) =>
    [
      promo.title,
      promo.code,
      promo.description,
      promo.validUntil,
      promo.active ? "Aktif" : "Nonaktif",
      ...(Array.isArray(promo.terms) ? promo.terms : []),
    ].some((value) => String(value ?? "").toLowerCase().includes(searchTerm))
  );
  const orderedPromos =
    sortOrder === "newest" ? [...filteredPromos].reverse() : filteredPromos;
  const pageCount = Math.max(1, Math.ceil(orderedPromos.length / ADMIN_PAGE_SIZE));
  const visiblePromos = orderedPromos.slice(
    (currentPage - 1) * ADMIN_PAGE_SIZE,
    currentPage * ADMIN_PAGE_SIZE
  );

  useEffect(() => {
    loadPromos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function openAddForm() {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setFormOpen(true);
    setError("");
  }

  function openEditForm(promo) {
    setForm({
      title: promo.title || "",
      description: promo.description || "",
      code: (promo.code || "").toUpperCase(),
      validUntil: promo.validUntil ? promo.validUntil.slice(0, 10) : "",
      terms: Array.isArray(promo.terms) ? promo.terms.join("\n") : "",
      active: Boolean(promo.active),
    });
    setEditingId(promo.id);
    setFormOpen(true);
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (saving) return;

    const cleanTitle = form.title.trim();
    const cleanCode = form.code.trim().toUpperCase();

    if (!cleanTitle || !cleanCode) {
      setError("Judul promo dan kode promo wajib diisi.");
      return;
    }

    setSaving(true);
    setError("");

    const payload = {
      title: cleanTitle,
      description: form.description.trim(),
      code: cleanCode,
      validUntil: form.validUntil || null,
      terms: form.terms
        .split("\n")
        .map((t) => t.trim())
        .filter(Boolean),
      active: form.active,
    };

    try {
      if (editingId) {
        await adminFetch(`/api/promos/${editingId}`, token, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await adminFetch(`/api/promos`, token, {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      setFormOpen(false);
      loadPromos();
    } catch (err) {
      if (err.message.includes("Sesi login")) logout();
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await adminFetch(`/api/promos/${deleteTarget.id}`, token, { method: "DELETE" });
      setDeleteTarget(null);
      loadPromos();
    } catch (err) {
      if (err.message.includes("Sesi login")) logout();
      setDeleteError(err.message || "Gagal menghapus promo.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xl">Kelola Promo</h2>
        <button className="btn btn-primary" onClick={openAddForm}>
          + Tambah Promo
        </button>
      </div>

      {deleteTarget && (
        <DeleteConfirmationCard
          itemLabel={`promo "${deleteTarget.title}"`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          isDeleting={deleting}
          error={deleteError}
        />
      )}

      {status === "loading" && <p className="text-sm text-muted">Memuat promo...</p>}
      {status === "error" && <p className="text-sm text-muted">Gagal memuat promo.</p>}

      {status === "success" && (
        <>
          <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:justify-end">
            <input
              type="search"
              aria-label="Cari promo"
              placeholder="Cari judul, kode, deskripsi..."
              className="field-input w-full sm:max-w-sm"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
            />
            <select
              aria-label="Urutkan promo"
              className="field-input w-full sm:w-36"
              value={sortOrder}
              onChange={(e) => {
                setSortOrder(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="newest">Terbaru</option>
              <option value="oldest">Terlama</option>
            </select>
          </div>
          <div className="overflow-x-auto rounded-lg border border-line bg-[#fffdf8]">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                <th className="border-b border-line bg-sand px-4 py-3 text-left text-xs uppercase tracking-wide text-muted">
                  Judul
                </th>
                <th className="border-b border-line bg-sand px-4 py-3 text-left text-xs uppercase tracking-wide text-muted">
                  Kode
                </th>
                <th className="border-b border-line bg-sand px-4 py-3 text-left text-xs uppercase tracking-wide text-muted">
                  Berlaku Sampai
                </th>
                <th className="border-b border-line bg-sand px-4 py-3 text-left text-xs uppercase tracking-wide text-muted">
                  Status
                </th>
                <th className="border-b border-line bg-sand px-4 py-3 text-right text-xs uppercase tracking-wide text-muted">
                  Aksi
                </th>
                </tr>
              </thead>
              <tbody>
                {visiblePromos.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-4 py-6 text-center text-sm text-muted">
                      {searchTerm
                        ? "Tidak ada promo yang cocok dengan pencarian."
                        : "Belum ada data promo."}
                    </td>
                  </tr>
                ) : visiblePromos.map((p) => (
                  <tr key={p.id}>
                  <td className="border-b border-line px-4 py-3 text-sm">{p.title}</td>
                  <td className="border-b border-line px-4 py-3 text-sm font-medium">{p.code}</td>
                  <td className="border-b border-line px-4 py-3 text-sm">
                    {p.validUntil || "-"}
                  </td>
                  <td className="border-b border-line px-4 py-3 text-sm">
                    {p.active ? "Aktif" : "Nonaktif"}
                  </td>
                  <td className="border-b border-line px-4 py-3">
                    <div className="flex min-w-[160px] justify-end gap-2 whitespace-nowrap">
                    <button
                      type="button"
                      className="btn btn-outline min-w-[72px] justify-center px-3 py-1.5 text-xs"
                      onClick={() => openEditForm(p)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="inline-flex min-w-[72px] items-center justify-center rounded-lg border-[1.5px] border-red-700 px-3 py-1.5 text-xs font-medium text-red-700 transition-colors hover:bg-red-700 hover:text-white"
                      onClick={() => {
                        setDeleteTarget({ id: p.id, title: p.title });
                        setDeleteError("");
                      }}
                    >
                      Hapus
                    </button>
                    </div>
                  </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      {status === "success" && (
        <AdminPagination
          currentPage={currentPage}
          pageCount={pageCount}
          totalItems={orderedPromos.length}
          onPageChange={setCurrentPage}
        />
      )}

      {formOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-[#1a120c]/60 px-5 py-10"
          onClick={() => setFormOpen(false)}
        >
          <form
            className="flex w-full max-w-[520px] flex-col gap-3.5 rounded-xl bg-[#fffdf8] p-7"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSubmit}
          >
            <h3 className="mb-1 text-xl">{editingId ? "Edit Promo" : "Tambah Promo"}</h3>

            <label className="field-label">
              Judul Promo
              <input
                className="field-input"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </label>

            <label className="field-label">
              Deskripsi
              <textarea
                className="field-input resize-y"
                rows="3"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </label>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <label className="field-label">
                Kode Promo
                <input
                  className="field-input uppercase"
                  value={form.code}
                  onChange={(e) =>
                    setForm({ ...form, code: e.target.value.toUpperCase() })
                  }
                  placeholder="OASE15"
                  required
                />
              </label>
              <label className="field-label">
                Berlaku Sampai
                <input
                  type="date"
                  className="field-input"
                  value={form.validUntil}
                  onChange={(e) => setForm({ ...form, validUntil: e.target.value })}
                />
              </label>
            </div>

            <label className="field-label">
              Syarat & Ketentuan (satu baris = satu poin)
              <textarea
                className="field-input resize-y"
                rows="4"
                value={form.terms}
                onChange={(e) => setForm({ ...form, terms: e.target.value })}
                placeholder={"Berlaku untuk semua varian\nTidak dapat digabung promo lain"}
              />
            </label>

            <label className="field-label !flex-row items-center !gap-2">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm({ ...form, active: e.target.checked })}
              />
              Aktifkan promo ini (tampil di halaman Promo & Home)
            </label>

            {error && <p className="text-[13px] text-red-700">{error}</p>}

            <div className="mt-2 flex justify-end gap-2.5">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setFormOpen(false)}
              >
                Batal
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default PromosManager;