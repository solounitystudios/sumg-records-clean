import { BobReleaseSpotlight } from "@/components/site/BobReleaseSpotlight";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { ReleaseCard } from "@/components/cards/ReleaseCard";
import { getPublishedReleases } from "@/lib/cms";
import Link from "next/link";
import { ReleaseFilters } from "@/components/catalog/ReleaseFilters";
import { releaseBrowse, type ReleaseSearch } from "@/components/catalog/release-browse";

export const metadata = {
  alternates: { canonical: "/releases" },
  title: "Releases",
  description:
    "Browse the full SUMG Records catalogue — singles, EPs, albums, and projects from our independent artist roster.",
  openGraph: {
    url: "/releases",
    title: "Releases — SUMG Records",
    description:
      "Browse the full SUMG Records catalogue — singles, EPs, albums, and projects from our independent artist roster.",
  },
};

export default async function ReleasesPage({ searchParams }: { searchParams: Promise<ReleaseSearch> }) {
  const browse = releaseBrowse(await getPublishedReleases(), await searchParams);
  return (
    <>
      <Navbar />
      <main>
        {/* Page hero */}
        <section className="sumg-editorial-header relative pt-36 pb-20 border-b border-white/5 overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-end pr-10 select-none pointer-events-none overflow-hidden">
            <span className="text-[18vw] font-black text-white/[0.018] tracking-tighter leading-none">
              CATALOGUE
            </span>
          </div>
          <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-10">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-[10px] tracking-[0.35em] uppercase text-white/25 mb-3">
                  Catalogue
                </p>
                <h1 className="text-5xl md:text-7xl font-black tracking-tight text-white leading-none">
                  Releases
                </h1>
              </div>
              <p className="hidden md:block text-xs text-white/25 max-w-[200px] text-right leading-relaxed">
                Find an album or single by artist, title, or format.
              </p>
            </div>
          </div>
        </section>

        {!browse.filtered && <BobReleaseSpotlight />}

        <section className="sumg-catalogue mx-auto max-w-7xl px-6 py-12 lg:px-10" aria-labelledby="browse-releases">
          <h2 id="browse-releases" className="mb-5 text-2xl font-bold">Browse the catalogue</h2>
          <ReleaseFilters browse={browse} />
          {browse.filtered && browse.spotlightMatches && !browse.results.some(r=>r.slug==="bob-beauty-over-brains") && <BobReleaseSpotlight />}
          <p className="mb-4 text-sm text-white/75">{browse.results.length} {browse.results.length === 1 ? "catalogue release" : "catalogue releases"}{browse.filtered && browse.spotlightMatches && !browse.results.some(r=>r.slug==="bob-beauty-over-brains") ? " and 1 featured release" : ""} shown</p>
          {browse.results.length === 0 && !(browse.filtered && browse.spotlightMatches && !browse.results.some(r=>r.slug==="bob-beauty-over-brains")) && <p className="text-white/75">No catalogue releases match. Try a different search or clear the filters.</p>}
          <div className="grid grid-cols-2 items-stretch gap-3 md:grid-cols-3 lg:grid-cols-4">
            {browse.results.map((release) => (
              <Link key={release.id} href={`/releases/${release.slug}`} className="block rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300">
                <ReleaseCard release={release} />
              </Link>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
