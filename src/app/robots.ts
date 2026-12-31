import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://aponbazar.com.bd";
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/*/dashboard", "/*/post-ad", "/*/login", "/*/register"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
