# Dayward taste spec 2027

What the best app design of 2026 actually does, as numbers we can put into `src/styles.css`.

Two source decks, read on 1 Jan 2027:

- **Deck A** — @jaimintf, *"10 apps that absolutely killed it in 2026"*, https://x.com/jaimintf/status/2139035838134862254. Ten clips, 1080×1350, no sound. Frames sampled every 0.5 s, a 10 fps motion trace per clip (mean abs frame delta), and row-band measurements of every control and headline against the 393 pt phone frame inside the clip (**k = 0.746 pt per clip px**; phone screen measured at 527 px wide in every clip, x 276–802).
- **Deck B** — @0xaditin, *"13 apps that absolutely nailed design this year"*, https://x.com/0xaditin/status/2139069310396199003. Thirteen appllama.io breakdown posters (app, one-line promise, hero screen, two detail screens, palette strip), 1447×4096.

Five apps appear in both decks (Suno, Frenzy, Cat on Chair, corner, Retro) → **18 distinct apps**.

Every number below is either **(m) measured** from the clips or **(set) decided** by us and written as a token. No adjectives without a value behind them.

---

## 1. The apps

### Deck A — the 10 clips

| # | App | Promise on screen | What it does right | Informs |
|---|---|---|---|---|
| A1 | **Frenzy** | "Killed the invite-only social loop" | Oversized condensed display (FRIENDS NOT FOLLOWERS) on a flat saturated ground; full-bleed image cuts every 0.45 s (m: 10 beats in 5.1 s); one ticket-stack object carries the state; CTA pill 55.9 pt (m); then a 2.1 s dead hold on the state (m: 5.3–7.3 s) | **Today** (state beat + hold), Settings (invite/account) |
| A2 | **Bump** | "Topped Japan's free iPhone chart" | Address numerals at 40 pt+ with a 11 pt unit suffix (43 MPH); avatars float with a ring; camera never still for 6.2 s (m: 12–19/255 delta every 100 ms) then a 0.8 s static hold before the reveal | **Money** (address numerals + unit suffix), Move |
| A3 | **Stella** | "Hit $300K MRR in two months" | Scattered cut-out objects drifting upward on a flat pink ground; wordmark centred with one sub-line; single full-width white pill pinned to the bottom; one 300 ms reveal in 4.0 s (m: 1.2–1.5 s) then nothing | **Settings** (calm), Money |
| A4 | **(Not Boring) Camera** | "Won iPhone App of the Year" | One 3D object on a dark grid ground, 2-line display headline (~60 pt/line, m: block 161.8 pt), a 37–44 pt pill; object moves exactly once per second (m: beats at 5.8 / 6.8 / 7.8 / 8.8 s) | **Habit** (object-first), Today |
| A5 | **setlog** | "Made two-second vlogs go viral" | Sticker illustrations around a centred wordmark; two 50.7 pt black pills + a 12 pt text link (m); the whole frame defocuses and returns — a 300 ms focus pull (m: 2.6–2.9 s) as the only transition | **Study** (choice screen), Settings |
| A6 | **corner** | "350K users saved 6 million places" | 3D chrome wordmark floats out of frame while a 11 pt loading caption sits under it ("building your new map…"); sentences swap in 300 ms; photos drift in from the edges | **Today** (loading copy), Food |
| A7 | **Suno** | "Reached 2 million paying subscribers" | A real product screen dimmed to ~35% behind the auth copy; high-contrast serif display, 2 lines at 34.3 pt (m); three off-white pills at 54–55 pt with 8 pt gaps (m); 10 pt "Already have an account? Sign in" | **Settings** (account), Sleep |
| A8 | **Retro** | "In-app spending jumped 460% in six months" | Full-bleed photo collage + handwritten wordmark, black pill; then a white screen with a fixed serif wordmark and a value line that rotates every 1.7 s (m: 4.5 → 6.2 s); micro-label "Ideas to Get Started" at 10 pt | **Study** (reviewer cover), Today (value line) |
| A9 | **Cat on Chair** | "Made $18K in 30 days" | Paper-textured warm ground; hand-drawn illustration as the single anchor; 2 lines of 11–12 pt caption top-left; carousel card with dot pagination and a green pill "Continue"; 3.5 s of near-still then one beat (m: 3.6 s) | **Sleep** (object + caption), Habit |
| A10 | **Wabi** | "Raised $55M at a $1.25B valuation" | A field of 40 glossy orbs that never stops moving (m: 4.0–5.0/255 delta every 100 ms for 9.8 s); headline 27 pt on a 34.3 pt line pitch (m, lh ≈ 1.22); pill stack at 47 and 49 pt with a 10.4 pt gap (m); a 15.7 pt text row under the stack | **Today** (one thing moves at rest), Money |

### Deck B — the 13 posters

