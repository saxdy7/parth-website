# Parth website

Portfolio site for a video editor. Next.js 16, React 19, Three.js, Motion, Tailwind CSS 4.

The site has one idea: **raw and finished**. It opens on your portrait as flat, ungraded footage, and the mouse paints in the finished picture with the colour grade and a pair of 3D headphones. Scrolling steps back, finishes the picture and flies into your opening film. Then come your films, services and way of working, and a second page with every film.

## Run it

Needs Node 20.9 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000. Edits show up as you save.

## Before you go live

The site ships with **placeholder content that belongs to Sandeep Mamidala**. Replace all of it:

- [ ] Name, signature, contact details, socials and texts in `src/content/site.ts`
- [ ] `url` in `src/content/site.ts` (used for share links, link previews and the sitemap)
- [ ] Projects in `src/content/projects.ts`, and their files in `public/media/projects`
- [ ] `public/media/portrait-cutout.webp`: your portrait without its background, see [Your portrait](#your-portrait)
- [ ] `public/media/hero.mp4` and `hero.webp`: the silent film that follows the portrait, about 10 seconds and wide
- [ ] `public/media/showreel.mp4` and `showreel.webp`: the video behind "Play showreel". Run `npm run waveform` afterwards
- [ ] `public/media/portrait.jpg` (About section) and `public/media/og.jpg` (link preview, 1200 x 630)
- [ ] `public/media/compare/before.jpg` and `after.jpg` (same size, same framing)
- [ ] Facts, packages and budgets in `src/content/site.ts`, so they are true for you

## What to edit

| I want to change | File |
| --- | --- |
| Any text, contact details, services, packages, tools | `src/content/site.ts` |
| Order of sections, or hide one | `sections` in `src/content/site.ts` |
| Projects and their order | `src/content/projects.ts` |
| Links and films in the menu | `menu` in `src/content/site.ts` |
| Colours and corner radius. `accent` is the one loud colour | `src/content/theme.ts` |
| 3D on or off, how many films fill the window | `src/content/scene.ts` |
| Fonts | `src/app/layout.tsx` |
| Layout of a section | `src/components/<Section>.tsx` |

In headings, words between stars are set in the second typeface: `"Made for the *phone*"`.

If something is wrong, such as a missing video or a slug used twice, the site names the file and the entry to fix.

## Where things are

| Part | File |
| --- | --- |
| Opening: portrait, two rows of words, flight into the film | `src/scene/opening.ts` |
| Raw look, grade, moving lines and paint trail of the portrait | `src/scene/portrait-shaders.ts` |
| The headphones, built in code | `src/scene/headphones.ts` |
| Loading screen and page change | `src/components/Curtain.tsx` |
| Bar and menu | `src/components/Nav.tsx` |
| Films that fill the window | `src/components/Showcase.tsx` |
| The page at `/work` | `src/components/films` |
| Headphones and sound line on `/work` | `src/scene/object.ts` |
| Coloured blocks that uncover text, handwriting, pictures | `Cover.tsx`, `Script.tsx`, `Uncover.tsx` in `src/components` |

## Your portrait

Best photo: sharp, chest up, facing the camera, plain background, nothing in front of the ears.

1. Remove the background with any tool and save a PNG or WebP with transparency, about 1600 px high. Trim the empty space at the sides and top. The figure should touch the bottom edge.
2. Put it in `public/media` and set `src` and `aspect` (width divided by height) under `hero.portrait` in `src/content/site.ts`.
3. Fit the headphones with the values under `headphones`. Start with these for a face that looks straight at the camera, and change one at a time with the site open:

   ```ts
   headphones: { at: [0.5, 0.62], size: 0.16, turn: [0, 0, 0], band: 1.5, head: [0.9, 1.35, 1.1] },
   ```

   | Value | Means |
   | --- | --- |
   | `at` | Middle of the head at ear height. x from the left, y from the bottom, both 0 to 1 |
   | `size` | Distance from there to one ear, as a part of the photo height |
   | `turn` | Nod, turn and tilt in degrees. A head that looks to the right of the photo has a positive turn |
   | `band` | How high the band goes. More for hats and big hair |
   | `head` | Invisible head that hides the far side. Make it larger if something shows through |

The section with the two profiles and the footer use the same picture.

## Add a project

1. Convert the video. This needs [ffmpeg](https://ffmpeg.org) on your PATH.

   ```bash
   npm run add-video -- "D:/exports/my-reel.mp4" my-reel --poster 3
   ```

   It writes the web video, a short silent loop and a poster to `public/media/projects`. `--poster` is the second used for the still image. `--start` and `--length` use only part of a video.

2. Copy a block in `src/content/projects.ts` and change it. The `slug` must match the name from step 1.

The first four projects fill the whole window (`featured` in `src/content/scene.ts`): wide films as a full picture, vertical ones as a tall picture beside a huge title. The others pass by after them. All of them are on `/work`, and the vertical ones also in the fan of cards.

Each project also gets its own page at `/work/<slug>` with a link preview, so you can send a single video to a client.

Keep videos short or compress them well: everything in `public` is stored in Git. For long films, host the file elsewhere and put the full address in `video`.

## Contact form

Without setup, the form opens the visitor's email app with the message filled in.

To receive messages directly, create a key at [resend.com](https://resend.com), copy `.env.example` to `.env.local` and fill it in. Add the same values in your hosting settings. Never commit `.env.local`.

## Put it online

A preview with the placeholder content runs at https://parth-video-portfolio.vercel.app.

For your own address, import the repository at [vercel.com/new](https://vercel.com/new). No settings are needed apart from the contact form values above. Any host that runs Next.js works too.

## Commands

| Command | Does |
| --- | --- |
| `npm run dev` | Local site with live updates |
| `npm run build` | Production build, also checks content and types |
| `npm start` | Runs the production build |
| `npm run lint` | Code checks |
| `npm run add-video` | Converts a video for the site |
| `npm run waveform` | Reads the sound of the showreel for the line on `/work` |

## Good to know

- Visitors who prefer reduced motion get still pictures and no pinned sections. Without WebGL, the photo is shown instead of the 3D.
- On phones the portrait paints itself every few seconds. A finger works too.
- Only films on screen play. The 3D stops below the opening and when the tab is in the background, and its resolution drops by itself on slower devices.

## Credits

Icons: [Phosphor](https://phosphoricons.com) (MIT). Fonts: [Mona Sans](https://github.com/github/mona-sans), [Viaoda Libre](https://fonts.google.com/specimen/Viaoda+Libre) and [Nothing You Could Do](https://fonts.google.com/specimen/Nothing+You+Could+Do) (OFL). Product logos belong to their owners.

The photos and videos are placeholders. They belong to their owners and are not licensed for reuse.
