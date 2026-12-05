import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://formsathi.vercel.app";

  const routes = [
    "",
    "/recommendations",
    "/scholarships",
    "/opportunities",
    "/assistant",
    "/eligibility",
    "/documents",
    "/helpdesk",
    "/pro",
    "/help",
    "/privacy",
    "/terms",
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: route === "" || route === "/recommendations" ? "daily" : "weekly",
    priority: route === "" ? 1 : route === "/scholarships" || route === "/opportunities" ? 0.9 : 0.7,
  }));
}
