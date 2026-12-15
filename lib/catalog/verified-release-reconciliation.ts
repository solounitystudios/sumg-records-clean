import type { CMSRelease } from "../types";

// Verified against Apple Music US album and song metadata on 2026-12-14.
// A temporary reconciliation layer for the known track-as-single import.
// Preserve original database records and direct URLs until migration is reviewed.
const groups = [
  { slug: "zyson-tangerine-dreams", artist: "Zyson", date: "2025-11-10", id: "1853144282", url: "https://music.apple.com/us/album/tangerine-dreams/1853144282", art: "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/61/30/8b/61308b65-c8a6-3d5d-afef-07c45e6eafeb/artwork.jpg/1000x1000bb.jpg", type: "Album", children: ["zyson-aquasonic-aqua-donia","zyson-blue-haze","zyson-chrome-halo-frequency-i","zyson-electric-palms","zyson-emerald-prayer","zyson-luxury-frequency","zyson-nova-lagos","zyson-orbit","zyson-skrrt","zyson-solar-static-frequency-ii","zyson-temporary-heaven","zyson-velvet-channel-frequency-iii","zyson-velvet-moon","zyson-venom-therapy","zyson-where-i-been-spoken-word"] },
  { slug: "zyson-sul-in-the-cld", artist: "Zyson", date: "2025-12-12", id: "1856818725", url: "https://music.apple.com/us/album/s%C3%B8ul-in-the-c%C3%B8ld/1856818725", art: "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/f3/0c/ea/f30cead1-e1d2-846b-875a-022484da6d4c/artwork.jpg/1000x1000bb.jpg", type: "Album", children: ["zyson-b-w-34o","zyson-bad-algnment","zyson-bdyrne","zyson-ctrne-mrage","zyson-cld-ink-warm-sheets","zyson-cld-seat-cnfessn","zyson-cllarbne","zyson-dear-dad","zyson-fade-slw","zyson-glden-hur","zyson-mnwave"] },
  { slug: "mar-rick-vibez-dont-mizz", artist: "Mar Rick", date: "2026-02-20", id: "1879384622", url: "https://music.apple.com/us/album/vibez-dont-mizz-single/1879384622", art: "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/a0/68/f3/a068f38b-7826-4e8d-d64c-282524fba46a/artwork.jpg/1000x1000bb.jpg", type: "Single", children: [] },
  { slug: "sorin-sinful", artist: "Sorin", date: "2026-02-27", id: "1879320637", url: "https://music.apple.com/us/album/sinful-single/1879320637", art: "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/ed/c9/65/edc965a5-dcc7-5da9-249f-053f9f37f347/artwork.jpg/1000x1000bb.jpg", type: "Single", children: [] },
  { slug: "zyson-calatrava-frio", artist: "Zyson", date: "2026-03-06", id: "1879690554", url: "https://music.apple.com/us/album/calatrava-frio-single/1879690554", art: "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/93/e4/f1/93e4f1a1-b61d-f254-6cff-a15aa75abeac/artwork.jpg/1000x1000bb.jpg", type: "Single", children: [] },
  { slug: "lysandra-noir-never-in-the-sun", artist: "Lysandra Noir", date: "2026-03-06", id: "1879404630", url: "https://music.apple.com/us/album/never-in-the-sun-single/1879404630", art: "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/56/cb/0d/56cb0d8c-2826-8f52-15fe-3c6a1b0f74fa/artwork.jpg/1000x1000bb.jpg", type: "Single", children: [] },
] as const;
const matchesArtist = (r: CMSRelease, artist: string) => r.artistName.trim().toLowerCase() === artist.toLowerCase();
const legacyDate = "2026-05-05";
function parentFor(r: CMSRelease) {
  return groups.find(g=>matchesArtist(r,g.artist) && (g.slug===r.slug || (g.children as readonly string[]).includes(r.slug)));
}
export function reconcileRelease(r: CMSRelease): CMSRelease {
  const g=parentFor(r);
  if(!g || (r.releaseDate!==legacyDate && r.releaseDate!==g.date)) return r;
  const parent=g.slug===r.slug;
  return {...r, releaseDate:g.date, coverArtUrl:r.coverArtUrl?.trim() || g.art,
    ...(parent ? {type:g.type,appleMusicAlbumId:r.appleMusicAlbumId || g.id,appleMusicUrl:r.appleMusicUrl || g.url} : {})};
}
export function sortReleases<T extends { releaseDate:string; slug:string }>(rows: readonly T[], order: "newest" | "oldest" = "newest"): T[] {
  const key=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s??"") && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().slice(0,10)===s ? s : "";
  return [...rows].sort((a,b)=>{ const x=key(a.releaseDate), y=key(b.releaseDate); return Number(!!y)-Number(!!x) || (order==="newest"?y.localeCompare(x):x.localeCompare(y)) || a.slug.localeCompare(b.slug); });
}
export function publicReleaseIndex(rows: CMSRelease[]): CMSRelease[] {
  const activeGroups=groups.filter(g=>rows.some(r=>r.slug===g.slug && matchesArtist(r,g.artist) && (r.releaseDate===legacyDate || r.releaseDate===g.date)));
  return sortReleases(rows.filter(r=>!activeGroups.some(g=>matchesArtist(r,g.artist) && (r.releaseDate===legacyDate || r.releaseDate===g.date) && (g.children as readonly string[]).includes(r.slug))).map(reconcileRelease));
}
export function relatedImportedReleaseSlugs(slug:string): string[] {
  const g=groups.find(g=>g.slug===slug);
  return g ? [g.slug,...g.children] : [slug];
}
