import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { publicVerifiedSongs } from "@/lib/catalog/verified";
import { trackNotes } from "@/lib/catalog/track-notes";
import { saveLinerNote } from "./actions";

export const dynamic="force-dynamic";
export const metadata={title:"Liner Notes Studio — SUMG Records"};
export default async function LinerNotesPage({searchParams}:{searchParams:Promise<{track?:string;result?:string}>}){
 await requireAdmin();
 const params=await searchParams;
 const songs=publicVerifiedSongs();
 const song=songs.find(s=>s.slug===params.track)??songs[0];
 const guide=trackNotes(song);
 const enabled=process.env.SUMG_LINER_NOTES_ENABLED==="true";
 const response=enabled?await (await createClient()).from("sumg_liner_notes").select("state,title,body,updated_at").eq("recording_slug",song.slug).eq("recording_id",song.id):null;
 const ready=enabled&&!!response&&!response.error;
 const rows=response?.data??[];
 const draft=rows.find(r=>r.state==="draft");
 const published=rows.find(r=>r.state==="published");
 const current=draft??published;
 const field="w-full rounded border border-white/25 bg-[#171717] p-3 text-base text-white";
 const messages:Record<string,string>={draft:"Draft saved privately.",published:"Label note published.",unpublish:"Public note removed.",error:"The change could not be confirmed.",invalid:"Invalid request or storage disabled."};
 return <main className="min-w-0 bg-[#101010] p-5 text-white sm:p-9"><header className="max-w-4xl"><p className="text-xs font-bold uppercase tracking-widest text-[#f3d8b0]">SUMG Editions / Private studio</p><h1 className="mt-2 text-4xl font-black">Liner Notes Studio</h1><p className="mt-3 text-white/80">Prepare track stories, creative context and approved commentary. Drafts are private; publishing is an explicit separate action.</p></header>
 <form method="get" className="mt-7 flex flex-wrap items-end gap-3"><label className="grid flex-1 gap-2">Verified recording<select className={field} name="track" defaultValue={song.slug}>{songs.map(s=><option key={s.slug} value={s.slug}>{s.artistName} — {s.title} / {s.releaseName}</option>)}</select></label><button className="min-h-12 rounded bg-[#f3d8b0] px-5 font-bold text-black">Open track</button></form>
 {!ready&&<p role="status" className="mt-4 border border-amber-300/40 p-4 text-amber-200">Editing storage is not activated or could not be verified. Public listening guides remain available. Save and publish are disabled until the database setup and access tests are complete.</p>}
 {params.result&&messages[params.result]&&<p role="status" className="mt-4 text-white">{messages[params.result]}</p>}
 <div className="mt-6 grid gap-5 xl:grid-cols-[1fr_.8fr]"><section className="rounded-xl border border-white/20 p-5"><h2 className="text-2xl font-bold">{song.title}</h2><p className="mt-1 text-sm text-white/75">{song.artistName} · {song.releaseName}</p><p className="mt-4 text-sm text-white/80">Draft: {draft?"Saved":"None"} · Public note: {published?"Published":"None"}</p>
 <form action={saveLinerNote} className="mt-5 grid gap-4"><input type="hidden" name="recording_slug" value={song.slug}/><input type="hidden" name="recording_id" value={song.id}/><label className="grid gap-2">Note heading<input name="title" maxLength={120} defaultValue={current?.title??""} className={field} disabled={!ready}/></label><label className="grid gap-2">Track story / creative notes<textarea name="body" rows={9} maxLength={5000} defaultValue={current?.body??""} className={field} disabled={!ready}/></label><label className="flex items-start gap-3 text-sm text-white/85"><input name="approve" value="yes" type="checkbox" disabled={!ready}/>I reviewed this text for public release, factual accuracy and permission.</label><div className="flex flex-wrap gap-3"><button name="intent" value="draft" disabled={!ready} className="min-h-12 rounded border border-white/35 px-4 disabled:opacity-40">Save private draft</button><button name="intent" value="published" disabled={!ready} className="min-h-12 rounded bg-[#f3d8b0] px-4 font-bold text-black disabled:opacity-40">Publish reviewed note</button>{published&&<button name="intent" value="unpublish" disabled={!ready} className="min-h-12 rounded border border-white/35 px-4">Unpublish</button>}</div></form></section>
 <aside className="rounded-xl border border-white/20 bg-[#191511] p-5"><h2 className="text-xl font-bold">Existing public context</h2>{guide?.notes.map(n=><div key={n.heading} className="mt-4 border-t border-white/15 pt-4"><h3 className="text-sm font-bold text-[#f3d8b0]">{n.heading}</h3><p className="mt-2 text-sm leading-relaxed text-white/85">{n.body}</p></div>)}{published&&<div className="mt-6 border-t border-white/15 pt-4"><h3 className="font-bold">Published label note: {published.title}</h3><p className="mt-2 whitespace-pre-wrap text-sm text-white/85">{published.body}</p></div>}<Link className="mt-5 inline-flex min-h-11 items-center text-[#f3d8b0] underline" href={"/songs/"+song.slug}>View public track ↗</Link></aside></div></main>;
}
