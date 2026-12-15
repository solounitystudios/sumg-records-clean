import { bobCreditsForContributor, bobSummaryForContributor } from "@/lib/catalog/bob-public-credits";
import { bobSongs } from "@/lib/catalog/verified";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { getAllProducers, getProducerBySlug, getPublishedReleases } from "@/lib/cms";
import { ReleaseCard } from "@/components/cards/ReleaseCard";

interface Props { params: Promise<{ slug: string }> }
export async function generateStaticParams(){return (await getAllProducers()).map(p=>({slug:p.slug}));}
export async function generateMetadata({params}:Props){const {slug}=await params;const p=await getProducerBySlug(slug);if(!p)return{title:"Producer Not Found"};const description=bobSummaryForContributor(slug)??p.signature??p.name+" — SUMG Records";return {title:p.name,description,alternates:{canonical:"/producers/"+slug},openGraph:{title:p.name+" — SUMG Records",description}};}
export default async function ProducerPage({params}:Props){
 const {slug}=await params;
 const [producer,releases,roster]=await Promise.all([getProducerBySlug(slug),getPublishedReleases(),getAllProducers()]);
 if(!producer)notFound();
 const credits=bobCreditsForContributor(slug);
 const linked=releases.filter(r=>r.producerSlugs?.includes(slug)||(r.slug==="bob-beauty-over-brains"&&credits.length>0));
 const tracks=new Set(credits.map(c=>c.track)).size;
 const roles=[...new Set(credits.map(c=>c.role))];
 return <><Navbar/><main className="min-h-screen bg-[#100d0c] text-white">
 <header className="border-b border-[#6c5139] bg-[radial-gradient(ellipse_at_top_right,#3b2d1d,#100d0c_70%)] px-6 pb-12 pt-28 lg:px-10">
  <div className="mx-auto max-w-7xl"><Link href="/producers" className="sumg-site-focus inline-flex min-h-11 items-center text-sm font-semibold text-[#f0d1a6]">← All producers</Link><div className="mt-6 grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,.65fr)]">
  <div className="min-w-0"><p className="text-xs font-bold uppercase tracking-[.2em] text-[#e6be77]">SUMG / Producer DNA</p><h1 className="mt-3 break-words text-[clamp(2.8rem,7vw,5.5rem)] font-black leading-none tracking-tighter">{producer.name}</h1><p className="mt-4 text-lg text-white/85">{bobSummaryForContributor(slug)||producer.specialty||"Production catalog"}</p><dl className="mt-6 grid grid-cols-2 gap-3 border-y border-white/20 py-5"><div><dt className="text-sm text-white/75">Verified B.O.B. tracks</dt><dd className="mt-2 text-3xl font-bold">{tracks}</dd></div><div><dt className="text-sm text-white/75">Linked releases</dt><dd className="mt-2 text-3xl font-bold">{linked.length}</dd></div></dl><a href="#producer-credits" className="sumg-site-focus mt-5 inline-flex min-h-12 items-center bg-[#e6be77] px-5 text-sm font-bold text-black">Explore credits ↓</a></div>
  <div className="relative isolate grid aspect-[4/3] place-items-center overflow-hidden rounded-xl border border-[#806446] bg-[#211912]"><svg aria-hidden="true" viewBox="0 0 320 240" className="absolute inset-0 -z-10 h-full w-full" fill="none">{Array.from({length:12},(_,i)=><ellipse key={i} cx="160" cy="120" rx={20+i*12} ry={14+i*8} stroke="#e6be77" strokeOpacity={.16+i*.015}/>)}{Array.from({length:24},(_,i)=><path key={i} d={"M"+(i*14)+" 240V"+(188-((i*37)%72))} stroke="#e6be77" strokeOpacity=".24"/>)}</svg><div className="p-5 text-center"><p className="text-6xl font-black tracking-tighter text-[#e6be77]">{producer.name.slice(0,2).toUpperCase()}</p><p className="mt-3 text-xs uppercase tracking-widest text-white/85">Producer identity / SUMG</p></div></div>
  </div></div>
 </header>
 <section id="producer-credits" className="mx-auto max-w-7xl scroll-mt-24 px-6 py-12 lg:px-10"><p className="text-xs font-bold uppercase tracking-widest text-[#e6be77]">Recording dossier</p><h2 className="mt-2 text-3xl font-bold">Verified B.O.B. credits</h2>{roles.length>0&&<p className="mt-3 text-sm text-white/80">{roles.join(" · ")}</p>}
 {credits.length?<div className="mt-6 divide-y divide-white/15 rounded-xl border border-white/20 bg-[#191511]">{credits.map(c=><Link key={c.track+":"+c.role} href={"/songs/"+bobSongs[c.track-1].slug} className="sumg-site-focus grid min-h-16 grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-3 p-4 hover:bg-white/5"><span className="text-xs tabular-nums text-[#e6be77]">{String(c.track).padStart(2,"0")}</span><span className="min-w-0 break-words font-semibold">{bobSongs[c.track-1].title}<span className="mt-1 block text-sm font-normal text-white/75">{c.role}</span></span><span aria-hidden="true" className="text-[#e6be77]">↗</span></Link>)}</div>:<p className="mt-5 text-white/75">No B.O.B. track credits are documented here yet. This does not establish the absence of other credits.</p>}</section>
 <section className="border-y border-white/15 bg-[#181310]"><div className="mx-auto max-w-7xl px-6 py-12 lg:px-10"><h2 className="text-3xl font-bold">Linked discography</h2>{linked.length?<div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">{linked.map(r=><Link key={r.slug} href={"/releases/"+r.slug}><ReleaseCard release={r}/></Link>)}</div>:<p className="mt-4 text-white/75">No release links are published for this producer yet.</p>}</div></section>
 <section className="mx-auto max-w-7xl px-6 py-12 lg:px-10"><h2 className="text-2xl font-bold">Explore the producer network</h2><div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{roster.filter(p=>p.slug!==slug&&(!p.status||p.status==="active")).map(p=><Link key={p.slug} href={"/producers/"+p.slug} className="sumg-site-focus min-h-12 rounded border border-white/20 p-4 font-semibold hover:border-[#e6be77]">{p.name} ↗</Link>)}</div></section></main><Footer/></>;
}
