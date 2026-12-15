import { ArtistWorlds } from "@/components/home/ArtistWorlds";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { ArtistCard } from "@/components/cards/ArtistCard";
import { getAllArtists, getPublicSongCountsByArtist, getPublishedReleases } from "@/lib/cms";

export const metadata = {
  alternates: { canonical: "/artists" },
  title: "Artists",
  description:
    "Explore SUMG Records artist profiles with verified releases.",
  openGraph: {
    url: "/artists",
    title: "Artists — SUMG Records",
    description:
      "Explore SUMG Records artist profiles with verified releases.",
  },
};

export default async function ArtistsPage() {
  const [artists, songCounts, releases] = await Promise.all([
    getAllArtists(),
    getPublicSongCountsByArtist(),
    getPublishedReleases(),
  ]);
  return (
    <>
      <Navbar />
      <main className="sumg-roster">
        <section className="pt-28 pb-9 border-b border-[#4e3c30]">
          <div className="max-w-7xl mx-auto px-6 lg:px-10">
            <p className="text-xs tracking-[0.2em] uppercase font-semibold text-[#d9ad83] mb-3">
              Roster
            </p>
            <h1 className="text-5xl md:text-7xl font-black tracking-tight text-white leading-none">
              Artists
            </h1>
          </div>
        </section>

        <ArtistWorlds artists={artists.map(a=>({slug:a.slug,name:a.name,genre:a.genre,bio:a.bio,image:a.profileImageUrl||a.heroImageUrl,releaseCount:releases.filter(r=>r.artistSlug===a.slug).length}))}/>
        <section id="artist-gallery" aria-labelledby="artist-gallery-title" className="scroll-mt-24 py-10 max-w-7xl mx-auto px-6 lg:px-10">
          <h2 id="artist-gallery-title" className="mb-5 text-2xl font-bold text-white sm:text-3xl">Artist gallery</h2>
          {artists.length === 0 && (
            <p className="text-white/75 italic text-sm">No artists yet.</p>
          )}
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 items-stretch gap-3 sm:gap-4">
            {artists.map((artist) => (
              <ArtistCard
                key={artist.id}
                artist={artist}
                size="large"
                songCount={songCounts[artist.slug]}
              />
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
