"use client";

import Image from "next/image";
import { useSyncExternalStore } from "react";
import { site } from "@/content";
import { cutout } from "@/scene/cutout";

const { portrait } = site.hero;

/** The portrait with the grade. Until the 3D has made it, the plain photo stands in. */
export function Finished({ className = "", sizes }: { className?: string; sizes: string }) {
  const ready = useSyncExternalStore(cutout.subscribe, cutout.get, () => null);
  return (
    <span className={`relative block ${className}`} style={{ aspectRatio: portrait.aspect }}>
      {ready ? (
        // eslint-disable-next-line @next/next/no-img-element -- made in the browser
        <img src={ready} alt="" className="absolute inset-0 size-full" />
      ) : (
        <Image src={portrait.src} alt="" fill sizes={sizes} className="foot-person" />
      )}
    </span>
  );
}
