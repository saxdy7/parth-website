// The shape of everything you can edit. If a field is missing or misspelled,
// your editor and `npm run build` will tell you.
//
// Headings can have words between stars: "Made for the *phone*". Those words are
// set in the second typeface and, on dark parts of the page, in the accent colour.

export type SectionId =
  | "hero"
  | "about"
  | "sides"
  | "compare"
  | "work"
  | "services"
  | "process"
  | "packages"
  | "tools"
  | "reels"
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
  /** One colour on a transparent background. It takes the colour of the text around it. */
  logo: { src: string; aspect: number };
  /** Order of the sections. Delete a line to hide that section. */
  sections: SectionId[];
  /** The one label used for every "contact me" button. */
  contactLabel: string;
  /** Links in the full-screen menu. film: slug of the project shown beside the link. Four or six look best. */
  menu: { href: string; label: string; film: string }[];
  /** Drawn by hand over the opening picture and in the footer. Your first name works well. */
  signature: string;
  hero: {
    /** Two short halves. They stand left and right of the head, or under each other on phones. */
    headline: [string, string];
    intro: string;
    portrait: Portrait;
    /** Two rows of huge words that run behind the portrait once it has stepped back. */
    rows: [string, string];
    /** Silent loop that takes the place of the portrait and fills the window. Wide films look best. */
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
    /** Link to the page with every film. */
    allLabel: string;
  };
  services: {
    title: string;
    /** film: slug of the project that plays on the card of this service. */
    items: { name: string; text: string; includes: string[]; film: string }[];
  };
  process: {
    title: string;
    /** Slug of the project that goes through the four steps. A wide film works best. */
    film: string;
    /** Exactly four: loose pieces, a cut, colour, every format. */
    steps: [Step, Step, Step, Step];
  };
  /** One big sentence, then the founder beside the name, two paragraphs and who the work is for. */
  about: {
    title: string;
    /** Two short paragraphs. The first one is set larger. */
    paragraphs: [string, string];
    portrait: { src: string; alt: string };
    clients: { title: string; items: string[] };
  };
  /** The raw and the finished portrait face each other. Each side leads somewhere. */
  sides: { raw: Side; finished: Side; /** Drawn over the finished side. */ word: string };
  tools: { title: string; intro: string; /** Drawn behind the heading. */ word: string; /** Without a logo the name is written out. */ items: { name: string; logo?: string }[] };
  /** One picture before and after the edit. */
  compare: {
    title: string;
    intro: string;
    before: { src: string; alt: string; label: string };
    after: { src: string; alt: string; label: string };
  };
  /** All vertical projects as a hand of cards. */
  reels: { title: string; intro: string };
  packages: {
    title: string;
    intro: string;
    /** From small to large. `reels` is the number of small pictures on the card. The contact form offers "<name> package". */
    items: { name: string; text: string; includes: string[]; metal?: "bronze" | "silver" | "gold"; reels?: number }[];
  };
  contact: {
    title: string;
    intro: string;
    email: string;
    phone?: string;
    /** Digits only, with country code. Leave out to hide the WhatsApp links. */
    whatsapp?: string;
    address?: string;
    /** What visitors can choose in the form. */
    services: string[];
    /** Instagram and so on. Also shown in the menu and the footer. */
    socials: Link[];
  };
  footer: { line: string };
  /** The page at /work with every film on it. */
  films: {
    /** Drawn by hand in front of the title. */
    word: string;
    title: string;
    intro: string;
    /** The year the agency started. */
    started: string;
    /** The headphones land on this sentence. */
    statement: string;
    listTitle: string;
    /** The clock that runs down while you scroll. */
    firstCut: { hours: number; word: string; title: string; text: string };
    /** The line is the sound of the film behind the showreel button. Run `npm run waveform` after changing it. */
    sound: { title: string; text: string };
  };
  /** The page at /case-studies. film: slug of the project, stills: names of the pictures in public/media/stills. */
  cases: { title: string; intro: string; items: Case[] };
};

export type Case = { film: string; summary: string; parts: Step[]; stills: string[] };

export type Step = { name: string; text: string };

export type Side = { title: string; text: string; href: string };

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
  /** Where the head is. A brush stroke circles it by itself to show that the picture reacts. */
  head: {
    /** Point in the middle of the head, at the height of the ears. */
    at: [number, number];
    /** From there to one ear, as a part of the photo height. */
    size: number;
  };
};

export type Project = {
  /** Used in the share link (/work/slug) and as the media file name. */
  slug: string;
  title: string;
  /** Kind of work. Shown under the title. */
  category: string;
  client: string;
  /** Leave it out until it is confirmed. */
  year?: number;
  description: string;
  /** Width divided by height, for example 9 / 16. */
  aspect: number;
  /** Length shown on the card, for example "0:14". */
  duration: string;
  /** false keeps the film off the home page. It still shows on /work. */
  onHome?: boolean;
  /** Leave these out to use /media/projects/<slug>.mp4, <slug>-loop.mp4 and <slug>.webp. */
  video?: string;
  loop?: string;
  poster?: string;
};

export type Theme = {
  colors: {
    /** Background of the dark parts. */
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

export type SceneSettings = {
  /** false turns the 3D off completely. */
  enabled: boolean;
  /** How many projects fill the whole window. The rest pass by after them. */
  featured: number;
  /** Speed of the slow movement in the opening. 1 = default, 0 = still. */
  speed: number;
  /** How far the picture leans towards the pointer. 0 = off. */
  parallax: number;
};
