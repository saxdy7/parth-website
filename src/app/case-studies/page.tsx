import type { Metadata } from "next";
import { Case } from "@/components/Case";
import { Cover } from "@/components/Cover";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { PlayerProvider } from "@/components/Player";
import { SmoothScroll } from "@/components/SmoothScroll";
import { plain, site } from "@/content";

const { title, intro, items } = site.cases;

export const metadata: Metadata = { title: plain(title), description: intro, alternates: { canonical: "/case-studies" } };

export default function CaseStudies() {
  return (
    <PlayerProvider>
      <SmoothScroll />
      <Nav />
      <main id="top" className="relative overflow-x-clip pb-28 md:pb-44">
        <div className="wrap pt-36 md:pt-44">
          <Cover as="h1" className="display text-[clamp(3rem,10vw,12rem)]">{title}</Cover>
          <Cover className="mt-7 max-w-[34ch] text-xl leading-snug md:text-[1.6rem] md:leading-[1.25]">{intro}</Cover>
        </div>
        {items.map((item) => <Case key={item.film} item={item} />)}
      </main>
      <Footer />
    </PlayerProvider>
  );
}
