import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import TestimonialAvatar from "./TestimonialAvatar.jsx";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";
const TESTIMONIAL_COPIES = 5;

function TestimonialSection() {
  const [testimonials, setTestimonials] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const draggingRef = useRef(false);
  const pausedRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartScrollRef = useRef(0);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/testimonials`)
      .then((res) => {
        if (!res.ok) throw new Error("Gagal memuat testimoni");
        return res.json();
      })
      .then((data) => {
        setTestimonials(Array.isArray(data) ? data : []);
      })
      .catch(() => setTestimonials([]));
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return undefined;

    let frameId;
    let previousTimestamp;
    const animate = (timestamp) => {
      if (previousTimestamp !== undefined && !draggingRef.current && !pausedRef.current) {
        const cycleWidth = track.scrollWidth / TESTIMONIAL_COPIES;
        if (cycleWidth > 0) {
          const nextScroll = viewport.scrollLeft + ((timestamp - previousTimestamp) * 45) / 1000;
          viewport.scrollLeft = nextScroll >= cycleWidth ? nextScroll - cycleWidth : nextScroll;
        }
      }

      previousTimestamp = timestamp;
      frameId = window.requestAnimationFrame(animate);
    };

    frameId = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(frameId);
  }, [testimonials]);

  if (testimonials.length === 0) return null;

  const latestTestimonials = [...testimonials]
    .sort((a, b) => Number(b.id) - Number(a.id))
    .slice(0, 5);

  return (
    <section className="container mb-10 rounded-xl bg-sand px-4 py-10 sm:mb-14 sm:px-6 sm:py-14">
      <div className="mb-6 flex flex-col items-center justify-between gap-2 sm:flex-row">
        <h2 className="text-2xl">Apa Kata Mereka</h2>
        <Link to="/testimoni" className="text-sm text-primary hover:underline">
          Lihat semua testimoni →
        </Link>
      </div>
      <div
        ref={viewportRef}
        className={`testimonial-carousel select-none overflow-x-auto py-3 ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
        role="region"
        aria-roledescription="carousel"
        aria-label="Testimoni pelanggan, geser untuk melihat"
        tabIndex={0}
        onTouchStart={() => {
          pausedRef.current = true;
        }}
        onTouchEnd={() => {
          pausedRef.current = false;
        }}
        onTouchCancel={() => {
          pausedRef.current = false;
        }}
        onPointerDown={(event) => {
          if (event.pointerType !== "mouse" || event.button !== 0) return;
          draggingRef.current = true;
          dragStartXRef.current = event.clientX;
          dragStartScrollRef.current = viewportRef.current.scrollLeft;
          event.currentTarget.setPointerCapture(event.pointerId);
          setIsDragging(true);
        }}
        onPointerMove={(event) => {
          if (!draggingRef.current) return;
          const track = trackRef.current;
          const viewport = viewportRef.current;
          const cycleWidth = track.scrollWidth / TESTIMONIAL_COPIES;
          if (!cycleWidth) return;

          const draggedScroll =
            dragStartScrollRef.current - (event.clientX - dragStartXRef.current);
          viewport.scrollLeft = ((draggedScroll % cycleWidth) + cycleWidth) % cycleWidth;
        }}
        onPointerUp={() => {
          draggingRef.current = false;
          setIsDragging(false);
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
          setIsDragging(false);
        }}
        onDragStart={(event) => {
          event.preventDefault();
        }}
      >
        <div ref={trackRef} className="testimonial-track flex items-stretch">
          {Array.from({ length: TESTIMONIAL_COPIES }, (_, copyIndex) => (
            <div
              key={`testimonial-copy-${copyIndex}`}
              className="flex shrink-0 items-stretch gap-4 pr-4"
              aria-hidden={copyIndex > 0}
            >
              {latestTestimonials.map((t, index) => (
                <div
                  key={`${copyIndex}-${t.id}`}
                  className="testimonial-card w-[82vw] max-w-[320px] shrink-0"
                  style={{ animationDelay: `${index * 0.35}s` }}
                >
                  <div className="mb-3 flex items-center gap-2.5">
                    <TestimonialAvatar name={t.name} photo={t.photo} />
                    <div>
                      <p className="text-sm font-semibold text-ink">{t.name}</p>
                      <p className="mt-0.5 text-[13px] text-gold">
                        {"★".repeat(Math.max(1, Math.min(5, Number(t.rating) || 5)))}
                      </p>
                    </div>
                  </div>
                  <p className="mb-2.5 text-sm text-ink">"{t.review}"</p>
                  <p className="text-xs text-muted">{t.product}</p>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default TestimonialSection;