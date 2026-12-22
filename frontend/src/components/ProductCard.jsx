import { Link } from "react-router-dom";
import { resolveImageUrl } from "../utils/resolveImageUrl.js";
import { useSiteSettings, buildWaLink } from "../context/SiteSettingsContext.jsx";

const CATEGORY_FALLBACK = {
  woody: {
    notesSummary: "Woody & Balsamic: Cedar & Patchouli",
    character: "Aroma kayu hangat dan elegan yang memberi kesan tegas namun tetap berkelas.",
  },
  floral: {
    notesSummary: "Sweet Floral & Fruity: Jasmine & Mandarin",
    character: "Perpaduan bunga lembut dan sentuhan manis segar yang feminin serta menawan.",
  },
  fresh: {
    notesSummary: "Citrus & Aquatic: Bergamot & Sea Breeze",
    character: "Aroma segar dan bersih yang ringan dipakai sepanjang aktivitas harian.",
  },
  oriental: {
    notesSummary: "Warm Spicy & Gourmand: Vanilla & Amber",
    character: "Perpaduan manis hangat dan rempah lembut yang mewah dan tahan lama.",
  },
};

function formatPrice(price) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(Number(price) || 0);
}

function getCategoryFallback(category) {
  const key = (category || "").trim().toLowerCase();
  return (
    CATEGORY_FALLBACK[key] || {
      notesSummary: `${category || "Signature"} Series: Racikan Pilihan Oase`,
      character: "Racikan aroma pilihan Oase Perfume yang nyaman dipakai sehari-hari.",
    }
  );
}

function getNotesSummary(product) {
  const top = Array.isArray(product.notes?.top) ? product.notes.top : [];
  const middle = Array.isArray(product.notes?.middle) ? product.notes.middle : [];
  const base = Array.isArray(product.notes?.base) ? product.notes.base : [];

  const highlighted = [...base.slice(0, 2), ...middle.slice(0, 1), ...top.slice(0, 1)]
    .map((n) => String(n).trim())
    .filter(Boolean)
    .slice(0, 2);

  if (highlighted.length > 0) {
    return `${product.category || "Signature"} Notes: ${highlighted.join(" & ")}`;
  }

  return getCategoryFallback(product.category).notesSummary;
}

function getDisplayCharacter(product) {
  const trimmed = (product.character || "").trim();
  if (!trimmed || trimmed.toLowerCase().includes("perlu dilengkapi")) {
    return getCategoryFallback(product.category).character;
  }
  return trimmed;
}

function ProductCard({ product }) {
  const { contact } = useSiteSettings();
  const waMessage =
    `Halo Oase Perfume, saya tertarik dengan produk "${product.name}". Bisa dibantu info lebih lanjut?`
  const waLink = buildWaLink(contact.whatsappNumber, waMessage);
  const photoUrl = resolveImageUrl(product.image);
  const primarySize =
    Array.isArray(product.sizes) && product.sizes.length > 0
      ? String(product.sizes[0]).toUpperCase()
      : "30ML";
  const seriesLabel = `${(product.category || "SIGNATURE").toUpperCase()} • ${primarySize}`;

  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-line bg-[#fffdf8] transition-shadow duration-200 hover:shadow-md sm:rounded-xl">
      {/* Area Foto Rasio 4:5 Utuh */}
      <Link
        to={`/produk/${product.id}`}
        className="relative block aspect-[4/5] w-full overflow-hidden bg-sand"
      >
        {photoUrl ? (
          <img
            src={photoUrl}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1 px-2 text-center text-muted">
            <span className="font-heading text-[11px] tracking-widest text-primary/80 sm:text-sm">
              OASE PERFUME
            </span>
            <span className="text-[10px] sm:text-xs">Foto produk</span>
          </div>
        )}

        {/* Badge Kategori */}
        {product.category && (
          <span className="absolute left-2 top-2 rounded-full bg-dark/90 px-2 py-0.5 text-[10px] font-medium tracking-wide text-white sm:left-3 sm:top-3 sm:px-2.5 sm:text-[11px]">
            {product.category}
          </span>
        )}

        {/* Strip Keterangan Seri & Ukuran di Bawah Gambar */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/45 to-transparent px-2 pb-1.5 pt-5 sm:px-3 sm:pb-2.5 sm:pt-6">
          <p className="truncate text-[9px] font-medium uppercase tracking-wider text-white/95 sm:text-[10px] sm:tracking-widest">
            {seriesLabel}
          </p>
        </div>
      </Link>

      {/* Konten Kartu */}
      <div className="flex flex-1 flex-col p-2.5 sm:p-4">
        <p className="mb-0.5 line-clamp-1 text-[10px] font-medium text-muted sm:mb-1 sm:text-[11.5px]">
          {getNotesSummary(product)}
        </p>

        <Link to={`/produk/${product.id}`} className="hover:text-primary">
          <h3 className="line-clamp-1 text-[13.5px] font-semibold leading-snug text-ink sm:line-clamp-none sm:text-[17px]">
            {product.name}
          </h3>
        </Link>

        <p className="mt-0.5 text-[13px] font-bold text-primary sm:mt-1 sm:text-base">
          {formatPrice(product.price)}
        </p>

        <p className="mb-2.5 mt-1 line-clamp-2 text-[11px] leading-snug text-muted sm:mb-4 sm:min-h-[38px] sm:text-[13px] sm:leading-relaxed">
          {getDisplayCharacter(product)}
        </p>

        <div className="mt-auto flex flex-col gap-1.5 sm:flex-row sm:gap-2">
          <Link
            to={`/produk/${product.id}`}
            className="btn btn-outline flex-1 justify-center px-2 py-1.5 text-[11px] sm:px-3 sm:py-2 sm:text-[13px]"
          >
            Lihat detail
          </Link>
          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-whatsapp flex-1 justify-center px-2 py-1.5 text-[11px] sm:px-3 sm:py-2 sm:text-[13px]"
          >
            Pesan WA
          </a>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;