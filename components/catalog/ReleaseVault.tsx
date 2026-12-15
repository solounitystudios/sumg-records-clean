"use client";

import { useState } from "react";
import Link from "next/link";
import { sortReleases } from "@/lib/catalog/verified-release-reconciliation";

export type VaultRecord = { slug: string; title: string; artistName: string; artistSlug: string; type: string; genre: string; releaseDate: string; coverArtUrl?: string };

export function ReleaseVault({ records }: { records: VaultRecord[] }) {
  const [search, setSearch] = useState("");
  const [artist, setArtist] = useState("");
  const [format, setFormat] = useState("");
  const [order, setOrder] = useState<"newest" | "oldest">("newest");
  const [view, setView] = useState<"gallery" | "index">("gallery");
  const [limit, setLimit] = useState(24);
  const [selectedSlug, setSelectedSlug] = useState("");
  const artists = [...new Map(records.map(r => [r.artistSlug, r.artistName])).entries()].sort((a,b)=>a[1].localeCompare(b[1]));
  const formats = [...new Set(records.map(r=>r.type))].sort();
  const q = search.trim().toLowerCase();
  const sorted = sortReleases(records.filter(r=>(!artist || r.artistSlug===artist) && (!format || r.type===format) && (!q || [r.title,r.artistName,r.genre].join(" ").toLowerCase().includes(q))));
  const results = order === "newest" ? sorted : [...sorted].sort((a,b)=>{ const valid=(d:string)=>/^\d{4}-\d{2}-\d{2}$/.test(d??"")&&!Number.isNaN(Date.parse(d)); return Number(valid(b.releaseDate))-Number(valid(a.releaseDate)) || (valid(a.releaseDate)&&valid(b.releaseDate)?a.releaseDate.localeCompare(b.releaseDate):0) || a.slug.localeCompare(b.slug); });
  const selected = results.find(r=>r.slug===selectedSlug) ?? results[0];
  const field = "min-h-12 w-full rounded-lg border border-white/20 bg-[#151515] px-3 text-sm text-white focus-visible:outline-2 focus-visible:outline-[#e6be77]";
  return <div className="mx-auto max-w-7xl px-5 pb-20 sm:px-8">
    <div className="grid gap-3 border-y border-white/15 py-5 sm:grid-cols-4">
      <label className="grid gap-2 text-xs text-white/70">Search music<input className={field} type="search" value={search} placeholder="Title, artist or genre" onChange={e=>{setSearch(e.target.value);setLimit(24);}}/></label>
      <label className="grid gap-2 text-xs text-white/70">Artist<select className={field} value={artist} onChange={e=>{setArtist(e.target.value);setLimit(24);}}><option value="">All artists</option>{artists.map(([slug,name])=><option key={slug} value={slug}>{name}</option>)}</select></label>
      <label className="grid gap-2 text-xs text-white/70">Format<select className={field} value={format} onChange={e=>{setFormat(e.target.value);setLimit(24);}}><option value="">All formats</option>{formats.map(f=><option key={f}>{f}</option>)}</select></label>
      <label className="grid gap-2 text-xs text-white/70">Release date<select className={field} value={order} onChange={e=>{setOrder(e.target.value==="oldest"?"oldest":"newest");setLimit(24);}}><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select></label>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-3 py-5">
      <p className="text-sm text-white/75" aria-live="polite">{results.length} of {records.length} published releases</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={()=>{setSearch("");setArtist("");setFormat("");setOrder("newest");setLimit(24);}} className="min-h-11 px-3 text-sm text-[#e6be77] underline">Reset filters</button>
        {(["gallery","index"] as const).map(v=><button type="button" key={v} aria-pressed={view===v} onClick={()=>setView(v)} className={"min-h-11 rounded-lg border px-4 text-sm capitalize "+(view===v?"border-[#e6be77] bg-[#e6be77] text-black":"border-white/20 text-white")}>{v}</button>)}
      </div>
    </div>
    {selected ? <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className={view==="gallery"?"grid grid-cols-2 gap-3 sm:grid-cols-3":"grid gap-2"}>
        {results.slice(0,limit).map(r=><div key={r.slug} className={"overflow-hidden rounded-xl border "+(selected.slug===r.slug?"border-[#e6be77] bg-[#20180e]":"border-white/10 bg-[#111111]")}>
          <button type="button" aria-pressed={selected.slug===r.slug} onClick={()=>setSelectedSlug(r.slug)} className={"group flex w-full gap-3 p-3 text-left focus-visible:outline-2 focus-visible:outline-[#e6be77] "+(view==="gallery"?"flex-col":"items-center")}>
            <div className={"relative shrink-0 overflow-hidden rounded-md bg-[radial-gradient(circle,#473421,#100d09)] "+(view==="gallery"?"aspect-square w-full":"h-16 w-16")}>
              {r.coverArtUrl ? <div role="img" aria-label={r.title+" cover art"} className="absolute inset-0 bg-cover bg-center motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105" style={{backgroundImage:"url("+JSON.stringify(r.coverArtUrl)+")"}}/> : <span className="absolute inset-0 grid place-items-center font-black text-[#e6be77]/60">SUMG</span>}
            </div>
            <div className="min-w-0"><p className="text-xs text-[#e6be77]">{r.type}</p><h2 className="mt-1 break-words font-semibold text-white">{r.title}</h2><p className="text-xs text-white/70">{r.artistName}</p><p className="mt-1 text-xs text-white/65">{r.releaseDate || "Date unavailable"}</p></div>
          </button>
          <Link href={"/releases/"+encodeURIComponent(r.slug)} className="flex min-h-11 items-center border-t border-white/10 px-3 text-xs font-semibold text-white/80 hover:text-[#e6be77]">Open release ↗</Link>
        </div>)}
        {results.length>limit && <button type="button" onClick={()=>setLimit(v=>v+24)} className="col-span-full min-h-12 rounded-lg border border-white/25 text-white">Show more releases</button>}
      </div>
      <aside aria-label="Selected release" className="order-first self-start rounded-2xl border border-white/15 bg-[#14110d] p-5 lg:sticky lg:top-24 lg:order-last">
        <p className="text-xs font-semibold uppercase tracking-[.18em] text-[#e6be77]">Selected record</p>
        <div aria-live="polite"><h2 className="mt-4 text-3xl font-black tracking-tight">{selected.title}</h2><p className="mt-2 text-white/80">{selected.artistName}</p><p className="mt-4 text-sm text-white/65">{[selected.type,selected.genre,selected.releaseDate].filter(Boolean).join(" · ")}</p></div>
        <Link href={"/releases/"+encodeURIComponent(selected.slug)} className="mt-5 flex min-h-12 items-center justify-center rounded-lg bg-[#e6be77] px-3 text-sm font-bold text-black">Release details & listening links</Link>
        <p className="mt-3 text-xs text-white/60">Streaming availability is shown on the release page. No audio is playing here.</p>
      </aside>
    </div> : <p role="status" className="rounded-xl border border-white/15 p-8 text-white/75">No published releases match your filters. Try another search or reset.</p>}
  </div>;
}
