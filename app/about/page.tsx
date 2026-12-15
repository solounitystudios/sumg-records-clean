import Link from "next/link";
import { getAllArtists, getPublishedReleases } from "@/lib/cms";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";

export const metadata = {
  alternates: { canonical: "/about" },
  title: "About",
  description: "About SUMG Records, an independent label. Learn how we present artists, releases, and production credits.",
  openGraph: { title: "About — SUMG Records", description: "An independent record label, with production credits documented release by release." },
};

export default async function AboutPage() {
  const [artists,releases]=await Promise.all([getAllArtists(),getPublishedReleases()]);
  const albums=releases.filter(r=>r.type==='Album').length;
  return <>
    <Navbar />
    <main>
      <section className="sumg-editorial-header relative border-b border-[#68503a] px-6 pb-14 pt-28 sm:pt-36">
        <div className="mx-auto max-w-6xl">
          <p className="mb-4 text-xs font-bold uppercase tracking-[.16em] text-[#e2b787]">About the label</p>
          <h1 className="mb-5 text-5xl font-black tracking-tight text-[#fff0de] sm:text-7xl">SUMG Records</h1>
          <p className="max-w-2xl text-lg leading-relaxed text-[#f0dfcc]">An independent record label. Explore the roster, hear the releases, and see the credits behind the music.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href="/artists" className="sumg-site-focus inline-flex min-h-11 items-center border border-[#c9a47a] bg-[#f3d8b0] px-4 text-sm font-bold text-[#211410]">Artists</a>
            <a href="/releases" className="sumg-site-focus inline-flex min-h-11 items-center px-3 text-sm font-semibold text-[#f3d8b0] underline underline-offset-4">Browse releases</a>
          </div>
        </div>
      </section>
      <section aria-label="Label catalog" className="mx-auto max-w-6xl px-6 pt-10"><dl className="grid grid-cols-3 gap-3">{[[artists.length,"Public artists"],[releases.length,"Catalog releases"],[albums,"Albums"]].map(([value,label])=><div key={label} className="rounded-lg border border-[#68503a] bg-[#181311] p-4 sm:p-6"><dt className="text-xs font-semibold text-[#e7c3a2] sm:text-sm">{label}</dt><dd className="mt-2 text-3xl font-black text-[#fff0de] sm:text-5xl">{value}</dd></div>)}</dl></section>
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-12 md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <section id="studio-approach" className="scroll-mt-24 border-t border-[#68503a] pt-5">
          <p className="mb-2 text-xs font-bold uppercase tracking-[.16em] text-[#ddb48a]">How we make records</p>
          <h2 className="text-3xl font-bold tracking-tight text-[#fff0de]">A hybrid studio approach</h2>
          <p className="mt-3 leading-relaxed text-[#ddcfc3]">Our work can use traditional production, digital artist projects, and AI-assisted tools. The approach varies by recording. We don’t apply the same description to the entire roster.</p>
          <p className="mt-3 leading-relaxed text-[#ddcfc3]">Look to individual artist and release pages for documented identities, credits, and production details. Where a detail hasn’t been verified, we don’t assign it to a recording or person.</p>
          <a href="/producers" className="sumg-site-focus mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-[#f3d8b0] underline underline-offset-4">Production credits</a>
        </section>
        <section id="brand-worlds" className="scroll-mt-24 border-t border-[#68503a] pt-5">
          <p className="mb-2 text-xs font-bold uppercase tracking-[.16em] text-[#ddb48a]">Beyond the catalogue</p>
          <h2 className="text-3xl font-bold tracking-tight text-[#fff0de]">Brand Worlds</h2>
          <p className="mt-3 leading-relaxed text-[#ddcfc3]">Explore apparel and visual projects in development. Concept previews are separate from the music catalogue and aren’t offers to buy.</p>
          <div className="mt-3 flex flex-wrap gap-5">
            <a href="/brands" className="sumg-site-focus inline-flex min-h-11 items-center text-sm font-semibold text-[#f3d8b0] underline underline-offset-4">See creative projects</a>
            <a href="/contact" className="sumg-site-focus inline-flex min-h-11 items-center text-sm font-semibold text-[#f3d8b0] underline underline-offset-4">Contact the label</a>
          </div>
        </section>
      </div>
      <section className="border-y border-[#68503a] bg-[#f0dfc2] text-[#231811]"><div className="mx-auto max-w-6xl px-6 py-12"><p className="text-xs font-bold uppercase tracking-widest">SUMG Editions</p><h2 className="mt-3 text-4xl font-black tracking-tight">Every record has a context.</h2><p className="mt-4 max-w-2xl text-base leading-relaxed">Explore release artwork, official listening links, documented credits and track-by-track listening guides. Our catalog distinguishes public metadata from editorial notes and artist-authored stories.</p><div className="mt-6 grid gap-3 sm:grid-cols-3">{[{href:"/releases",title:"The records",text:"Albums and singles in release order."},{href:"/artists",title:"The roster",text:"Discover the artists and their discographies."},{href:"/producers",title:"Behind the sound",text:"Explore documented production credits."}].map(x=><Link key={x.href} href={x.href} className="min-h-24 border border-[#9d7e60] p-4 hover:bg-white/30 focus-visible:outline-2"><strong>{x.title} ↗</strong><p className="mt-2 text-sm">{x.text}</p></Link>)}</div></div></section>
    </main>
    <Footer />
  </>;
}
