import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";

export const metadata = {
  title: "About",
  description:
    "SUMG Records is an independent music label. Explore its artist roster, released music, and creative projects.",
  openGraph: {
    title: "About — SUMG Records",
    description:
      "SUMG Records is an independent music label. Explore its artist roster, released music, and creative projects.",
  },
};

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main>
        {/* Hero */}
        <section className="relative pt-36 pb-24 border-b border-white/5 overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-end pr-8 select-none pointer-events-none overflow-hidden">
            <span className="text-[18vw] font-black text-white/[0.018] tracking-tighter leading-none">
              SUMG
            </span>
          </div>
          <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-10">
            <p className="text-[10px] tracking-[0.35em] uppercase text-white/25 mb-3">
              Who We Are
            </p>
            <h1 className="text-5xl md:text-7xl font-black tracking-tight text-white leading-none mb-10">
              About
              <br />
              <span className="text-white/30">SUMG</span>
            </h1>
            <div className="max-w-2xl space-y-6 text-base text-white/45 leading-loose">
              <p>SUMG Records is an independent music label. This site brings together the artist roster, released music, and documented production credits.</p>
              <p>Brand Worlds shows projects in development. A concept or product preview is not a store launch or an offer to buy.</p>
            </div>
          </div>
        </section>

        {/* CTA strip */}
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-6 lg:px-10">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-8">
              <div>
                <p className="text-[10px] tracking-[0.35em] uppercase text-white/25 mb-2">
                  Ready to explore?
                </p>
                <p className="text-2xl font-black text-white tracking-tight">
                  Discover the SUMG ecosystem.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <a
                  href="/artists"
                  className="inline-flex items-center gap-2 bg-white text-black text-[10px] tracking-[0.25em] uppercase px-7 py-3.5 font-semibold hover:bg-white/90 transition-colors duration-300"
                >
                  Artists
                </a>
                <a
                  href="/contact"
                  className="inline-flex items-center gap-2 border border-white/15 text-white text-[10px] tracking-[0.25em] uppercase px-7 py-3.5 hover:border-white/35 hover:bg-white/[0.03] transition-all duration-300"
                >
                  Contact Us
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
