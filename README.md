# Code & Logic Quest

An interactive Computer Science and Digital Citizenship classroom challenge for primary pupils in Years 3–6 (ages 7–11) and their teachers. Designed as a fully static, privacy-first web app suitable for embedding inside a Google Sites iframe.

## Tech Stack

- React 19, TypeScript, Vite, and Tailwind CSS v4
- `@fontsource/poppins` bundled locally at build time (no CDN scripts)
- `lucide-react` icons and custom inline SVG quest badges
- Purely client-side static build (`dist/`), with zero server routes, logins, analytics, or runtime AI calls

## Local Setup

1. Install dependencies:
   ```bash
   bun install
   ```
2. Start the development server on port 3000:
   ```bash
   bun run dev
   ```
3. Run type-checking, content validation, and production build:
   ```bash
   bun run build
   ```
4. Preview the built `dist/` folder locally:
   ```bash
   bun run preview
   ```

## Editing Scenarios & Content Validation

All 32 scenarios live in `src/data/scenarios.json`, and quest descriptions, learning aims, and discussion questions live in `src/data/quests.ts`.

Before building, `bun run build` runs `tsx scripts/validate-content.ts`. The build fails automatically unless:

- There are **32 scenarios** in total (**8 per quest** across `logic-explorers`, `code-breakers`, `digital-citizenship-junior`, and `digital-citizenship-senior`).
- Every scenario has a **unique `id`**.
- Every quest includes both `"choice"` and `"order"` interaction types.
- Every `story` is **under 45 words**, written in clear British English.
- Every scenario has **exactly 3 hints**.
- Every `"choice"` scenario has 3 or 4 options, a matching `correctAnswer`, and specific `wrongFeedback` for each wrong option.
- No `"choice"` text refers to an option by letter or position (such as "Option B").
- Every `"order"` scenario has 3 to 5 steps, a matching `correctAnswer` sequence, and scrambled starting `steps`.

Multiple-choice options are shuffled each time a challenge opens. To keep the written order (for example, Yes / No / Not sure), add `"fixedOrder": true` to that scenario. Steps in `"order"` scenarios are never shuffled.

## Deploying to Vercel

1. Push this repository to GitHub, GitLab, or Bitbucket (or run `vercel` from the project root).
2. In Vercel project settings:
   - **Framework Preset**: `Vite`
   - **Build Command**: `bun run build`
   - **Output Directory**: `dist`
3. No environment variables or API keys are required.
4. Ensure your Vercel configuration does **not** add `X-Frame-Options: DENY` or `SAMEORIGIN` headers if you intend to embed the site inside Google Sites.

## itch.io Edition (Case 1)

`itch/` holds a separate, self-contained edition: *Digital Citizenship Detective: The Case of the Suspicious Message*. It reuses the shared challenge and badge components, but has its own content (`itch/case1.json`), its own storage key, and no external images. It does not affect the main site.

1. Run it locally with `bun run dev:itch` (port 3001).
2. Build it with `bun run build:itch`. This checks `itch/case1.json` and writes to `dist-itch/`.
3. ZIP the **contents** of `dist-itch/`, so that `index.html` is at the top level, and upload the ZIP to itch.io as an HTML project.

Case content follows the same rules as the main scenarios, with 5 challenges. The correct choice also must not be the longest option.

## Embedding in Google Sites

1. Open your Google Site in edit mode.
2. Select **Insert** → **Embed** → **By URL** (or **Embed code**).
3. Paste your deployed HTTPS URL (for example, `https://your-app.vercel.app`).
4. Resize the embed frame to span your page width (works cleanly from `320px` to `1200px` wide) and set the height to at least `700px`.
5. Test with **Preview** in Google Sites. If third-party `localStorage` is restricted by a pupil's browser inside the iframe, the app automatically falls back to in-memory progress for the session.

## Privacy & Shared Devices

- No names, emails, or personal data are collected or requested.
- The header logos and favicon load from KTM EduTech's ImageKit account. If that host is blocked, the app still works and shows the title without the logo.
- Progress, stars, badges, and theme preference are saved locally under one versioned key (`code-logic-quest:v1`).
- Pupils sharing classroom tablets can click **New player** in the header and confirm inside the page to reset stars and badges.
