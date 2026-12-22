import { createContext, useContext, useEffect, useState, useCallback } from "react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

export const DEFAULT_CONTACT = {
  whatsappNumber: "628995311081",
  whatsappDisplay: "+62 899-5311-081",
  instagramHandle: "@oase_parfume",
  instagramUrl: "https://www.instagram.com/oase_parfume?utm_source=qr&igsh=dmcybW1ocXN6Ymhq",
  email: "oaseparfum24@gmail.com",
  address:
    "Jl. Ciganitri Tengah No.11b, Cipagalo, Kec. Bojongsoang, Kabupaten Bandung, Jawa Barat 40287",
  hoursMonday: "Senin, 08.30 - 21.00 WIB",
  hoursOtherDays: "Selasa - Minggu, 08.00 - 21.00 WIB",
  mapsUrl: "https://maps.app.goo.gl/7qeoPw8fJbEzRMPb8",
  mapEmbedUrl:
    "https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d3960.315132597917!2d107.6419902460632!3d-6.97209868118998!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e68e732b0a7b10d%3A0x28dca7a7ede5c3c7!2sOASE%20PARFUM!5e0!3m2!1sid!2sid!4v1796366216703!5m2!1sid!2sid",
};

const SiteSettingsContext = createContext({
  contact: DEFAULT_CONTACT,
  refreshContact: async () => {},
});

export function normalizeWaNumber(input) {
  const digits = String(input || "").replace(/\D/g, "");
  if (!digits) return DEFAULT_CONTACT.whatsappNumber;
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  return digits;
}

export function buildWaLink(whatsappNumber, message = "") {
  const cleanNumber = normalizeWaNumber(whatsappNumber);
  if (!message) return `https://wa.me/${cleanNumber}`;
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

export function SiteSettingsProvider({ children }) {
  const [contact, setContact] = useState(DEFAULT_CONTACT);

  const refreshContact = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/settings/contact`);
      if (!res.ok) return;
      const data = await res.json();
      if (data && typeof data === "object") {
        const cleaned = Object.fromEntries(
          Object.entries(data).filter(
            ([, v]) => v !== null && v !== undefined && String(v).trim() !== ""
          )
        );
        setContact((prev) => ({ ...DEFAULT_CONTACT, ...prev, ...cleaned }));
      }
    } catch {
      // Gunakan DEFAULT_CONTACT jika API gagal dimuat
    }
  }, []);

  useEffect(() => {
    refreshContact();
  }, [refreshContact]);

  return (
    <SiteSettingsContext.Provider value={{ contact, refreshContact }}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}