| # | App | Promise | Devices (what to steal) | Informs |
|---|---|---|---|---|
| B1 | **Suno** *(= A7)* | "Sound in color" | Full-bleed colour wash behind one word; serif display + plain white pills; a record-take screen: mono-caps instruction, waveform centred, one solid red record circle with two 10 pt labels under it | Settings (account), Study |
| B2 | **Her 75** | "A plan you can edit" | Serif display page title next to a 44 pt round back button; a "+13,678 joined" chip; numbered rows 1–5 in pastel tinted square badges with a drag handle and a 44 pt round edit button; full-width black "Validate"; a ruler-style slider with ticks that prints a value chip ("75 days") above it and the date range under it | **Habit** (numbered editable rows), **Sleep** (ruler picker), Study |
| B3 | **Dudel Draw** | "One shape, many drawings" | White ground, 26 pt/700 heading, a 24 pt-radius image card with a 10 pt tracking micro-label above a 17 pt title; a stat card with a 44 pt numeral and a 15 pt label under it; onboarding = full-bleed colour ground, "Skip" top-right, 3-line instruction, dot pager | **Today** (stat card), Money |
| B4 | **Frenzy** *(= A1)* | "Pick a game mode" | Offset-shadow sticker cards in 3 pure hues; a live countdown "7h 36m 5s" in bold white on a saturated card; pill filter chips (all / recents / reimagine); a "new" badge; cream CTA with a hard shadow | **Habit** (yes — the countdown), Food |
| B5 | **Cat on Chair** *(= A9)* | "A timer with company" | Outlined display countdown (24:52) at the top of the paper; one small artist sticker under it; sound-mix sheet = 2-column rows with a % each; chair picker = a 2-col grid of object tiles | **Sleep** (countdown), Study (mix sheet) |
| B6 | **daplit** | "Make a sticker journal" | Squared graph-paper ground with real sticker cut-outs scattered on it; 24 pt question; **square-cornered** black bar button (radius ≈ 0, 52 pt) as the deliberate anti-pill; sticker picker with a 10 pt grey section label and a 3-col thumbnail grid; 4 small 20 pt toolbar icons on the canvas | **Habit**, Study |
| B7 | **Opal** | "Focus you can see" | Dark photographic ground + one glowing 3D object; status line + dim secondary line ("Analyzing Your Score…" / "56 minutes left"); 3-up segmented control (Sleep/Focus/Rest) with 10 pt labels; a 7-segment LCD "30:00" timer object; −/+ stepper around "30m"; vertical drag slider with a white fill; floating glass tab bar | **Sleep** (dark ground + orb), Today |
| B8 | **corner** *(= A6)* | "Explore through locals" | Full-bleed hero photo with a white label card overlay in uppercase condensed type; overlapping avatar cluster; tab underline (for you / friends); map with a haloed location dot; a row of circle category chips with 10 pt labels; pill tags on feed cards | **Money** (chips), Food |
| B9 | **Pool** | "Drag the duck to enter" | Full-bleed blue; a single draggable 3D object gates entry ("Move the duck to enter Pool", 13 pt); white sheet with rounded top; soft dashed tiles holding a 3D icon + 12 pt label + count; floating pill tab (Home│Pools) + 44 pt round "+"; search field 44 pt pill with no border | **Sleep** (drag-to-confirm), Habit |
| B10 | **Lungy** | "Breathe into the vortex" | 44 pt pill search field (pale fill, no border); full-bleed hero image; a white card overlapping it with a tinted "Relax" tag, 20 pt title, 2-line description, 11 pt meta "▶ Breathing · 2 min"; 5-dot pager; "Browse by goal" 20 pt/600; tab bar with a 3 pt active marker; visual streak = 7 rings with day initials and a countdown line | **Habit** (streak rings), Study |
| B11 | **Bunpo** | "Meet your tutor" | White cards with a 1 px hairline and no shadow, 17 pt/700 section headers, a "Platinum" status pill right-aligned; in-card primary button (purple, 44 pt, 12 pt radius); quiz = thin progress bar, 12 pt grey instruction, serif prompt, 48 pt bordered answer rows; instant feedback panel (green header + word + meaning) replaces the row in place | **Study** (the reviewer), Settings |
| B12 | **Retro** *(= A8)* | "A scrapbook welcome" | Collage hero with a black pill "Next"; album list = 44 pt cover thumb, 13 pt title, 11 pt sub, "Create" pill right; cover editor = back chevron, 12 pt centred label, 13 pt accent "Next", one physical object on a white card with a soft shadow | **Study**, Today |
| B13 | **Blank Spaces** | "Time spent, by size" | Near-black ground; a bubble chart where area = time, each bubble labelled name + "3h/d"; a sentence that highlights the one value in white and greys the rest; 4 icon-only tabs (active white, rest 40%); a 69% ring with two 40% legend values under it | **Money** (bubble chart), **Today** (sentence with one highlighted value) |

---

## 2. The values

### 2.1 Type — 8 steps, not 28

Dayward ships **28 distinct font sizes** today and **644 declarations at 9.5 px or smaller** (9.5 px alone appears 211 times, 9 px 207 times, 8.5 px 159 times, 8 px 67 times; the nav labels are 8.5 px mono). Nothing in either deck sits under 10 pt except legal.

| Token | Size / line | Weight | Tracking | Use | Evidence |
|---|---|---|---|---|---|
| `--fs-micro` | 10 px / 1.3 | 500 mono | `--tr-label` .12em, uppercase | Screen micro-labels, the one caption under a state | Frenzy caption 8.2 pt (m); Retro "Ideas to Get Started"; Her 75 "REST" |
| `--fs-label` | 12 px / 1.35 | 500 | .02em | Secondary lines, meta, "▶ Breathing · 2 min", legal-ish | Lungy meta; corner loading caption; Suno sign-in line (m: 10.4 pt) |
| `--fs-body` | 14 px / 1.45 | 400–500 | 0 | Body copy | Frenzy lines 16.4 pt (m) → we cap at 14 for a 390 px column |
| `--fs-read` | 16 px / 1.45 | 500 | -.005em | One reading line per screen (the sentence with the highlighted value) | Blank Spaces sentence; Retro value line |
| `--fs-title` | 20 px / 1.2 | 600 | -.01em | Card + section titles | Lungy "Vortex"; Dudel "Shape of the Day" |
| `--fs-sec` | 24 px / 1.15 | 650 | -.02em | Section heading | Dudel "Let's Dudel!"; Her 75 serif title |
| `--fs-h1` | 30 px / 1.05 | 700 | -.025em | The one screen title (Today H1 already measures 30 px) | Wabi headline 27 pt (m); keeps Today's one-line rule |
| `--fs-num` | 44 px / 1.0 | 700 | -.03em | Address numerals with a 12 pt unit suffix | Bump "43 MPH"; Blank Spaces "69%"; Dudel "0"; Cat "24:52" (outlined) |

