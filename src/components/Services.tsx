"use client";

import { Plus } from "@phosphor-icons/react";
import Image from "next/image";
import { projects, site } from "@/content";
import { showFilm } from "@/scene/cue";

/** Opening a service puts a matching film on the screen beside the list. */
export function Services() {
  const { title, items } = site.services;
  const poster = projects.find((project) => project.slug === items[0].film)?.poster;
  return (
    <section id="services" data-section="services" data-shot="side" data-film={items[0].film} className="relative flex min-h-dvh items-center py-28 md:py-32">
      {poster && (
        <Image src={poster} alt="" width={720} height={1280} loading="lazy" sizes="30vw" className="scene-fallback absolute right-[8vw] top-1/2 max-h-[64dvh] w-auto -translate-y-1/2 rounded-card max-md:hidden" />
      )}
      <div className="wrap relative">
        <div className="md:w-[54%]">
          <h2 className="title scrub w-fit">{title}</h2>
          <div className="mt-10 md:mt-14">
            {items.map((service, index) => (
              <details
                key={service.name}
                name="services"
                open={index === 0}
                className="accordion group border-t border-line"
                onToggle={(event) => event.currentTarget.open && showFilm("side", service.film)}
              >
                <summary className="flex list-none items-center justify-between gap-6 py-4 md:py-5 [&::-webkit-details-marker]:hidden">
                  <h3 className="text-[1.375rem] font-semibold tracking-[-0.03em] text-text/65 transition-colors duration-300 [font-stretch:112%] group-open:text-text group-hover:text-text md:text-[2.1rem] md:leading-tight">
                    {service.name}
                  </h3>
                  <Plus size={22} className="shrink-0 text-muted transition-transform duration-300 group-open:rotate-45" />
                </summary>
                <div className="pb-8">
                  <p className="lead text-text/85">{service.text}</p>
                  <ul className="mt-5 grid max-w-xl gap-x-8 gap-y-2 sm:grid-cols-2">
                    {service.includes.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
