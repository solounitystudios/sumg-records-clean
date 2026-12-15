import Link from "next/link";
import type { CMSSong } from "@/lib/types";
import { trackNotes } from "@/lib/catalog/track-notes";

export function TrackNotes({song,compact=false}:{song:CMSSong;compact?:boolean}){
 const data=trackNotes(song);
 if(!data)return null;
 if(compact)return <details className="mt-2 rounded border border-white/15 bg-white/[.025] text-sm text-white/80">
  <summary className="cursor-pointer px-3 py-2 font-semibold text-[#f3da99] focus-visible:outline-2 focus-visible:outline-amber-300">Track notes</summary>
  <div className="grid gap-2 px-3 pb-3">{data.notes.map(n=><p key={n.heading}><strong>{n.heading}: </strong>{n.body}</p>)}<p className="text-xs text-white/65">Editorial listening guide · based on public release metadata.</p></div>
 </details>;
 return <section id="track-notes" aria-label="Digital liner notes" className="border-b border-white/10 bg-[#111] py-12">
  <div className="mx-auto max-w-7xl px-6 lg:px-10">
   <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#f3da99]">SUMG Editions / Recording dossier</p>
   <h2 className="mt-3 text-3xl font-black tracking-tight">Behind the track.</h2>
   <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_1fr]">
    <div className="grid gap-4">{data.notes.map(n=><article key={n.heading} className="rounded-xl border border-white/15 p-5"><h3 className="font-semibold text-[#f3da99]">{n.heading}</h3><p className="mt-2 leading-relaxed text-white/85">{n.body}</p></article>)}</div>
    <div className="rounded-xl border border-white/15 p-5"><h3 className="font-semibold">Recording facts</h3><dl className="mt-3 divide-y divide-white/10">
      {[["Release",data.releaseTitle],["Position",data.position+" / "+data.total],["Released",data.date],["Duration",data.duration],["ISRC",data.isrc]].filter(([,value])=>!!value).map(([label,value])=><div key={label} className="flex flex-wrap justify-between gap-2 py-3 text-sm"><dt className="text-white/65">{label}</dt><dd className="text-white">{value}</dd></div>)}
    </dl><Link href={"/releases/"+data.releaseSlug} className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-[#f3da99] underline">Explore full release</Link>
    {data.appleUrl&&<a href={data.appleUrl} target="_blank" rel="noopener noreferrer" className="ml-4 inline-flex min-h-11 items-center text-sm font-semibold text-[#f3da99] underline">Official recording ↗</a>}</div>
   </div><p className="mt-5 text-xs text-white/65">Editorial listening notes are based on public track titles, sequence and billing. Artist-authored commentary and additional production details are not asserted unless supplied and verified.</p>
  </div>
 </section>;
}
