import type { MetadataRoute } from "next";
import { env } from "@/lib/env";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: env.APP_NAME,
    short_name: env.APP_NAME,
    description: "Stream your favorite movies and TV shows in HD.",
    start_url: "/",
    display: "standalone",
    background_color: "#0a0a0f",
    theme_color: "#e50914",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
