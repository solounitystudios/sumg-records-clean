import type { CMSRelease } from "@/lib/types";

export type ReleaseSearch = { q?: string | string[]; artist?: string | string[]; type?: string | string[]; order?: string | string[] };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() ?? "";
const normalize = (v: string) => v.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/(?<=\w)\.(?=\w|\s|$)/g, "");
const types = ["Single", "EP", "Album", "Mixtape"] as const;

export function releaseBrowse(releases: CMSRelease[], params: ReleaseSearch = {}) {
  const artists = [...new Map([...releases.map((release) => [release.artistSlug, release.artistName] as const), ["turkz", "Turkz"] as const])]
    .sort((a, b) => a[1].localeCompare(b[1]));
  const q = one(params.q).slice(0, 100);
  const requestedArtist = one(params.artist);
  const rawArtist = requestedArtist === "mar-rick" ? "marrick" : requestedArtist;
  const artist = artists.some(([slug]) => slug === rawArtist) ? rawArtist : "";
  const rawType = one(params.type);
  const type = types.find((item) => item === rawType) ?? "";
  const order = one(params.order) === "oldest" ? "oldest" : "newest";
  const terms = normalize(q).split(/\s+/).filter(Boolean);
  const spotlightMatches = (!artist || artist === "turkz") && (!type || type === "Album")
    && terms.every((term) => normalize("B.O.B. Beauty Over Brains Mi Body Turkz Lysandra Noir").includes(term));
  return {
    artists, spotlightMatches,
    types: types.filter((item) => item === "Album" || releases.some((release) => release.type === item)),
    q, artist, type, order,
    filtered: Boolean(q || artist || type),
    results: [...releases]
      .filter((r) => (!artist || r.artistSlug === artist) && (!type || r.type === type)
        && terms.every((term) => normalize(r.title + " " + r.artistName + (r.slug === "bob-beauty-over-brains" ? " Mi Body Lysandra Noir" : "")).includes(term)))
      .sort((a,b)=>Number(!!b.releaseDate)-Number(!!a.releaseDate) || (order==='oldest'?(a.releaseDate||'').localeCompare(b.releaseDate||''):(b.releaseDate||'').localeCompare(a.releaseDate||'')) || a.title.localeCompare(b.title) || a.slug.localeCompare(b.slug)),
  };
}
