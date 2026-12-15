import { EmailCapture } from "@/components/site/EmailCapture";

const footerLinks = {
  Label: [
    { label: "Artists", href: "/artists" },
    { label: "Releases", href: "/releases" },
    { label: "The Vault", href: "/vault" },
    { label: "Songs", href: "/songs" },
    { label: "Producers", href: "/producers" },
    { label: "Merch previews", href: "/shop" },
  ],
  Worlds: [{ label: "Brand Worlds", href: "/brands" }],
  Company: [
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
    { label: "Sound Library & Licensing", href: "/licensing" },
    { label: "Press", href: "mailto:press@sumgrecords.com" },
    { label: "Publishing", href: "/contact?subject=Publishing+Inquiry" },
    { label: "Membership", href: "/membership" },
  ],
};

export function Footer() {
  return (
    <footer className="border-t border-white/5 bg-black mt-0">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 pt-16 pb-10">
        {/* Email capture banner */}
        <div className="border border-white/20 px-4 py-6 sm:px-8 mb-14">
          <div className="flex flex-col md:flex-row md:items-center gap-6 md:gap-12">
            <div className="flex-1 min-w-0">
              <p className="text-xs tracking-[0.3em] uppercase text-white/75 mb-1">
                Stay Connected
              </p>
              <p className="text-sm text-white/80 leading-relaxed">
                New records, artist stories, and label updates.
              </p>
            </div>
            <div className="w-full md:w-96 shrink-0">
              <EmailCapture source="footer" variant="inline" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          {/* Brand column */}
          <div className="md:col-span-1">
            <div className="text-white font-black tracking-[0.12em] uppercase text-sm mb-1">
              SUMG
            </div>
            <div className="text-white/75 font-light tracking-widest text-xs mb-5">
              RECORDS
            </div>
            <p className="text-xs text-white/75 leading-relaxed max-w-[200px] mb-6">
              Independent record label. Artists, releases, and the credits behind them.
            </p>
          </div>

          {/* Link columns */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <p className="text-xs tracking-[0.3em] uppercase text-white/75 mb-5">
                {category}
              </p>
              <ul className="space-y-0">
                {links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="flex min-h-10 items-center text-sm text-white/80 hover:text-white/80 transition-colors duration-300 tracking-wide"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/[0.05] pt-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <p className="text-xs tracking-[0.15em] text-white/70 uppercase">
            &copy; {new Date().getFullYear()} SUMG Records. All rights reserved.
          </p>
          <div className="flex gap-6">
            <a
              href="/privacy"
              className="text-xs tracking-[0.15em] uppercase text-white/70 hover:text-white/80 transition-colors duration-300"
            >
              Privacy
            </a>
            <a
              href="/terms"
              className="text-xs tracking-[0.15em] uppercase text-white/70 hover:text-white/80 transition-colors duration-300"
            >
              Terms
            </a>
            <a
              href="/contact?subject=Publishing+Inquiry"
              className="text-xs tracking-[0.15em] uppercase text-white/70 hover:text-white/80 transition-colors duration-300"
            >
              Publishing
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

