# Lovely — handoff

Stephen is making a one-page digital graduation magazine for his girlfriend,
Daisy. It is a surprise from him: a celebration of her graduation, a year of
photos and little memories, and a letter. Daisy graduates Thursday,
December 10, 2026. The QR was intended for cards being printed Tuesday,
December 8. The final address is **`https://daisy.sirlano.com/`**, a subdomain of
Stephen's portfolio. Keep `/` stable. Stephen intends to take the site down
around New Year's, within about a month; he does not want a media backup.

The creative brief below comes from Stephen. The code on the current album
branch is an unapproved draft. Review the brief and align with Stephen before
reusing or extending that draft.

## Visual reference

- Paper: [Smart tulip](https://app.paper.design/file/01M97QNM18VHXFYDPXYBTDQ6Y7/p-1-0).
  Live inspiration: [Birthday Times](https://birthdaytimes.framer.website/).
- Inspect **Desktop View**, **Mobile view**, and **Tablet view** for the full
  editorial sequence, crops, typography, spacing, and responsive composition.
  Also inspect the embedded browser screenshots inside these reference frames:

  | Paper frame | What it shows |
  | --- | --- |
  | `Back Image look` | The textured envelope and stamp composition. |
  | `Birthday Reflections actual section` | Full-bleed couple photo and overlaid heading/copy. Both screenshots matter. |
  | `Pink actual section Look` | Broad color interlude with oversized type. |
  | `In her world actual section` | The photo transition with large type over the image. |
  | `Inisde her orld white actual` | The object cutouts, spacious heading, letter, and film strip. Read both screenshots. |

  Those five frames contain screenshots of the actual browser because the
  clipping tool missed parts of the site. Do not infer the design from the
  clipped frames alone. Borrow the photography-led magazine rhythm, large
  Instrument Serif cover type, handwriting accents (Inspiration), whitespace,
  editorial crops, and scrapbook-style photo frames. Adapt birthday content to
  Daisy's graduation. Lavender is her favorite color; keep pink for pen marks
  and consider a plum dark mode.

## The experience Stephen wants

1. **One scan.** The printed QR goes to the public lavender **For Daisy**
   envelope at `/`. This is the landing page and the basis for the public link
   preview. The approved title effect is a looping metallic gold reflection,
   like light catching foil. The envelope lifts/tilts on pointer hover. Before
   the album is ready, the open envelope shows the graduation date.
2. **Envelope to sign-in.** First tap opens the envelope. Second tap on the letter
   brings that same letter forward into focus and turns it into Google sign-in.
   **Cancel** or **Escape** animates it back into the still-open envelope and
   returns focus. After sign-in, go directly to the photo hero. No second scan
   and no second envelope.
3. **The actual album opens with a full-bleed photo hero**, like Paper. Use the
   mirror selfie of Stephen and Daisy with a large editorial title over it.
   Preserve both faces when changing the crop for desktop, tablet, and phone.
   The lavender landing page is a separate screen; it is not the album hero.
4. **Inside Her World / A Year at a Glance.** Give Daisy's sunset shot room to
   breathe. Group first-date photos, movie nights, Stephen's brother's wedding,
   ordinary couple photos, the video call, and funny sleepy moments into
   readable spreads. Mix framed prints, wide photo breaks, and a film strip.
   Use the fragrance Daisy bought Stephen as cutout artwork, like the objects
   in Paper. Include her love of sweets and **KFC chicken** in a playful
   caption, ticket, or graphic. Add similar small scrapbook accents where they
   fit. The run clip can be a little Apple-style video loop with a running
   caption. A press-and-hold on a couple photo can pop a heart or kiss; provide
   a tap and keyboard equivalent. Use selective fades and subtle parallax.
5. **A Bunch of Graduates.** Matching framed cards side by side: Stephen's
   solo gown portrait on the **left**, Daisy on the **right**. Before her
   picture is available, keep the right card the same size with a note such as
   “Reserved for my favorite graduate.” Her photo will be taken and published
   from Stephen's phone on graduation day. He wants Google sign-in, then pick,
   preview/crop, publish, and replace if needed. Only Stephen may upload. If
   the uploader is not ready in time, an existing couple photo is an approved
   fallback. The photos with his sister and mom can be smaller companion prints.
6. **From Him.** Leave room for Stephen's own words and draft the intro and
   affection copy for him to review. Use his actual nicknames: **“My Daisy”**
   and **“Daisy like the flower”** (a joke she will recognize). Daisy is studying
   German, so weave in a few simple lines: **“Für dich, mit Liebe.”**,
   **“Herzlichen Glückwunsch!”**, **“Ich bin stolz auf dich.”**, and
   **“Ich liebe dich, meine Daisy.”** Mark German text as `lang="de"`. A draft
   opening is “My Daisy. Daisy like the flower, obviously. Herzlichen
   Glückwunsch! I’m so proud of you. I made you a little magazine for your big
   day.” In the letter, let readable gray words deepen to ink as she scrolls;
   draw a pink underline or a hand-drawn circle around a few phrases. Do not
   invent degree, school, dates of memories, or other personal details.
7. **Ending.** A short clip of the two of them laughing, kissing, or being
   themselves, chosen from Stephen's shortlist, with a little sign-off beside
   it such as “Love you” or “Together, always.” Review the actual clips before
   choosing. An unhurried dedication she can read before continuing was also
   requested; integrate it without inserting a second gate after sign-in.

## Source media

Originals live in
`/home/salano/Downloads/Daisy/Daisy-20261207T101723Z-1-001/Daisy/`.
Paths below are relative to that directory. Work from the originals and leave
them in place. Curate near-duplicates instead of repeating every export.

| Group | Files and intended use |
| --- | --- |
| **Hero and everyday couple photos** | `932c91b8-1ba5-4223-bc74-638d4a67e521.JPG` is the requested hero; it was attached twice. `2fd2e8c2-6df9-4455-a3d6-4d2d526cb7c4.JPG`, `321b0ae6-9629-4e02-a1c0-986da9af4e61.JPG` (cheek kiss, good for the heart interaction), `a941422f-cd61-4dd8-af15-36f8e6c7a074.JPG`, and `db426b9b-3b3c-4101-b622-592836b41e60.JPG` are other couple shots. |
| **Daisy's sunset photo** | `29ac88f6-155d-4a66-82d9-bbeb28230bdd.JPG`. |
| **First date** | `10408eac-76e3-46fd-897b-84e8e2e40781.JPG` (candlelit table), `7e3ac7dc-ca9f-48f0-b367-f72d56844dc2.JPG`, and `9b46f7a8-cdb1-459e-806e-766e03ea8d6d.JPG` (mirror shots). |
| **Sleep and video call** | `c84846c0-6948-4ec9-8e1c-a3508eb47587.JPG` and `d0bb9e94-c67f-4140-ad67-140e5db64342.JPG` are the sleeping photos. `e91b1e7f-1b6d-48ce-a6ba-9f573b301dff.JPG` is the video-call screenshot Stephen called the Zoom shot. |
| **Cinema** | `WhatsApp Image 2026-12-07 at 13.24.55 (1).jpeg`, `WhatsApp Image 2026-12-07 at 13.24.56.jpeg`, and `WhatsApp Image 2026-12-07 at 13.27.10 (1).jpeg`. The export also includes cinema foyer shots at `13.24.54`, `13.24.55`, and `13.27.10 (2)`. Stephen's movie list included `WhatsApp Image 2026-12-07 at 13.27.10.jpeg`; visually confirm its placement. |
| **Stephen's brother's wedding** | `WhatsApp Image 2026-12-07 at 13.27.10 (3).jpeg`, `WhatsApp Image 2026-12-07 at 13.27.10 (4).jpeg`, `WhatsApp Image 2026-12-07 at 13.27.10 (5).jpeg`, and the favorite close-up `WhatsApp Image 2026-12-07 at 13.27.11.jpeg`. |
| **Graduation** | `WhatsApp Image 2026-12-07 at 13.59.04.jpeg` = Stephen solo in gown; `WhatsApp Image 2026-12-07 at 14.02.12.jpeg` = Stephen and sister; `WhatsApp Image 2026-12-07 at 14.02.23.jpeg` = Stephen and mom. |
| **Fragrance from Daisy** | Transparent cutouts: `Fragrance_daisy_bought_for_me.png`, `Fragrance_in_box_2.png`, `Fragrance_in_box.png`, `Fragrance_in_my_hand.png`. |
| **Ending candidates** | `WhatsApp Video 2026-12-07 at 13.27.11.mp4`, `WhatsApp Video 2026-12-07 at 13.27.11 (1).mp4`, `c2c8c230-8dfb-4da0-b6bb-96d21b38a943.MP4`. |
| **Running clip** | `WhatsApp Video 2026-12-07 at 14.03.15.mp4`. |

## Access and deployment

- The public page and its illustrated lavender link card are shareable. Use
  Open Graph for WhatsApp and a large X Card, with public artwork, title, and
  description. The album, personal photos, and video all require server-side
  authorization. Approved viewers may see the same album. Goal: limit
  link-forwarding and casual downloads, with ordinary bot protection; a
  browser cannot prevent screenshots. Do not add device fingerprinting.
- Stephen is the owner and Daisy is the recipient. Their Google addresses are set
  only in runtime configuration (`NUXT_ALBUM_OWNER_EMAIL`,
  `NUXT_ALBUM_RECIPIENT_EMAIL`); do not write them into the repo. Stephen initially considered a passphrase, then
  asked for their approval to be required. The agreed direction was Google
  sign-in and temporary, revocable guest access by approved email. Either
  Stephen or Daisy can grant guests access; the proposed default is 48 hours.
  A forwarded link grants no access by itself. Only Stephen can change the
  graduation photo. Keep these addresses in runtime configuration in the app.
- Private GitHub repo: `Stephen-Salano/lovely`. Deploy `main` with Stephen's
  existing Coolify GitHub App and the **Dockerfile**, not Nixpacks. The already
  merged public landing can go live before the album. Verify trusted HTTPS on
  the exact QR URL and try a phone scan and WhatsApp preview before printing.

## Where things stand

- PR #1 (public landing), PR #2 (the album) and PR #3 (guest access: `/guests`,
  wishes with a mail outbox, the `/gallery` of Graduation Day photos, the 404
  pages) are merged. The site is live on Coolify at `https://daisy.sirlano.com`
  with Google sign-in working; recheck its live state rather than assuming.
- `feat/daisy-family-prints` (reviewed by Stephen in the browser) adds:
  - Daisy's family prints: Stephen or Daisy add up to 2 prints beside her
    portrait in A Bunch of Graduates (`/api/album/prints`, stored in `prints/`).
  - Stephen can send wishes too (everyone except Daisy). Witty over-limit notes
    (`limitNote` in `shared/utils/text.ts`) appear as a bubble under the field.
  - `/words` (owner only): Stephen edits the greeting, the essay, the From Him
    letter and Ten Things with ink marks; saved to `words.json`, falling back to
    the drafts in `server/utils/album-copy.ts`.
  - Daisy's greeting note before the magazine (cookie `lovely-greeted`), with
    confetti when she opens it; Stephen can preview it from his menu.
  - A floating control center (bottom left) for Stephen and Daisy: wishes,
    gallery, guests, words, portrait, numbers, greeting, sign out.
  - Live updates without reloading (`useLiveRefresh` polls while visible): new
    wishes and photos poof in; a pill announces wishes arriving off screen. A
    sender's own wish waits until the wall is on screen; the page never jumps.
  - Polaroid gallery tiles, a daisy riding the reading bar, a bigger kiss that
    lands above the finger, and Daisy's portrait developing like a polaroid the
    first time each device sees each version.
  - `/stats` (owner only): visitors (`visits.json`, a visit = 30 min apart),
    guests, wishes, photos, emails, kisses (`counters.json`). Counts and names
    only; no messages, photos or addresses.
- Prepared media is in ignored `.data/media`; restage and recopy it to the
  server mount if it changes (see Album deployment). Source media is untouched.

## Conventions

- Nuxt 4, Node 26, and pnpm. Use `app/` for UI, `server/` for Nitro, and `shared/`
  only when both layers need the same framework-independent code.
- Keep TypeScript strict. Validate external input at the boundary. Prefer
  inference locally, `import type` for type-only imports, and literal unions for
  fixed states. Avoid `any`, unchecked assertions, and non-null assertions.
- Use Vue single-file components with `<script setup lang="ts">`. Keep markup,
  styles, and state close to their owner. Extract a component or composable
  when it clarifies a responsibility or reuses behavior.
- Keep the site mobile-first. Use semantic HTML and CSS for interactions where
  practical. Preserve keyboard access, visible focus, readable contrast, and
  reduced-motion behavior. Reuse theme tokens rather than hardcoding colors in
  components.
- Keep secrets in runtime configuration. Keep personal media out of Git, the
  Docker build context, public assets, and share previews. Check access on the
  server for private content and every private media request.
- Keep motion lightweight, honor reduced motion, and audit the production
  build in Lighthouse. Prioritize the cover image, serve responsive sizes,
  reserve media space, lazy-load offscreen photos, and delay video downloads.
- Borrow useful Nuxt/Vue/TypeScript conventions from
  `/home/salano/Code/Work/Tizi_workspace/Tizi/` and
  `/home/salano/Salano/portfolio/`; keep this project small. When researching
  versions or implementation, use web search and verify against official
  docs in addition to Context7. `CLAUDE.md` is a symlink to this file.

## Checks and review

- Work one milestone and branch at a time: `chore/qr-launch` (merged),
  `feat/graduation-album`, then `feat/guest-access`. Use `gh`, with a detailed
  commit message and a clear PR title, description, and checks.
- Run `pnpm typecheck` and `pnpm build`. Use Playwright or a browser for visual
  or interaction changes, including mobile and dark mode.
- Give Stephen the local URL and a walkthrough for visual changes. Wait for
  his go-ahead before committing those changes. Tell him what to tap, scroll
  to, read, or play. Initialization may not need a browser review. Open a PR
  only on explicit request; **Stephen merges**. Production redeploys from
  merged `main` through the Coolify GitHub App.
- After a merge, switch to `main`, pull with `--ff-only --prune`, and delete the
  merged local branch when it is no longer needed. Branch new milestones from
  synced `main`. When opening a PR, tell Stephen if its remote branch needs to
  stay after merge.

## Album deployment

- Cover cutouts are a development-only step: run `scripts/cutouts.py` from a
  throwaway Python venv with `rembg` (instructions at the top of the script),
  writing to a scratch directory outside the repo.
- Prepare private files with `pnpm media:stage <source-directory>` (requires
  `ffmpeg` on PATH, or `FFMPEG` pointing to it; set `CUTOUT_DIR` to the cutout
  directory so the cover title can sit behind the two of them). Copy the resulting `.data/media`
  directory to private server storage. Mount its parent at `/app/.data` in the
  container with write access for the container's `node` user. This is also
  where the graduation upload, guest list (`guests.json`), wishes, email outbox
  and the Graduation Day gallery (`gallery/`) persist.
- Set the runtime variables in `.env.example` via Coolify. Use a random secret
  of at least 32 characters for `NUXT_APP_SECRET` and the two approved Google
  addresses for the owner and recipient. Register
  `https://daisy.sirlano.com/auth/google` as the Google web client's redirect URI.
  Keep `NUXT_PUBLIC_ALBUM_OPEN` false until the photos and sign-in are ready.
- On Coolify: the private data is a Directory Mount `/data/lovely` → `/app/.data`
  owned by uid 1000. `NUXT_SITE_ORIGIN` must be `https://daisy.sirlano.com`
  (a localhost value breaks Google's redirect URI). sirlano.com's DNS is on
  Porkbun, so the Traefik router needs `tls.certresolver=letsencrypt-http`; the
  default `letsencrypt` resolver uses a Cloudflare DNS challenge and fails.
- Wish email uses Mailtrap live SMTP in production (`live.smtp.mailtrap.io`,
  port 587, user `api`, the API token as password) and a `NUXT_MAIL_FROM` on
  the verified sending domain. Local testing uses the Mailtrap Sandbox. Without
  SMTP settings, wishes still appear on the wall.
