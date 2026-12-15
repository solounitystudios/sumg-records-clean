import { ProducerExplorer } from "@/components/home/ProducerExplorer";
import { bobCreditsForContributor } from "@/lib/catalog/bob-public-credits";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { ProducerCard } from "@/components/cards/ProducerCard";
import { getAllProducers, getPublishedReleases } from "@/lib/cms";

export const metadata = {
  alternates: { canonical: "/producers" },
  title: "Producers",
  description:
    "Meet the producer network behind SUMG Records — architects of sound building environments for the artists they serve.",
  openGraph: {
    url: "/producers",
    title: "Producers — SUMG Records",
    description:
      "Meet the producer network behind SUMG Records — architects of sound building environments for the artists they serve.",
  },
};

export default async function ProducersPage() {
  const [allProducers,releases] = await Promise.all([getAllProducers(),getPublishedReleases()]);
  const producers=allProducers.filter(p=>!p.status||p.status==='active');
  return (
    <>
      <Navbar />
      <main>
        {/* Page hero */}
        <section className="relative pt-28 pb-10 border-b border-white/5 overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-end pr-10 select-none pointer-events-none overflow-hidden">
            <span className="text-[15vw] font-black text-white/[0.018] tracking-tighter leading-none">
              PRODUCERS
            </span>
          </div>
          <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-10">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-[10px] tracking-[0.35em] uppercase text-white/75 mb-3">
                  Behind the Sound
                </p>
                <h1 className="text-5xl md:text-7xl font-black tracking-tight text-white leading-none">
                  Producers
                </h1>
              </div>
              <p className="hidden md:block text-xs text-white/75 max-w-[200px] text-right leading-relaxed">
                The architects of the SUMG sound.
              </p>
            </div>
          </div>
        </section>

        <ProducerExplorer producers={producers.map(p=>({slug:p.slug,name:p.name,specialty:p.specialty,signature:p.signature,releases:releases.filter(r=>r.producerSlugs?.includes(p.slug)||(r.slug==="bob-beauty-over-brains"&&bobCreditsForContributor(p.slug).length>0)).map(r=>({slug:r.slug,title:r.title,artistName:r.artistName}))}))}/>
        <section className="py-12 max-w-7xl mx-auto px-6 lg:px-10">
          {producers.length === 0 && (
            <p className="text-white/75 italic text-sm">No producers yet.</p>
          )}
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {producers.map((producer, i) => (
              <a key={producer.id} href={`/producers/${producer.slug}`} className="sumg-site-focus block rounded-xl border border-white/20 bg-[#191511] p-3 hover:border-[#e6be77]">
                <ProducerCard producer={producer} index={i} />
              </a>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
