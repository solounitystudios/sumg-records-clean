import Link from "next/link";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { ReleaseVault } from "@/components/catalog/ReleaseVault";
import { getPublishedReleases } from "@/lib/cms";

export const metadata = { title: "The Vault", description: "Explore the published SUMG Records catalog by artist, release format and genre." };

export default async function VaultPage() {
  const releases = await getPublishedReleases();
  const records = releases.map(({slug,title,artistName,artistSlug,type,genre,releaseDate,coverArtUrl})=>({slug,title,artistName,artistSlug,type,genre,releaseDate,coverArtUrl}));
  return <><Navbar/><main className="min-h-screen bg-[#090909] text-white">
    <header className="relative overflow-hidden border-b border-white/10 bg-[radial-gradient(ellipse_at_top_right,#382919,#090909_65%)] px-5 pb-14 pt-32 sm:px-8">
      <div className="mx-auto max-w-7xl"><Link href="/releases" className="text-sm text-white/75 hover:text-white">← Standard release catalog</Link><p className="mt-9 text-xs font-bold uppercase tracking-[.24em] text-[#e6be77]">SUMG Records / Archive</p><h1 className="mt-4 text-6xl font-black tracking-tighter sm:text-8xl">The Vault<span className="text-[#e6be77]">.</span></h1><p className="mt-5 max-w-xl text-base leading-relaxed text-white/75">Every published record has a place here. Browse the artwork, discover an artist and open the official release page.</p></div>
    </header>
    <ReleaseVault records={records}/>
  </main><Footer/></>;
}
