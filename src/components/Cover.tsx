"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { words } from "@/content/text";

const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

type Props = {
  as?: "h1" | "h2" | "h3" | "p" | "span";
  /** Words between *stars* are set in the second typeface. */
  children: string;
  className?: string;
  id?: string;
  /** Seconds to wait after the text has come into view. */
  delay?: number;
};

/** Solid blocks run over the lines one after the other and leave the words behind. */
export function Cover({ as: Tag = "p", children, className = "", id, delay = 0 }: Props) {
  const box = useRef<HTMLElement>(null);
  const blocks = useRef<HTMLSpanElement>(null);

  useBrowserLayoutEffect(() => {
    const element = box.current;
    const layer = blocks.current;
    if (!element || !layer || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let over = false;
    let timer = 0;
    element.dataset.cover = "wait";

    const run = async () => {
      await document.fonts.ready;
      if (over) return;
      const frame = element.getBoundingClientRect();
      // Words belong to the same line when their middles are at about the same height.
      const lines: { left: number; right: number; top: number; bottom: number }[] = [];
      let middle = -Infinity;
      for (const word of element.querySelectorAll<HTMLElement>("[data-word]")) {
        const rect = word.getBoundingClientRect();
        const centre = rect.top + rect.height / 2;
        if (Math.abs(centre - middle) > rect.height * 0.4) {
          middle = centre;
          lines.push({ left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom });
        }
        const line = lines[lines.length - 1];
        line.left = Math.min(line.left, rect.left);
        line.right = Math.max(line.right, rect.right);
        if (!word.dataset.strong) [line.top, line.bottom] = [rect.top, rect.bottom];
        word.style.setProperty("--l", String(lines.length - 1));
      }
      layer.replaceChildren(
        ...lines.map((line, index) => {
          const block = document.createElement("i");
          block.style.cssText = `left:${line.left - frame.left}px;top:${line.top - frame.top}px;width:${line.right - line.left}px;height:${line.bottom - line.top + 0.5}px;--l:${index}`;
          return block;
        }),
      );
      element.dataset.cover = "on";
      timer = window.setTimeout(() => {
        layer.replaceChildren();
        element.dataset.cover = "done";
      }, 1300 + lines.length * 90);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        timer = window.setTimeout(run, delay * 1000);
      },
      { rootMargin: "0px 0px -14% 0px" },
    );
    observer.observe(element);
    return () => {
      over = true;
      window.clearTimeout(timer);
      observer.disconnect();
      delete element.dataset.cover;
      layer.replaceChildren();
    };
  }, [children, delay]);

  return (
    <Tag ref={box as never} id={id} className={`cover ${className}`}>
      <Words>{children}</Words>
      <span ref={blocks} aria-hidden="true" className="cover-blocks" />
    </Tag>
  );
}

/** Text with *starred* words in the second typeface, without the effect. */
export function Words({ children }: { children: string }) {
  return words(children).map(({ word, strong }, index) =>
    word === " " ? " " : (
      <span key={index} data-word="" data-strong={strong || undefined} className={strong ? "strong" : undefined}>{word}</span>
    ),
  );
}
