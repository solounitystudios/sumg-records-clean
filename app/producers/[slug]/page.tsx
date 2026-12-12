import { bobCreditsForContributor, bobSummaryForContributor } from "@/lib/catalog/bob-public-credits";
import { bobSongs } from "@/lib/catalog/verified";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { getAllProducers, getProducerBySlug } from "@/lib/cms";

interface Props { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return (await getAllProducers()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const producer = await getProducerBySlug(slug);
  if (!producer) return { title: "Producer Not Found" };
  const bioDesc = producer.bio
    ? producer.bio.length > 160
      ? `${producer.bio.slice(0, 160)}…`
      : producer.bio
    : `${producer.name} — producer at SUMG Records. Specialty: ${producer.specialty}.`;
  return {
    title: producer.name,
    description: bioDesc,
    openGraph: {
      title: `${producer.name} — SUMG Records`,
      description: bioDesc,
    },
  };
}

export default async function ProducerPage({ params }: Props) {
  const { slug } = await params;
  const producer = await getProducerBySlug(slug);
  if (!producer) notFound();

  return (
    <>
      <Navbar />
      <main>
        {/* Hero */}
        <section className="relative min-h-[55vh] flex flex-col justify-end bg-black border-b border-white/5 overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-center select-none pointer-events-none">
            <span className="text-[30vw] font-black text-white/[0.025] tracking-tighter leading-none">
              {producer.name.charAt(0)}
            </span>
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />

          {/* Breadcrumb */}
          <div className="absolute top-24 left-0 right-0 z-10">
            <div className="max-w-7xl mx-auto px-6 lg:px-10">
              <a href="/producers" className="text-[10px] tracking-[0.25em] uppercase text-white/25 hover:text-white/60 transition-colors duration-300">
                ← Producers
              </a>
            </div>
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-10 pb-24 pt-44">
            <p className="text-[10px] tracking-[0.35em] uppercase text-white/30 mb-3">{producer.specialty}</p>
            <h1 className="text-6xl md:text-8xl font-black tracking-tight text-white leading-none mb-6">{producer.name}</h1>
            {bobSummaryForContributor(slug)&&<p className="max-w-sm text-sm text-white/70">{bobSummaryForContributor(slug)}</p>}
          </div>
        </section>

        {producer.bio && (
          <section className="py-20 border-b border-white/5">
            <div className="max-w-7xl mx-auto px-6 lg:px-10">
              <div className="max-w-2xl">
                <p className="text-[10px] tracking-[0.3em] uppercase text-white/25 mb-6">Profile</p>
                <p className="text-base text-white/50 leading-loose">{producer.bio}</p>
              </div>
            </div>
          </section>
        )}

        <section className="py-20 border-b border-white/5">
          <div className="max-w-7xl mx-auto px-6 lg:px-10">
            <p className="text-[10px] tracking-[0.3em] uppercase text-white/25 mb-6">Signature Sound</p>
            <blockquote className="border-l-2 border-white/10 pl-6">
              <p className="text-xl md:text-2xl text-white/55 italic leading-relaxed max-w-xl">&ldquo;{producer.signature}&rdquo;</p>
            </blockquote>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-6 lg:px-10 flex items-center justify-between">
            <a
              href="/producers"
              className="text-[10px] tracking-[0.25em] uppercase text-white/25 hover:text-white transition-colors duration-300"
            >
              ← All Producers
            </a>
            <a
              href="/releases"
              className="text-[10px] tracking-[0.25em] uppercase text-white/25 hover:text-white transition-colors duration-300"
            >
              See Releases →
            </a>
          </div>
        </section>
      </main>
      {bobCreditsForContributor(slug).length>0&&<section className="mx-auto max-w-7xl px-6 py-12" aria-label="Track credit details">
        <h2 className="text-xl font-semibold">Verified B.O.B. credits</h2>
        <ul className="mt-4 grid gap-2">{bobCreditsForContributor(slug).map(c=><li key={c.track+":"+c.role}><a className="underline" href={`/songs/${bobSongs[c.track-1].slug}`}>{bobSongs[c.track-1].title}</a> · {c.role}</li>)}</ul>
      </section>}
      <Footer />
    </>
  );
}
