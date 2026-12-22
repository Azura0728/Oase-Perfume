import { useEffect } from "react";

function DeleteConfirmationCard({
  itemLabel,
  onConfirm,
  onCancel,
  isDeleting,
  error,
}) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <div
      role="alertdialog"
      aria-labelledby="delete-confirmation-title"
      className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-4"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 id="delete-confirmation-title" className="font-semibold text-ink">
            Konfirmasi Hapus
          </h3>
          <p className="mt-1 text-sm text-ink">
            Yakin ingin menghapus <strong>{itemLabel}</strong>? Tindakan ini tidak bisa
            dibatalkan.
          </p>
          {error && (
            <p role="alert" className="mt-2 text-sm text-red-700">
              {error}
            </p>
          )}
        </div>
        <div className="flex flex-shrink-0 gap-2">
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="btn btn-outline border-red-200 px-3 py-1.5 text-xs text-red-600 hover:bg-red-50 disabled:opacity-60"
          >
            {isDeleting ? "Menghapus..." : "Ya, hapus"}
          </button>
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            className="btn btn-outline px-3 py-1.5 text-xs disabled:opacity-60"
          >
            Tidak
          </button>
        </div>
      </div>
    </div>
  );
}

export default DeleteConfirmationCard;
