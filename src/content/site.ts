import type { Site } from "./types";

// All texts of the site, from the brief of Still Human (December 2026).
// Reviews, results, client logos and Instagram are left out until there are real ones to show.

export const site: Site = {
  name: "Still Human",
  role: "Social media and creative content agency",
  url: "https://stillhuman-agency.vercel.app",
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
    headline: ["Not a *robot*", "in this *AI era.*"],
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
    // Made by still-human/tools/opening_wall.py: five of the vertical edits side by side.
    film: { video: "/media/opening-wall.mp4", poster: "/media/opening-wall.webp", aspect: 1920 / 886 },
    // Until there is a showreel, the button plays the strongest film.
    showreel: {
      title: "Sorry Sugar",
      video: "/media/projects/sorry-sugar.mp4",
      poster: "/media/projects/sorry-sugar.webp",
      label: "Watch our film",
    },
    workLabel: "See the work",
  },

  compare: {
    title: "Same shot, before and *after*",
    intro: "Drag across the frame. The grade, the grain, the birds and the words were all added in the edit.",
    before: { src: "/media/compare/birds-before.jpg", alt: "Unedited photo of a person walking up a grassy hill under a large cloud", label: "Raw" },
    after: { src: "/media/compare/birds-after.jpg", alt: "The same photo with a teal grade, film grain, birds flying off the person and a handwritten quote", label: "Edited" },
  },

  work: {
    title: "Selected work",
    watchLabel: "Watch",
    listTitle: "Pick a *film*",
    allLabel: "All films",
  },

  services: {
    title: "What we can *take on*",
    items: [
      {
        name: "Social media management",
        text: "We plan the month, make the posts, put them up on time and look after the page.",
        includes: ["Content strategy", "Content calendar", "Posting", "Reels, posts, stories", "Page handling", "One brand look"],
        film: "slate-academy",
      },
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
    title: "Everyone has *AI* in their hands. Still, *human taste* matters most.",
    paragraphs: [
      "Still Human started around 2025 as a small video-editing venture in Gurgaon. Today we also plan content, make AI videos and run social media.",
      "Gourav Tehri founded the agency and looks after our clients. We do not promise two million followers in six months. We promise fresh ideas, full effort and straight answers.",
    ],
    portrait: { src: "/media/people/gourav.jpg", alt: "Gourav Tehri, founder of Still Human, in a dark blue shirt and glasses" },
    clients: { title: "We work with", items: ["Brands", "Doctors", "Startups", "Creators"] },
  },

  sides: {
    raw: { title: "Raw *footage*", text: "What happens between our first meeting and the finished film.", href: "/#process" },
    finished: { title: "Finished *films*", text: "Every edit in one list, with sound.", href: "/work" },
    word: "cut",
  },

  tools: {
    title: "Tools we *use*",
    intro: "Edits in Premiere Pro, motion in After Effects, colour in DaVinci Resolve, AI video in Higgsfield.",
    word: "Edit",
    items: [
      { name: "Premiere Pro", logo: "/media/tools/premiere-pro.svg" },
      { name: "After Effects", logo: "/media/tools/after-effects.svg" },
      { name: "DaVinci Resolve", logo: "/media/tools/davinci-resolve.svg" },
      { name: "Photoshop", logo: "/media/tools/photoshop.svg" },
      { name: "Higgsfield", logo: "/media/tools/higgsfield.png" },
    ],
  },

  reels: {
    title: "Made for the *phone*",
    intro: "Vertical edits, pulled out like a hand of cards. Pick one to watch it with sound.",
  },

  packages: {
    title: "Ways to work *together*",
    intro: "Pick the closest fit. We talk about the price in a meeting. Shoots are charged separately.",
    items: [
      { name: "Bronze", metal: "bronze", reels: 8, text: "A steady start for one page.", includes: ["8 reels", "12 posts", "12 stories"] },
      { name: "Silver", metal: "silver", reels: 10, text: "More reels, more posts and more stories.", includes: ["10 reels", "15 posts", "15 stories"] },
      { name: "Gold", metal: "gold", reels: 12, text: "The most reels and stories.", includes: ["12 reels", "15 posts", "20 stories"] },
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
    services: ["Social media management", "Video editing", "AI video creation", "Design and shoots", "Bronze package", "Silver package", "Gold package", "Custom package", "Not sure yet"],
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
    intro: "Two films, and what went into each of them.",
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
