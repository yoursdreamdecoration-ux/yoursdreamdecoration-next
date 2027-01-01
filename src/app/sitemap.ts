import type { MetadataRoute } from "next";
import { CATEGORIES, SERVICES } from "@/lib/catalog";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://yoursdreamdecoration-next.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/all-decorations`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = CATEGORIES.flatMap((cat) => [
    {
      url: `${SITE_URL}/decorations/${cat.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    },
    ...cat.subcategories
      .filter((s) => s.isActive)
      .map((sub) => ({
        url: `${SITE_URL}/decorations/${cat.slug}/${sub.slug}`,
        lastModified: now,
        changeFrequency: "weekly" as const,
        priority: 0.8,
      })),
  ]);

  const serviceRoutes: MetadataRoute.Sitemap = SERVICES.map((svc) => ({
    url: `${SITE_URL}/service/${svc.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.75,
  }));

  return [...staticRoutes, ...categoryRoutes, ...serviceRoutes];
}
