import type { CMSRelease, CMSSong } from "../types";
import { bobSlug, bobYouTube, knownRelease, publicVerifiedSongs } from "./verified";

export type ListeningDestination = { name: string; href: string };

const tracksBySlug = new Map(publicVerifiedSongs().map((song) => [song.slug, song]));

/** Promote only source-backed exact recordings, not a title search or an album fallback. */
export function verifiedRecordingLink(song: Pick<CMSSong, "slug" | "id">): string | undefined {
  const source = tracksBySlug.get(song.slug);
  return source?.id === song.id ? source.appleMusicUrl : undefined;
}

/** Album, single, and edition identities come from the public verified snapshot. */
export function verifiedReleaseLinks(release: Pick<CMSRelease, "slug" | "id">): ListeningDestination[] {
  const source = knownRelease(release.slug);
  if (!source || source.id !== release.id) return [];
  return [
    ...(source.appleMusicUrl ? [{ name: "Apple Music", href: source.appleMusicUrl }] : []),
    ...(source.dspLinks?.spotify ? [{ name: "Spotify", href: source.dspLinks.spotify }] : []),
    ...(release.slug === bobSlug ? [{ name: "YouTube", href: bobYouTube }] : []),
  ];
}
