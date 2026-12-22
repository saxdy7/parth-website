import { Check } from "@phosphor-icons/react/dist/ssr";
import { site } from "@/content";

export function Packages() {
  const { title, intro, items } = site.packages;
  const ordered = [...items].sort((a, b) => Number(b.featured ?? false) - Number(a.featured ?? false));
  return (
    <section id="packages" data-section="packages" className="wrap py-24 md:py-36">
      <h2 className="title reveal">{title}</h2>
      <p className="lead reveal mt-4">{intro}</p>
      <div className="mt-12 grid gap-4 md:grid-cols-2">
        {ordered.map((item, index) => {
          const lead = index === 0;
          return (
            <article
              key={item.name}
              className={`reveal flex flex-col rounded-card p-6 md:p-9 ${
                lead ? "bg-accent text-on-accent md:row-span-2" : "border border-line bg-surface"
              }`}
            >
              <h3 className={`font-semibold tracking-tight ${lead ? "text-3xl md:text-5xl md:tracking-[-0.03em] [font-stretch:112%]" : "text-2xl"}`}>
                {item.name}
              </h3>
              <p className={`mt-3 max-w-[40ch] leading-relaxed ${lead ? "text-lg" : "text-muted"}`}>{item.text}</p>
              {item.price && <p className="mt-4 text-xl font-semibold">{item.price}</p>}
              <ul className={`mt-6 space-y-2.5 ${lead ? "md:mt-auto md:pt-16 md:text-lg" : ""}`}>
                {item.includes.map((line) => (
                  <li key={line} className="flex items-start gap-3">
                    <Check size={20} weight="bold" className="mt-0.5 shrink-0" />
                    {line}
                  </li>
                ))}
              </ul>
              {lead && (
                <a href="#contact" className="button mt-8 w-fit bg-on-accent text-text hover:bg-bg">
                  {site.contactLabel}
                </a>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
