import Header from "../components/Header.jsx";
import Footer from "../components/Footer.jsx";
import WhatsAppFloatButton from "../components/WhatsAppFloatButton.jsx";
import { useSiteSettings, buildWaLink } from "../context/SiteSettingsContext.jsx";

function Kontak() {
  const { contact } = useSiteSettings();

  return (
    <>
      <Header />
      <main>
        <section className="mb-8 bg-sand py-8 sm:py-12">
          <div className="container">
            <p className="mb-2 text-[13px] uppercase tracking-widest text-primary">Kontak</p>
            <h1 className="text-2xl text-ink sm:text-[32px]">Ada Pertanyaan? Hubungi Kami</h1>
          </div>
        </section>

        <section className="container grid grid-cols-1 gap-8 pb-16 md:grid-cols-2 md:gap-12">
          <div className="flex flex-col gap-[18px]">
            <div>
              <p className="mb-1 text-xs uppercase tracking-wide text-muted">WhatsApp</p>
              <a
                href={buildWaLink(contact.whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[15px] text-ink transition-colors hover:text-primary"
              >
                {contact.whatsappDisplay}
              </a>
            </div>
            <div>
              <p className="mb-1 text-xs uppercase tracking-wide text-muted">Instagram</p>
              <a
                href={contact.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[15px] text-ink transition-colors hover:text-primary"
              >
                {contact.instagramHandle}
              </a>
            </div>
            <div>
              <p className="mb-1 text-xs uppercase tracking-wide text-muted">Email</p>
              <a
                href={`mailto:${contact.email}`}
                className="text-[15px] text-ink transition-colors hover:text-primary"
              >
                {contact.email}
              </a>
            </div>
            <div>
              <p className="mb-1 text-xs uppercase tracking-wide text-muted">Jam Operasional</p>
              <p className="text-[15px] text-ink">{contact.hoursMonday}</p>
              <p className="text-[15px] text-ink">{contact.hoursOtherDays}</p>
            </div>
            <div>
              <p className="mb-1 text-xs uppercase tracking-wide text-muted">Alamat Toko</p>
              <p className="text-[15px] text-ink">{contact.address}</p>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <iframe
              className="min-h-[320px] w-full rounded-xl border border-line"
              title="Lokasi Toko Oase Perfume"
              src={contact.mapEmbedUrl}
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
              style={{ border: 0 }}
            />
            <a
              href={contact.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline self-start"
            >
              Buka di Google Maps
            </a>
          </div>
        </section>
      </main>
      <Footer />
      <WhatsAppFloatButton />
    </>
  );
}

export default Kontak;