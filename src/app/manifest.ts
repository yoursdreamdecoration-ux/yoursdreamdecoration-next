import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "YoursDreamDecoration — Balloon & Event Decoration Delhi NCR",
    short_name: "YoursDreamDecor",
    description:
      "Premium balloon decoration for birthdays, anniversaries, baby showers, proposals & weddings across Delhi NCR.",
    start_url: "/",
    display: "standalone",
    background_color: "#fdf8ff",
    theme_color: "#9333ea",
    icons: [
      {
        src: "/uploads/logo/favicon.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
