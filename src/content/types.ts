// The shape of everything you can edit. If a field is missing or misspelled,
// your editor and `npm run build` will tell you.

export type SectionId =
  | "hero"
  | "work"
  | "compare"
  | "services"
  | "process"
  | "about"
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
  hero: {
    headline: string;
    intro: string;
    /** Silent loop on the big screen of the opening. Wide films look best. */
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
    /** Main buttons and focus outlines. */
    accent: string;
    /** Text on top of the accent colour. */
    onAccent: string;
  };
  /** Corner radius of images, cards and fields, in pixels. Buttons are always pills. */
  radius: number;
};

/** 0 = dark, 1 = full brightness. Give two numbers to use another value on phones. */
export type Light = number | { desktop: number; mobile: number };

export type SceneSettings = {
  /** false turns the 3D off completely. */
  enabled: boolean;
  /** How many projects get their own screen on the walk. The rest are in the list after it. */
  featured: number;
  /** Seconds the 3, 2, 1 countdown takes when the page opens. 0 = start with the film. */
  countdown: number;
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
