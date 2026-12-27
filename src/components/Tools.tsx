import { site } from "@/content";
import { Cover } from "./Cover";
import { Script } from "./Script";

/** A handwritten word behind the heading, the programs in a row under it. */
export function Tools() {
  const { title, intro, word, items } = site.tools;
  return (
    <section id="tools" data-section="tools" className="paper relative overflow-hidden py-20 md:py-32">
      <div data-light="" className="absolute inset-0" />
      <Script marker={15} duration={1.8} className="absolute -left-[1%] top-[2%] -rotate-6 text-[min(33vw,38rem)] max-md:text-[45vw] text-accent">{word}</Script>
      <div className="wrap relative">
        <Cover as="h2" className="title max-w-[9ch]">{title}</Cover>
        <Cover className="mt-5 max-w-[34ch] text-lg leading-snug">{intro}</Cover>
        <ul className="mt-12 flex flex-wrap items-center justify-between gap-x-3 gap-y-8 md:mt-24" aria-label="Tools">
          {items.map((tool) => (
            <li key={tool.name}>
              {tool.logo ? (
                // eslint-disable-next-line @next/next/no-img-element -- small logos, nothing to optimise
                <img src={tool.logo} alt={tool.name} title={tool.name} width={80} height={80} loading="lazy" className="size-12 rounded-card object-contain md:size-20" />
              ) : (
                <span className="display block text-[clamp(1.6rem,3vw,3rem)]">{tool.name}</span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
