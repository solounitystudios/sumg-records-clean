import type { CMSArtist } from "@/lib/types";
import { ArtistCard } from "@/components/cards/ArtistCard";
import Link from "next/link";

const EXCLUDED_STATUSES = new Set(["archived", "inactive", "draft", "tester", "demo"]);

export function FeaturedArtists({ artists }: { artists: CMSArtist[] }) {
  const visible = artists.filter((artist) =>
    !EXCLUDED_STATUSES.has((artist as unknown as Record<string, unknown>).status as string)
  );
  if (!visible.length) return null;

  return (
    <section id="artists" aria-labelledby="sumg-home-artist-heading" className="border-t border-[#4e3c30] bg-[#100d0c]">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[.16em] text-[#d9ad83]">The roster</p>
            <h2 id="sumg-home-artist-heading" className="text-4xl font-black tracking-tight text-[#fff1e0] md:text-5xl">SUMG Artists</h2>
          </div>
          <Link href="/artists" className="sumg-site-focus inline-flex min-h-11 items-center text-sm font-semibold text-[#efc49d] underline underline-offset-4">All artists</Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {visible.map(artist => <ArtistCard key={artist.id} artist={artist} />)}
        </div>
      </div>
    </section>
  );
}
