import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Header from "../components/Header.jsx";
import Footer from "../components/Footer.jsx";
import WhatsAppFloatButton from "../components/WhatsAppFloatButton.jsx";
import { DEFAULT_HOW_TO_ORDER } from "../utils/defaultHowToOrder.js";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

function CaraPemesanan() {
  const [steps, setSteps] = useState(DEFAULT_HOW_TO_ORDER);

  useEffect(() => {
    let isMounted = true;

    fetch(`${API_BASE_URL}/api/settings/how-to-order`)
      .then((res) => {
        if (!res.ok) throw new Error("Gagal memuat cara pemesanan.");
        return res.json();
      })
      .then((data) => {
        if (!isMounted) return;
        setSteps(Array.isArray(data) && data.length > 0 ? data : DEFAULT_HOW_TO_ORDER);
      })
      .catch(() => {
        if (isMounted) setSteps(DEFAULT_HOW_TO_ORDER);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <>
      <Header />
      <main>
        <section className="mb-8 bg-sand py-8 sm:py-12">
          <div className="container">
            <p className="mb-2 text-[13px] uppercase tracking-widest text-primary">
              Cara Pemesanan
            </p>
            <h1 className="text-2xl text-ink sm:text-[32px]">Mudah, Cuma {steps.length} Langkah</h1>
          </div>
        </section>

        <section className="container max-w-[720px] pb-16">
          <div className="mb-10 flex flex-col gap-7">
            {steps.map((step, index) => (
              <div key={`${step.number}-${index}`} className="flex gap-5">
                <span className="w-[50px] flex-shrink-0 font-heading text-[28px] text-primary">
                  {step.number}
                </span>
                <div>
                  <h2 className="mb-1.5 text-lg text-ink">{step.title}</h2>
                  <p className="text-sm leading-[1.7] text-muted">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col items-start gap-4 rounded-xl bg-sand p-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[15px] text-ink">Sudah tahu mau pesan apa?</p>
            <Link to="/katalog" className="btn btn-primary">
              Mulai Belanja
            </Link>
          </div>
        </section>
      </main>
      <Footer />
      <WhatsAppFloatButton />
    </>
  );
}

export default CaraPemesanan;
