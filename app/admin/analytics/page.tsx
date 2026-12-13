import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getArtists } from "@/lib/db/artists";
import { getArtistSpotifySnapshots } from "@/lib/cms/admin-spotify";
import { SourceHold } from "@/components/admin/SourceHold";
export const dynamic = "force-dynamic";
export const metadata = { title: "Analytics — SUMG Admin" };
export default async function Page() {
  await requireAdmin();
  const artists = await getArtists().catch(()=>null);
  const linked = artists?.filter(a=>a.spotifyId).slice(0,8)??[];
  const dates=await Promise.all(linked.map(async a=>{
    const snapshots=await getArtistSpotifySnapshots(a.slug).catch(()=>null);
    const t=snapshots?.find(s=>s.spotifyId===a.spotifyId&&Number.isFinite(Date.parse(s.snapshotAt)))?.snapshotAt;
    return {name:a.name,slug:a.slug,t};
  }));
  return <>
    <SourceHold title="Analytics" intro="Streams, artist listeners and revenue are held until account, reporting period and coverage are verified." />
    <section className="mx-auto max-w-5xl px-6 pb-10 md:px-10" aria-labelledby="spotify-profiles">
      <h2 id="spotify-profiles" className="text-xl font-semibold">Spotify profile evidence</h2>
      <p className="my-2 text-sm text-white/75">Dates are from stored Spotify profile snapshots for the linked artist ID. They are not financial or Spotify for Artists reporting periods.</p>
      {dates.length?<ul className="mt-3">{dates.map(a=><li key={a.slug} className="py-2">{a.name} · {a.t?<time dateTime={a.t}>{a.t}</time>:"Unavailable"}</li>)}</ul>:<p className="py-2 text-white/70">Snapshot coverage unavailable.</p>}
      <Link href="/admin/spotify" className="underline underline-offset-4">Review Spotify profiles</Link>
    </section>
  </>;
}
