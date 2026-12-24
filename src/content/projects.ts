import type { Project } from "./types";

// Every film on the site. To add one:
//   1. npm run add-video -- "path/to/video.mp4" my-slug
//   2. copy a block below and change it
// The order here is the order on the site. The first ones get their own screen (scene.ts, featured).
// `year` can be left out until it is confirmed.

const vertical = 9 / 16;
const wide = 16 / 9;

export const projects: Project[] = [
  {
    slug: "claude-promo",
    title: "Product Promo",
    category: "Motion design",
    client: "Concept piece",
    description: "A software promo with interface cards, bold type and motion on the beat. Made as a concept, not for the brand.",
    aspect: wide,
    duration: "0:14",
  },
  {
    slug: "sorry-sugar",
    title: "Sorry Sugar",
    category: "AI video",
    client: "Coffee brand",
    description: "A panda takes one blind taste test, then follows the coffee from a mountain to Mars and out of the galaxy.",
    aspect: wide,
    duration: "2:16",
  },
  {
    slug: "buzztactics-ad",
    title: "Buzztactics",
    category: "Ads",
    client: "Marketing agency",
    description: "An ad for a marketing agency, with poster-style type, a 3D television and a new room for every line.",
    aspect: vertical,
    duration: "0:52",
  },
  {
    slug: "slate-academy",
    title: "Slate Academy",
    category: "Motion design",
    client: "Academy promo",
    description: "The camera flies over the academy's profile on a phone, then heavy type lands word by word.",
    aspect: vertical,
    duration: "0:15",
  },
  {
    slug: "lab-grown-diamonds",
    title: "Lab-Grown Diamonds",
    category: "Reels",
    client: "Explainer reel",
    description: "A voice-over story in black and gold: shop footage, news clippings and an animated price chart.",
    aspect: vertical,
    duration: "1:07",
  },
  {
    slug: "camera-ready",
    title: "Off Your Plate",
    category: "Ads",
    client: "Talking-head ad",
    description: "A talking-head edit with bold captions, a recording frame and a pop-up for every doubt.",
    aspect: vertical,
    duration: "0:16",
  },
  {
    slug: "growth-ad",
    title: "Built as One",
    category: "Motion design",
    client: "Indicreative",
    description: "Ads, funnels, website and follow-up, shown as one connected system in yellow and black.",
    aspect: vertical,
    duration: "0:24",
  },
  {
    slug: "why-editing-works",
    title: "Why Editing Works",
    category: "Motion design",
    client: "Explainer reel",
    description: "Paper cut-outs and simple shapes explain how cuts, music and timing make a moment stick.",
    aspect: vertical,
    duration: "0:17",
  },
];
