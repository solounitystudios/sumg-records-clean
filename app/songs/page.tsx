import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { getPublicSongs, getPublishedReleases } from "@/lib/cms";
import Link from "next/link";

export const metadata = {
  alternates: { canonical: "/songs" },
  title: "Songs",
  description:
    "Explore songs, singles, and album tracks in the public SUMG Records catalog.",
  openGraph: {
    url: "/songs",
    title: "Songs — SUMG Records",
    description:
      "Explore songs, singles, and album tracks in the public SUMG Records catalog.",
  },
};

export default async function SongsPage() {
  const [rawSongs, releases] = await Promise.all([
    getPublicSongs(),
    getPublishedReleases(),
  ]);

  // Map each release slug to its cover art so songs can fall back to their
  // parent release's artwork when they have none of their own.
  const releaseCoverBySlug = new Map<string, string>();
  for (const r of releases) {
    if (r.coverArtUrl) releaseCoverBySlug.set(r.slug, r.coverArtUrl);
  }

  const releaseDates=new Map(releases.map(r=>[r.slug,r.releaseDate]));
  const songs = [...rawSongs].sort((a, b) => {
    // Sort by parent recording release date; unknown dates last.
    const dateA = releaseDates.get(a.releaseSlug??"")??"";
    const dateB = releaseDates.get(b.releaseSlug??"")??"";
    const dateDiff = dateB.localeCompare(dateA);
    if (dateDiff !== 0) return dateDiff;
    return a.title.localeCompare(b.title);
  });

  return (
    <>
      <Navbar />
      <main>
        {/* Hero */}
        <section className="relative bg-[#201710] border-b border-[#6c5139] overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-end pr-10 select-none pointer-events-none overflow-hidden">
            <span className="text-[18vw] font-black text-white/[0.018] tracking-tighter leading-none">
              SONGS
            </span>
          </div>
          <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-10 pb-10 pt-28">
            <p className="text-[10px] tracking-[0.35em] uppercase text-white/75 mb-3">
              SUMG Records · Catalogue
            </p>
            <h1 className="text-5xl md:text-7xl font-black tracking-tight text-white leading-none">
              Songs
            </h1>
          </div>
        </section>

        {/* Song list */}
        <section className="py-10">
          <div className="max-w-7xl mx-auto px-6 lg:px-10">
            {songs.length === 0 ? (
              <p className="text-white/75 text-sm italic">No songs available yet.</p>
            ) : (
              <div className="grid gap-2 lg:grid-cols-2">
                {songs.map((song, i) => {
                  const artwork =
                    song.coverArtUrl ??
                    (song.releaseSlug
                      ? releaseCoverBySlug.get(song.releaseSlug)
                      : undefined);
                  return (
                  <Link
                    key={song.id}
                    href={`/songs/${song.slug}`}
                    className="flex items-center gap-4 min-h-20 p-4 rounded-lg border border-white/20 bg-[#191511] group hover:bg-white/[0.025] hover:border-white/[0.08] transition-all duration-200"
                  >
                    {/* Index */}
                    <span className="text-[11px] font-mono text-white/75 min-w-[1.75rem]">
                      {String(i + 1).padStart(2, "0")}
                    </span>

                    {/* Artwork */}
                    {artwork ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={artwork}
                        alt={`${song.title} cover art`}
                        className="w-14 h-14 rounded object-cover flex-shrink-0 border border-white/5 group-hover:border-white/15 transition-colors duration-200"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded flex-shrink-0 bg-gradient-to-br from-white/[0.06] to-black/40 flex items-center justify-center border border-white/5">
                        <span className="text-sm font-black text-white/75 select-none leading-none">
                          {song.title.charAt(0)}
                        </span>
                      </div>
                    )}

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white/70 group-hover:text-white transition-colors duration-200 break-words font-medium">
                        {song.title}
                        {song.isExplicit && (
                          <span className="ml-2 text-[9px] tracking-[0.1em] border border-white/15 text-white/75 px-1.5 py-0.5">
                            E
                          </span>
                        )}
                      </p>
                      <p className="text-[11px] text-white/75 truncate mt-0.5">
                        {song.artistName}
                        {song.releaseName && song.releaseName !== song.title && (
                          <span className="text-white/75"> · {song.releaseName}</span>
                        )}
                        {song.genre && (
                          <span className="text-white/75"> · {song.genre}</span>
                        )}
                      </p>
                    </div>

                    {/* Track type label */}
                    <span className="hidden sm:block text-[9px] tracking-[0.15em] uppercase text-white/75 flex-shrink-0 font-mono">
                      {!song.releaseName
                        ? "Standalone"
                        : song.releaseName === song.title
                          ? "Single"
                          : "Release Track"}
                    </span>

                    {/* Duration */}
                    {song.duration && (
                      <span className="text-[11px] font-mono text-white/75 flex-shrink-0">
                        {song.duration}
                      </span>
                    )}

                    {/* Arrow */}
                    <span className="text-white/10 group-hover:text-white/50 transition-colors duration-200 text-sm flex-shrink-0">
                      →
                    </span>
                  </Link>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
