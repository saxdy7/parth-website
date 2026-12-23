import type { SceneSettings } from "./types";

// The 3D hall behind the page. Every light in it is one of your films, so new
// projects change how it looks by themselves.

export const scene: SceneSettings = {
  enabled: true,
  featured: 6,
  countdown: 2.1,
  speed: 1,
  parallax: 1,
  haze: 1,
  reflection: 1,
  grain: 0.05,
  dust: 700,
  light: {
    hero: 1,
    work: 1,
    compare: 0.5,
    services: { desktop: 1, mobile: 0.25 },
    process: 1,
    about: 0.3,
    packages: 0.3,
    contact: { desktop: 0.95, mobile: 0.12 },
  },
};
