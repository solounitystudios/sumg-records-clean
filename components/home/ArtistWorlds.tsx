"use client";

import { useState } from "react";
import Link from "next/link";

export type ArtistWorld = { slug: string; name: string; genre: string; bio: string; image?: string; releaseCount: number };
const palette = ["#e6be77","#c7a2bb","#94b7bd","#d99f89","#b6c5a0"];

export function ArtistWorlds({ artists }: { artists: ArtistWorld[] }) {
  const [slug,setSlug]=useState("");
  const selected=artists.find(a=>a.slug===slug)??artists[0];
  if (!selected) return null;
  const accent=palette[artists.indexOf(selected)%palette.length];
  return <section aria-label="Artist worlds" className="mx-auto max-w-7xl px-5 pt-12 sm:px-8">
    <div className="mb-6"><p className="text-xs font-bold uppercase tracking-[.2em] text-[#e6be77]">SUMG / Artist worlds</p><h2 className="mt-2 text-3xl font-black tracking-tight sm:text-5xl">Choose your world.</h2><p className="mt-3 text-sm text-white/70">Select an artist to explore their identity and published catalog.</p></div>
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
      <div className="relative isolate flex min-h-[340px] flex-col justify-end overflow-hidden rounded-2xl border border-white/15 p-6 sm:min-h-[450px] sm:p-10" style={{background:"radial-gradient(ellipse at 75% 20%,"+accent+"40,#101010 70%)"}}>
        {selected.image && <div aria-hidden="true" className="absolute inset-0 -z-10 bg-cover bg-center opacity-55" style={{backgroundImage:"url("+JSON.stringify(selected.image)+")"}}/>}
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-black via-black/50 to-transparent"/>
        <svg aria-hidden="true" viewBox="0 0 300 300" className="absolute right-0 top-0 -z-10 h-2/3 w-2/3 opacity-30" fill="none">{Array.from({length:12},(_,i)=><circle key={i} cx="150" cy="150" r={25+i*10} stroke={accent} strokeDasharray={i%2?"3 5":undefined}/>)}</svg>
        <div aria-live="polite"><p className="text-sm font-semibold" style={{color:accent}}>{selected.genre || "SUMG artist"}</p><h3 className="mt-3 break-words text-5xl font-black tracking-tighter sm:text-7xl">{selected.name}</h3><p className="mt-4 max-w-xl text-sm leading-relaxed text-white/85">{selected.bio}</p><p className="mt-4 text-sm text-white/80">{selected.releaseCount} published {selected.releaseCount===1?"release":"releases"} in catalog</p></div>
        <Link href={"/artists/"+encodeURIComponent(selected.slug)} className="mt-6 inline-flex min-h-12 w-fit items-center rounded-lg px-5 text-sm font-bold text-black focus-visible:outline-2 focus-visible:outline-white" style={{background:accent}}>Enter artist world ↗</Link>
      </div>
      <div className="grid content-start grid-cols-2 gap-2 lg:grid-cols-1">
        {artists.map((a,i)=><button key={a.slug} type="button" aria-pressed={a.slug===selected.slug} onClick={()=>setSlug(a.slug)} className={"flex min-h-16 items-center gap-3 rounded-xl border p-3 text-left focus-visible:outline-2 focus-visible:outline-[#e6be77] "+(a.slug===selected.slug?"border-[#e6be77] bg-[#241b12]":"border-white/15 bg-[#111]")}>
          <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full border text-sm font-bold" style={{color:palette[i%palette.length],borderColor:palette[i%palette.length]}}>{a.name.charAt(0)}</span><span className="min-w-0"><span className="block break-words text-sm font-semibold">{a.name}</span><span className="block text-xs text-white/65">{a.genre}</span></span>
        </button>)}
      </div>
    </div>
  </section>;
}
