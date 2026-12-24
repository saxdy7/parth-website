import type { Site } from "./types";

// All texts of the site, from the brief of Still Human (December 2026).
// Reviews, results, client logos and Instagram are left out until there are real ones to show.

export const site: Site = {
  name: "Still Human",
  role: "Social media and creative content agency",
  url: "https://parth-video-portfolio.vercel.app",
  description:
    "Still Human is a social media and creative content agency in Gurgaon. Video editing, AI videos, content planning and social media management.",
  ogImage: "/media/og.jpg",
  logo: { src: "/media/logo.webp", aspect: 725 / 317 },

  sections: ["hero", "about", "sides", "compare", "work", "services", "process", "packages", "tools", "reels", "contact"],
  contactLabel: "Book a meeting",

  menu: [
    { href: "/", label: "Home", film: "sorry-sugar" },
    { href: "/#about", label: "About Us", film: "claude-promo" },
    { href: "/#services", label: "Services", film: "camera-ready" },
    { href: "/work", label: "Our Work", film: "lab-grown-diamonds" },
    { href: "/case-studies", label: "Case Studies", film: "slate-academy" },
    { href: "/#contact", label: "Contact Us", film: "why-editing-works" },
  ],
  signature: "Human",

  hero: {
    headline: ["Not a *robot.*", "Still *human.*"],
    intro: "We plan, shoot, edit and run social media for brands, doctors, startups and creators.",
    portrait: {
      src: "/media/people/gourav.webp",
      alt: "Gourav Tehri, founder of Still Human, smiling with a hand on his chin",
      aspect: 733 / 854,
      centre: 0.6,
      height: 0.93,
      phone: { height: 0.6, bottom: 0.3 },
      head: { at: [0.63, 0.7], size: 0.15 },
    },
    rows: ["Raw footage in", "Finished films out"],
    film: { video: "/media/opening.mp4", poster: "/media/opening.webp", aspect: 1600 / 738 },
    // Until there is a showreel, the button plays the strongest film.
    showreel: {
      title: "Sorry Sugar",
      video: "/media/projects/sorry-sugar.mp4",
      poster: "/media/projects/sorry-sugar.webp",
      label: "Watch our film",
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
    intro: "Drag across the frame. This is what colour does to one shot from our Sorry Sugar film.",
    before: {
      src: "/media/compare/before.jpg",
      alt: "A shot from the Sorry Sugar film in flat grey",
      label: "Without",
    },
    after: {
      src: "/media/compare/after.jpg",
      alt: "The same shot in its finished colours",
      label: "With colour",
    },
  },

  services: {
    title: "What we can *take on*",
    items: [
      {
        name: "Video editing",
        text: "From raw clips to a finished film: reels, YouTube videos, ads and brand stories.",
        includes: ["Reels and shorts", "YouTube videos", "Ad editing", "Cinematic edits", "Brand videos", "Promos"],
        film: "camera-ready",
      },
      {
        name: "AI video creation",
        text: "Scenes no camera could reach, planned and directed by people.",
        includes: ["AI films", "Visual concepts", "AI-assisted ads", "Made for one brand"],
        film: "sorry-sugar",
      },
      {
        name: "Social media management",
        text: "We plan the month, make the posts, put them up on time and look after the page.",
        includes: ["Content strategy", "Content calendar", "Posting", "Reels, posts, stories", "Page handling", "One brand look"],
        film: "buzztactics-ad",
      },
      {
        name: "Design and shoots",
        text: "Everything around the video, in the same style as the video.",
        includes: ["Graphic design", "Photo editing", "Thumbnails", "Posts and banners", "Shoots", "Video production"],
        film: "why-editing-works",
      },
    ],
  },

  process: {
    title: "How a project *runs*",
    film: "sorry-sugar",
    steps: [
      { name: "Meeting", text: "We talk about your brand, your goals, your audience and the budget." },
      { name: "Plan", text: "You get a content plan and a creative direction before we make anything." },
      { name: "Create", text: "We create, edit and design. You review it, and your changes go in." },
      { name: "Publish", text: "We deliver the final files or post them for you. If you want, we keep running the page." },
    ],
  },

  about: {
    title: "Everyone has *AI*. We are still *human*.",
    paragraphs: [
      "Still Human started around 2025 as a small video-editing venture in Gurgaon. Today we also plan content, make AI videos and run social media.",
      "Gourav Tehri founded the agency and looks after our clients. We do not promise two million followers in six months. We promise fresh ideas, full effort and straight answers.",
    ],
    portrait: { src: "/media/people/gourav.jpg", alt: "Gourav Tehri, founder of Still Human, in a dark blue shirt and glasses" },
    facts: [
      { value: "2025", label: "the year we started" },
      { value: "1 day", label: "for most social media content" },
      { value: "0", label: "false promises about followers" },
    ],
  },

  sides: {
    raw: { title: "Raw *footage*", text: "What happens between our first meeting and the finished film.", href: "/#process" },
    finished: { title: "Finished *films*", text: "Every edit in one list, with sound.", href: "/work" },
    word: "cut",
  },

  // TO CONFIRM: these programs come from the first version of the site.
  tools: {
    title: "Tools we *cut* with",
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
    intro: "Pick the closest fit. We talk about the price in a meeting. Shoots are charged separately.",
    films: ["buzztactics-ad", "why-editing-works", "slate-academy"],
    items: [
      { name: "Package 1", text: "A steady start for one page.", includes: ["8 reels", "12 posts", "12 stories"] },
      { name: "Package 2", text: "More reels, more posts and more stories.", includes: ["10 reels", "15 posts", "15 stories"], featured: true },
      { name: "Package 3", text: "The most reels and stories.", includes: ["12 reels", "15 posts", "20 stories"] },
      { name: "Custom", text: "Tell us what you need, and we put it together with you.", includes: ["Your own mix of content", "Agreed in a meeting"] },
    ],
  },

  contact: {
    title: "Your idea goes *here*",
    intro: "Tell us your name, your number and what you need. We call you back and set up a meeting.",
    email: "parthkhurana216@gmail.com",
    phone: "+91 70681 30000",
    whatsapp: "917068130000",
    address: "Sector 92, Gurgaon, Haryana, India",
    services: ["Video editing", "AI video creation", "Social media management", "Design and shoots", "A package", "Not sure yet"],
    socials: [],
  },

  footer: { line: "Got an idea? Let us *make* it." },

  films: {
    word: "All",
    title: "Films",
    intro: "Ads, reels, AI films and motion design. Pick a title to watch it with sound.",
    started: "2025",
    statement: "Something worth watching, every *time*.",
    listTitle: "The full *list*",
    firstCut: {
      hours: 24,
      word: "One day",
      title: "Idea in, post *out*",
      text: "Most social media content takes about a day, depending on the workflow and your approval. For video editing we agree on a date first.",
    },
    sound: { title: "The *sound* of Sorry Sugar", text: "This line is the real soundtrack, from the first beat to the last." },
  },

  cases: {
    title: "Case *studies*",
    intro: "Three films, and what went into each of them.",
    items: [
      {
        film: "sorry-sugar",
        summary: "A coffee ad that starts with a blind taste test and ends on a pink planet.",
        parts: [
          { name: "The film", text: "Two minutes and sixteen seconds for the coffee brand Sorry Sugar, made with AI video and finished in the edit." },
          { name: "The hard part", text: "One panda has to carry the whole story: an interrogation room, a mountain, a press conference, a night street and Mars. He has to look like the same panda in all of them." },
          { name: "The answer", text: "The coffee cup is in almost every world, so the viewer always knows what the film is about, however far it travels." },
        ],
        stills: ["sugar-1", "sugar-2", "sugar-3", "sugar-4"],
      },
      {
        film: "buzztactics-ad",
        summary: "An ad that tells marketing teams what they do not want to hear.",
        parts: [
          { name: "The film", text: "Fifty-two seconds for the marketing agency Buzztactics. One presenter, straight to camera, in Hindi and English." },
          { name: "The hard part", text: "The message is a list of warnings: only posting reels, only boosting them, only asking an AI chat. A list gets boring fast." },
          { name: "The answer", text: "Every warning gets its own room, light and poster-style type. In between, a 3D television, a light bulb and a clapper board take over the screen." },
        ],
        stills: ["buzz-1", "buzz-2", "buzz-3", "buzz-4"],
      },
      {
        film: "lab-grown-diamonds",
        summary: "Why lab-grown diamonds got so cheap, explained in one minute.",
        parts: [
          { name: "The film", text: "A vertical explainer of sixty-seven seconds, told with a voice-over in black and gold." },
          { name: "The hard part", text: "Prices, store numbers and funding news are hard to follow when you only hear them." },
          { name: "The answer", text: "The numbers are on screen: a price chart that draws itself, price tags on the shoppers and real news headlines. Shop footage runs through the rest." },
        ],
        stills: ["gems-1", "gems-2", "gems-3", "gems-4"],
      },
    ],
  },
};
