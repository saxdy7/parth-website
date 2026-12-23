// The shape of everything you can edit. If a field is missing or misspelled,
// your editor and `npm run build` will tell you.

export type SectionId =
  | "hero"
  | "work"
  | "compare"
  | "services"
  | "process"
  | "about"
  | "reels"
  | "packages"
  | "contact";

export type Link = { label: string; href: string };

export type Site = {
  /** Shown in the nav, footer, browser tab and link previews. */
  name: string;
  /** One line about what you do. */
  role: string;
  /** Live address without a trailing slash. Used for share links and the sitemap. */
  url: string;
  /** Browser tab and search result description. */
  description: string;
  /** 1200 x 630 image for link previews. */
  ogImage: string;
  /** Order of the sections. Delete a line to hide that section. */
  sections: SectionId[];
  /** The one label used for every "contact me" button. */
  contactLabel: string;
  /** Links in the full-screen menu. film: slug of the project shown beside the link. */
  menu: { section: SectionId; label: string; film: string }[];
  hero: {
    /** Two short halves. They stand left and right of the head, or under each other on phones. */
    headline: [string, string];
    intro: string;
    portrait: Portrait;
    /** Stands in the hall once the portrait has become a screen. */
    line: string;
    /** Silent loop that follows the portrait on the big screen. Wide films look best. */
    film: { video: string; poster: string; aspect: number };
    /** The longer cut with sound that the showreel button plays. */
    showreel: { title: string; video: string; poster: string; label: string };
    workLabel: string;
  };
  work: {
    title: string;
    /** Button on every featured project. */
    watchLabel: string;
    /** Heading of the full list after the featured projects. */
    listTitle: string;
    allLabel: string;
  };
  compare: {
    title: string;
    intro: string;
    before: { src: string; alt: string; label: string };
    after: { src: string; alt: string; label: string };
  };
  services: {
    title: string;
    /** film: slug of the project shown on the screen beside this service. */
    items: { name: string; text: string; includes: string[]; film: string }[];
  };
  process: { title: string; intro: string; steps: { name: string; text: string }[] };
  about: {
    title: string;
    paragraphs: string[];
    portrait: { src: string; alt: string };
    facts: { value: string; label: string }[];
    tools: { name: string; logo: string }[];
  };
  /** All vertical projects as a hand of cards. */
  reels: { title: string; intro: string };
  packages: {
    title: string;
    intro: string;
    /** The featured package gets a picture: film is the slug of the project it comes from. */
    items: { name: string; text: string; includes: string[]; price?: string; featured?: boolean; film?: string }[];
  };
  contact: {
    title: string;
    intro: string;
    email: string;
    phone?: string;
    /** Digits only, with country code. Leave out to hide the WhatsApp link. */
    whatsapp?: string;
    projectTypes: string[];
    budgets: string[];
    socials: Link[];
  };
  footer: { line: string };
};

/**
 * The person in the opening. Positions are measured on the photo:
 * x runs from 0 (left) to 1 (right), y from 0 (bottom) to 1 (top).
 */
export type Portrait = {
  /** Cut-out photo with a transparent background, PNG or WebP. */
  src: string;
  alt: string;
  /** Width divided by height of the file. */
  aspect: number;
  /** Which x of the photo stands in the middle of the window. Usually the nose. */
  centre: number;
  /** Height of the photo on wide windows. 1 = the full window. */
  height: number;
  /** On phones: height, and how far from the bottom the photo starts. */
  phone: { height: number; bottom: number };
  headphones: {
    /** Point in the middle of the head, at the height of the ears. */
    at: [number, number];
    /** From there to one ear, as a part of the photo height. */
    size: number;
    /** Degrees: nod, turn (positive looks to the right of the photo), tilt. 0, 0, 0 faces the camera. */
    turn: [number, number, number];
    /** Height of the band above the ears in head widths. About 1.4 for short hair, 2 for hats. */
    band: number;
    /** Invisible head that hides the far side: width, height, depth. */
    head: [number, number, number];
  };
};

export type Project = {
  /** Used in the share link (/work/slug) and as the media file name. */
  slug: string;
  title: string;
  /** Filter button this project belongs to. New names create new filters. */
  category: string;
  client: string;
  year: number;
  description: string;
  /** Width divided by height, for example 9 / 16. */
  aspect: number;
  /** Length shown on the card, for example "0:14". */
  duration: string;
  /** Leave these out to use /media/projects/<slug>.mp4, <slug>-loop.mp4 and <slug>.webp. */
  video?: string;
  loop?: string;
  poster?: string;
};

export type Theme = {
  colors: {
    /** Page background. The 3D scene fades into this colour. */
    background: string;
    /** Slightly lifted surfaces: form fields, cards. */
    surface: string;
    text: string;
    /** Secondary text. Keep it readable on the background. */
    muted: string;
    /** The one loud colour: loading screen, buttons, and everything that is finished. */
    accent: string;
    /** Text on top of the accent colour. */
    onAccent: string;
    /** Grey behind the raw portrait. */
    paper: string;
  };
  /** Corner radius of images, buttons, cards and fields, in pixels. */
  radius: number;
};

/** 0 = dark, 1 = full brightness. Give two numbers to use another value on phones. */
export type Light = number | { desktop: number; mobile: number };

export type SceneSettings = {
  /** false turns the 3D off completely. */
  enabled: boolean;
  /** How many projects get their own screen on the walk. The rest are in the list after it. */
  featured: number;
  /** Speed of dust, water and the slow camera sway. 1 = default, 0 = still. */
  speed: number;
  /** How far the camera leans towards the pointer. 0 = off. */
  parallax: number;
  /** Smoke in the air: light around the screens and beams. 0 = clear, 1 = default. */
  haze: number;
  /** How strongly the wet floor mirrors the films. 0 = off, 1 = default. */
  reflection: number;
  /** Film grain. 0 = off. */
  grain: number;
  /** Number of dust particles. 0 = off. */
  dust: number;
  /** Brightness of the hall behind each section. */
  light: Record<SectionId, Light>;
};
