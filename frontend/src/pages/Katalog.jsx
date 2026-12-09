import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Header from "../components/Header.jsx";
import Footer from "../components/Footer.jsx";
import WhatsAppFloatButton from "../components/WhatsAppFloatButton.jsx";
import ProductCard from "../components/ProductCard.jsx";
import Pagination from "../components/Pagination.jsx";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";
const CATEGORIES = ["Semua", "Fresh", "Woody", "Floral", "Oriental"];
const CATALOG_PAGE_SIZE = 8;

function Katalog() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("loading");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("terbaru");
  const [currentPage, setCurrentPage] = useState(1);

  const activeCategory = searchParams.get("kategori") || "Semua";

  useEffect(() => {
    setCurrentPage(1);
  }, [activeCategory, search, sort]);

  useEffect(() => {
    const cari = searchParams.get("cari");
    if (cari !== null) {
      setSearch(cari);
    }
  }, [searchParams]);

  useEffect(() => {
    setStatus("loading");
    const url =
      activeCategory === "Semua"
        ? `${API_BASE_URL}/api/products`
        : `${API_BASE_URL}/api/products?category=${encodeURIComponent(activeCategory)}`;

    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error("Gagal memuat produk");
        return res.json();
      })
      .then((data) => {
        setProducts(Array.isArray(data) ? data : []);
        setStatus("success");
      })
      .catch(() => setStatus("error"));
  }, [activeCategory]);

  const visibleProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    let result = q
      ? products.filter((p) => (p.name || "").toLowerCase().includes(q))
      : [...products];

    if (sort === "terbaru") {
      result.reverse();
    } else if (sort === "harga-rendah") {
      result.sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0));
    } else if (sort === "harga-tinggi") {
      result.sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));
    }

    return result;
  }, [products, search, sort]);

  const pageCount = Math.max(1, Math.ceil(visibleProducts.length / CATALOG_PAGE_SIZE));
  const page = Math.min(currentPage, pageCount);
  const pageProducts = visibleProducts.slice(
    (page - 1) * CATALOG_PAGE_SIZE,
    page * CATALOG_PAGE_SIZE
  );

  function handleCategoryClick(category) {
    if (category === "Semua") {
      setSearchParams({});
      return;
    }
    const isSame = category.toLowerCase() === activeCategory.toLowerCase();
    setSearchParams(isSame ? {} : { kategori: category });
  }

  return (
    <>
      <Header />
      <main>
        <section className="mb-8 bg-sand py-12">
          <div className="container">
            <p className="mb-2 text-[13px] uppercase tracking-widest text-primary">
              Katalog Produk
            </p>
            <h1 className="text-2xl text-ink sm:text-[32px]">Jelajahi Semua Aroma Oase</h1>
          </div>
        </section>

        <section className="container pb-16">
          <div className="mb-7 flex flex-col items-stretch gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const isActive =
                  cat === "Semua"
                    ? !searchParams.get("kategori")
                    : activeCategory.toLowerCase() === cat.toLowerCase();
                return (
                  <button
                    key={cat}
                    type="button"
                    className={`rounded-full border px-[18px] py-2 text-[13px] transition-colors ${
                      isActive
                        ? "border-primary bg-primary text-white"
                        : "border-line bg-[#fffdf8] text-ink hover:border-primary"
                    }`}
                    onClick={() => handleCategoryClick(cat)}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <div className="relative flex items-center">
                <input
                  type="text"
                  placeholder="Cari nama produk..."
                  className="w-full rounded-lg border border-line bg-[#fffdf8] py-2.5 pl-3.5 pr-8 text-[13px] text-ink sm:min-w-[220px]"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                {search && (
                  <button
                    type="button"
                    aria-label="Hapus pencarian"
                    className="absolute right-2.5 text-xs text-muted hover:text-ink"
                    onClick={() => setSearch("")}
                  >
                    ✕
                  </button>
                )}
              </div>
              <select
                className="rounded-lg border border-line bg-[#fffdf8] px-3.5 py-2.5 text-[13px] text-ink"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="terbaru">Terbaru</option>
                <option value="harga-rendah">Harga Terendah</option>
                <option value="harga-tinggi">Harga Tertinggi</option>
              </select>
            </div>
          </div>

          {status === "loading" && <p className="py-6 text-sm text-muted">Memuat produk...</p>}
          {status === "error" && (
            <p className="py-6 text-sm text-muted">
              Produk belum bisa dimuat. Coba lagi sebentar lagi.
            </p>
          )}
          {status === "success" && visibleProducts.length === 0 && (
            <p className="py-6 text-sm text-muted">Tidak ada produk yang cocok dengan pencarianmu.</p>
          )}

          {status === "success" && visibleProducts.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {pageProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
          {status === "success" && (
            <Pagination
              currentPage={page}
              pageCount={pageCount}
              totalItems={visibleProducts.length}
              onPageChange={setCurrentPage}
              pageSize={CATALOG_PAGE_SIZE}
            />
          )}
        </section>
      </main>
      <Footer />
      <WhatsAppFloatButton />
    </>
  );
}

export default Katalog;