import { SITE_ORIGIN as BASE_URL } from "@/lib/catalog/verified";
import type { MetadataRoute } from "next";
import {
  getAllArtists,
  getPublishedReleases,
  getAllBrands,
  getAllProducers,
  getAllPublicSongSlugs,
} from "@/lib/cms";


export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [artists, releases, brands, producers, songSlugs] = await Promise.all([
    getAllArtists(),
    getPublishedReleases(),
    getAllBrands(),
    getAllProducers(),
    getAllPublicSongSlugs(),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: BASE_URL, lastModified: new Date(), priority: 1.0, changeFrequency: "weekly" },
    { url: `${BASE_URL}/artists`, lastModified: new Date(), priority: 0.9, changeFrequency: "weekly" },
    { url: `${BASE_URL}/releases`, lastModified: new Date(), priority: 0.9, changeFrequency: "weekly" },
    { url: `${BASE_URL}/songs`, lastModified: new Date(), priority: 0.8, changeFrequency: "weekly" },
    { url: `${BASE_URL}/producers`, lastModified: new Date(), priority: 0.7, changeFrequency: "monthly" },
    { url: `${BASE_URL}/brands`, lastModified: new Date(), priority: 0.8, changeFrequency: "monthly" },
    { url: `${BASE_URL}/news`, lastModified: new Date(), priority: 0.6, changeFrequency: "weekly" },
    { url: `${BASE_URL}/about`, lastModified: new Date(), priority: 0.7, changeFrequency: "monthly" },
    { url: `${BASE_URL}/licensing`, priority: 0.7, changeFrequency: "monthly" },
    { url: `${BASE_URL}/contact`, lastModified: new Date(), priority: 0.6, changeFrequency: "yearly" },
  ];

  const artistRoutes: MetadataRoute.Sitemap = artists.map((artist) => ({
    url: `${BASE_URL}/artists/${artist.slug}`,
    lastModified: new Date(),
    priority: 0.8,
    changeFrequency: "monthly" as const,
  }));

  const releaseRoutes: MetadataRoute.Sitemap = releases.map((release) => ({
    url: `${BASE_URL}/releases/${release.slug}`,
    ...(release.releaseDate ? {lastModified:new Date(release.releaseDate)} : {}),
    priority: 0.7,
    changeFrequency: "yearly" as const,
  }));

  const songRoutes: MetadataRoute.Sitemap = songSlugs.map((slug) => ({
    url: `${BASE_URL}/songs/${slug}`,
    lastModified: new Date(),
    priority: 0.6,
    changeFrequency: "yearly" as const,
  }));

  const producerRoutes: MetadataRoute.Sitemap = producers.map((producer) => ({
    url: `${BASE_URL}/producers/${producer.slug}`,
    lastModified: new Date(),
    priority: 0.6,
    changeFrequency: "monthly" as const,
  }));

  const brandRoutes: MetadataRoute.Sitemap = brands
    .map((brand) => ({
      url: `${BASE_URL}/brands/${brand.slug}`,
      lastModified: new Date(),
      priority: 0.7,
      changeFrequency: "monthly" as const,
    }));

  return [
    ...staticRoutes,
    ...artistRoutes,
    ...releaseRoutes,
    ...songRoutes,
    ...producerRoutes,
    ...brandRoutes,
  ];
}
