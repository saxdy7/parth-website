import { About } from "@/components/About";
import { Compare } from "@/components/Compare";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { Loader } from "@/components/Loader";
import { Nav } from "@/components/Nav";
import { Packages } from "@/components/Packages";
import { PlayerProvider } from "@/components/Player";
import { Process } from "@/components/Process";
import { Reels } from "@/components/Reels";
import { Services } from "@/components/Services";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Stage } from "@/components/Stage";
import { Work } from "@/components/Work";
import { site, type SectionId } from "@/content";

const sections: Record<SectionId, React.ComponentType> = {
  hero: Hero,
  work: Work,
  compare: Compare,
  services: Services,
  process: Process,
  about: About,
  reels: Reels,
  packages: Packages,
  contact: Contact,
};

export default function Home() {
  return (
    <PlayerProvider>
      <Loader />
      <SmoothScroll />
      <Stage />
      <Nav />
      <main className="relative z-10">
        {site.sections.map((id) => {
          const Section = sections[id];
          return <Section key={id} />;
        })}
      </main>
      <Footer />
    </PlayerProvider>
  );
}
