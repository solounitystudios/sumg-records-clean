"use client";

import { useState } from "react";
import Link from "next/link";
import { ArtistPortrait } from "@/components/site/ArtistPortrait";

export type ArtistWorld = { slug: string; name: string; genre: string; bio: string; image?: string; releaseCount: number };
const palette:Record<string,string>={turkz:"#e6be77",zyson:"#c7a2bb",sorin:"#94b7bd","lysandra-noir":"#d99fba",marrick:"#b6c5a0"};
const color=(slug:string)=>palette[slug]??"#e6be77";

export function ArtistWorlds({artists}:{artists:ArtistWorld[]}){
 const [slug,setSlug]=useState("");
 const selected=artists.find(a=>a.slug===slug)??artists[0];
 if(!selected)return null;
 const accent=color(selected.slug);
 return <section id="artist-worlds" aria-labelledby="artist-worlds-title" className="mx-auto max-w-7xl scroll-mt-24 px-6 pt-10 lg:px-10">
  <div className="mb-6"><p className="text-xs font-bold uppercase tracking-[.2em] text-[#e6be77]">SUMG / Artist worlds</p><h2 id="artist-worlds-title" className="mt-2 text-3xl font-black tracking-tight sm:text-5xl">Choose your world.</h2><p className="mt-3 text-base text-white/80">Select an artist to explore their identity and published catalog.</p></div>
  <div className="grid min-w-0 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_15rem]">
   <div aria-label="Select artist" className="order-first grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5 xl:order-last xl:grid-cols-1">
    {artists.map(a=><button key={a.slug} type="button" aria-pressed={a.slug===selected.slug} onClick={()=>setSlug(a.slug)} className={"sumg-site-focus flex min-h-16 min-w-0 items-center gap-2 rounded-lg border p-2.5 text-left sm:gap-3 "+(a.slug===selected.slug?"border-[#e6be77] bg-[#241b12]":"border-white/20 bg-[#151313]")}>
      <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border" style={{borderColor:color(a.slug)}}>{a.image?<ArtistPortrait image={a.image} name={a.name} accent={color(a.slug)} thumbnail/>:<span className="grid h-full place-items-center text-sm font-bold" style={{color:color(a.slug)}}>{a.name[0]}</span>}</span>
      <span className="min-w-0"><span className="block break-words text-sm font-semibold text-white">{a.name}</span>{a.genre&&<span className="mt-1 block text-xs text-white/75">{a.genre}</span>}</span>
    </button>)}
   </div>
   <article className="grid min-w-0 items-stretch overflow-hidden rounded-xl border border-white/20 bg-[#171311] sm:grid-cols-[minmax(0,.85fr)_minmax(0,1fr)]" style={{borderColor:accent+"70"}}>
    <div className="relative min-w-0 bg-[#110e0e]"><ArtistPortrait key={selected.slug} image={selected.image} name={selected.name} accent={accent}/></div>
    <div className="flex min-w-0 flex-col justify-center p-5 sm:p-7 lg:p-9" style={{background:"radial-gradient(ellipse at top right,"+accent+"18,#171311 70%)"}}>
     <div aria-live="polite"><p className="text-xs font-bold uppercase tracking-wider" style={{color:accent}}>{selected.genre||"SUMG artist"}</p><h3 className="mt-3 break-words text-4xl font-black tracking-tighter text-white lg:text-6xl">{selected.name}</h3>{selected.bio&&<p className="mt-4 text-base leading-relaxed text-white/85">{selected.bio}</p>}<p className="mt-5 border-t border-white/20 pt-4 text-sm text-white/85">{selected.releaseCount} published {selected.releaseCount===1?"release":"releases"} in catalog</p></div>
     <Link href={"/artists/"+encodeURIComponent(selected.slug)} className="sumg-site-focus mt-5 inline-flex min-h-12 w-fit items-center rounded px-5 text-sm font-bold text-black" style={{background:accent}}>Enter artist world ↗</Link>
    </div>
   </article>
  </div>
 </section>;
}
