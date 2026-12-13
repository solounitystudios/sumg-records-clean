import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { licensingInbox, licensingInquiry, licensingUses } from "@/lib/catalog/licensing-intake";

export const metadata: Metadata = {
  title: "Sound Library & Licensing",
  description: "Request music clearance for a SUMG Records recording. Tell the label your intended use, version, territory, term and deadline.",
  alternates: { canonical: "/licensing" },
  openGraph: { title: "Sound Library & Licensing · SUMG Records", url: "/licensing" }
};

export default function LicensingPage() {
  return (
    <>
      <Navbar />
      <main className="sumg-library">
        <section className="sumg-library-hero">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <p className="sumg-library-kicker">SUMG / Music for picture</p>
            <h1>Sound<br />Library.</h1>
            <p className="sumg-library-deck">Tell us what you’re making, what it should sound like and how the music will be used.</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <a className="sumg-license-primary sumg-site-focus" href={licensingInquiry("")}>Open a licensing brief</a>
              <Link className="sumg-library-outline sumg-site-focus" href="/songs">Search released recordings</Link>
            </div>
          </div>
        </section>
        <section aria-labelledby="license-title" className="sumg-library-paper">
          <div className="mx-auto max-w-7xl px-6 py-14 lg:px-10 lg:py-20">
            <p className="sumg-library-kicker">01 / Start with the use</p>
            <h2 id="license-title" className="mb-6 text-4xl font-bold tracking-tight">What are you making?</h2>
            <ol className="sumg-license-list">
              {licensingUses.map(([title, detail], i) => (
                <li key={title}>
                  <span aria-hidden="true" className="font-mono text-sm">{String(i + 1).padStart(2, "0")}</span>
                  <div><h3>{title}</h3><p>{detail}</p></div>
                  <a href={licensingInquiry(title)} className="sumg-site-focus" aria-label={"Draft a brief for " + title}>Draft brief <span aria-hidden="true">↗</span></a>
                </li>
              ))}
            </ol>
            <p className="mt-7 max-w-2xl">The link opens a draft addressed to {licensingInbox}. Nothing is sent until you send it from your email app.</p>
          </div>
        </section>
        <section className="mx-auto grid max-w-7xl gap-8 px-6 py-14 text-[#efe4d6] lg:grid-cols-2 lg:px-10">
          <div><p className="sumg-library-kicker">02 / Match the exact version</p><h2 className="mt-2 text-3xl font-bold">Released does not mean cleared.</h2><p className="mt-4 max-w-xl leading-relaxed">The public catalogue is for listening and reference. No tracks, instrumentals, stems or edits are listed as pre-cleared. Master and composition permissions are reviewed separately for each project. Do not use a recording before written approval.</p></div>
          <div><p className="sumg-library-kicker">03 / Composition and publishing</p><h2 className="mt-2 text-3xl font-bold">Ask about the work.</h2><p className="mt-4 max-w-xl leading-relaxed">For composition, credit, administration or other publishing questions, include the title and recording version when known.</p><Link className="sumg-library-outline sumg-site-focus mt-6" href="/contact?subject=Publishing+Inquiry">Publishing inquiry</Link></div>
        </section>
      </main>
      <Footer />
    </>
  );
}
