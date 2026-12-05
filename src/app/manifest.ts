import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "DigiShagun — Wedding Shagun Ledger",
    short_name: "DigiShagun",
    description: "Collect Shagun by UPI and keep a private ledger of every blessing.",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    background_color: "#fbf6ee",
    theme_color: "#7a1f2b",
    icons: [
      { src: "/icons/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/512", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
