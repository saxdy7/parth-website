"use client";

import Image from "next/image";
import { motion, useMotionValue, useMotionValueEvent, useScroll, useSpring, useTransform } from "motion/react";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { links as contacts, projects, site } from "@/content";
import { Logo } from "./Logo";
import { Roll } from "./Roll";

const links = site.menu;
const filmOf = (slug: string) => projects.find((project) => project.slug === slug) ?? projects[0];

export function Nav() {
  const [open, setOpen] = useState(false);
  /** true while the bar is over a light part of the page */
  const [light, setLight] = useState<false | "paper" | "accent">(false);
  const [leaving, setLeaving] = useState(false);
  /** Phones only (globals.css): the bar leaves while you scroll down and comes back as soon as you scroll up. */
  const [away, setAway] = useState(false);
  const [past, setPast] = useState(false);
  const turn = useRef(0);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => {
    const top = y < window.innerHeight * 0.5;
    setPast(!top);
    if (top) setAway(false);
    else if (y > turn.current + 12) setAway(true);
    else if (y < turn.current - 12) setAway(false);
    else return;
    turn.current = y;
  });
  const button = useRef<HTMLButtonElement>(null);
  const onHome = usePathname() === "/";

  useEffect(() => {
    if (!leaving) return;
    const timer = window.setTimeout(() => setLeaving(false), 1300);
    return () => window.clearTimeout(timer);
  }, [leaving]);

  useEffect(() => {
    const over = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) over[isIntersecting ? "add" : "delete"](target);
        const zone = [...over].at(-1) as HTMLElement | undefined;
        setLight(!zone ? false : zone.dataset.light === "accent" ? "accent" : "paper");
      },
      { rootMargin: "-36px 0px -95% 0px" },
    );
    document.querySelectorAll("[data-light]").forEach((zone) => observer.observe(zone));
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
      <header className="bar fixed inset-x-0 top-0 z-40" data-over={open ? "menu" : light ? "light" : "dark"} data-accent={light === "accent" || undefined} data-small={light !== "paper" || undefined} data-leaving={leaving || undefined} data-away={(away && !open) || undefined} data-past={past || undefined}>
        <div className="flex h-18 items-center justify-between gap-6 px-[clamp(1.25rem,2.4vw,2.5rem)]">
          <a href={onHome ? "#hero" : "/"} onClick={() => open && close(false)} className="bar-name">
            <Logo className="h-10" />
          </a>
          <div className="flex items-center gap-2">
            <a href={onHome ? "#contact" : "/#contact"} onClick={() => open && close(false)} className="rolls button button-solid bar-button px-4 text-[0.9375rem] sm:px-5">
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
  const path = usePathname();
  const here = links.findIndex((link) => link.href === path);
  const [active, setActive] = useState(-1);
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
                index % 2 === column ? <MenuFilm key={link.href} slug={link.film} index={index} active={open && index === (active < 0 ? Math.max(0, here) : active)} /> : null,
              )}
            </motion.div>
          ))}
        </div>
        <ul className="flex flex-col justify-center md:items-center">
          {links.map((link, index) => (
            <li key={link.href} className="menu-link" style={{ "--i": index } as React.CSSProperties}>
              <a
                href={path === "/" && link.href.startsWith("/#") ? link.href.slice(1) : link.href}
                aria-current={index === here ? "page" : undefined}
                className="rolls display relative block py-[0.03em] text-[clamp(3.2rem,min(6.6vw,13dvh),7.5rem)]"
                onPointerEnter={() => setActive(index)}
                onFocus={() => setActive(index)}
                // Another page comes with its own curtain, so the menu stays until that one is closed.
                onClick={() => (link.href.startsWith("/#") && path === "/") || index === here ? onLeave() : undefined}
              >
                <Roll>{link.label}</Roll>
                {index === here && (
                  <svg aria-hidden="true" viewBox="0 0 300 40" preserveAspectRatio="none" className="menu-here">
                    <path pathLength={1} d="M2 24C20 8 34 34 52 20S82 12 96 22s26 8 44-2 28 14 48 4 26-12 46 0 34 6 64-6" />
                  </svg>
                )}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-[0.9375rem] md:justify-center">
          {contacts.map((item, index) => (
            <a
              key={item.href}
              href={item.href}
              {...(item.href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
              className="menu-small rolls relative py-2 font-medium"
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
