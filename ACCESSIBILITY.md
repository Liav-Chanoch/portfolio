# Accessibility baseline

This is the standing reference for `liav-chanoch.com`. Check every change
against it before committing.

**Target:** Israeli Standard ת"י 5568, which is WCAG 2.0 Level AA, under the
Equal Rights for Persons with Disabilities (Service Accessibility
Adjustments) Regulations, 5773-2013.

**Scope:** `/`, `/dj/`, `/dj/sets` (the list and the page of each set) and
`/accessibility.html`. `/dj/sets` is a separate app, the music-streamer Worker:
its code is not in this repo, but it loads `/a11y.css` and `/a11y.js` from here,
so **a change to either file changes that page too**. The superseded
versions at `/v2/` and `/v3/` and the game at `/game.html` are **not** covered
and are excluded from search engines.

**Status at last audit (29 December 2026):** axe-core 4.9.1, `wcag2a` +
`wcag2aa` — 0 violations on `/`, `/dj/` and
`/accessibility.html` (17, 20 and 23 checks passed).
**`/dj/sets`, 2 January 2027:** same tool and rules, 0 violations on the list and
on a set page, with the player closed and playing, at 1280px and 320px.

---

## The toolbar

Built in-house. No third party, no account, no API key, no network call.
Files: `a11y.css`, `a11y.js`, loaded by every page. Each setting is a class on
`<html>`; all styling for it lives in `a11y.css` under that class. State
persists in `localStorage` under the key `liav-a11y`.

| Group | Control | Class on `<html>` |
|---|---|---|
| Navigation | Reading guide | `a11y-guide` |
| Navigation | Reading mask | `a11y-mask` |
| Navigation | Hide images | `a11y-hide-images` |
| Navigation | Stop animations | `a11y-no-motion` |
| Navigation | Mute media | acts on elements, no class |
| Navigation | Page structure | builds a heading list in the panel |
| Navigation | Read page aloud | `window.speechSynthesis`, no class |
| Navigation | Big light cursor | `a11y-cursor-light` |
| Navigation | Big dark cursor | `a11y-cursor-dark` |
| Colours | High contrast | `a11y-contrast` |
| Colours | Invert colours | `a11y-invert` |
| Colours | Grayscale | `a11y-grayscale` |
| Colours | Underline links | `a11y-underline` |
| Text | Increase text size | `a11y-text-up` |
| Text | Decrease text size | `a11y-text-down` |
| Text | Letter spacing | `a11y-spacing` |
| Text | Line height | `a11y-line-height` |
| Text | Readable font | `a11y-readable` |

Three mutually exclusive pairs: light/dark cursor, invert/grayscale,
increase/decrease text.

`a11y-reflow` is added automatically whenever a setting makes content taller.
It unlocks `/dj/`, which is otherwise a single screen with `overflow:hidden`,
and unstacks the portfolio's panel deck. Without it, bigger text is clipped
text, which is worse than a scrollbar.

### Two implementation decisions worth keeping

**Text scaling is per element, not a root font-size.** Both pages set type in
px, so changing `html { font-size }` moves almost nothing. `a11y.js` reads each
element's own computed size once, stores it on the element, and multiplies.
It is capped at a 24px base: scaling the portfolio's 144px display headline
produced 216px type that overflowed the panel with no way to scroll to it, and
display type is already far past the size WCAG 1.4.4 is about.

**The focus ring is two-tone, not a brand colour.** A single brand-coloured
ring cannot work on this site. Focusable controls sit on near-black, dark
teal, cream *and* orange, and the orange panel is the one holding the contact
form — an orange ring there measured **1.00:1**, invisible. The ring is a
white inner outline plus a near-black outer `box-shadow`, so one of the two is
always visible. Worst case across the four backgrounds is 3.12:1.

---

## Colour tokens

Ratios measured against the actual rendered colour, not the nominal hex.

### Portfolio — on bone / paper `#e9e3d6`

| Token | Hex | Ratio | Use |
|---|---|---|---|
| `--pine` | `#1d2b2a` | 11.48 | text, any size |
| `--body-fg` | `#4a4a46` | 6.96 | text, any size |
| `--muted` | `#5b5750` | 5.62 | text, any size |
| `--meta-fg` | `#5f5f5b` | 5.02 | text, any size |
| `--signal-ink` | `#ae3608` | 4.93 | text, any size |
| `--moss` | `#2f6f63` | 4.59 | text, any size — little headroom |
| `--signal` | `#ff5a1f` | **2.44** | **decorative only.** Never text, never a border or icon that carries meaning |

### Portfolio — on ink `#111112`

| Token | Hex | Ratio |
|---|---|---|
| `--fg` | `#f4f4f2` | 17.14 |
| `--active-dot` | `#ffd60a` | 13.37 |
| `--sub-fg` | `#a3a39e` | 7.45 |
| `--signal` | `#ff5a1f` | 6.05 |
| `--eyebrow-fg` | `#8a8a86` | 5.45 |

`--on-signal` `#3a1405` on `--signal` `#ff5a1f` is 5.25.

### DJ page — on `#07090a`

| Token | Hex | Ratio |
|---|---|---|
| `--heading` | `#ffffff` | 20.4 |
| `--label-light` | `#cfd6d0` | 12.6 |
| `--mint` | `#6fe0a6` | 11.4 |
| `--text` | `#a7b0a9` | 8.9 |
| `--label` | `#727d75` | 4.66 — little headroom |

