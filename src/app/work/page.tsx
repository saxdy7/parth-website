import type { Metadata } from "next";
import { FilmsPage } from "@/components/films/FilmsPage";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { PlayerProvider } from "@/components/Player";
import { SmoothScroll } from "@/components/SmoothScroll";
import { plain, site } from "@/content";

export const metadata: Metadata = {
  title: `${site.films.word} ${site.films.title.toLowerCase()}`,
  description: plain(site.films.intro),
  alternates: { canonical: "/work" },
};

export default function Work() {
  return (
    <PlayerProvider>
      <SmoothScroll />
      <Nav />
      <FilmsPage />
      <Footer />
    </PlayerProvider>
  );
}
