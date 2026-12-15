import { CinematicHero } from "@/components/home/CinematicHero";
import { BobReleaseSpotlight } from "@/components/site/BobReleaseSpotlight";
import type { Metadata } from "next";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { FeaturedArtists } from "@/components/home/FeaturedArtists";
import { ProducerNetwork } from "@/components/home/ProducerNetwork";
import { LatestReleases } from "@/components/home/LatestReleases";
import { VisionSection } from "@/components/home/VisionSection";
import { getAllArtists, getPublishedReleases, getAllProducers, getAllBrands } from "@/lib/cms";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  title: {
    absolute:
      "SUMG Records — Independent Music Label",
  },
  description:
    "SUMG Records is an independent music label. Explore its artist roster, catalogue, and new releases.",
  openGraph: {
    title:
      "SUMG Records — Independent Music Label",
    description:
      "SUMG Records is an independent music label. Explore its artist roster, catalogue, and new releases.",
    url: "/",
  },
};

export default async function Home() {
  const [artists, releases, producers, brands] = await Promise.all([
    getAllArtists(),
    getPublishedReleases(),
    getAllProducers(),
    getAllBrands(),
  ]);
  return (
    <>
      <Navbar />

      <main>
        <BobReleaseSpotlight hero />
        <CinematicHero releases={releases.slice(0,12).map(({slug,title,artistName,type,coverArtUrl})=>({slug,title,artistName,type,coverArtUrl}))} artistCount={artists.length} producerCount={producers.filter(p=>!p.status||p.status==='active').length} brandCount={brands.length}/>
        <div className="sumg-index mx-auto flex max-w-7xl flex-wrap items-center gap-x-8 gap-y-3 px-6 py-5 lg:px-10" aria-label="Explore SUMG Records">
          <span>THE LABEL</span>
          <a href="#catalogue">01 / Catalogue</a><a href="#artists">02 / Roster</a>
          <a href="/news">03 / News</a><a href="/producers">04 / Credits</a>
        </div>
        <div id="catalogue" className="sumg-jump"><LatestReleases releases={releases} /></div>
        <FeaturedArtists artists={artists} />
        <ProducerNetwork producers={producers} />
        <VisionSection />
      </main>
      <Footer />
    </>
  );
}
