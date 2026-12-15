import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { BrandCard } from "@/components/cards/BrandCard";
import { getAllBrands } from "@/lib/cms";

export const metadata = {
  alternates: { canonical: "/brands" },
  title: "Brand Worlds",
  description:
    "Discover the active brand worlds of SUMG Records — spanning fashion, lifestyle, sound, visual arts, and publishing.",
  openGraph: {
    url: "/brands",
    title: "Brand Worlds — SUMG Records",
    description:
      "Discover the active brand worlds of SUMG Records — spanning fashion, lifestyle, sound, visual arts, and publishing.",
  },
};

export default async function BrandsPage() {
  const brands = await getAllBrands();
  return (
    <>
      <Navbar />
      <main>
        <section className="pt-28 pb-10 border-b border-[#6c5139] bg-[#201710]">
          <div className="max-w-7xl mx-auto px-6 lg:px-10">
            <p className="text-[10px] tracking-[0.35em] uppercase text-white/75 mb-3">The Ecosystem</p>
            <h1 className="text-5xl md:text-7xl font-black tracking-tight text-white leading-none">Brand Worlds</h1>
          </div>
        </section>
        <section className="py-12 max-w-7xl mx-auto px-6 lg:px-10">
          {brands.length === 0 && (
            <p className="text-white/70 text-sm">No brand pages are open right now.</p>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {brands.map((brand) => (
              <a key={brand.id} href={`/brands/${brand.slug}`} className="sumg-site-focus block overflow-hidden rounded-xl border border-white/20 bg-[#191511]">
                <BrandCard brand={brand} />
              </a>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
