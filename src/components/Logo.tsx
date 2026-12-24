import type { CSSProperties } from "react";
import { site } from "@/content";

const { src, aspect } = site.logo;

/** Cut out of the current text colour, so it is dark on light parts and light on dark ones. Set the height with a class. */
export function Logo({ className = "" }: { className?: string }) {
  return <span role="img" aria-label={site.name} className={`block bg-current ${className}`} style={{ aspectRatio: aspect, mask: `url(${src}) center / contain no-repeat` } as CSSProperties} />;
}
