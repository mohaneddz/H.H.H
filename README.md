![H.H.H](screenshots/cover.avif)

<h1 style="font-family: Arial, sans-serif; font-size: 36px; color: #6DA8F2; border-bottom: 3px solid #6DA8F2; padding-bottom: 8px;">
  H.H.H - Local-First Self-Reflection Platform
</h1>

**Documentation:** [docs.mohaned.space/hhh](https://docs.mohaned.space/hhh)


**H.H.H** (Happy Healthy Human; package name `happy-healthy-human`) is a calm, local-first self-reflection app. It offers a catalog of clinical-style self-assessment screeners, informal reflection quizzes, and personality inventories, alongside check-ins and saved-thought journaling — all stored entirely in the browser. There are no accounts and no server-side data store; the only network call the app ever makes is an optional one to Groq for an AI-generated interpretation of a result.

This is an informational, non-clinical reflection tool. It does not diagnose, treat, or replace a conversation with a qualified professional.

## Key features

- **Screener catalog** — real, freely available clinical-style instruments:
  - Depression: PHQ-9, PHQ-8, PHQ-2
  - Anxiety: GAD-7, GAD-2
  - Stress & mood: DASS-21, DASS-42, PSS-10, WHO-5 Well-Being Index, Kessler K10 and K6 distress scales
  - Attention: ASRS v1.1 adult ADHD screener (six questions)
  - Self-esteem: Rosenberg Self-Esteem Scale
  - Substance use: AUDIT, AUDIT-C
  - Trauma & risk: PCL-5 (PTSD Checklist), C-SSRS (Columbia Suicide Severity Rating Scale), MDQ (Mood Disorder Questionnaire)
  - Personality: IPIP Big Five (Goldberg's 50-item markers and the 100-item form), IPIP-NEO-120, IPIP Personality Scales curated pack
  - Well-being: Satisfaction With Life Scale (SWLS)
  - 15 original, non-clinical reflection tests written for this app (attachment patterns, overthinking, burnout check, values clarity, emotional awareness, social battery, motivation style, habit system, self-worth, career interests, thinking style, decision-making style, conflict style, connection preferences, inner critic) — each with its own items, domains, descriptions and tips
- **Honest scoring** — every test declares whether a higher score is better, worse or neutral, so a high stress score never reads as good news. Screeners show your score on an interactive band scale; the Big Five, IPIP-NEO-120 (5 domains, 30 facets, published reverse keys) and the IPIP scale pack show a per-trait profile instead of a meaningless grand total. Every runnable screener has unit-test fixtures on both sides of each published cutoff.
- **Crisis-aware result handling** — high-risk screeners (C-SSRS, PHQ-9 item 9, PCL-5, MDQ) surface dedicated safety messaging in results rather than a plain score.
- **Results history** — every finished test is kept at `/results`, retakes are charted over time, and any result can be deleted.
- **Answer timing** — every test records how long it took (only while the page is on screen), the time before each first answer and how often answers were changed. Results show the slowest questions and flag a run averaging under two seconds per item as possibly rushed.
- **Interactive reflection tools** — an SVG emotion wheel, a values sorter with drag-to-rank, a weighted decision matrix, an energy drain map, an overthinking unpacker (sort pieces into control circles, weigh evidence on a tilting balance, then act or park it in a timed worry window), a feelings map (emotion tiles, a tappable body map, suggested needs and tiny steps), conflict prep and debrief (two seats with shared needs, a heat check, a guided opening line that flags blaming words, a heat-tagged timeline and repair moves), and a habit loop (a tappable cue → routine → reward diagram with replacement routines matched to the reward, ending in a "When…, I will…" plan). Also a paced breathing guide, 5-4-3-2-1 grounding and three good things. Anything you make can be saved to your thoughts.
- **Inkblot reflection** — Rorschach's ten original 1921 plates (public domain). Mark where you see something, turn the card, and see your time to first answer per card, colour vs grey cards and whole vs part answers. Deliberately unscored: a real Rorschach needs a trained examiner and a licensed scoring system.
- **Local-first privacy model** — identity (name, avatar, accent) and all data (test results, check-ins, saved thoughts, in-progress tests) live only in `localStorage`. No accounts, no sign-in, no backend database. JSON export, merge-import of a previous export, and one-step erase are built in.
- **Optional AI interpretation** — six interpretation modes plus a follow-up chat (`/api/ai/interpret`, `/api/ai/chat`), streamed as they are written, in the chosen language, and rate limited per visitor. Only a zod-validated result summary is sent to Groq (test, score, range, subscales, crisis flag) — never individual answers, names or notes — and only when the user asks.
- **Check-ins and dashboard** — seven-slider daily check-in with a rule-based read, streaks, 7/30/365-day trend charts (dependency-free SVG), a 12-week mood calendar, the sliders that move together, and editable history.
- **Saved thoughts** — hand-written notes plus saved takeaways from results, tools and AI, with search, source filters and delete.
- **Collections & learn library** — guided paths, and ten full articles at `/learn/[id]` that link straight to the relevant tests and tools.
- **Crisis support** — a private, printable safety plan at `/safety-plan`, plus crisis lines for the visitor's country (US, Canada, UK, Ireland, France, Algeria, Morocco, Tunisia), with findahelpline.com elsewhere. US to France numbers were checked on each service's own site; the Algeria, Morocco and Tunisia numbers come from UK government travel advice and should be confirmed locally.
- **English, French and Arabic** — the whole interface, the reflection tools, the 15 original tests and the articles, with right-to-left layout and an Arabic font. French and Arabic pages have their own `/fr` and `/ar` addresses, so link previews and search descriptions are in the right language. Published questionnaires use their published wording or stay in English ([which is which](#questionnaire-translations)). A test fails if any app string lacks a translation.
- **Summary report** — a printable overview of results and check-ins to take to an appointment.
- **Search** — Ctrl+K across tests, tools, articles and pages.
- **Works offline** — installable, with a service worker that keeps the main screens (including the safety plan) available without a connection.
- **Light/dark theme** that follows the system until you choose.

### Questionnaire translations

Published questionnaires are never machine-translated, because scores are only comparable with the published wording. Each source is recorded in [`officialTranslations.ts`](src/data/officialTranslations.ts).

| Questionnaire | French | Arabic | Source and terms |
|---|---|---|---|
| PHQ-9/8/2, GAD-7/2 | Yes | Yes (Tunisia) | [phqscreeners.com](https://www.phqscreeners.com/select-screener), no permission needed |
| Satisfaction With Life Scale | Yes | Yes | [the authors' lab](https://labs.psychology.illinois.edu/~ediener/SWLS.html), free with credit |
| WHO-5 | Yes | Yes | [WHO](https://www.who.int/publications/m/item/WHO-UCN-MSD-MHE-2024.01), CC BY-NC-SA 3.0 |
| AUDIT, AUDIT-C | Yes | Yes | [auditscreen.org](https://auditscreen.org/translations/), WHO allows non-commercial reproduction |
| IPIP-NEO-120 | Yes (items; answer labels are the app's) | No | [IPIP](https://ipip.ori.org/newItemTranslations.htm), public domain |
| Kessler K6 | Yes | Yes | [Kessler](https://rckessler.scholars.harvard.edu/k10-and-k6-scales), free with citation |
| Kessler K10 | No | Yes | same |

These stay in English:

- **ASRS v1.1:** NYU publishes French and Arabic files only as downloads on [its licensing site](https://license.tov.med.nyu.edu/product/asrs6Qscreener).
- **DASS:** the authors' translation pages returned a gateway timeout on every attempt.
- **PCL-5:** the French copy is on a site that forbids reproduction without written permission; the Arabic copy states no reuse terms.
- **PSS-10:** the lab says translations belong to their translators and need their permission.
- **Rosenberg:** no French or Arabic translation with stated reuse terms was found.
- **C-SSRS:** free for community and healthcare settings; whether a public website counts is unclear.
- **MDQ:** copyrighted.
- **IPIP Big Five (50 and 100) and the IPIP scale pack:** the published Arabic versions change or swap items, and no matching French version was found.

### Not (yet) available

Commercial, copyrighted clinical instruments (MMPI, WAIS, MBTI, Rorschach scoring systems, TAT, and similar) exist in the data model only as metadata placeholders with no item content, and are hidden from the catalog until they can be properly licensed. The Rorschach plates themselves are public domain and appear, unscored, in the inkblot reflection.

## Screenshots

<table>
  <tr>
    <td align="center"><img src="screenshots/01_home.webp" width="260"/><br/>Home</td>
    <td align="center"><img src="screenshots/02_dashboard.webp" width="260"/><br/>Dashboard</td>
    <td align="center"><img src="screenshots/03_check_in.webp" width="260"/><br/>Check In</td>
  </tr>
  <tr>
    <td align="center"><img src="screenshots/04_tests.webp" width="260"/><br/>Tests</td>
    <td align="center"><img src="screenshots/05_reflection_tools.webp" width="260"/><br/>Reflection Tools</td>
    <td align="center"><img src="screenshots/06_ai_interpreter.webp" width="260"/><br/>AI Interpreter</td>
  </tr>
  <tr>
    <td align="center"><img src="screenshots/07_saved_thoughts.webp" width="260"/><br/>Saved Thoughts</td>
    <td align="center"><img src="screenshots/08_collections.webp" width="260"/><br/>Collections</td>
    <td align="center"><img src="screenshots/09_learn.webp" width="260"/><br/>Learn</td>
  </tr>
  <tr>
    <td align="center"><img src="screenshots/10_results.webp" width="260"/><br/>Results</td>
    <td align="center"><img src="screenshots/11_about.webp" width="260"/><br/>About</td>
    <td align="center"><img src="screenshots/12_test_session.webp" width="260"/><br/>Test Session</td>
  </tr>
</table>

## Routes

- `/` — landing
- `/tests`, `/tests/[slug]` — screener/quiz catalog and individual test flow (unknown or unlicensed slugs return 404)
- `/results`, `/results/[id]` — result history and a single result
- `/ai-interpreter` — Groq-powered interpretation and follow-up chat for a result
- `/check-in` — daily check-ins, trends and history
- `/dashboard` — streaks, averages, trends and latest results
- `/reflection-tools`, `/reflection-tools/[id]` — the twelve interactive tools
- `/collections` — grouped/curated sets of tests
- `/learn` — informational articles
- `/saved-thoughts` — free-form saved notes
- `/profile` — local-only profile (name, avatar, accent)
- `/safety-plan` — private crisis safety plan
- `/report` — printable summary
- `/privacy` — privacy/data model explanation
- `/about` — about the project

Every page also exists under `/fr` and `/ar`.

## Tech stack

- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS v4
- Framer Motion
- TanStack Query
- Groq AI (optional interpretation calls)
- Zod (AI request validation)
- Vitest (unit tests)

## Status

Live at [thoughts-space.vercel.app](https://thoughts-space.vercel.app). What is left needs a person — see [ROADMAP.md](ROADMAP.md): confirming the Maghreb emergency numbers, a native read of the French and Arabic text, and permissions for the translations and instruments not yet included.

## Setup

1. Install dependencies:

```bash
pnpm install
```

2. Create environment file:

```bash
cp .env.example .env
```

3. Fill required variables in `.env`:

- `GROQ_API_KEY` — required only for AI interpretation
- `GROQ_MODEL`
- `NEXT_PUBLIC_APP_URL` — the public address used by the sitemap and link previews. On Vercel it can be left unset; the production domain is used.

## Run

```bash
pnpm dev
```

Serves on [http://localhost:27384](http://localhost:27384). `pnpm start` uses the same port.

## Quality checks

```bash
pnpm lint
pnpm test
pnpm build
pnpm test:e2e   # builds, then drives a real browser (first run: pnpm exec playwright install chromium)
```

## Notes

- Everything except AI interpretation runs entirely on-device; the only outbound call is to Groq, and only when a user asks for an interpretation.
- App language and disclaimers are explicitly non-clinical and reflection-focused — this is not a diagnostic tool.
- A handful of tests are real, freely available clinical screeners offered for informational reflection only, not clinical use. Commercial instruments are metadata-only placeholders with no item content and stay hidden from the catalog until properly licensed.
