import { Link } from "react-router-dom";
import { useSiteSettings, buildWaLink } from "../context/SiteSettingsContext.jsx";

const linkClass = "block py-1 text-sm opacity-90 hover:opacity-100 hover:text-accent";

function Footer() {
  const { contact } = useSiteSettings();

  return (
    <footer className="mt-10 border-t border-neutral-800 bg-dark pt-12 pb-20 text-white sm:pb-6">
      <div className="container grid grid-cols-1 gap-6 md:grid-cols-[2fr_1fr_1fr] md:gap-8">
        <div>
          <p className="mb-2 font-heading text-xl">Oase Perfume</p>
          <p className="max-w-[320px] text-[13px] opacity-75">
            Brand parfum lokal yang membantu kamu menemukan aroma sesuai
            karakter dan gaya hidupmu.
          </p>
          <p className="mt-3 max-w-[340px] text-xs opacity-70">
            {contact.hoursMonday} · {contact.hoursOtherDays}
          </p>
        </div>

        <div>
          <p className="mb-3 text-[13px] uppercase tracking-wide opacity-60">Navigasi</p>

          <Link to="/katalog" className={linkClass}>
            Katalog Produk
          </Link>
          <Link to="/cara-pemesanan" className={linkClass}>
            Cara Pemesanan
          </Link>
          <Link to="/faq" className={linkClass}>
            FAQ
          </Link>
        </div>

        <div>
          <p className="mb-3 text-[13px] uppercase tracking-wide opacity-60">Kontak</p>
          <a
            href={buildWaLink(contact.whatsappNumber)}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
          >
            WhatsApp
          </a>
          <a
            href={contact.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
          >
            {contact.instagramHandle}
          </a>
          <a href={`mailto:${contact.email}`} className={linkClass}>
            {contact.email}
          </a>
        </div>
      </div>

      <p className="mt-8 text-center text-xs opacity-60">
        © {new Date().getFullYear()} Oase Perfume. Seluruh hak cipta dilindungi.
        {" · "}
        <Link to="/admin/login" className="opacity-70 hover:opacity-100 hover:text-accent">
          Admin
        </Link>
      </p>
    </footer>
  );
}

export default Footer;