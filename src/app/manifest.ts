import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AponBazar — Smart Classified Marketplace",
    short_name: "AponBazar",
    description: "Buy, sell, rent & hire across Bangladesh",
    start_url: "/bn",
    display: "standalone",
    background_color: "#f8fafc",
    theme_color: "#15b876",
  };
}
