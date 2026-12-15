import Link from "next/link";
import type { CMSRelease, CMSSong } from "@/lib/types";
import { trackNotes } from "@/lib/catalog/track-notes";

export function AlbumBooklet({release,songs}:{release:CMSRelease;songs:CMSSong[]}){
 if(!["tangerine-dreams","soul-in-the-cold"].includes(release.slug))return null;
 const ordered=[...songs].sort((a,b)=>(a.trackNumber??999)-(b.trackNumber??999));
 const tracks=ordered.filter(s=>trackNotes(s));
 if(!tracks.length)return null;
 const isTangerine=release.slug==="tangerine-dreams";
 const chapters=Array.from({length:Math.ceil(tracks.length/4)},(_,i)=>tracks.slice(i*4,i*4+4));
 return <section id="album-booklet" aria-labelledby="album-booklet-title" className={"border-y py-12 sm:py-16 "+(isTangerine?"bg-[#f0c694] text-[#302016]":"bg-[#d8e1e5] text-[#162b35]")}>
 <div className="mx-auto max-w-7xl px-6 lg:px-10"><p className="text-xs font-bold uppercase tracking-[.2em]">SUMG Editions / Listening booklet</p><h2 id="album-booklet-title" className="mt-3 break-words font-serif text-4xl leading-tight sm:text-6xl">Inside {release.title}.</h2><p className="mt-3 max-w-2xl text-base leading-relaxed">{isTangerine?"Follow the three numbered Frequency entries and the official album sequence.":"Explore the album in its official order, from the title track to the closing recording."} These are editorial listening guides, not artist-authored production stories.</p>
 <div className="mt-7 grid gap-4 sm:grid-cols-2">{chapters.map((chapter,i)=><article key={i} className="border border-current/25 p-5"><p className="text-xs font-bold uppercase tracking-widest">Chapter {String(i+1).padStart(2,"0")}</p><h3 className="mt-2 text-2xl font-bold">Tracks {chapter[0].trackNumber}–{chapter.at(-1)?.trackNumber}</h3><ol className="mt-4 divide-y divide-current/20">{chapter.map(s=><li key={s.id} className="py-3"><Link href={"/songs/"+s.slug} className="font-semibold underline underline-offset-4">{s.trackNumber}. {s.title} ↗</Link><p className="mt-1 text-sm leading-relaxed">{trackNotes(s)?.notes[0]?.body}</p></li>)}</ol></article>)}</div></div></section>;
}
