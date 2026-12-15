"use client";

import { useState } from "react";
import Link from "next/link";

type Credit = { slug: string; title: string; artistName: string };
type Producer = { slug: string; name: string; specialty: string; signature: string; releases: Credit[] };

export function ProducerExplorer({ producers }: { producers: Producer[] }) {
  const [slug,setSlug]=useState("");
  const selected=producers.find(p=>p.slug===slug)??producers[0];
  if(!selected) return null;
  const max=Math.max(1,...producers.map(p=>p.releases.length));
  return <section aria-label="Producer credit explorer" className="mx-auto max-w-7xl px-5 pt-12 sm:px-8">
    <p className="text-xs font-bold uppercase tracking-[.22em] text-[#e6be77]">SUMG / The laboratory</p>
    <h2 className="mt-3 text-4xl font-black tracking-tight sm:text-6xl">Behind the sound.</h2>
    <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/75">Select a producer to explore their linked published releases. Bar lengths represent catalog credits, not popularity or earnings.</p>
    <div className="mt-7 grid gap-4 lg:grid-cols-[1fr_1fr]">
      <div className="grid content-start gap-2 rounded-2xl border border-white/15 bg-[#111] p-4">
        {producers.map(p=><button type="button" key={p.slug} aria-pressed={p.slug===selected.slug} onClick={()=>setSlug(p.slug)} className={"grid min-h-16 gap-2 rounded-lg border p-3 text-left focus-visible:outline-2 focus-visible:outline-[#e6be77] "+(p.slug===selected.slug?"border-[#e6be77] bg-[#251c12]":"border-white/10 bg-black/30")}>
          <span className="flex items-center justify-between gap-3"><span className="font-semibold">{p.name}</span><span className="shrink-0 text-xs text-white/75">{p.releases.length} {p.releases.length===1?"release":"releases"}</span></span>
          <span aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-white/10"><span className="block h-full rounded-full bg-[#e6be77] motion-safe:transition-[width] motion-safe:duration-300" style={{width:(p.releases.length/max*100)+"%"}}/></span>
        </button>)}
      </div>
      <div className="rounded-2xl border border-white/15 bg-[radial-gradient(ellipse_at_top_right,#392a19,#111_70%)] p-5 sm:p-7">
        <div aria-live="polite"><p className="text-xs font-semibold uppercase tracking-[.18em] text-[#e6be77]">{selected.specialty}</p><h3 className="mt-3 text-4xl font-black tracking-tight">{selected.name}</h3><p className="mt-3 text-sm leading-relaxed text-white/75">{selected.signature}</p><p className="mt-5 text-sm font-semibold">{selected.releases.length} linked published releases</p></div>
        <div className="mt-3 max-h-64 overflow-y-auto">{selected.releases.length?selected.releases.map(release=><Link key={release.slug} href={"/releases/"+encodeURIComponent(release.slug)} className="flex min-h-12 items-center justify-between gap-3 border-t border-white/15 py-2 text-sm hover:text-[#e6be77]"><span>{release.title}<span className="block text-xs text-white/65">{release.artistName}</span></span><span aria-hidden="true">↗</span></Link>):<p className="text-sm text-white/70">No release-level credits linked in the current public catalog. This does not mean the producer has no credits.</p>}</div>
        <Link href={"/producers/"+encodeURIComponent(selected.slug)} className="mt-6 flex min-h-12 w-fit items-center rounded-lg bg-[#e6be77] px-5 text-sm font-bold text-black">View producer profile ↗</Link>
      </div>
    </div>
  </section>;
}
