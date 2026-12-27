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
  {
    slug: "55-se-bachpan-tak",
    title: "55 se Bachpan Tak",
    category: "Reels",
    client: "Bachpan",
    description: "A son tells the story to the camera. The cut goes back to that evening: a hug, family photos and games on the lawn.",
    aspect: vertical,
    duration: "0:48",
  },
  {
    slug: "harsh-truth-of-life",
    title: "Harsh Truth",
    category: "Reels",
    client: "Bachpan",
    description: "A talk on stage about family and time, cut to half a minute. The colour goes when the words get heavy.",
    aspect: vertical,
    duration: "0:28",
  },
  {
    slug: "ai-playlist",
    title: "AI Playlist",
    category: "Ads",
    client: "Unofficial Spotify concept",
    description: "One line of text turns into a playlist, and every song lands on the beat. Made as a concept, not for the brand.",
    aspect: vertical,
    duration: "0:14",
  },
  {
    slug: "car-drift",
    title: "Drift Show",
    category: "Event films",
    client: "Campus auto show",
    description: "Ten seconds, cut on every slide and every burst of tyre smoke.",
    aspect: vertical,
    duration: "0:09",
  },
  {
    slug: "dream-trip",
    title: "Your Dream Trip",
    category: "Ads",
    client: "Manifest Travel Vista",
    description: "A finger swipes through trips in the air: a desert night in Dubai, a pool breakfast in Bali, a valley in Kashmir. The last card says book now.",
    aspect: vertical,
    duration: "0:26",
  },
  {
    slug: "dum-biryani",
    title: "Dum Biryani",
    category: "AI video",
    client: "Cloud kitchen",
    description: "A painted cook makes one pot of biryani, from whole spices to the last spoon. Every chop and splash is a cut.",
    aspect: wide,
    duration: "0:22",
  },
  {
    slug: "bridal-makeup",
    title: "Not Scared Anymore",
    category: "Reels",
    client: "Bridal make-up",
    description: "A bride was scared of make-up. The cut goes from the engagement to the haldi to the wedding day, and the fear goes with it.",
    aspect: vertical,
    duration: "0:17",
  },
];
