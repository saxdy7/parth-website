import { Check } from "@phosphor-icons/react/dist/ssr";
import Image from "next/image";
import { projects, site } from "@/content";

export function Packages() {
  const { title, intro, items } = site.packages;
  const lead = items.find((item) => item.featured) ?? items[0];
  const rest = items.filter((item) => item !== lead);
  const poster = projects.find((project) => project.slug === lead.film)?.poster;
  return (
    <section id="packages" data-section="packages" data-shot="empty" className="wrap relative py-28 md:py-40">
      <h2 className="title scrub w-fit">{title}</h2>
      <p className="lead reveal mt-4">{intro}</p>
      <div className="mt-14 grid gap-12 lg:grid-cols-12 lg:gap-8">
        <article className="reveal relative flex min-h-[34rem] flex-col justify-end overflow-hidden rounded-card bg-surface p-6 md:p-10 lg:col-span-7 lg:min-h-[44rem]">
          {poster && <Image src={poster} alt="" fill sizes="(max-width: 1024px) 92vw, 55vw" className="settles object-cover" />}
          <div className="absolute inset-0 bg-linear-to-t from-bg from-22% via-bg/75 via-55% to-bg/5" />
          <div className="relative">
            <h3 className="text-[clamp(2.4rem,5vw,4.75rem)] font-semibold leading-none tracking-[-0.045em] [font-stretch:120%]">{lead.name}</h3>
            <p className="mt-4 max-w-[40ch] text-lg leading-relaxed">{lead.text}</p>
            {lead.price && <p className="mt-4 text-xl font-semibold">{lead.price}</p>}
            <Includes lines={lead.includes} className="mt-6 sm:grid-cols-2" />
            <a href="#contact" className="button button-solid mt-8">{site.contactLabel}</a>
          </div>
        </article>
        <div className="grid content-end gap-12 lg:col-span-4 lg:col-start-9 lg:gap-16">
          {rest.map((item) => (
            <article key={item.name} className="reveal">
              <h3 className="text-[1.75rem] font-semibold tracking-[-0.035em] [font-stretch:114%] md:text-4xl">{item.name}</h3>
              <p className="lead mt-3">{item.text}</p>
              {item.price && <p className="mt-3 text-xl font-semibold">{item.price}</p>}
              <Includes lines={item.includes} className="mt-5" />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Includes({ lines, className }: { lines: string[]; className: string }) {
  return (
    <ul className={`grid gap-x-8 gap-y-2.5 ${className}`}>
      {lines.map((line) => (
        <li key={line} className="flex items-start gap-3">
          <Check size={20} weight="bold" className="mt-0.5 shrink-0" />
          {line}
        </li>
      ))}
    </ul>
  );
}
