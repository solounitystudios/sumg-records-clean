export function VisionSection() {
  return (
    <section id="vision" className="border-t border-[#6d5038]/60 bg-[#18110e]">
      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-14 md:grid-cols-[1fr_auto] md:items-end lg:px-10">
        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#d9ad83]">The Label</p>
          <h2 className="text-4xl font-black tracking-tight text-[#fff1e0] md:text-5xl">Independent by design.</h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#e4cfbf]">SUMG Records is an independent record label. Explore our artists, the records they make, and the credits behind each release.</p>
        </div>
        <div id="brands" className="flex flex-wrap gap-5 text-sm font-semibold text-[#f5d4b6]">
          <a href="/about" className="sumg-site-focus inline-flex min-h-11 items-center underline underline-offset-4">About the label</a>
          <a href="/about#brand-worlds" className="sumg-site-focus inline-flex min-h-11 items-center underline underline-offset-4">Creative projects</a>
        </div>
      </div>
    </section>
  );
}
