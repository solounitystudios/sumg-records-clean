import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { publicNews } from "@/lib/catalog/public-news";
import Link from "next/link";

export const metadata = { title: "News", alternates:{canonical:"/news"}, openGraph:{url:"/news"} };

export default function NewsPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#06070a] text-white">
        <section className="mx-auto max-w-7xl px-6 pt-32 pb-20 md:px-10">
          <div className="mb-14">
            <p className="mb-3 text-xs uppercase tracking-[0.35em] text-white/40">Latest</p>
            <h1 className="text-4xl font-semibold md:text-6xl">News</h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-white/60">Verified releases and label updates from SUMG Records.</p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {publicNews.map((story) => (
              <article key={story.id} className="rounded-3xl border border-white/10 bg-[#0d1016] p-8">
                <p className="text-sm text-white/60">{story.date} · {story.category}</p>
                <h2 className="mt-3 text-2xl font-semibold"><Link href={story.link}>{story.title}</Link></h2>
                <p className="mt-3 text-white/70">{story.excerpt}</p>
                <a className="mt-4 inline-block text-sm underline" href={story.evidence}>Official release listing</a>
              </article>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