### Sets page — on black `#000000`

Computed from the hex values; the pairs are solid, nothing is composited except
the player track.

| Pair | Ratio | Use |
|---|---|---|
| `#ff2414` on black, black on `#ff2414` | 5.51 | text, any size |
| `--muted` `#b4b4b4` on black | 10.13 | text, any size |
| `--wave` `#666666` on black | 3.66 | waveform and track only, never text |

`--eyebrow` `#d6f5e2` on the DJ page is **only** safe inside `.eyebrow__pill`. See below.

### Text on the photograph

There is no safe text colour over the hero image, and this is arithmetic, not
taste. Behind the city line the backdrop spans luminance 0.063 to 0.655, so
the text would have to be lighter than L 0.107 to clear 4.5:1 against the
bright pixels **and** darker than L 0.460 to clear it against the dark ones.
No colour satisfies both. A `text-shadow` does not count toward the ratio
either.

The fix is a ground, not a colour: `.eyebrow__pill` carries
`rgba(7,9,10,.6)`, which measures 13.44:1 on desktop and 7.38:1 on a phone
(9.81 and 5.57 with a facet glint at peak behind it).

**Any new text placed over the photograph needs its own ground.**

---

## Escalation contacts

Checked directly against the Commission's own contact page on gov.il on
29 December 2026: <https://www.gov.il/he/pages/disabilities_contact_us>

Commission for Equal Rights of Persons with Disabilities
(נציבות שוויון זכויות לאנשים עם מוגבלות), Ministry of Justice:

- Phone **\*6763** — Sunday to Thursday, 08:00–16:00
- Email **pniotnez@justice.gov.il**
- Online form <https://govforms.gov.il/mw/forms/PublicQueries@justice.gov.il>
- Fax 02-646-2881
- Post: P.O. Box 34255, Shatner Branch, Jerusalem 9134100

Two notes from that check:

1. The department URL in wide circulation,
   `/he/departments/the_commission_for_equal_rights_of_persons_with_disabilities`,
   now **404s**. The live department page is `/he/departments/moj_disability_rights`.
2. A "from abroad" number, `972-8-6831675`, circulates in secondhand sources
   and other sites' statements. It does **not** appear on the Commission's own
   contact page. It is deliberately left out of our statement rather than
   published unverified. If you later find it on an official page, add it.

The Commission states that questions about website accessibility go to
\*6763, not to its departmental numbers.

**Coordinator:** Liav Chanoch — liavch1@gmail.com — +972 50 219 7706 (Israel),
+34 682 747 316 (Spain).

---

## Pre-commit checklist

Run through this before any commit that touches markup, CSS or copy.

1. **Run axe-core** against a local preview of every page you changed:
   ```js
   const s = document.createElement('script');
   s.src = 'https://cdnjs.cloudflare.com/ajax/libs/axe-core/4.9.1/axe.min.js';
   document.head.appendChild(s);
   await new Promise((res, rej) => { s.onload = res; s.onerror = rej; });
   const results = await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa'] });
   console.log(results.violations);
   ```
   `violations` must be empty. Do not ship on a visual impression —
   two pairs on the reference site looked fine and measured ~4.3:1.
2. **New colour pair?** Measure it. 4.5:1 normal text, 3:1 large text
   (≥18.66px bold or ≥24px regular) and non-text UI. Measure the *rendered*
   colour after any rgba compositing, not the nominal hex.
3. **Text over an image?** It needs its own ground. See above.
4. **New image?** Real descriptive alt text. Decorative images get `alt=""`
   **and** `aria-hidden="true"`.
5. **New interactive element?** It needs an accessible name, it must be
   reachable by Tab, and its focus ring must be visible on whatever colour
   sits behind it.
6. **New heading?** It must fit the hierarchy, not be chosen for its size.
7. **Changed `/dj/`?** Confirm `scrollHeight === clientHeight` at 1470×740,
   1440×900, 402×679 and 375×667, and that `a11y-reflow` still releases it.
8. **Added a toolbar control?** Add it to the table above *and* to the
   feature list in `accessibility.html`, in both languages. The statement
   must describe what actually exists.

---

## Known open gaps

Listed plainly. Do not let the statement claim otherwise.

- **The recorded sets have no transcript or captions.** They play on
  `/dj/sets`.
- **Played against unplayed on `/dj/sets` is a weak colour difference** (red on
  grey, 1.51:1; the unplayed track in the red player is 1.81:1 against the bar).
  The position is also written as a time next to it, and exposed on the slider.
- **The CV PDF has not been checked** for tagging, reading order or alt text.
- **No screen-reader testing has been performed.** Nothing here has been
  through NVDA, JAWS or VoiceOver. Do not claim it has.
- **`/v2/`, `/v3/` and `/game.html` are not covered.** The game in particular
  had contrast failures flagged and never fixed: muted text `#7A6E55` and
  `#9A8E73`, the red button `#E5484D` at 3.19, the X/O/V colours, and faded
  result-screen text.
- **Not certified.** This is a good-faith effort. Only a certified auditor
  (בודק נגישות מוסמך) can give a real compliance guarantee, and that is
  especially true of the caption and transcript requirements.
- **A possible exemption exists.** gov.il refers to an exemption in the
  regulations tied to annual turnover up to NIS 1,000,000. The conditions
  have not been read. Worth checking with an accountant before treating any
  of this as obligatory.
