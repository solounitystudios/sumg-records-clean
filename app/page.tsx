import type { Metadata } from "next";
import { CinematicHero } from "@/components/home/CinematicHero";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { FeaturedArtists } from "@/components/home/FeaturedArtists";
import { ProducerNetwork } from "@/components/home/ProducerNetwork";
import { BrandWorlds } from "@/components/home/BrandWorlds";
import { LatestReleases } from "@/components/home/LatestReleases";
import { VisionSection } from "@/components/home/VisionSection";
import { getAllArtists, getPublishedReleases, getAllProducers, getAllBrands } from "@/lib/cms";

export const metadata: Metadata = {
  title: {
    absolute:
      "SUMG Records — Modern Music Label, Creator Platform & Artist Ecosystem",
  },
  description:
    "SUMG Records is a modern music label, creator platform, artist ecosystem, and commerce brand built for the future of entertainment.",
  openGraph: {
    title:
      "SUMG Records — Modern Music Label, Creator Platform & Artist Ecosystem",
    description:
      "SUMG Records is a modern music label, creator platform, artist ecosystem, and commerce brand built for the future of entertainment.",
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

      <CinematicHero
        releases={releases.slice(0, 12).map(({ slug, title, artistName, type, coverArtUrl }) => ({ slug, title, artistName, type, coverArtUrl }))}
        artistCount={artists.filter(a => !["archived", "inactive", "draft", "tester", "demo"].includes(a.status ?? "")).length}
        producerCount={producers.filter(p => !["archived", "inactive", "draft", "tester", "demo"].includes(p.status ?? "")).length}
        brandCount={brands.length}
      />

      {/* ─── Sections ─── */}
      <FeaturedArtists artists={artists} />
      <ProducerNetwork producers={producers} />
      <BrandWorlds brands={brands} />
      <LatestReleases releases={releases} />
      <VisionSection />
      <Footer />
    </>
  );
}
