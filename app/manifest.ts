import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "FATEFRAME — Your 2027 Is Waiting",
    short_name: "FATEFRAME",
    description:
      "Face the camera. Reveal your 2027 archetype. Share it everywhere.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#05030d",
    theme_color: "#05030d",
    categories: ["entertainment", "lifestyle", "social"],
    icons: [
      {
        src: "/favicon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/icon",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
