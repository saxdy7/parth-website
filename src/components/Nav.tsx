"use client";

import { List, X } from "@phosphor-icons/react";
import { useState } from "react";
import { site, type SectionId } from "@/content";

const labels: Partial<Record<SectionId, string>> = {
  work: "Work",
  services: "Services",
  process: "Process",
  about: "About",
  packages: "Packages",
};
const links = site.sections.flatMap((id) => (labels[id] ? [{ id, label: labels[id] }] : []));

export function Nav() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-30 bg-linear-to-b from-bg from-35% via-bg/80 via-65% to-transparent pb-5">
      <div className="wrap flex h-16 items-center justify-between gap-6">
        <a href="#hero" className="py-2 text-[1.0625rem] font-semibold tracking-tight [font-stretch:112%]">
          {site.name}
        </a>
        <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
          {links.map((link) => (
            <a key={link.id} href={`#${link.id}`} className="py-2 text-[0.9375rem] text-text/80 transition-colors hover:text-text">
              {link.label}
            </a>
          ))}
          <a href="#contact" className="button button-solid min-h-10 px-5 text-[0.9375rem]">
            {site.contactLabel}
          </a>
        </nav>
        <button
          type="button"
          className="-mr-2.5 grid size-11 place-items-center md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={24} /> : <List size={24} />}
        </button>
      </div>
      {open && (
        <nav id="mobile-menu" aria-label="Main" className="wrap md:hidden">
          <div className="flex flex-col rounded-card border border-line bg-surface p-3">
            {links.map((link) => (
              <a key={link.id} href={`#${link.id}`} onClick={() => setOpen(false)} className="px-3 py-3 text-lg">
                {link.label}
              </a>
            ))}
            <a href="#contact" onClick={() => setOpen(false)} className="button button-solid mt-2">
              {site.contactLabel}
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
