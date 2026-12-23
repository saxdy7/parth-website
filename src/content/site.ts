import type { Site } from "./types";

// PLACEHOLDER CONTENT: these are Sandeep Mamidala's details.
// Replace everything in this file with your own before you go live.

export const site: Site = {
  name: "Sandeep Mamidala",
  role: "Video editor and motion designer",
  url: "https://parth-video-portfolio.vercel.app",
  description:
    "Video editor and motion designer. Performance reels, event films, spec ads and SaaS promos for brands and creators.",
  ogImage: "/media/og.jpg",

  sections: ["hero", "about", "sides", "compare", "work", "services", "process", "packages", "tools", "reels", "contact"],
  contactLabel: "Start a project",

  menu: [
    { href: "/", label: "Home", film: "cultural-fest" },
    { href: "/work", label: "Films", film: "concert-aftermovie" },
    { href: "/#services", label: "Services", film: "superbike-stunts" },
    { href: "/#about", label: "About", film: "fashion-walk" },
  ],
  signature: "Sandeep",

  hero: {
    headline: ["Cuts that *keep*", "people *watching*"],
    intro: "Performance reels, event films and product promos, edited for brands and creators.",
    portrait: {
      src: "/media/portrait-cutout.webp",
      alt: "The editor in a bucket hat and sunglasses, resting a hand on the chin",
      aspect: 860 / 690,
      centre: 0.585,
      height: 0.93,
      phone: { height: 0.6, bottom: 0.3 },
      headphones: { at: [0.552, 0.688], size: 0.145, turn: [4, 50, -4], band: 1.98, head: [0.95, 1.75, 1.2] },
    },
    rows: ["Raw footage in", "Finished films out"],
    film: { video: "/media/hero.mp4", poster: "/media/hero.webp", aspect: 2.2 },
    showreel: {
      title: "Showreel 2026",
      video: "/media/showreel.mp4",
      poster: "/media/showreel.webp",
      label: "Play showreel",
    },
    workLabel: "See the work",
  },

  work: {
    title: "Selected work",
    watchLabel: "Watch",
    listTitle: "Pick a *film*",
    allLabel: "All films",
  },

  compare: {
    title: "Same shot, before and *after*",
    intro: "Drag across the frame. The grade, grain, dispersion and type were all added in the edit.",
    before: {
      src: "/media/compare/before.jpg",
      alt: "Unedited photo of a person walking up a grassy hill under a large cloud",
      label: "Raw",
    },
    after: {
      src: "/media/compare/after.jpg",
      alt: "The same photo with a teal grade, film grain, a dispersion effect and a handwritten quote",
      label: "Edited",
    },
  },

  services: {
    title: "What I can *take on*",
    items: [
      {
        name: "Reels and shorts",
        text: "Vertical edits for Instagram, TikTok and YouTube Shorts, built around the first two seconds.",
        includes: ["Hook and pacing", "Animated captions", "Sound design", "Speed ramps and match cuts"],
        film: "fashion-walk",
      },
      {
        name: "Event films",
        text: "Aftermovies and recaps cut to the music, from fests and concerts to brand nights.",
        includes: ["Story from raw rushes", "Beat-matched editing", "Colour grade", "Vertical cutdowns"],
        film: "concert-aftermovie",
      },
      {
        name: "Product and SaaS videos",
        text: "Motion design that shows what the software does without a screen recording.",
        includes: ["UI animation", "Feature callouts", "Kinetic type", "Voice-over sync"],
        film: "claude-promo",
      },
      {
        name: "Long-form and podcasts",
        text: "Interviews, YouTube videos and podcasts, plus the short clips that promote them.",
        includes: ["Structure and trims", "B-roll", "Audio clean-up", "Clip packages"],
        film: "surviving-ai",
      },
      {
        name: "Motion graphics",
        text: "Titles, transitions, tracked text and logo reveals made in After Effects.",
        includes: ["3D camera tracking", "Logo reveals", "Title packs", "Lower thirds"],
        film: "saas-intro",
      },
    ],
  },

  process: {
    title: "How a project *runs*",
    film: "cultural-fest",
    steps: [
      { name: "Brief", text: "You send footage, references and the goal. I come back with questions and a plan." },
      { name: "First cut", text: "Story, pacing and music. Usually with you within 24 to 48 hours." },
      { name: "Polish", text: "Your notes go in, then motion graphics, colour and sound design." },
      { name: "Delivery", text: "Masters in every size you need, up to 4K, ready to publish." },
    ],
  },

  about: {
    title: "I turn raw footage into *stories* people watch to the *end*.",
    paragraphs: [
      "I am a freelance video editor and motion designer from Telangana, India, working remotely with clients everywhere.",
      "Most weeks I am cutting reels for brands, event films from campus shows, and product promos built in After Effects and Remotion.",
    ],
    portrait: { src: "/media/portrait.jpg", alt: "Portrait of the editor in a bucket hat and sunglasses, sitting beside a camera" },
    facts: [
      { value: "45+", label: "reels delivered for one study-abroad brand" },
      { value: "24-48h", label: "to a first cut" },
      { value: "4K", label: "master delivery" },
    ],
    films: ["studio-reel", "concert-aftermovie", "fashion-walk", "superbike-stunts", "cultural-fest", "car-drift"],
  },

  sides: {
    raw: { title: "Raw *footage*", text: "What happens between your upload and the first cut.", href: "/#process" },
    finished: { title: "Finished *films*", text: "Every edit in one list, with sound.", href: "/work" },
    word: "cut",
  },

  tools: {
    title: "Tools I *cut* with",
    intro: "Edits in Premiere Pro, motion in After Effects, colour in DaVinci Resolve.",
    word: "Edit",
    items: [
      { name: "Premiere Pro", logo: "/media/tools/premiere-pro.svg" },
      { name: "After Effects", logo: "/media/tools/after-effects.svg" },
      { name: "DaVinci Resolve", logo: "/media/tools/davinci-resolve.svg" },
      { name: "Photoshop", logo: "/media/tools/photoshop.svg" },
      { name: "CapCut", logo: "/media/tools/capcut.png" },
    ],
  },

  reels: {
    title: "Made for the *phone*",
    intro: "Vertical edits, pulled out like a hand of cards. Pick one to watch it with sound.",
  },

  packages: {
    title: "Ways to work *together*",
    intro: "Pick the closest fit. The final quote depends on footage and length.",
    films: ["superbike-stunts", "myntra-spec", "car-drift"],
    items: [
      {
        name: "Reels pack",
        text: "A steady batch of vertical edits in one consistent style.",
        includes: ["4 to 8 reels or shorts", "Captions and hooks", "Custom sound design", "48 hours per edit"],
        featured: true,
      },
      {
        name: "Product video",
        text: "One polished film that explains your product.",
        includes: ["60 to 90 second master", "UI animation", "Voice sync and mix"],
      },
      {
        name: "Monthly retainer",
        text: "Reserved editing time every month.",
        includes: ["Agreed monthly volume", "Priority turnaround", "Short and long form"],
      },
    ],
  },

  contact: {
    title: "Your video goes *here*",
    intro: "Tell me what you are making. I reply with questions, a timeline and a quote.",
    email: "mamidalasandeep5@gmail.com",
    phone: "+91 94937 63769",
    whatsapp: "919493763769",
    projectTypes: ["Reels and shorts", "Event film", "Product or SaaS video", "Long-form or podcast", "Monthly retainer"],
    budgets: ["Under $300", "$300 to $750", "$750 to $1,500", "Over $1,500", "Not sure yet"],
    socials: [
      { label: "Instagram", href: "https://www.instagram.com/s7films_/" },
      { label: "LinkedIn", href: "https://linkedin.com/in/sandeepmamidala" },
      { label: "GitHub", href: "https://github.com/saxdy7" },
    ],
  },

  footer: { line: "Got footage? Let us *finish* it." },

  films: {
    word: "All",
    title: "Films",
    intro: "Event films, reels, spec ads and motion design. Pick a title to watch it with sound.",
    statement: "Every cut starts with the *sound*.",
    listTitle: "The full *list*",
    firstCut: {
      hours: 48,
      word: "First cut",
      title: "Footage in, first cut *out*",
      text: "Story, pacing and music come first. Usually you see them within 24 to 48 hours.",
    },
    sound: { title: "The *sound* of the showreel", text: "This line is the real soundtrack, from the first beat to the last." },
  },
};
