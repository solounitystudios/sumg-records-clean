import Link from "next/link";
import type { releaseBrowse } from "./release-browse";

const control = "min-h-11 w-full rounded border border-white/25 bg-[#171717] px-3 text-sm text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300";

export function ReleaseFilters({ browse }: { browse: ReturnType<typeof releaseBrowse> }) {
  return (
    <form action="/releases" method="get" aria-label="Filter releases" className="mb-8 space-y-4">
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="grid gap-2 text-sm text-white/85">
          <label htmlFor="release-filter-q">Search releases</label>
          <input className={control} id="release-filter-q" name="q" type="search" defaultValue={browse.q} maxLength={100} placeholder="Release title or artist" />
        </div>
        <div className="grid gap-2 text-sm text-white/85">
          <label htmlFor="release-filter-artist">Artist</label>
          <select className={control} id="release-filter-artist" name="artist" defaultValue={browse.artist}>
            <option value="">All artists</option>
            {browse.artists.map(([slug, name]) => <option key={slug} value={slug}>{name}</option>)}
          </select>
        </div>
        <div className="grid gap-2 text-sm text-white/85">
          <label htmlFor="release-filter-type">Format</label>
          <select className={control} id="release-filter-type" name="type" defaultValue={browse.type}>
            <option value="">All formats</option>
            {browse.types.map((type) => <option key={type} value={type}>{type}</option>)}
          </select>
        </div>
        <div className="grid gap-2 text-sm text-white/85"><label htmlFor="release-filter-order">Release date</label><select className={control} id="release-filter-order" name="order" defaultValue={browse.order}><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select></div>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="min-h-11 rounded bg-white px-4 font-semibold text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300">Apply filters</button>
        {(browse.filtered || browse.order === "oldest") && <Link href="/releases" className="inline-flex min-h-11 items-center text-amber-200 underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300">Clear filters</Link>}
      </div>
    </form>
  );
}
