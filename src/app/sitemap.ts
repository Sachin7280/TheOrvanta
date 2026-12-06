import type { MetadataRoute } from "next";
import {
  getPublicProducts,
  getPublicSamples,
  getPublicServices,
  getPublicTeam,
} from "@/lib/public-data";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "https://orvanta.in";

  const staticRoutes = [
    "",
    "/services",
    "/portfolio",
    "/store",
    "/team",
    "/about",
    "/contact",
    "/privacy",
    "/terms",
    "/refund",
  ].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: new Date(),
  }));

  const [services, samples, products, team] = await Promise.all([
    getPublicServices(),
    getPublicSamples(),
    getPublicProducts(),
    getPublicTeam(),
  ]);

  const dynamicRoutes: MetadataRoute.Sitemap = [
    ...services.map((s) => ({
      url: `${baseUrl}/services/${s.slug}`,
      lastModified: new Date(),
    })),
    ...samples.map((s) => ({
      url: `${baseUrl}/portfolio/${s.slug}`,
      lastModified: new Date(),
    })),
    ...products.map((p) => ({
      url: `${baseUrl}/store/${p.slug}`,
      lastModified: new Date(),
    })),
    ...team.map((m) => ({
      url: `${baseUrl}/team/${m.slug}`,
      lastModified: new Date(),
    })),
  ];

  return [...staticRoutes, ...dynamicRoutes];
}
