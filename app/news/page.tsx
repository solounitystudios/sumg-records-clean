import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { publicNews } from "@/lib/catalog/public-news";
import { getPublishedReleases } from "@/lib/cms";
import { ReleaseCard } from "@/components/cards/ReleaseCard";
import Link from "next/link";

export const metadata={title:"SUMG Journal",alternates:{canonical:"/news"},openGraph:{url:"/news"}};

export default async function NewsPage(){
 const releases=await getPublishedReleases();
 const stories=[...publicNews].sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));
 const featured=stories[0];
 const record=featured?releases.find(r=>"/releases/"+r.slug===featured.link):undefined;
 const archive=releases.filter(r=>r.releaseDate&&r.releaseDate<=new Date().toISOString().slice(0,10)).sort((a,b)=>b.releaseDate.localeCompare(a.releaseDate));
 return <><Navbar/><main className="min-h-screen bg-[#100d0c] text-white">
 <header className="border-b border-[#6c5139] bg-[#201710] px-6 pb-10 pt-28 lg:px-10"><div className="mx-auto max-w-7xl"><p className="text-xs font-bold uppercase tracking-[.25em] text-[#e6be77]">The label / Editorial desk</p><h1 className="mt-3 font-serif text-[clamp(3.5rem,9vw,8rem)] leading-none tracking-tight text-[#f4dfbf]">SUMG Journal.</h1><p className="mt-5 max-w-2xl text-base leading-relaxed text-white/85">Verified label announcements, new recordings and the creative worlds behind our catalog.</p><div className="mt-6 flex flex-wrap gap-4"><a href="#label-news" className="sumg-site-focus inline-flex min-h-11 items-center border border-[#e6be77]/50 px-4 text-sm font-semibold text-[#e6be77]">Label news</a><a href="#release-desk" className="sumg-site-focus inline-flex min-h-11 items-center border border-[#e6be77]/50 px-4 text-sm font-semibold text-[#e6be77]">Release desk</a></div></div></header>
 <section id="label-news" className="mx-auto max-w-7xl scroll-mt-24 px-6 py-12 lg:px-10"><h2 className="text-3xl font-bold">Label news</h2>
 {featured&&<article className="mt-6 grid overflow-hidden rounded-xl border border-[#7e6347] bg-[#191411] md:grid-cols-[minmax(0,.7fr)_minmax(0,1fr)]"><div className="relative grid min-h-52 place-items-center bg-[#201811]">{record?.coverArtUrl?(
 // eslint-disable-next-line @next/next/no-img-element
 <img src={record.coverArtUrl} alt={record.title+" cover"} className="h-full max-h-[26rem] w-full object-contain" loading="lazy"/>
 ):<span className="p-8 font-serif text-4xl text-[#f4dfbf]">SUMG</span>}</div><div className="flex flex-col justify-center p-6 sm:p-10"><p className="text-sm font-semibold text-[#e6be77]">{featured.date} · {featured.category}</p><h3 className="mt-3 text-3xl font-black tracking-tight sm:text-5xl"><Link href={featured.link}>{featured.title}</Link></h3><p className="mt-4 text-base text-white/85">{featured.excerpt}</p><div className="mt-6 flex flex-wrap gap-3"><Link className="sumg-site-focus inline-flex min-h-12 items-center bg-[#e6be77] px-4 text-sm font-bold text-black" href={featured.link}>Explore release ↗</Link><a className="sumg-site-focus inline-flex min-h-12 items-center border border-white/25 px-4 text-sm" href={featured.evidence}>Official listing ↗</a></div></div></article>}
 <div className="mt-5 grid gap-4 sm:grid-cols-2">{stories.slice(1).map(s=><article key={s.id} className="border border-white/20 p-5"><p className="text-sm text-[#e6be77]">{s.date} · {s.category}</p><h3 className="mt-2 text-xl font-bold"><Link href={s.link}>{s.title}</Link></h3><p className="mt-2 text-white/80">{s.excerpt}</p><a className="mt-3 inline-flex min-h-11 items-center underline" href={s.evidence}>Official source</a></article>)}</div></section>
 <section id="release-desk" className="scroll-mt-24 border-y border-[#6c5139] bg-[#efddbd] text-[#21170f]"><div className="mx-auto max-w-7xl px-6 py-12 lg:px-10"><p className="text-xs font-bold uppercase tracking-widest">Catalog dispatches</p><h2 className="mt-2 font-serif text-4xl sm:text-6xl">The release desk.</h2><p className="mt-3 max-w-2xl leading-relaxed">Recent entries from our published catalog, ordered by recording release date. These are catalog updates, not separately reported news articles.</p><div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">{archive.slice(0,12).map(r=><Link key={r.slug} href={"/releases/"+r.slug} className="min-w-0 overflow-hidden rounded-lg bg-[#181310] text-white"><ReleaseCard release={r}/></Link>)}</div><Link href="/releases" className="mt-6 inline-flex min-h-12 items-center border border-current px-5 font-bold">Browse entire catalog ↗</Link></div></section></main><Footer/></>;
}
