import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { ArtistWorlds } from "@/components/home/ArtistWorlds";
import { ArtistCard } from "@/components/cards/ArtistCard";
import { getAllArtists, getPublicSongCountsByArtist, getPublishedReleases } from "@/lib/cms";

export const metadata = {
  title: "Artists",
  description:
    "Explore the SUMG Records artist roster — independent artists each with a distinct sound, vision, and world.",
  openGraph: {
    title: "Artists — SUMG Records",
    description:
      "Explore the SUMG Records artist roster — independent artists each with a distinct sound, vision, and world.",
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
      <main>
        <section className="pt-32 pb-16 border-b border-white/5">
          <div className="max-w-7xl mx-auto px-6 lg:px-10">
            <p className="text-[10px] tracking-[0.35em] uppercase text-white/25 mb-3">
              Roster
            </p>
            <h1 className="text-5xl md:text-7xl font-black tracking-tight text-white leading-none">
              Artists
            </h1>
          </div>
        </section>

        <ArtistWorlds artists={artists.map(a=>({slug:a.slug,name:a.name,genre:a.genre,bio:a.bio,image:a.heroImageUrl??a.profileImageUrl,releaseCount:releases.filter(r=>r.artistSlug===a.slug).length}))}/>
        <section className="py-20 max-w-7xl mx-auto px-6 lg:px-10">
          {artists.length === 0 && (
            <p className="text-white/20 italic text-sm">No artists yet.</p>
          )}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {artists.map((artist) => (
              <ArtistCard
                key={artist.id}
                artist={artist}
                size={artist.tier === "primary" ? "large" : "small"}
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