Rules:
- **Nothing renders below 10 px.** Labels that were 8–9.5 px move to `--fs-micro` (10) or `--fs-label` (12).
- Weight contrast is binary: 700 display vs 400/500 body. No 600 body text.
- One display weight for headings, one mono weight for data (DM Mono 400 for values, 500 for labels). Keep Bricolage Grotesque + DM Mono — that pairing is already closer to what these apps do (Wabi, Lungy, Blank Spaces) than a serif would be; do **not** add a serif display face (Suno, Her 75, corner, Retro use one, but Dayward's own identity is the route line and the grotesque).

### 2.2 Spacing and control geometry

| Token | Value | Evidence |
|---|---|---|
| `--space-1 … --space-6` | 4 / 8 / 12 / 16 / 20 / 24 px | every 4 pt grid in both decks |
| `--ctl-h` | **48 px** | Wabi pills 47 and 49 pt (m); setlog 50.7 (m) |
| `--ctl-h-lg` | **54 px** | Suno 54–55 (m); Frenzy 55.9 (m) — the single CTA on a gate screen |
| `--ctl-gap` | **10 px** | Wabi 10.4 pt gap (m); Suno 7.5–8.2 (m); setlog 18 (m) was the outlier |
| `--ctl-pad-x` | 20 px | screen gutter already `0 20px` in `styles.css` |
| `--r-pill` | `var(--pill-r)` = half the pill height | 125 uses today; every primary button in both decks is a pill except daplit's square bar |

**Concentric pills (Apple, WWDC25 "Design with the concentric layout")** — the round end of a pill is a circle, so:

- the radius is half the height: `--pill-r:calc(var(--pill-h) / 2)`;
- an **icon** sits `(height − icon) / 2` from the edge: `--pill-pad-icon:calc((var(--pill-h) - var(--pill-icon)) / 2)` (32 px pill, 16 px icon → 8 px; 44 px pill, 18 px icon → 13 px);
- the **text** side gets the optical step: `--pill-pad-text:calc(var(--pill-pad) + .21 * var(--pill-r))` (44 px pill → 18.62 px, not 14 px). "Same padding on both sides" is the bad example — it looks off at any height.

Every pill rule sets only `--pill-h` (plus `--pill-icon`/`--pill-pad` for chips) and the derived tokens resolve on the pill itself, so any height re-centres itself. Defaults: `--pill-h:44px;--pill-icon:18px;--pill-pad:14px`. Chip heights are probed in a headless browser, not guessed (auto-height chips run 14–42 px). One shared state block: `:active` springs from `--press-scale`, `:focus-visible` keeps `--pill-r` instead of the global 8 px outline radius, `:disabled` dims to .42, `.pill-ghost` is the quiet translucent variant. `tests/pill-tokens.test.mjs` guards it: no raw 999 px, every pill sets its height, every horizontal padding comes from the tokens, and every pill under 44 px carries a 44 px hit area.

Rules:
- A primary button is **48 px** tall, full width, pill, one per screen; a **54 px** variant is allowed only for the single gate CTA on a modal/onboarding screen.
- Stacked buttons: 10 px apart (today the file mixes 40/42/44/46/48/50/52/58 px heights and 44 px is used 103 times).
- Touch targets stay ≥ 44×44. Rows in lists are 48 px minimum (Bunpo answer rows are 48 pt, m by ratio to the same 393 pt frame).
- Screen padding stays `0 20px 104px`; Today still has to fit 390×844 with the week card above 768 px.

### 2.3 Radii — 5 steps, not 15

Dayward uses **15 distinct border-radius values** (3, 4, 5, 6, 8, 9, 10, 11, 12, 14, 16, 18, 22 + 999, 50%).

| Token | Value | Use |
|---|---|---|
| `--r-xs` | 8 px | chips, small badges, inner fills |
| `--r-sm` | 12 px | inputs, list rows, inner tiles (= existing `--r-inner`) |
| `--r-md` | 16 px | image cards, overlays (Dudel 24 px at poster scale, Lungy card 20 px; 16 keeps the 390 px rhythm) |
| `--r-lg` | 20 px | the card itself (`--r-card` was 18) |
| `--r-pill` | 999 px | buttons, chips, toggles |

Also: daplit's square bar (radius 0) is the one deliberate exception in both decks; keep it out of Dayward until a screen has a reason to lose its pill.

### 2.4 Colour and contrast

- **One accent per screen, from the content** (already a Dayward rule) — every deck app holds to it: Suno's wash is the record, Opal's green is the moss, Blank Spaces' bubble colour is the app.
- **Text tiers:** primary ~90% white (`--text` #E7EBF3 ✓), secondary 60–70% (`--muted` #939DB2 ✓), tertiary 45–55% (`--dim` #7A85A0 ✓). Blank Spaces bottoms out at 40% for inactive tabs — that is the floor.
- **One value highlighted per sentence:** in Blank Spaces the week number is white and the rest of the sentence is grey. Use `--t-strong` for the value, `--t-quiet` for the rest — never a coloured word inside a sentence.
- **Pure hue, no wash:** Frenzy's pink, Suno's orange and Pool's blue are full-bleed but *flat*; keep gradients banned (`flat cards` ruling) and use a full-bleed solid only on onboarding/hero screens, never inside the app.
- **Contrast floor** stays WCAG AA on all four themes; `scripts/theme-contrast.mjs` already enforces 27 pairings × 4 themes — do not add a token that isn't in that check.

### 2.5 Depth

- Inside a screen: **hairline only** (`--line` rgba(255,255,255,.075), `--line-strong` .13). Bunpo's cards are 1 px hairline, zero shadow; corner and Lungy use the same.
- Floating layers (sheets, the nav, the traveller): one soft shadow, one top highlight. The file already repeats the same pair 19 times by hand —
  `inset 0 1px 0 rgba(255,255,255,.06), 0 16px 30px -24px rgba(0,0,0,.9)` — that is the **one** floating shadow; give it a token (`--sh-float`) instead of pasting it.
- **Reject Frenzy's sticker offset-shadow** (B4) and Opal's glass tab bar: both conflict with the flat-card and no-glass rulings. Flat wins.
- The 280 px anchor glow behind each area stays (one per screen, tied to the area hue).

### 2.6 Iconography

- One stroke weight everywhere: current `.ic` at 1.8 stroke is right. Bunpo, Lungy, Suno use 20–22 pt icons with a 1.5–1.8 pt stroke; corner uses 20 pt outline icons; Blank Spaces goes **icon-only** in the tab bar (no labels) — Dayward's labels are 8.5 px today, so either keep the label at 10 px `--fs-micro` **or** drop to icons-only; do not keep 8.5 px text.
- Icon sizes only from `--ic-sm 20 / --ic-md 22 / --ic-lg 24` (already defined at styles.css:6975) — no unsized SVG (existing CLAUDE.md rule).
- Badges on icons are 8 px dots (`--r-pill`), never numbers under 10 px.

### 2.7 Motion — durations and curves from the trace

Dayward already has `--ease-out: cubic-bezier(.2,.7,.2,1)`, `--spring: cubic-bezier(.34,1.56,.64,1)`, `--soft-spring: cubic-bezier(.22,1.2,.36,1)` and `--dur-tap .12s / --dur-enter .22s / --dur-settle .34s`. The clips give us the rest:

| Token | Value | Measured evidence |
|---|---|---|
| `--dur-swap` | **.30 s** | setlog's focus pull 2.6–2.9 s; corner's sentence swap 2.2–2.5 s; Stella's whole reveal 1.2–1.5 s |
| `--dur-beat` | **.60 s** | Frenzy's word lines land 0.6–0.7 s apart (7.4 / 8.0 / 8.7 s) |
| `--dur-object` | **1 s** | (Not Boring) Camera moves its object exactly once a second (5.8 / 6.8 / 7.8 / 8.8 s) |
| `--dur-rotate` | **1.7 s** | Retro's value line rotates at 4.5 s and 6.2 s |
| `--ease-inout` | **cubic-bezier(.45,0,.55,1)** | continuously moving objects (Bump's camera, Wabi's orbs); already the raw curve in `.rail-traveller`'s `travel` animation — tokenise it |

Laws that fall out of the trace:
- **Nothing user-initiated is slower than 420 ms**, nothing shorter than 120 ms.
- **A reveal sequence steps at `--dur-beat` (600 ms)**, one element per beat; never two lines in one beat.
- **A rest loop is 1.7–7.5 s and only one thing moves.** Wabi's orbs never stop (m: 4.0–5.0/255 delta every 100 ms for 9.8 s, 0.9 s pause at 5.8–6.6 s). Dayward's traveller (7.5 s), moon breath (5.5 s) and the "Now" pulse (2.6 s) already satisfy this — keep one of the three per screen, not all three.
- **After the reveal, hold.** Frenzy holds the state for 2.1 s (m: 5.3–7.3 s) before it moves again; Bump holds 0.8 s (m: 6.4–7.2 s). A state that is finished should not keep moving things that aren't the rest loop.
- Springs stay for anything a finger touches; eased curves for anything the app does on its own.

### 2.8 Gestures and transitions

- **Drag to commit:** Pool gates entry by dragging the duck; Her 75's ruler slider drags to set days and prints the value chip; Opal drags a vertical volume slider. Dayward's draggable Moon already matches — extend the pattern to the two other places a number is set by gesture (Sleep bedtime, Study session length) rather than adding a numeric input.
- **Drag to reorder** is a visible ≡ handle in a row (Her 75) — rows are 48 px with the handle at the row start.
- **Screen transitions:** one 300 ms cross-fade/8 px rise (existing `screenIn .26s` is right). No horizontal pushes except Week (existing).
- **Sheets:** rounded top, one handle, 54 px CTA pinned inside the sheet (Bunpo's in-card primary).
- **Pull/push between states:** no skeletons. See 2.9.

### 2.9 Empty and loading states

- **Loading = the anchor object already on screen + one 12 px quiet caption.** corner prints "building your new map…" under a wordmark that is still moving; Opal prints "Analyzing Your Score…" over the object it is analysing. No spinners, no shimmer bars.
- **Empty = one 16 px sentence + one 48 px pill** (Retro's white screen, Frenzy's "You got early access": copy, one line, one button).
- **A held state can be the content:** Frenzy's ticket stack ("ADMIT ONE / YOU'RE IN") is a whole screen with no list behind it. Empty states may carry one object; they may not carry a paragraph.

### 2.10 One anchor per screen

Every one of the 23 hero screens in the two decks has exactly one thing that dominates the frame: the ticket stack (A1), the map (A2), the sticker field (A3), the camera (A4), the sticker grid (A5), the chrome wordmark (A6), the dimmed album wall (A7), the collage (A8), the cat (A9), the orb field (A10), the numbered task list (B2), the canvas + "0" (B3), the particle vortex (B10), the duck (B9), the tutor avatar (B11), the cap (B12), the bubble chart (B13). If two things compete to be the anchor, the screen has no anchor. Dayward: Today = the Dayline, Sleep = the Moon, Study = the card, Money = the balance, Habit = the ring — keep one.

---

## 3. Where Dayward stands

Measured against the current `src/styles.css` (7971 lines, head b4f3c5e, 1 Jan 2027).

| Screen | What we already do | What we get wrong (counted, not felt) |
|---|---|---|
| **Today** | One anchor (the Dayline route); big numerals; one rest loop (traveller 7.5 s); H1 fits the 390×844 frame | Nav labels are 8.5 px mono (below the 10 px floor); six stations each carry their own 9–9.5 px micro-labels; station padding has been tuned to 4–6 px to make it fit, so the spacing rhythm is local rather than tokenised; the nav is `backdrop-filter: blur(18px)` — glass, which our own rule bans |
| **Money** | Area hue drives the screen (colour from content); flat cards; honest scales | No `--fs-num` token: the balance is one of 28 ad-hoc sizes; card radius is whichever of 12/14/16/18 the rule was written with; the debt fill is still a `linear-gradient` (line 914/3520) with a glow shadow |
| **Habit** | Check states animate with the spring; circular progress as object | The check circles are 26–32 px with hit areas patched via `::after`; no countdown/streak object of the Her 75 / Lungy kind; row heights are not on the 48 px step |
| **Sleep** | Draggable Moon (matches Pool / Her 75); dark ground; moon breath at rest | The moon's drag value is a number in a label, not a value chip printed by the gesture (Her 75's "75 days" chip); 9 px labels around the dial |
| **Study** | Inline reviewer: question → reveal → three grades (same shape as Bunpo's card → feedback) | Grade buttons are 44 px but sit inside a panel with its own radius; no instant-feedback panel that replaces the row in place; card type is 12.5–13.5 px with no `--fs-title` step |
| **Settings** | Calm, sparse, switches behave | The densest small type in the app (many 9–9.5 px rows); switch labels not on the body/title pair; no single "account" gate screen of the Suno/Wabi kind |
| **Whole file** | — | 28 font sizes; 15 radii; **1169 duplicated lines of 7971 (14.7%)** — the object-first pass, the SM-2 reviewer and the sleep tank each exist 3×; **43 gradients still live** (15 `linear-gradient`, 28 `radial-gradient`) plus **2 declarations left invalid** by an earlier strip (`body{background:1100px 720px at 50% 6%}`, `.screen::before{background:240px 190px at 24% 4%}`) — the flat-card ruling is documented but not enforced in the file yet |

---

## 4. Conflicts with our own rules — who wins

| Device in the decks | Conflicts with | Winner and why |
|---|---|---|
| Frenzy's hard offset "sticker" shadow (B4) | flat cards, soft shadows only | **Flat.** One soft shadow reserved for floating layers (`--sh-float`); in-screen depth is the hairline. |
| Opal's glass tab bar and glow orb (B7) | no glass, no glow | **Ours.** Keep the nav opaque `--nav-bg`; the orb becomes a solid object, no bloom. |
| Application to a gradient background (dead-simple, everywhere) | "no gradients re-introduced (cards stay flat)" | **Flat.** A full-bleed *solid* colour is allowed on onboarding/hero only. |
| Suno / Her 75 / corner / Retro serif display | Dayward's grotesque + mono pairing | **Ours.** Keep Bricolage Grotesque + DM Mono; take the *scale and leading*, not the face. |
| daplit's square-cornered button (B6) | pill everything | **Pill.** One exception per app is what makes it read as a signature; Dayward's signature is the route, not the corners. |
| Blank Spaces: icon-only tabs (B13) with no labels | Dayward's labelled tabs + 44 px targets | **Labels, at 10 px.** Keep 44×44 with the label; 8.5 px labels are the thing to fix, not the concept. |
| Her 75's dense list rows with drag/pencil affordances (B2), <48 px visual rows | 44 px touch targets | **44 pt minimum wins**; rows go to 48 px with the hit area on the whole row. |
| Wabi's full-bleed orb field behind the headline | Today must fit 390×844 with one screen | **Fit wins**: one anchor per screen, the field is the anchor only if nothing else competes. |
| Frenzy's 0.45 s cut cadence | calm in-app motion | **In-app is not a promo.** Use the 600 ms beat and the 2.1 s hold; cut cadence belongs to launch films. |

---

## 5. Applying it as tokens (not one-off CSS)

The first PR (`taste-2027` wave) touches **only the token blocks**:

```css
/* styles.css :root (top block) */
--r-xs:8px;--r-sm:12px;--r-md:16px;--r-lg:20px;--r-pill:999px;
--r-card:20px;            /* was 18px; inner stays 12px */
--ctl-h:48px;--ctl-h-lg:54px;--ctl-gap:10px;
--fs-micro:10px;--fs-label:12px;--fs-body:14px;--fs-read:16px;
--fs-title:20px;--fs-sec:24px;--fs-h1:30px;--fs-num:44px;
--lh-tight:1.12;--lh-body:1.45;
--tr-display:-.025em;--tr-label:.12em;
--space-1:4px;--space-2:8px;--space-3:12px;--space-4:16px;--space-5:20px;--space-6:24px;
--sh-float:inset 0 1px 0 rgba(255,255,255,.06),0 16px 30px -24px rgba(0,0,0,.9);

/* monochrome + opacity (§6) */
--t-1:rgba(255,255,255,.92);--t-2:rgba(255,255,255,.62);--t-3:rgba(255,255,255,.40);
--rule:rgba(255,255,255,.08);--rule-dash:1px dashed rgba(255,255,255,.16);
--cta-bg:#F4F6FA;--cta-fg:#0B0E14;
--chip-bg:rgba(255,255,255,.06);--chip-fg:rgba(255,255,255,.62);--chip-on-bg:#F4F6FA;--chip-on-fg:#0B0E14;

/* styles.css motion token block (D14) */
--dur-swap:.3s;--dur-beat:.6s;--dur-object:1s;--dur-rotate:1.7s;
--ease-inout:cubic-bezier(.45,0,.55,1);
```

Nothing above is a re-skin: every new token is referenced by the rules in §2. Then the screen waves convert, one screen at a time, in this order (biggest type debt first):

1. **Settings** — the densest sub-10 px type; convert rows to `--fs-body`/`--fs-label`, radius to `--r-sm`, rows to `--ctl-h`.
2. **Today** — nav labels 8.5 → `--fs-micro` (10 px), station micro-labels to the same, tune so `weekBottom < navTop` (768 px) still holds.
3. **Study** — card step `--fs-title`, grader buttons `--ctl-h`, instant-feedback panel that replaces the graded row (Bunpo).
4. **Habit** — rows on the 48 px step, numbered/tinted badges from `--r-xs`, one countdown object (B4/B10).
5. **Sleep** — Moon drag prints a value chip (Her 75 ruler) instead of a label; dial labels to `--fs-micro`.
6. **Money** — balance on `--fs-num`, debt fill gradient → flat `--warn` fill, card radius `--r-lg`.
7. **Cleanup wave** — delete the 1169 duplicated lines, the 43 gradients and the 2 invalid `background:` declarations; replace the 19 copies of the floating shadow with `--sh-float`.

### What each clip informs, in one line

- A1 Frenzy → Today's state beat + hold; Settings invite.
- A2 Bump → Money's numerals with unit suffix.
- A3 Stella → Settings calm; one reveal per screen.
- A4 (Not Boring) Camera → Habit object-first; one move per second.
- A5 setlog → Study choice screen; the 300 ms focus pull as a transition.
- A6 corner → Today/Food loading copy under a moving object.
- A7 Suno → Settings account gate; 54 px gate CTA.
- A8 Retro → Study cover + Today value line rotation.
- A9 Cat on Chair → Sleep object + caption.
- A10 Wabi → Today's one moving thing at rest; pill stack spacing.
- B2 Her 75 → Habit editable numbered rows; Sleep ruler picker.
- B3 Dudel Draw → Today/Money stat card: numeral + label.
- B4 Frenzy → Habit countdown card (flat, no sticker shadow).
- B5 Cat on Chair → Sleep countdown; Study mix-sheet rows.
- B6 daplit → Habit/Study sticker grammar (not the square button).
- B7 Opal → Sleep dark ground + orb; stepper control.
- B8 corner → Money chips and pill tags.
- B9 Pool → Sleep drag-to-confirm.
- B10 Lungy → Habit streak rings; Study hero card.
- B11 Bunpo → Study reviewer + instant feedback.
- B12 Retro → Study album list rows.
- B13 Blank Spaces → Money bubble chart; Today highlighted-value sentence.

---

## 6. Monochrome + opacity (Marcel Kargül)

Source: @marcelkargul, https://x.com/marcelkargul/status/2138314381003743451 — *"No animations, no gradients, no shadows, no fancy effects. Just FFFFFF, 000000, and some opacity. This is design at its peak."* Three screens read from `~/.capy/work/marcel-design/principles.jpg`: a Today list, a New task sheet, an October 2026 calendar.

### What the three screens actually do

- One off-white ground, pure white cards at **one** radius (~20 pt), **no border, no shadow**.
- Text is near-black at three opacities: primary ~90%, secondary ~55% ("1 hour, Personal"), tertiary ~38% ("Mins", "Lighter day").
- Rules are hairlines at ~8% black: the divider under the duration chips, the **dashed** placeholder row ("＋ 45 min free before lunch").
- **One accent**, used only for state: the active date's arc ring, "Now, until 10:45 AM / 1h 4m left", the checked tick, the "See all" link, the blue dot on the active row.
- CTAs are **filled** pills: "Add to Wednesday" (full width, ~54 pt, black fill, white label) and a 44 pt round black "+". Chips: grey fill when unselected, black fill when selected ("30 min").
- Type carries the whole hierarchy: 26–28 pt/700 title, 15–16 pt/600 row titles, 13 pt meta, 11 pt micro labels, 17 pt/700 section heads with a grey right-aligned count ("4 tasks, 5 hours").
- **No motion** beyond state changes: the chip fills, the tick fills, the ring fills.

### Tokens

Dayward is dusk-first, so the scale is written for the dark themes and inverted in `paper`:

```css
--t-1:rgba(255,255,255,.92);   /* primary   */
--t-2:rgba(255,255,255,.62);   /* secondary */
--t-3:rgba(255,255,255,.40);   /* tertiary  */
--rule:rgba(255,255,255,.08);  /* hairline  */
--cta-bg:#F4F6FA;--cta-fg:#0B0E14;              /* filled primary */
--chip-bg:rgba(255,255,255,.06);--chip-fg:rgba(255,255,255,.62);
--chip-on-bg:#F4F6FA;--chip-on-fg:#0B0E14;      /* selected chip */
--rule-dash:1px dashed rgba(255,255,255,.16);   /* quiet placeholder row */
```

`paper` flips them: `--t-1..3` become `rgba(16,22,31,.92/.62/.40)`, `--rule` `rgba(0,0,0,.08)`, `--cta-bg #10161F` / `--cta-fg #F7F9FB`.

### Rules that follow

1. **One radius per screen layer**: cards and sheets `--r-lg` (20), inner tiles `--r-sm` (12), chips and buttons `--r-pill`.
2. **Cards are flat**: no border and no shadow; separation is one surface step (`--surface` over `--bg`).
3. **Hierarchy by opacity only.** Coloured text is allowed only for state and at most once per screen.
4. **State changes are fills, not effects**: chip grey → filled, tick outline → filled, ring fills. Hover/press = opacity only.
5. **Done rows** dim to `--t-3` with a line-through (the marcel checklist).
6. **Empty slot = a dashed row**, not an empty-state card (this supersedes §2.9's "one sentence + one pill" wherever the empty thing is *a slot in a list*).

### Reconciling it with the decks

| The clips / posters ask for | Marcel says | Winner for Dayward, and why |
|---|---|---|
| Full-bleed colour (Frenzy pink, Suno wash, Pool blue, Opal green ground) | one accent, state only | **Split by surface.** Onboarding and hero screens may be a full-bleed flat solid (§2.4); inside the app there is one area hue and nothing else. Dayward is a daily-read app; colour as state is what makes the route legible. |
| Nine hues at `:root` (`--move…--money`, 226 uses of `--sun`) | one accent | **One hue per screen.** The area hue is the content (the route *is* the day) so it stays — but the other eight must not appear on that screen, and `--sun` drops to state only. Everything currently coloured by `--warn` glow or a coloured shadow loses it. |
| Wabi's endless orbs, Cat's tail flick, Retro's rotating line | no animation | **One rest loop per screen, and only if it is the object that carries state** (traveller 7.5 s / moon breath 5.5 s / now pulse 2.6 s — pick one). Every decorative loop goes. |
| 297 `box-shadow` declarations | no shadows | **Hairline in-screen, one `--sh-float` for sheets and the nav.** Coloured glows (`0 0 12px -2px rgba(var(--study-rgb),.7)`, sun glows) go first. |
| 43 live gradients | no gradients | **None.** The flat-card ruling already says so; the file just hasn't caught up. |
| Skeleton loaders (`skel-bar`, `skel-pulse`) | a quiet dashed row | **Object + one 12 px caption (§2.9)**, or the dashed row for a list slot. Skeletons deleted. |
| Her 75's pastel numbered badges, Dudel's colour-block cards | monochrome + one accent | **Keep the number, drop the pastel fill** — the badge is a `--chip-bg` tile with `--t-1` numeral; selected gets the accent. |

---

## 7. Strip list — what the first cleanup PR removes

**Landed in wave 4** (branch `taste-2027-strip`, off head `2b30815`): the six decorative infinite loops stripped (`.flow-pill.listening .ic`, `.ns-mic.listening`, `.q-halo`, `.q-breath`, `.sr-set.now .sr-state::after`, `.skel-bar`, plus their six now-unused `@keyframes`), the duplicate `@keyframes` collapsed (82 declarations → 44 unique blocks, keeping the effective last definition), and the 17 remaining copies of the floating shadow replaced with `var(--sh-float)`. Only `nowPulse`, `travel` and `moonBreath` still loop. Counts below are the state before that wave, kept as the record for the next strip (gradients, remaining shadows, raw hex, duplicate blocks).

Counted on `src/styles.css` at head b4f3c5e (1 Jan 2027), line numbers are the current file.

| Category | Count | Where |
|---|---|---|
| `box-shadow` declarations (all, including `inset`) | **297** | ~100 distinct values. Worst offenders: the floating pair `inset 0 1px 0 rgba(255,255,255,.06),0 16px 30px -24px rgba(0,0,0,.9)` ×19 (1664, 1716, 1764, 1797, 1913, 1961, 1994, 3011, 3059, 3092, 3715, 3768, 3946, 4085, 4137, 4185, 4218, 4530, 4545); `inset 0 1px 0 var(--w-2)` ×18; coloured glows `0 0 12px -2px rgba(var(--study-rgb),.7)` ×6 (1860, 2057, 2121, 3155, 3291, 4281) with three more study-glow variants ×14 total (1755, 1816, 1866, 1952, 2013, 2063, 2127, 3050, 3111, 3161, 3297, 4176, 4237, 4287); `0 14px 26px -16px rgba(255,209,102,.55)…` ×1 (4447); Wrapped glow `0 0 90px 12px rgba(var(--wr-glow-rgb),.34)` (2829); medal radials + `0 6px 14px -6px` (512–516, 3690–3694) |
| `linear-gradient` | **15** | 922, 2766, 3528, 4602, 4660, 4663, 5142, 5645, 5653, 5889, 6012, 6020, 4571 (rv-stop) — the two `debt-fill` copies (922, 3528) are the same rule pasted twice |
| `radial-gradient` | **28** | 512–516, 2755, 2828, 2845, 3528 (dup), 3690–3694 (dups), 3731, 3780, 3812, 4028, 4376, 4378, 4797, 4799, 4976, 5694, 5853, 6130, 6131 (dups), + the `--stage` / `--onboard` grounds (2755, 2845) which are the only two worth keeping as a **flat** colour on the onboarding surface |
| `@keyframes` declarations | **88** for ~30 unique names | `answerIn` ×6 (1369, 1552, 1616, 1872, 2069, 2133, 3167, 3303, 4293), `sheetUp` ×5 (1740, 1937, 3035, 4161, 5148), `screenIn` ×3 (147, 4692, 5609), `weekIn` ×3, `wrapIn` ×3, `wSlide` ×3, `rvIn` ×3, `rvStop` ×3, `fcSwap` ×3, `chipIn` ×3, `replyIn` ×2, `cardPop` ×2, `cellIn` ×2, `lineDraw` ×2, `moodPop` ×2, `tabPop` ×2 — duplicates from appended waves, not new motion |
| `animation: … infinite` (loops) | **9** | 322 `nowPulse 2.6s` (keep), 1172 `travel 7.5s` (keep), 1185 `moonBreath 5.5s` (keep); strip: 3601 `flowPulse` (listening pill), 3982 `micPulse`, 4041 `qHalo`, 4040 `qBreath`, 5742 `sr-set .sr-state::after`, 6279 `skel-pulse` |
| Skeleton loaders | 2 rules | `skel-bar` 6279, `skel-pulse` 6281 — replace with the dashed placeholder row or the object + caption rule |
| Accent colours at `:root` | **9** hues + `--warn` | `--move` 43 uses, `--screen` 32, `--sleep` 22, `--supps` 64, `--study` 128, `--food` 1, `--money` 6, `--sun` **226**, `--warn` 56. A screen should show one hue; `--sun` and `--warn` are state-only |
| Raw hex colours outside the token blocks | **694 declarations, 156 distinct** | worst: `#F4F6FA` ×53, `#DCE1EB` ×50, `#131A28` ×38, `#E7EBF3` ×32, `#221019` ×24, `#E6F8C9` ×23 — these are text tiers and surfaces that already have tokens (`--t-strong`, `--t-title`, `--surface`, `--card-top`) |
| Declarations left invalid by an earlier gradient strip | 2 | `body{background:1100px 720px at 50% 6%}` (line 84) and `.screen[data-screen="…"]::before{background:240px 190px at 24% 4%}` (150, 3722, 4967) — delete the rules outright |

Order for the strip PR: gradients → coloured glows → skeletons → decorative loops → duplicated keyframes → duplicated blocks → raw hex → opacities.

---

## 8. Handover to OPEN-225

This spec is the next wave after the clean-open wave (superapp-v1). Order: land the clean-open wave first, then the token block PR, then the seven conversion waves in §5. No screen edit should be opened against `superapp-v1` before the clean-open head moves — the token PR is safe because it adds declarations only.

---

## 9. What the decks still ask for that the tokens miss

Second pass over both decks on the 1 Jan head: six devices with a number behind them that no token currently expresses. All six are additive and land with the §7 strip in wave 4.

| Device | Value | Source | Token |
|---|---|---|---|
| **Press feedback** | scale to `.96` on `:active`, 120 ms (`--dur-tap`) | every control in both decks; Dayward currently mixes `.95` and `.92` across rules | `--press-scale:.96` |
| **Sheet scrim** | black at 55%, no blur | Opal, Lungy, Pool sheets sit on a dark scrim, not a frosted one | `--scrim:rgba(0,0,0,.55)` |
| **Status badge** | 22 px tall pill, 11 px/600 label, 10 px side padding | Bunpo "Platinum", Opal "Fits", corner "open now", Her 75 "+13,678 joined" | `--badge-h:22px` |
| **Thin progress bar** | 4 px track, 3 px radius | Bunpo's quiz bar; Dayward's bars are 14 px columns, this is the horizontal case | `--bar-h:4px` |
| **Ruler tick** | one tick every 6 px, 12 px tall, 1 px wide | Her 75's "75 days" picker, Pool's volume slider | `--tick:6px` |
| **Numeral unit + tabular figures** | unit suffix at `.25` of `--fs-num`, `font-variant-numeric: tabular-nums` on every countdown and live figure | Bump "43 MPH", Cat on Chair "24:52", Lungy "New exercises in 16:40:07", Frenzy "7h 36m 5s" | `--num-unit:.25`, `--num-feat:tabular-nums` |

Two more that are behaviours, not tokens:

- **Hold to cancel / hold to confirm** — Cat on Chair ("Hold to cancel / Cancel within 13s for no penalty") and Pool's drag gate both make the destructive or entry action a **held** gesture with a visible window. Dayward's answer is `--hold-ms:600`: a destructive action arms on press and commits after 600 ms, with the label switching to a 12 px `--fs-label` countdown. Use it on delete/reset only.
- **Focus pull** — setlog's only transition is the whole screen defocusing and returning over 300 ms. Where Dayward swaps a whole panel's content (Week → review, Study reveal), `filter: blur(var(--blur-swap))` fading 0 → 8 px → 0 over `--dur-swap` is the honest alternative to a slide; `--blur-swap:8px`. Never on a tap.

```css
--press-scale:.96;--scrim:rgba(0,0,0,.55);--badge-h:22px;--bar-h:4px;--tick:6px;
--num-unit:.25;--num-feat:tabular-nums;--blur-swap:8px;--hold-ms:600;
```

---

## 10. Signature interaction — the tick lands

Reference: @raroque's interaction demo (2 Jan drop, 2048×2560, 13 s, sampled at 10 fps). The one move worth copying: when the list edits itself, every figure that changes **trades places** with the one it replaced — the old number lifts above the new one, strikes out and fades over ~0.6 s, while the new number lands from scale .82 → 1.06 → 1 in ~0.34 s. The squiggle highlight and the confetti in the clip are decoration and stay out.

Dayward's version: **the route count on Today** and **the station check it comes from**.

- The count is painted as `<b class="dc-n">` inside `#doneCount`, so the number can be animated without touching the label around it.
- `src/lib/countroll.js` (`plan(prev, next)`) decides whether a change rolls — never on first paint, never on the same number — and what the ghost shows.
- Tapping a station check adds `.tick-land` for 620 ms: the ring springs in (`st-check-in`) and the tick mark draws (`st-check-mark`); unticking never celebrates.
- `prefers-reduced-motion` skips the ghost and the roll, and the global reduced-motion block flattens the keyframes too.
- One shot per tap, never a loop; the ghost is `aria-hidden` and clears itself after 720 ms.

Guards: `tests/tick-roll.test.mjs` (the plan, the ghost, the tick-land gating, one-shot + spring + line-through).
