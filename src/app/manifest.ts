import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "FormSaathi — Scholarship & Career Companion",
    short_name: "FormSaathi",
    description:
      "Voice and document guidance for scholarships, internships, jobs, and hackathons in English, Hindi, and Bengali.",
    start_url: "/",
    display: "standalone",
    background_color: "#faf9f6",
    theme_color: "#0f766e",
    lang: "en-IN",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
