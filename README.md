# Parth website

Portfolio site for a video editor. Next.js 16, React 19, Three.js, Tailwind CSS 4.

The page is a walk through a dark screening hall. A film countdown opens it, then scrolling moves the camera past one screen after another. Your films are the only light in the hall, so changing the projects changes the whole look.

## Run it

Needs Node 20.9 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000. Edits show up as you save.

## Before you go live

The site ships with **placeholder content that belongs to Sandeep Mamidala**. Replace all of it:

- [ ] Name, contact details, socials and texts in `src/content/site.ts`
- [ ] `url` in `src/content/site.ts` (used for share links, link previews and the sitemap)
- [ ] Projects in `src/content/projects.ts`, and their files in `public/media/projects`
- [ ] `public/media/hero.mp4` and `hero.webp`: the silent film on the first screen, about 10 seconds and 2:1 wide
- [ ] `public/media/showreel.mp4` and `showreel.webp`: the video behind "Play showreel"
- [ ] `public/media/portrait.jpg` and `public/media/og.jpg` (link preview, 1200 x 630)
- [ ] `public/media/compare/before.jpg` and `after.jpg` (same size, same framing)
- [ ] Facts, packages and budgets in `src/content/site.ts`, so they are true for you

## What to edit

| I want to change | File |
| --- | --- |
| Any text, contact details, services, packages, tools | `src/content/site.ts` |
| Order of sections, or hide one | `sections` in `src/content/site.ts` |
| Projects, their order and filters | `src/content/projects.ts` |
| Colours and corner radius | `src/content/theme.ts` |
| The 3D: on or off, how many projects get their own screen, countdown, haze, reflections, light behind each section | `src/content/scene.ts` |
| Font | `src/app/layout.tsx` |
| Layout of a section | `src/components/<Section>.tsx` |
| Where the screens stand and how the camera moves | `src/scene/stage.ts` |
| Look of the screens, floor and light beams | `src/scene/shaders.ts` |
| The countdown and the lettering in the hall | `src/scene/lettering.ts` |

If something is wrong, such as a missing video or a slug used twice, the site names the file and the entry to fix.

## Add a project

1. Convert the video. This needs [ffmpeg](https://ffmpeg.org) on your PATH.

   ```bash
   npm run add-video -- "D:/exports/my-reel.mp4" my-reel --poster 3
   ```

   It writes the web video, a short silent loop and a poster to `public/media/projects`. `--poster` is the second used for the still image. `--start` and `--length` use only part of a video.

2. Copy a block in `src/content/projects.ts` and change it. The `slug` must match the name from step 1.

The first six projects get their own screen in the hall (`featured` in `src/content/scene.ts`). All of them are in the list after it. Bright or colourful films light the hall best.

Each project also gets its own page at `/work/<slug>` with a link preview, so you can send a single video to a client.

Keep videos short or compress them well: everything in `public` is stored in Git. For long films, host the file elsewhere and put the full address in `video`.

## Contact form

Without setup, the form opens the visitor's email app with the message filled in.

To receive messages directly, create a key at [resend.com](https://resend.com), copy `.env.example` to `.env.local` and fill it in. Add the same values in your hosting settings.

## Put it online

Import the repository at [vercel.com/new](https://vercel.com/new). No settings are needed apart from the contact form values above. Any host that runs Next.js works too.

## Commands

| Command | Does |
| --- | --- |
| `npm run dev` | Local site with live updates |
| `npm run build` | Production build, also checks content and types |
| `npm start` | Runs the production build |
| `npm run lint` | Code checks |
| `npm run add-video` | Converts a video for the site |

## Good to know

- Visitors who prefer reduced motion get a still hall without the countdown. Without WebGL, posters are shown instead.
- Only the films near the camera play, and the resolution drops by itself on slower devices.
- The 3D stops when the tab is in the background.

## Credits

Parts of the shaders are adapted from the free components at [vividsites.app](https://www.vividsites.app) (MIT-0). Icons: [Phosphor](https://phosphoricons.com) (MIT). Font: [Mona Sans](https://github.com/github/mona-sans) (OFL). Product logos belong to their owners.
