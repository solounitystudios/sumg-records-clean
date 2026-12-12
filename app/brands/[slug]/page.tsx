import { notFound } from "next/navigation";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { BrandHero } from "@/components/brand-themes/BrandHero";
import { getAllBrands, getBrandBySlug } from "@/lib/cms";
import { getBrandTheme } from "@/lib/brands";
import Link from "next/link";

interface Props { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return (await getAllBrands()).map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const brand = await getBrandBySlug(slug);
  if (!brand) return { title: "Brand Not Found" };
  const rawDesc = brand.descriptor || brand.tagline
    ? `${brand.descriptor ?? brand.tagline}`
    : `${brand.name} — a SUMG Records brand world.`;
  const desc = rawDesc.length > 160 ? `${rawDesc.slice(0, 160)}…` : rawDesc;
  return {
    alternates: { canonical: `/brands/${brand.slug}` },
    title: brand.name,
    description: desc,
    openGraph: {
      url: `/brands/${brand.slug}`,
      title: `${brand.name} — SUMG Records`,
      description: desc,
    },
  };
}

export default async function BrandPage({ params }: Props) {
  const { slug } = await params;
  const [brand, allBrands] = await Promise.all([
    getBrandBySlug(slug),
    getAllBrands(),
  ]);
  if (!brand) notFound();

  const theme = getBrandTheme(slug);

  return (
    <div className={theme.backgroundStyle} style={{ minHeight: "100vh" }}>
      <Navbar />

      {/* Brand hero — fully distinct per brand */}
      <BrandHero brand={{...brand,heroHeadline:brand.name,campaignStatus:undefined,collectionName:undefined}} theme={theme} />

      {/* Brand body — also themed */}
      <section className={`py-24 border-t ${theme.borderStyle}`}>
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">

            {/* Left: info */}
            <div>
              <p className="text-[9px] tracking-[0.4em] uppercase mb-4" style={{ color: theme.accentColorHex, opacity: 0.6 }}>
                {brand.category}
              </p>
              <h2 className={`text-3xl mb-4 ${theme.headingClassName}`}>About</h2>
              <p className={theme.bodyClassName}>{brand.longDescription ?? brand.descriptor}</p>
              {brand.manifesto && (
                <blockquote className={`mt-6 pl-4 border-l-2 ${theme.bodyClassName} italic`}
                  style={{ borderColor: theme.accentColorHex, opacity: 0.7 }}>
                  {brand.manifesto}
                </blockquote>
              )}
            </div>

            {/* Right: tagline + campaign status + collection */}
            <div className="lg:col-span-2 flex flex-col justify-between gap-12">
              <div className={`p-8 ${theme.surfaceClassName}`}>
                <p className="text-[9px] tracking-[0.4em] uppercase mb-3" style={{ color: theme.accentColorHex, opacity: 0.5 }}>
                  Identity
                </p>
                <p className={`text-2xl ${theme.headingClassName}`}>&ldquo;{brand.tagline}&rdquo;</p>
              </div>
              <div><Link href="/contact" className={theme.buttonVariant}>Enquire</Link></div>
            </div>
          </div>
        </div>
      </section>

      {/* No verified commerce launch. */}
      <section className="mx-auto max-w-7xl px-6 py-8">
        <p>Brand concept. No product launch or online checkout is confirmed.</p>
        <Link className="underline" href="/brands">Explore SUMG brand worlds</Link>
      </section>

      {/* Brand navigation to other brands */}
      <section className={`py-12 border-t ${theme.borderStyle}`}>
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <p className="text-[9px] tracking-[0.4em] uppercase mb-6" style={{ color: theme.accentColorHex, opacity: 0.4 }}>Other Worlds</p>
          <div className="flex flex-wrap gap-4">
            {allBrands.filter((b) => b.slug !== slug && b.isActive).map((b) => (
              <a
                key={b.id}
                href={`/brands/${b.slug}`}
                className="text-[10px] tracking-[0.2em] uppercase transition-all duration-300 hover:opacity-90"
                style={{ color: theme.accentColorHex, opacity: 0.4 }}
              >
                {b.name}
              </a>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
