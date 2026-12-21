# Trajectory — design document

Portfolio for Kevin J. Gómez Guzmán. Concept: **the site is an autonomous mission**.
Kevin builds machines that navigate themselves — motion profiling, PID control,
LiDAR + computer vision, agentic AI. The site borrows its entire visual and motion
language from that work. Scroll drives a motion-profiled journey through waypoints;
every animation is an engineering reference, not decoration.

Content source of truth: the resume (`KevinGomez_Resume 11-2-26 Oficial.pdf`,
copied to `public/resume.pdf`), plus personal details Kevin gave directly (About
copy, hobbies, relocation). **Never invent experience, projects, or numbers.**

Voice: plain, first person, not boastful. Say what was done and what happened;
no slogans or catchphrases. The machine/telemetry metaphor lives in the visuals
and the small mono labels, not in the sentences.

## Site architecture

| Route | Purpose |
|---|---|
| `/` | The mission — single narrative page through five waypoints |
| `/resume` | Embedded PDF viewer + download, mobile fallback |
| 404 | "Off course" — themed, links back to the path |

Waypoints on `/`:

| # | Nav label | Section id | Heading | Content |
|---|---|---|---|---|
| — | — | — | (hero) | name, thesis ("I'm a software engineering student who likes building things that run on their own."), stippled portrait point cloud, 4 stats, "See my experience" + "Resume" |
| 01 | About | `about` | "Hi, I'm Kevin." | 4 paragraphs (why software/robotics, AON + how he works on a team, internships + what's next, hobbies) + education card |
| 02 | Experience | `missions` | "Where I've worked" | timeline; `active` roles pulse; org name links out when `url` is set |
| — | — | — | (awards strip) | competition results, amber, between Experience and Projects |
| 03 | Projects | `projects` | "Things I've worked on" | bento grid; cards with `url`/`github` are fully clickable and get the hover lift |
| 04 | Skills | `systems` | "What I work with" | skills grouped by what they were used for (no skill bars); "used in" links jump to the project card / experience entry |
| 05 | Contact | `contact` | "Get in touch" | mailto composer + direct links |

Section ids `missions` / `systems` are legacy names kept so anchors and the
spine don't break; the visible labels are Experience / Skills.

## Component hierarchy

```
app/
  layout.tsx          fonts, metadata, Providers, Cursor, Nav, Footer
  page.tsx            section composition
  resume/page.tsx     PDF viewer
  not-found.tsx       404
  opengraph-image.tsx OG card
components/
  providers.tsx       next-themes + Lenis smooth scroll
  nav.tsx             fixed top bar, waypoint links, resume CTA
  theme-toggle.tsx
  cursor.tsx          PID-tuned follower (fine pointers only)
  spine.tsx           left waypoint rail (lg+), scroll progress + marker
  rich-text.tsx       renders [label](https://…) links inside data.ts strings
  section.tsx         waypoint section wrapper + header
  reveal.tsx          shared scroll-reveal primitives
  counter.tsx         odometer number on in-view
  hero.tsx
  particle-field.tsx  canvas point cloud (portrait.png or KG monogram)
  about.tsx  experience.tsx  awards.tsx  projects.tsx  skills.tsx
  contact.tsx  footer.tsx
lib/
  data.ts             ALL content, typed — edit here to add a project/role
  waypoint-stops.ts   section scroll stops + active-section hook (spine & nav)
```

## Design system

Tokens are CSS custom properties in `app/globals.css`, mapped to Tailwind v4
utility names via `@theme inline`. Dark is default; light mode via
`data-theme="light"` (next-themes).

| Token | Dark | Light | Role |
|---|---|---|---|
| `--bg` | `#0A0C10` | `#F6F5F1` | canvas |
| `--surface` | `#12151C` | `#FFFFFF` | cards |
| `--line` | `white/8%` | `ink/10%` | hairlines |
| `--fg` | `#E9EEF4` | `#10141B` | primary text |
| `--fg2` / `--fg3` | grays | grays | secondary / telemetry |
| `--accent` | `#22D3EE` cyan | `#0E7490` teal | the path, interaction |
| `--gold` | `#FFB454` | `#B45309` | achievements only |

Rules: one accent per view; amber only for awards/championship facts; hairline
borders (1px, low-alpha); section rhythm `py-28+`; content max-width 72rem.

Typography — three voices:
- **Space Grotesk** (`font-display`) — headlines, the engineer's voice
- **Inter** (`font-sans`) — body, the human voice
- **JetBrains Mono** (`font-mono`) — telemetry, coordinates, meta (the machine)

Mono text is always small (11–13px), uppercase, tracked wide, `--fg3` or accent.

## Animation plan

Every motion cites a real technique from Kevin's work:

| Effect | Reference | Implementation |
|---|---|---|
| Scroll easing | motion profiling | Lenis smooth scroll (`lerp 0.1`) |
| Cursor follower | PID controller | underdamped spring (ζ≈0.75) in rAF — slight overshoot is intentional |
| Active section | waypoint arrival | `lib/waypoint-stops.ts` decides the current section for both the spine and the top nav; the nav underline is one `layoutId` element that springs between items (instant under reduced motion) |
| Spine progress + marker | odometry | measures each section's real scroll stop (same math as Lenis anchors: top − scroll-margin − scroll-padding, clamped) and maps scrollY piecewise-linearly onto the dots, through a spring (stiffness 90, damping 24); the marker lands exactly on the clicked dot |
| Section reveals | waypoint arrival | `whileInView`, y+opacity, trapezoid-ish ease `[0.16,1,0.3,1]`, stagger 60–90ms |
| Hero point cloud | LiDAR / perception | canvas 2D; weighted stipple of `portrait.png` (tone stretch + local-contrast boost + rim light, theme-aware inversion); particles jitter and *resolve* (lock to target, brighten) near the focus point; idle focus scans (Lissajous), pointer takes over |
| Stat counters | telemetry | animate 0→value on first in-view |
| Award numbers | podium | amber accent + counter |

Constraints: transform/opacity only; no layout thrash; canvas capped at 7k
particles on fine pointers, 3.5k on touch; `prefers-reduced-motion` disables Lenis, cursor, particle loop
(static render), and converts reveals to fades. Touch devices never get the
custom cursor.

## Performance & a11y budget

- Zero WebGL, zero heavy libs — canvas 2D + SVG + Motion only.
- Fonts via `next/font` (self-hosted, swap).
- Semantic landmarks, skip link, focus-visible rings, AA contrast in both themes.
- Target: Lighthouse ≥95 across the board.

Layout: on `lg+` the spine sits in the left gutter, so section content uses
the `pl-spine` utility (globals.css) to keep clear of it at any viewport width.

## Adding content later

- New job/project/award → add one object in `lib/data.ts`.
- Links: a mission's `url` links its org name; a project's `url` (live site,
  store listing) and/or `github` adds a link row and makes the card clickable
  (card click prefers `url`). Only link public repos. About paragraphs accept
  inline `[label](https://…)` links.
- Portrait: `public/portrait.png` (transparent background, square; currently
  900×900). Framing and contrast knobs are the constants at the top of
  `components/particle-field.tsx`. Falls back to the KG monogram when absent.
- Skills → work: a skill group's `usedIn` lists project `name`s / mission
  `org`s exactly as written. Each project card and experience entry has an
  anchor (`project-…` / `work-…`). A name that doesn't match fails the build.
- When a role ends, flip its `status` to `"complete"` (L3Harris: Jan 2027).

## Next up

Backlog: social/app links in Contact (Kevin to provide); Blue Drop GitHub link
after the repo rename; fill the empty last cell in the Projects grid.

Lighthouse (local prod build, Dec 2026): desktop 100 / 96 / 100 / 100, mobile
87 / 96 / 100 / 100 (perf / a11y / best practices / SEO). Mobile perf is held
back by the hero intro fading in after hydration (LCP ~3.7s on a throttled
phone) and `portrait.png` not being WebP (~230 KB); a11y by `--fg3` mono labels
at 3.4:1 contrast and the "KG." logo's aria-label not containing its visible
text. Known, not prioritized.
