---
name: JKT48 Chekicha! Archive
description: Mobile-first lookup for Chekicha events, member appearances, and a personal collection.
colors:
  coral: "#f57587"
  coral-text: "#b93652"
  coral-deep: "#962940"
  turquoise: "#48cbd2"
  turquoise-text: "#147f86"
  lime: "#c4ff00"
  blush: "#fff0f3"
  blush-hover: "#fce3e9"
  blush-border: "#e8bcc9"
  near-white: "#fffafb"
  white: "#ffffff"
  charcoal: "#29252b"
  charcoal-soft: "#453d43"
  muted: "#70616a"
  muted-strong: "#594b54"
  rule: "#e3ccd3"
  rule-strong: "#b78b99"
  night: "#201d24"
  plum: "#2b2630"
typography:
  page-title:
    fontFamily: "Geist, Segoe UI, sans-serif"
    fontSize: "clamp(1.75rem, 3vw, 2.5rem)"
    fontWeight: 600
    letterSpacing: "-0.03em"
  month-heading:
    fontFamily: "Geist, Segoe UI, sans-serif"
    fontSize: "clamp(1.15rem, 1rem + 0.65vw, 1.45rem)"
    fontWeight: 650
  title:
    fontFamily: "Geist, Segoe UI, sans-serif"
    fontSize: "clamp(0.95rem, 0.9rem + 0.35vw, 1.15rem)"
    fontWeight: 650
    lineHeight: 1.25
  section:
    fontFamily: "Geist, Segoe UI, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
  input:
    fontFamily: "Geist, Segoe UI, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
  body:
    fontFamily: "Geist, Segoe UI, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
  chip:
    fontFamily: "Geist, Segoe UI, sans-serif"
    fontSize: "0.8rem"
    fontWeight: 500
  meta:
    fontFamily: "Geist, Segoe UI, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
    fontFeature: "tnum"
  badge:
    fontFamily: "Geist, Segoe UI, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    letterSpacing: "0.14em"
rounded:
  control: "8px"
  card: "14px"
  pill: "999px"
spacing:
  3xs: "0.25rem"
  2xs: "0.5rem"
  xs: "0.75rem"
  sm: "1rem"
  md: "1.5rem"
  lg: "2rem"
  tap: "2.75rem"
components:
  button-primary:
    backgroundColor: "{colors.coral-text}"
    textColor: "{colors.white}"
    rounded: "{rounded.control}"
    padding: "0.45rem 0.8rem"
    height: "2.75rem"
  button-primary-hover:
    backgroundColor: "{colors.coral-deep}"
  button-secondary:
    backgroundColor: "{colors.white}"
    textColor: "{colors.coral-text}"
    rounded: "{rounded.control}"
    padding: "0.45rem 0.8rem"
    height: "2.75rem"
  button-secondary-hover:
    backgroundColor: "{colors.blush-hover}"
  filter-pill:
    backgroundColor: "{colors.blush}"
    textColor: "{colors.muted}"
    rounded: "{rounded.control}"
    padding: "0.5rem 1rem"
    height: "2.75rem"
  filter-pill-active:
    backgroundColor: "{colors.blush}"
    textColor: "{colors.coral-text}"
  input:
    backgroundColor: "{colors.white}"
    textColor: "{colors.charcoal}"
    rounded: "{rounded.control}"
    height: "2.75rem"
  list-row:
    backgroundColor: "{colors.white}"
    textColor: "{colors.charcoal}"
    rounded: "{rounded.card}"
    padding: "0.5rem 0.7rem"
  grid-card:
    backgroundColor: "{colors.white}"
    textColor: "{colors.charcoal}"
    rounded: "{rounded.card}"
    padding: "0.5rem 0.5rem 0.65rem"
  photo-frame:
    backgroundColor: "{colors.blush}"
    rounded: "{rounded.control}"
  team-badge:
    typography: "{typography.badge}"
    rounded: "{rounded.pill}"
    padding: "0.125rem 0.5rem"
  layout-toggle-active:
    backgroundColor: "{colors.blush}"
    textColor: "{colors.coral-text}"
    size: "2.75rem"
---

# Design System: JKT48 Chekicha! Archive

Retain the Chekicha Pop palette and put event search and Roulette results first. All archive, collection, and admin pages are meant for quick lookup and editing.

## Overview

**Creative North Star: "The Cheki Binder"**

The archive works like a fan's collector binder: rows of square photo sleeves you can flip through quickly, labelled in warm coral, with nothing between the visitor and the event, date or member they came for. Every surface is a lookup surface, so the binder stays tidy: one calm near-white page, white sleeves with thin blush rules, and real portraits and show artwork doing the decorating.

Color is the label, never the wallpaper. Coral marks what is active, dated or counted; turquoise appears only as the focus ring; lime appears once, under FIGHT!. Lists can be read as compact rows or flipped into a grid of square sleeves, and both views carry the same facts in the same order.

