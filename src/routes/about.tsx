import { createFileRoute } from "@tanstack/react-router";
import { AboutPage } from "@/store/views/AboutPage";
import { pageHead, profileFromMatches } from "@/store/metadata";
export const Route = createFileRoute("/about")({
  head: ({ matches }) => {
    const profile = profileFromMatches(matches);
    return pageHead(profile.aboutTitle || "من نحن", profile.tagline, false, profile);
  },
  component: AboutPage,
});
