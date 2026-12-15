import Link from "next/link";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";

export const metadata = {
  title: "Contact",
  description:
    "Get in touch with SUMG Records for general enquiries, press and media, artist submissions, brand partnerships, and licensing inquiries.",
  openGraph: {
    title: "Contact — SUMG Records",
    description:
      "Get in touch with SUMG Records for general enquiries, press and media, artist submissions, brand partnerships, and licensing inquiries.",
  },
};

interface Props {
  searchParams: Promise<{ subject?: string | string[] }>;
}

export default async function ContactPage({ searchParams }: Props) {
  const { subject } = await searchParams;
  const subjectLine = typeof subject === "string"
    ? subject.toWellFormed().replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, 120).toWellFormed()
    : "";
  const emailHref = `mailto:contact@sumgrecords.com${subjectLine ? `?subject=${encodeURIComponent(subjectLine)}` : ""}`;

  return (
    <>
      <Navbar />
      <main>
        <section className="pt-28 pb-10 border-b border-[#6c5139] bg-[#201710]">
          <div className="max-w-7xl mx-auto px-6 lg:px-10">
            <p className="text-[10px] tracking-[0.35em] uppercase text-white/75 mb-3">
              Get in Touch
            </p>
            <h1 className="text-5xl md:text-7xl font-black tracking-tight text-white leading-none">
              Contact
            </h1>
          </div>
        </section>

        <section className="py-12">
          <div className="max-w-7xl mx-auto px-6 lg:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

              {/* Contact info */}
              <div>
                <p className="text-[9px] tracking-[0.35em] uppercase text-white/75 mb-10">
                  Direct Lines
                </p>
                <div className="grid gap-5 sm:grid-cols-2">
                  {[
                    { label: "General Enquiries", value: "contact@sumgrecords.com" },
                    { label: "Press & Media", value: "press@sumgrecords.com" },
                    { label: "Artist Submissions", value: "artists@sumgrecords.com" },
                    { label: "Brand Partnerships", value: "brands@sumgrecords.com" },
                  ].map((item) => (
                    <div key={item.label} className="group min-w-0 rounded-xl border border-white/20 bg-[#191511] p-4">
                      <p className="text-[9px] tracking-[0.35em] uppercase text-white/75 mb-2">
                        {item.label}
                      </p>
                      <a
                        href={`mailto:${item.value}`}
                        className="break-all text-sm text-white/85 hover:text-white transition-colors duration-300"
                      >
                        {item.value}
                      </a>
                    </div>
                  ))}
                  <div>
                    <p className="mb-2 text-[10px] uppercase tracking-[0.25em] text-white/65">
                      Publishing &amp; Licensing
                    </p>
                    <Link
                      href="/licensing"
                      className="inline-flex min-h-11 items-center text-sm text-white/80 underline decoration-white/35 underline-offset-4 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4"
                    >
                      Music licensing inquiries
                    </Link>
                  </div>
                </div>

              </div>

              <section aria-labelledby="email-heading" className="border border-white/15 p-6 sm:p-10 self-start">
                <h2 id="email-heading" className="text-2xl font-bold text-white">Send us an email</h2>
                <p className="mt-3 text-sm leading-relaxed text-white/70">
                  Use the address for your topic, or email our general inbox. The button opens a draft in your email app. Nothing is sent until you press Send.
                </p>
                <a href={emailHref} className="mt-6 inline-flex min-h-11 items-center border border-white/35 px-4 py-3 text-sm font-semibold text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-4">
                  Email SUMG Records
                </a>
              </section>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
