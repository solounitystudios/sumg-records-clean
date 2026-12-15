import type { CMSRelease } from "@/lib/types";

export function ReleaseCard({ release }: { release: CMSRelease }) {
  const trackCount = release.tracklist?.length ?? 0;
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded border border-white/15 bg-[#151515] transition-colors hover:border-amber-200/70">
      <div className="relative aspect-square overflow-hidden bg-[#212121]">
        {release.coverArtUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={release.coverArtUrl} alt="" loading="lazy" decoding="async" width="400" height="400" className="h-full w-full object-cover" />
        ) : (
          <span aria-hidden="true" className="absolute inset-0 grid place-items-center text-5xl font-black text-white/35">
            {release.title.charAt(0)}
          </span>
        )}
      </div>
      <div className="space-y-1 p-3 sm:p-4">
        <p className="break-words text-xs text-white/80">{release.artistName}</p>
        <h3 className="break-words text-sm font-semibold leading-snug text-white md:text-base">{release.title}</h3>
        <p className="flex flex-wrap gap-x-2 text-xs text-white/75">
          <span>{release.type}</span>
          {release.releaseDate && <time dateTime={release.releaseDate}>{release.releaseDate}</time>}
          {trackCount > 1 && <span>{trackCount} tracks</span>}
        </p>
      </div>
    </article>
  );
}
