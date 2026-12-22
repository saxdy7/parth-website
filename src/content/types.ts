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
    showreel: { title: string; video: string; poster: string; label: string };
    workLabel: string;
  };
  work: { title: string; intro: string; allLabel: string };
  compare: {
    title: string;
    intro: string;
    before: { src: string; alt: string; label: string };
    after: { src: string; alt: string; label: string };
  };
  services: { title: string; items: { name: string; text: string; includes: string[] }[] };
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
    items: { name: string; text: string; includes: string[]; price?: string; featured?: boolean }[];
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
    /** Buttons, links, and the green screens in 3D. */
    accent: string;
    /** Text on top of the accent colour. */
    onAccent: string;
  };
  /** Corner radius of images, cards and fields, in pixels. Buttons are always pills. */
  radius: number;
};

export type Formation = "wall" | "drift" | "ring" | "helix" | "timeline" | "screens";

export type SceneSettings = {
  /** false turns the 3D off completely. */
  enabled: boolean;
  /** Number of floating screens. Projects repeat to fill them. */
  screens: number;
  /** How many screens play video at once on desktop. 0 = still images only. */
  liveVideos: number;
  /** Speed of the idle movement. 1 = default, 0 = still. */
  speed: number;
  /** How strongly the scene follows the pointer. 0 = off. */
  parallax: number;
  /** Seconds the opening green screens take to turn into footage. */
  introSeconds: number;
  /** What the screens do behind each section. dim: 0 = full brightness, 1 = invisible. */
  sections: Record<SectionId, { formation: Formation; dim: number; dimMobile?: number }>;
};
