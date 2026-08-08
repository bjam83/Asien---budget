import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Asien 2027 — Rejsebudget",
    short_name: "Asien 2027",
    description: "Bjarke & Idas rejsebudget til Australien, Thailand og Malaysia/Borneo",
    start_url: "/",
    display: "standalone",
    background_color: "#fbf6ef",
    theme_color: "#f4623a",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
