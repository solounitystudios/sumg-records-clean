import { bobYouTube } from "@/lib/catalog/verified";
import Image from "next/image";

const links = [
  { label: "Album on YouTube", href: bobYouTube },
  { label: "View tracklist", href: "/releases/bob-beauty-over-brains" },
  { label: "Album on Apple Music", href: "https://music.apple.com/us/album/b-o-b-beauty-over-brains/6844747828" },
  { label: "Album on Spotify", href: "https://open.spotify.com/album/0qqoWRQququ2bQc7JcGJ5i" },
  { label: "Play Mi Body on Apple Music", href: "https://music.apple.com/us/album/mi-body-feat-lysandra-noir/6844747828?i=6844747835" },
] as const;

// Editorial spotlight for an already released album; CMS records remain authoritative.
export function BobReleaseSpotlight() {
  return (
    <section aria-labelledby="bob-release-title" className="border-b border-white/10 bg-[#100b05]">
      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-14 sm:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] sm:items-center lg:gap-12 lg:px-10">
        <Image
          src="https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/4b/09/fd/4b09fd43-a020-661b-73b0-67ca111d5ba1/artwork.jpg/800x800bb.jpg"
          alt="B.O.B. (Beauty Over Brains) album cover"
          width={800}
          height={800}
          sizes="(max-width: 639px) 192px, 256px"
          className="aspect-square w-full max-w-48 border border-white/15 object-cover sm:max-w-64"
        />
        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.24em] text-amber-300">Featured release · Out now</p>
          <h2 id="bob-release-title" className="text-3xl font-black tracking-tight text-white md:text-5xl">B.O.B. (Beauty Over Brains)</h2>
          <p className="mt-3 text-white/75">Turkz · 12-track album</p>
          <p className="mt-2 text-sm text-white/80">Featured track: “Mi Body” (feat. Lysandra Noir)</p>
          <div className="mt-6 flex flex-wrap gap-3">
            {links.map(({ label, href }) => (
              <a key={href} href={href} className="inline-flex min-h-11 items-center border border-amber-200/40 px-4 py-2 text-sm font-medium text-amber-100 transition-colors hover:bg-amber-100 hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300">
                {label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
