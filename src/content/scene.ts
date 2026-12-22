import type { SceneSettings } from "./types";

// The 3D screens are made from src/content/projects.ts, so new projects show up
// here by themselves.
//
// Formations: wall, drift, ring, helix, timeline, screens.
// "screens" turns the footage back into empty green screens.

export const scene: SceneSettings = {
  enabled: true,
  screens: 34,
  liveVideos: 6,
  speed: 1,
  parallax: 1,
  introSeconds: 2.6,
  sections: {
    hero: { formation: "wall", dim: 0, dimMobile: 0.1 },
    work: { formation: "drift", dim: 1 },
    compare: { formation: "drift", dim: 0.7, dimMobile: 1 },
    services: { formation: "helix", dim: 0.05, dimMobile: 0.92 },
    process: { formation: "timeline", dim: 0.05, dimMobile: 0.1 },
    about: { formation: "drift", dim: 0.85, dimMobile: 1 },
    packages: { formation: "drift", dim: 0.75, dimMobile: 1 },
    contact: { formation: "screens", dim: 0.05, dimMobile: 0.7 },
  },
};
