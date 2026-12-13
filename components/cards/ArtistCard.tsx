import Link from "next/link";
import type { CMSArtist } from "@/lib/types";

const artistCovers: Record<string, { base: string; paper: string; ink: string; layout: string }> = {
  "lysandra-noir": { base: "#29192f", paper: "#e9ceeb", ink: "#673b65", layout: "sumg-letter-ly" },
  marrick: { base: "#27211c", paper: "#ecd7b1", ink: "#674c33", layout: "sumg-letter-mr" },
};
const defaultCover = { base: "#231b17", paper: "#f2ddc0", ink: "#634333", layout: "" };

interface ArtistCardProps {
  artist: CMSArtist;
  size?: "large" | "small";
  songCount?: number;
}

export function ArtistCard({ artist, size = "large", songCount }: ArtistCardProps) {
  const image = artist.profileImageUrl ?? artist.heroImageUrl;
  const artwork = artistCovers[artist.slug] ?? defaultCover;
  return <Link href={`/artists/${artist.slug}`} className="sumg-artist-card sumg-site-focus group relative grid min-w-0 overflow-hidden border border-[#5c493a] bg-[#181312] hover:border-[#d0a675]">
    <div className="relative isolate aspect-[5/6] min-w-0 overflow-hidden">
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt="" loading="lazy" decoding="async" className="sumg-artist-image absolute inset-0 h-full w-full object-cover object-[50%_28%] transition-transform duration-300 motion-safe:group-hover:scale-[1.035]" />
      ) : (
        <div aria-hidden="true" className={`sumg-artist-letter ${artwork.layout} absolute inset-0 grid content-center overflow-hidden p-3 sm:p-5`} style={{ backgroundColor: artwork.base, color: artwork.paper, borderColor: artwork.ink }}>
          <span className="sumg-artist-letter-title max-w-full [overflow-wrap:anywhere]">{artist.name}</span>
        </div>
      )}
    </div>
    <div className="flex min-w-0 flex-col gap-1.5 border-t border-[#5c493a] p-3.5 sm:p-4">
      {artist.genre && <p className="text-[.7rem] font-semibold uppercase tracking-[.12em] text-[#d6ae86]">{artist.genre}</p>}
      <p className={`break-words font-bold leading-tight text-[#fff0df] ${size === "large" ? "text-xl sm:text-2xl" : "text-lg sm:text-xl"}`}>{artist.name}</p>
      {songCount !== undefined && songCount > 0 && <p className="text-xs text-[#d7c8bc]">{songCount} {songCount === 1 ? "song" : "songs"}</p>}
      {songCount === undefined && <p className="text-xs text-[#d7c8bc]">Artist profile <span aria-hidden="true">↗</span></p>}
    </div>
  </Link>;
}
