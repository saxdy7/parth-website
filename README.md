# Still Human website

Website of the agency Still Human. Next.js 16, React 19, Three.js, Motion, Tailwind CSS 4.

The site has one idea: **raw and finished**. It opens on the founder's portrait as flat, ungraded footage, and the mouse paints in the finished colours. Scrolling steps back, finishes the picture and flies into the opening film. Then come the films, services, packages and way of working, a page with every film and a page with case studies.

## Run it

Needs Node 20.9 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000. Edits show up as you save.

## Still to confirm

- [ ] `url` in `src/content/site.ts`, once the domain is there (used for share links, link previews and the sitemap)
- [ ] The programs under `tools` in `src/content/site.ts`
- [ ] A showreel. Until then the button in the opening plays Sorry Sugar (`hero.showreel` in `src/content/site.ts`)
- [ ] Instagram and other profiles: add them to `contact.socials` in `src/content/site.ts`

## What to edit

| I want to change | File |
| --- | --- |
| Any text, contact details, services, packages, tools | `src/content/site.ts` |
| Order of sections, or hide one | `sections` in `src/content/site.ts` |
| Films and their order | `src/content/projects.ts` |
| Case studies | `cases` in `src/content/site.ts` |
| Logo | `public/media/logo.webp`, a transparent file. It takes the colour of the text around it |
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
| The headphones on `/work`, built in code | `src/scene/headphones.ts` |
| Loading screen and page change | `src/components/Curtain.tsx` |
| Bar and menu | `src/components/Nav.tsx` |
| Films that fill the window | `src/components/Showcase.tsx` |
| The page at `/work` | `src/components/films` |
| How the headphones and the sound line move on `/work` | `src/scene/object.ts` |
| Coloured blocks that uncover text, handwriting, pictures | `Cover.tsx`, `Script.tsx`, `Uncover.tsx` in `src/components` |

## The portrait

Best photo: sharp, chest up, facing the camera, plain background.

1. Remove the background with any tool and save a PNG or WebP with transparency, about 1600 px high. Trim the empty space at the sides and top. The figure should touch the bottom edge.
2. Put it in `public/media/people` and set `src` and `aspect` (width divided by height) under `hero.portrait` in `src/content/site.ts`.
3. Set `centre` to the x of the nose, and `head` to the middle of the head at ear height (x from the left, y from the bottom, both 0 to 1). A brush stroke circles the head by itself to show that the picture reacts.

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

The site runs at https://parth-video-portfolio.vercel.app. Every push to `main` goes live there.

For another address, import the repository at [vercel.com/new](https://vercel.com/new). No settings are needed apart from the contact form values above. Any host that runs Next.js works too.

## Commands

| Command | Does |
| --- | --- |
| `npm run dev` | Local site with live updates |
| `npm run build` | Production build, also checks content and types |
| `npm start` | Runs the production build |
| `npm run lint` | Code checks |
| `npm run add-video` | Converts a video for the site |
| `npm run waveform` | Reads the sound of Sorry Sugar for the line on `/work` |

## Good to know

- Visitors who prefer reduced motion get still pictures and no pinned sections. Without WebGL, the photo is shown instead of the 3D.
- On phones the portrait paints itself every few seconds. A finger works too.
- Only films on screen play. The 3D stops below the opening and when the tab is in the background, and its resolution drops by itself on slower devices.

## Credits

Icons: [Phosphor](https://phosphoricons.com) (MIT). Fonts: [Mona Sans](https://github.com/github/mona-sans), [Viaoda Libre](https://fonts.google.com/specimen/Viaoda+Libre) and [Nothing You Could Do](https://fonts.google.com/specimen/Nothing+You+Could+Do) (OFL). Product logos belong to their owners.

The photos and videos belong to their owners and are not licensed for reuse.
