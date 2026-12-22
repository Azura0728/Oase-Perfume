import { useSiteSettings, buildWaLink } from "../context/SiteSettingsContext.jsx";

function WhatsAppFloatButton() {
  const { contact } = useSiteSettings();
  const waMessage =
    "Halo Oase Perfume, saya ingin bertanya-tanya tentang produk kalian."

  return (
    <a
      href={buildWaLink(contact.whatsappNumber, waMessage)}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-center bg-whatsapp px-4 py-3.5 text-sm font-medium text-white sm:hidden"
    >
      Pesan via WhatsApp
    </a>
  );
}

export default WhatsAppFloatButton;
