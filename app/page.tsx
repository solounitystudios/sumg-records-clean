import { BobReleaseSpotlight } from "@/components/site/BobReleaseSpotlight";
import type { Metadata } from "next";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { FeaturedArtists } from "@/components/home/FeaturedArtists";
import { ProducerNetwork } from "@/components/home/ProducerNetwork";
import { BrandWorlds } from "@/components/home/BrandWorlds";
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
    "SUMG Records is an independent music label. Explore its artist roster, released music, and creative projects.",
  openGraph: {
    title:
      "SUMG Records — Independent Music Label",
    description:
      "SUMG Records is an independent music label. Explore its artist roster, released music, and creative projects.",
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
        <div className="sumg-index mx-auto flex max-w-7xl flex-wrap items-center gap-x-8 gap-y-3 px-6 py-5 lg:px-10" aria-label="Explore SUMG Records">
          <span>THE LABEL</span>
          <a href="#catalogue">01 / Catalogue</a><a href="#artists">02 / Roster</a>
          <a href="/producers">03 / Credits</a><a href="#brands">04 / Brand concepts</a>
        </div>
        <div id="catalogue" className="sumg-jump"><LatestReleases releases={releases} /></div>
        <FeaturedArtists artists={artists} />
        <ProducerNetwork producers={producers} />
        <BrandWorlds brands={brands} />
        <VisionSection />
      </main>
      <Footer />
    </>
  );
}