**Key Characteristics:**
- Square 1:1 photo sleeves with contained, never cropped-to-fill, portraits and artwork.
- Flat white cards on a near-white page; depth comes from thin rules, not shadows.
- Coral for state and numbers, turquoise only for focus, lime only for FIGHT!.
- Geist throughout with tabular numerals for dates, ranks and counts.
- 44px minimum targets and compact 8px controls for one-handed phone use.

## Colors

A blush-and-coral pop palette on a calm neutral base. Light is the default theme; dark swaps in night and plum surfaces with the brighter coral.

### Primary
- **Coral** (#f57587): Brand coral, used as the accent in dark theme and as the brand reference value.
- **Coral Text** (#b93652): Accent on light surfaces: active nav and filters, dates, counts, primary buttons, rank numbers.
- **Coral Deep** (#962940): Hover and pressed state of the primary button in light theme.

### Secondary
- **Turquoise** (#48cbd2): Focus rings in dark theme.
- **Turquoise Text** (#147f86): Focus rings on light surfaces.

### Tertiary
- **Lime** (#c4ff00): The 3px underline under FIGHT! and nowhere else.

### Neutral
- **Near-White** (#fffafb): Page and panel background (light).
- **White** (#ffffff): Cards, rows, grid cards, inputs (light).
- **Blush** (#fff0f3): Soft active backgrounds, photo frames, strong surfaces.
- **Blush Hover** (#fce3e9): Hover on rows, cards and secondary controls.
- **Blush Border** (#e8bcc9): Stronger soft-accent edge, such as the Compare button.
- **Rule** (#e3ccd3): Every border and divider.
- **Rule Strong** (#b78b99): Emphasised borders.
- **Charcoal** (#29252b): Body and heading text.
- **Charcoal Soft** (#453d43), **Muted Strong** (#594b54), **Muted** (#70616a): Secondary text, in that order of emphasis.
- **Night** (#201d24) and **Plum** (#2b2630): Dark theme page and card surfaces.

Team and status colors (LOVE, DREAM, PASSION, TRAINEE, ALL) live in `tokens.css` as `--team-*` with `-soft` fills and keep their meaning in both themes.

**The Label, Not Wallpaper Rule.** Coral marks a state, a date or a number; it never fills a large area. If more than one card in view is solid coral, something is wrong.

**The One Lime Rule.** Lime appears exactly once per page, under FIGHT!.

## Typography

**Body and Display Font:** Geist (fallback Segoe UI, sans-serif). One family carries everything; hierarchy comes from size and weight steps, never a second display face. IBM Plex Mono is loaded but reserved for code-like data, not as a costume.

### Hierarchy
- **Page Title** (600, clamp(1.75rem, 3vw, 2.5rem), -0.03em): One per page: Chekicha! timeline, Members, My collection, and the error and 404 pages.
- **Month Heading** (650, clamp(1.15rem, 1rem + 0.65vw, 1.45rem), coral): Timeline month groups.
- **Section** (600, 1.25rem, `--text-lg`): Panel headings such as the Ranking and admin editor titles.
- **Title** (650, clamp(0.95rem, 0.9rem + 0.35vw, 1.15rem), line-height 1.25): Event names, member names, and the count printed beside a member name, in rows and cards alike.
- **Input** (400, 1rem): Text fields. 16px keeps iOS from zooming on focus.
- **Body** (400, 0.875rem): Status lines, controls, form labels, error and empty-state copy. Tailwind `text-xs` and `text-sm` both resolve to 0.875rem here (`--text-xs` is overridden in `tokens.css`), so 14px is the smallest body text.
- **Chip** (500, 0.8rem): Compact filter chips and the grid rank pill, small enough that four chips fit one row at 375px.
- **Meta** (400, 0.75rem, tabular numerals): Dates, times, statuses, month totals, slot labels, "times" and "copies" labels, ticket quotas. Dates and counts are 600 to 650 in coral.

**The Quota Rule.** Ticket figures are a quota (20 per show slot, 40 per birthday or graduation session), never a count of cheki taken: tickets can go unused. Chekicha time (30 seconds per show ticket, 60 per birthday or graduation ticket) is the same quota in other units. Both are detail, not headline: they appear only in the member dialog as one short line ("Up to 200 tickets · about 2 h 20 min"), with the explanation folded into a collapsed "How is this counted?" disclosure beneath it. Lists, cards and status lines never show them.
- **Badge** (600, 0.75rem, uppercase, 0.14em tracking): Team badges.

**The One Ramp Rule.** A new size is a new role. Reuse the step that matches the job; add a step here before adding a literal in CSS.

Headings use `text-wrap: balance` and paragraphs `text-wrap: pretty`.

**The Tabular Numbers Rule.** Dates, ranks, counts and month totals always use `font-variant-numeric: tabular-nums`.

## Layout

Mobile-first, one column of controls above the results. The site frame caps at 1440px with 1rem side padding on phones.

- **Spacing rhythm:** 0.25, 0.5, 0.75, 1, 1.5, 2rem (`--space-3xs` to `--space-lg`). Lists and controls sit 0.6 to 0.85rem apart; row padding is 0.5 to 0.75rem.
- **Breakpoints:** 48rem (768px) is the main step: the Timeline gains its sticky month index (10rem column) and three-column rows, and member rows grow to 3rem portraits. 64rem (1024px) adjusts the header; 22rem tightens filter pills on very small phones.
- **List and grid:** Every browsable list (Timeline, Directory, Ranking, My collection) offers a List/Grid toggle. The choice is one preference for the whole site, kept in `localStorage` and applied as `html[data-list-layout="grid"]` before first paint. Grid columns are `auto-fill` with minimums of 8.75rem (members) and 10rem (events) on phones, and 10.5rem and 13rem from 48rem.
- **Dialogs:** History opens as a right-side drawer up to 36rem on desktop and fills the viewport on mobile.

## Elevation & Depth

Flat with tonal layering. Cards, rows and controls carry no shadow (`box-shadow: none` on `.app-card`); separation comes from white sleeves on a near-white page and 1px rule borders.

**Shadow Vocabulary:**
- **Modal** (`0 20px 64px` at 20% charcoal in light, 42% in dark): Dialogs and drawers only.
- **Dropdown** (`0 8px 24px` at 14% in light, 24% in dark): Searchable select menus.
- **Rank tag** (`--shadow-tag`, `0 1px 3px` at 16% in light, 45% in dark): The small rank label sitting on a grid-card photo.

**The Flat Sleeve Rule.** If it is in the page flow, it has a border, not a shadow. Shadows mean the element floats above the page.

## Shapes

Two radii do almost all the work: 14px for anything that holds content (list containers, grid cards, panels, auth form) and 8px for anything you press or that frames a photo (buttons, pills, inputs, nav links, the layout toggle, photo frames). Team badges are full pills. Borders are always 1px in the rule color; active navigation adds a 2px coral underline instead of a side bar. Photo frames are square (aspect-ratio 1) with `object-fit: contain`, anchored to the bottom for portraits and centered for show artwork.

## Components

### Buttons
Compact and confident, never shouty.
- **Primary** (Add Chekicha, Save): coral-text fill, white text, 8px radius, 0.45rem by 0.8rem padding, 2.75rem tall, 650 weight. Hover deepens to coral deep.
- **Secondary** (Reset, Manage copies): white fill, 1px rule border, coral text. Hover fills with blush hover.
- **Focus:** 2px turquoise outline with a 2px offset.

### Filter Pills
Pressable labels in a wrap row (`FilterPill`). 2.75rem tall, 8px radius, 1px rule border, muted text on a blush or white fill. Active: coral border, blush fill, coral text, `aria-pressed="true"`.

### Inputs
White, 1px rule border, 8px radius, 2.75rem tall, at least 16px text so phones do not zoom, coral caret. Focus shows the turquoise outline; disabled drops to 65% opacity.

### Navigation
Top navigation (Timeline, Members, My collection, plus Admin for admins) spreads across the header. The active link gets a blush fill, coral text and a 2px coral underline. View tabs (Directory, Ranking) use the same underline without the fill.

### List Rows
The default view. A single white, 14px-rounded container with 1px rule dividers between rows. Member rows: square portrait (2.75rem, 3rem from 48rem), name and meta, then a right-aligned coral count. Timeline rows: square artwork, date and time, title and badges, then the slot column. Hover fills with blush hover; focus is an inset turquoise outline.

### Grid Cards (signature)
The binder sleeve. Each item becomes its own white card with a 1px rule border and 14px radius. A full-width square photo frame sits on top, then the name or title, meta, and the count. Ranking cards pin the rank in a small white tag on the photo's top-left corner. Timeline cards stack artwork, date and time, title, badges, and the Slot A/B results below a rule.

### Layout Toggle
A two-button segmented control (list icon, grid icon) beside each list's result count. 2.75rem square buttons inside an 8px-rounded, 1px-bordered group. The active button gets a blush fill and coral icon with `aria-pressed="true"`.

### Team Badges
Uppercase pills (0.75rem, 600, 0.14em tracking) in each team's color and soft fill. Never shown on Birthday or Graduation events.

### Photo Frames
Square, 8px radius, blush fill behind contained images. Missing images show the member's initial in coral or the media placeholder icon, never a generated portrait.

## Do's and Don'ts

### Do:
- **Do** use real member portraits and original event artwork in square frames with `object-fit: contain`.
- **Do** keep every interactive target at least 2.75rem (44px).
- **Do** use 14px radius for content containers and 8px for controls and photo frames.
- **Do** separate in-flow surfaces with 1px rule borders (#e3ccd3 light, #51424d dark).
- **Do** show dates, ranks and counts in coral with tabular numerals.
- **Do** give every browsable list the shared List/Grid toggle, with identical facts in both views.

### Don't:
- **Don't** add decorative gradients, glass panels or blur.
- **Don't** add an editorial serif or a second display face; Geist carries everything.
- **Don't** put shadows on cards or rows in the page flow.
- **Don't** use lime anywhere except the FIGHT! underline, or turquoise anywhere except focus.
- **Don't** mark state with a colored bar down one side of a card; use a full border, fill or underline.
- **Don't** use generated or mockup portraits as production imagery.

## Visual system
- Chekicha icon-inspired palette: coral (#f57587), turquoise focus (#48cbd2; #147f86 on light surfaces), and a small lime (#c4ff00) underline on FIGHT!. Light uses near-white (#fffafb), white cards, blush (#fff0f3), charcoal text (#29252b), and accessible deep coral text (#b93652). Dark uses charcoal (#201d24), plum cards (#2b2630), and coral accents. Active navigation and filters use soft backgrounds. Existing team/status colors retain their meaning.
- Geist throughout: semibold headings and dates, regular body and metadata. Tabular numerals for dates/ranks; no editorial serif. No decorative gradients or glass panels.
- `tokens.css` holds every design token: the Chekicha palette for both themes, spacing, type sizes, status and team colors, motion, and shadows. `app/collector.css` supplies the Collector's Album layouts on top of the shared primitives in `app/globals.css`.
- Real member portraits and original event artwork, never generated mockup portraits. Directory, ranking and participant thumbnails use square frames matching the 1:1 assets; contain images without adding portrait-shaped empty space. Contain show logos; crop special-event portraits carefully.
- 14px card corners, compact 8px controls, clear focus states, minimum 44px interaction targets.

## Navigation and Timeline

- Timeline, Members, and My collection are visible in the top navigation at every viewport size. Accounts with the admin role also see Admin. Active destinations have a coral underline and `aria-current`.
- The Timeline heading pairs the JKT48 FIGHT! label with the January 2026 archive start. Search, category shortcuts, and the Filters disclosure sit above the results. The disclosure holds member, member status, and event team filters. Series appears for Roulette. Member status applies to the selected member when one is selected. Reset clears search and filters.
- Events appear as compact rows grouped from newest month to oldest. The desktop month index jumps directly to each group. Each mobile row stacks the result below the event thumbnail, full title, and date.
- Roulette results display labeled Slot A and Slot B when those slots exist. Pending slots display “Awaiting result.” Birthday and Graduation display their single member. Use original artwork or portraits in square thumbnail spaces.

## Members and Collection

- Members opens to an alphabetical list with name search, status and Roulette series filters, Chekicha type controls, and Compare. Selecting a series shows its participants. The Chekicha type selection controls the row count and last date. Ranking at `/members#ranking` uses a vertical list with rank, portrait, name, and count for every qualifying member. Name search, member status, and Roulette series filter the list together and keep the overall ranks and counts. Each Reset clears the controls in its own view.
- Members and My collection use compact rows with square portraits on the left, names and metadata beside them, and right-aligned counts. Thin dividers use the same treatment as Timeline.
- My collection puts the owned count and Add Chekicha action above its list. Name search combines with event type and member status filters. Each row opens a per-member history with a Manage copies action. Both editor panels support member or event search. The main list and both editor panels show a series filter when Roulette is selected. Each Reset clears the search and filters in its own view.
- Compare filters member choices by name, member status, and Roulette series. Selected members stay selected while filters change, and Reset clears the search, filters, and selection. History opens as a right-side dialog on desktop and fills the viewport on mobile. The history, Compare, and collection editor headers keep their close buttons visible while scrolling on mobile.

## Admin and account

- Admin opens to Fill results, which groups the pending selectors and Save action by event. Fill results and Events combine event search, event type, Roulette series, and assigned member status. The series control is available for All event types and Roulette. Fill results uses saved slot results for the status filter and keeps unsaved selections while filtering the queue. Members combines name search with a member status filter. Reset clears the search and filters for the current list. Mobile displays the record list or editor as a full-width screen with a return action.
- Member pickers in Fill results, Create Event, and Edit Event combine name search and member status. The picker Reset restores all options and keeps the current slot selection.
- Sign in and Create account use a single compact column with the form directly after the heading and a link back to Timeline.

## Review constraints

Avoid modifying stored events or collections during visual QA. Preview with real data at desktop and mobile widths; verify filters, overflow, dialogs and both theme settings.
