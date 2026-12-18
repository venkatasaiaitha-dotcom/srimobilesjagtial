import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/shop", "/products/", "/contact", "/policies/"],
        disallow: ["/admin", "/api/", "/checkout", "/cart"],
      },
    ],
    sitemap: "https://srimobilesjagtial.vercel.app/sitemap.xml",
  };
}
