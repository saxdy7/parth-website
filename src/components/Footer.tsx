"use client";

import { usePathname } from "next/navigation";
import { site } from "@/content";
import { Cover } from "./Cover";
import { Finished } from "./Finished";
import { Roll } from "./Roll";
import { Script } from "./Script";

/** A dark panel with a raised tab, lying on the accent colour. The finished portrait stands in it. */
export function Footer() {
  const path = usePathname();
  const onHome = path === "/";
  const link = (href: string) => (onHome && href.startsWith("/#") ? href.slice(1) : href);
  const column = "relative z-10 space-y-0.5";
  const item = "rolls display py-1 text-[clamp(1.35rem,1.9vw,2rem)]";
  return (
    <footer className="foot relative z-10">
      <div data-light="accent" className="absolute inset-x-0 top-0 h-[5.5rem]" />
      <svg aria-hidden="true" viewBox="0 0 384 42" preserveAspectRatio="none" className="foot-tab">
        <path d="M0 42C34 42 38 34 52 20S74 0 100 0H284c26 0 34 6 48 20s18 22 52 22Z" fill="currentColor" />
      </svg>
      <div className="foot-panel relative mx-auto flex min-h-[calc(100dvh-6.35rem)] flex-col overflow-hidden rounded-card bg-surface px-5 pt-14 md:px-10 md:pt-16">
        <Script marker={2} duration={1.4} className="absolute left-1/2 top-0 z-0 -translate-x-1/2 -rotate-6 text-[clamp(5rem,9vw,10rem)] text-accent">{site.signature}</Script>
        <Cover as="h2" className="display relative mx-auto max-w-[13ch] pt-[clamp(3rem,5.4vw,6rem)] text-center text-[clamp(2.9rem,6.4vw,7.5rem)] text-balance">{site.footer.line}</Cover>
        <div className="relative z-10 mx-auto grid w-full max-w-[84rem] grid-cols-2 gap-6 pt-10 md:mt-auto md:pb-[17vh] md:pt-0">
          <nav aria-label="Footer" className={column}>
            {site.menu.map((entry) => (
              <a key={entry.href} href={link(entry.href)} className={`${item} block w-fit`}><Roll>{entry.label}</Roll></a>
            ))}
          </nav>
          <div className={`${column} text-right`}>
            {site.contact.socials.map((social) => (
              <a key={social.href} href={social.href} target="_blank" rel="noopener noreferrer" className={`${item} block ml-auto w-fit`}><Roll>{social.label}</Roll></a>
            ))}
          </div>
        </div>
        <div className="pointer-events-none relative mx-auto mt-auto h-[88vw] max-md:-mx-24 max-md:flex max-md:justify-center md:absolute md:bottom-0 md:left-1/2 md:h-[64%] md:-translate-x-[58%]">
          <Finished sizes="60vw" className="h-full" />
        </div>
        <a href={link("/#contact")} className="button button-solid absolute bottom-14 left-1/2 z-20 -translate-x-1/2 md:bottom-7">{site.contactLabel}</a>
        <p className="foot-note foot-note-left">{site.name}</p>
        <a href={onHome ? "#hero" : "#top"} className="foot-note foot-note-right">Back to top</a>
      </div>
    </footer>
  );
}
