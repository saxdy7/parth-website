"use client";

import Image from "next/image";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { projects, site } from "@/content";
import { Roll } from "./Roll";

const links = site.menu.filter((link) => site.sections.includes(link.section));
const filmOf = (slug: string) => projects.find((project) => project.slug === slug) ?? projects[0];

export function Nav() {
  const [open, setOpen] = useState(false);
  /** true while the bar is over the light opening picture */
  const [light, setLight] = useState(true);
  const [leaving, setLeaving] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!leaving) return;
    const timer = window.setTimeout(() => setLeaving(false), 1300);
    return () => window.clearTimeout(timer);
  }, [leaving]);

  useEffect(() => {
    const zone = document.querySelector("[data-light]");
    if (!zone) return;
    const observer = new IntersectionObserver(([entry]) => setLight(entry.isIntersecting), { rootMargin: "-36px 0px -95% 0px" });
    observer.observe(zone);
    return () => observer.disconnect();
  }, []);

  const close = useCallback((focus = true) => {
    setOpen(false);
    setLeaving(true);
    window.dispatchEvent(new Event("menu:close"));
    if (focus) button.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (!open) return;
    window.dispatchEvent(new Event("menu:open"));
    // Nothing behind the menu can be reached with the keyboard.
    const behind = document.querySelectorAll<HTMLElement>("main, footer");
    behind.forEach((element) => (element.inert = true));
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      behind.forEach((element) => (element.inert = false));
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  return (
    <>
      <header className="bar fixed inset-x-0 top-0 z-40" data-over={open ? "menu" : light ? "light" : "dark"} data-small={!light || undefined} data-leaving={leaving || undefined}>
        <div className="flex h-18 items-center justify-between gap-6 px-[clamp(1.25rem,2.4vw,2.5rem)]">
          <a href="#hero" onClick={() => open && close(false)} className="bar-name text-[1.0625rem] font-bold leading-[0.95] tracking-[-0.03em]">
            {site.name.split(" ").map((word, index) => (
              <span key={index} className={`block ${index ? "[font-stretch:125%]" : "font-medium [font-stretch:75%]"}`}>{word}</span>
            ))}
          </a>
          <div className="flex items-center gap-2">
            <a href="#contact" onClick={() => open && close(false)} className="rolls button button-solid bar-button px-4 text-[0.9375rem] sm:px-5">
              <Roll>{site.contactLabel}</Roll>
            </a>
            <button
              ref={button}
              type="button"
              className="burger bar-button"
              aria-expanded={open}
              aria-controls="menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => (open ? close() : setOpen(true))}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>
      <Menu open={open} onLeave={() => close(false)} />
    </>
  );
}

/** A curtain with a curved hem. The film that belongs to the pointed-at link gets its colour back and plays. */
function Menu({ open, onLeave }: { open: boolean; onLeave: () => void }) {
  const [active, setActive] = useState(0);
  const pointer = useMotionValue(0);
  const drift = useSpring(pointer, { stiffness: 60, damping: 18 });
  const down = useTransform(drift, (value) => value * 34);
  const up = useTransform(drift, (value) => value * -34);

  return (
    <div
      id="menu"
      className="menu fixed inset-0 z-30 overflow-hidden bg-surface text-text"
      data-open={open || undefined}
      inert={!open}
      onPointerMove={(event) => event.pointerType === "mouse" && pointer.set((event.clientY / window.innerHeight) * 2 - 1)}
    >
      <nav aria-label="Main" className="grid h-dvh grid-rows-[1fr_auto] gap-6 px-[clamp(1.25rem,2.4vw,2.5rem)] pb-7 pt-22 md:grid-cols-2 md:pb-9">
        <div className="grid min-h-0 grid-cols-2 gap-5 max-md:hidden md:row-span-2 lg:gap-7">
          {[0, 1].map((column) => (
            <motion.div key={column} style={{ y: column ? up : down }} className="grid min-h-0 auto-rows-fr gap-5 lg:gap-7">
              {links.map((link, index) =>
                index % 2 === column ? <MenuFilm key={link.section} slug={link.film} index={index} active={open && index === active} /> : null,
              )}
            </motion.div>
          ))}
        </div>
        <ul className="flex flex-col justify-center md:items-center">
          {links.map((link, index) => (
            <li key={link.section} className="menu-link" style={{ "--i": index } as React.CSSProperties}>
              <a
                href={`#${link.section}`}
                className="rolls block py-[0.03em] text-[clamp(2.6rem,min(6.2vw,10.5dvh),6.5rem)] font-bold uppercase leading-[0.98] tracking-[-0.045em] [font-stretch:88%]"
                onPointerEnter={() => setActive(index)}
                onFocus={() => setActive(index)}
                onClick={onLeave}
              >
                <Roll>{link.label}</Roll>
              </a>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-[0.9375rem] md:justify-center">
          {[{ label: "Email", href: `mailto:${site.contact.email}` }, ...site.contact.socials].map((item, index) => (
            <a
              key={item.href}
              href={item.href}
              {...(item.href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
              className="menu-small rolls py-2 font-medium"
              style={{ "--i": index } as React.CSSProperties}
            >
              <Roll>{item.label}</Roll>
            </a>
          ))}
        </div>
      </nav>
    </div>
  );
}

function MenuFilm({ slug, index, active }: { slug: string; index: number; active: boolean }) {
  const film = filmOf(slug);
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (!video.current) return;
    if (active && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) video.current.play().catch(() => {});
    else video.current.pause();
  }, [active]);
  return (
    <div className="menu-film relative min-h-0 overflow-hidden rounded-card bg-bg" data-active={active || undefined} style={{ "--i": index } as React.CSSProperties}>
      <Image src={film.poster} alt="" fill sizes="25vw" className="object-cover" />
      <video ref={video} src={film.loop} muted loop playsInline preload="none" className="absolute inset-0 size-full object-cover" />
    </div>
  );
}
