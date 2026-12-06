import type { MetadataRoute } from "next";

const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL || "https://nanoinvest.vercel.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/como-funciona"],
        disallow: ["/api", "/dashboard", "/login", "/register"],
      },
    ],
    sitemap: `${APP_URL}/sitemap.xml`,
  };
}
