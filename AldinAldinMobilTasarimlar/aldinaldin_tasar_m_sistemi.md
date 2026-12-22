---
name: "AldinAldin Design System"
description: "Airy, dark-navy mobile e-commerce design system for the AldinAldin React Native marketplace."
---

## Overview

AldinAldin is a modern, general-purpose mobile e-commerce application built with React Native. Its design language pairs an airy, boutique-inspired sense of breathing room with dependable, high-contrast retail clarity. The interface feels calm, trustworthy, and effortless to scan—avoiding visual clutter so product photography, clear pricing, and primary actions stand out immediately.

## Colors

The palette is anchored in a deep **Dark Navy** primary (`#001337` light / `#B4C6F7` dark, with `#142850` container) that communicates authority, trust, and crisp contrast, paired with a warm **Amber** secondary (`#904D00` / `#FE932C` container) reserved for ratings, featured badges, and promotional highlights. Surfaces step gently from cool off-white (`#FBF8FD` and `#F5F3F7`) to pure white cards (`#FFFFFF`) for clean separation without heavy shadows.

```yaml
colors:
  light:
    primary: "#001337"
    on-primary: "#FFFFFF"
    primary-container: "#142850"
    on-primary-container: "#7E90BE"
    secondary: "#904D00"
    on-secondary: "#FFFFFF"
    secondary-container: "#FE932C"
    on-secondary-container: "#663500"
    tertiary: "#241000"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#422100"
    on-tertiary-container: "#B9865A"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FBF8FD"
    on-background: "#1B1B1E"
    surface: "#FBF8FD"
    surface-dim: "#DBD9DD"
    surface-bright: "#FBF8FD"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F5F3F7"
    surface-container: "#EFEDF1"
    surface-container-high: "#E9E7EB"
    surface-container-highest: "#E4E2E6"
    on-surface: "#1B1B1E"
    surface-variant: "#E1E2EC"
    on-surface-variant: "#44464E"
    outline: "#75777F"
    outline-variant: "#C5C6D0"
    inverse-surface: "#303033"
    inverse-on-surface: "#F2F0F4"
    inverse-primary: "#B4C6F7"
  dark:
    primary: "#B4C6F7"
    on-primary: "#1C2F57"
    primary-container: "#142850"
    on-primary-container: "#7E90BE"
    secondary: "#FFB77D"
    on-secondary: "#4D2600"
    secondary-container: "#D97707"
    on-secondary-container: "#3C1C00"
    tertiary: "#F5BB8B"
    on-tertiary: "#4B2804"
    tertiary-container: "#422100"
    on-tertiary-container: "#B9865A"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#121316"
    on-background: "#E4E2E6"
    surface: "#121316"
    surface-dim: "#121316"
    surface-bright: "#39393C"
    surface-container-lowest: "#0D0E11"
    surface-container-low: "#1B1B1E"
    surface-container: "#1F1F22"
    surface-container-high: "#292A2D"
    surface-container-highest: "#343438"
    on-surface: "#E4E2E6"
    surface-variant: "#44464E"
    on-surface-variant: "#C5C6D0"
    outline: "#8F9099"
    outline-variant: "#44464E"
    inverse-surface: "#E4E2E6"
    inverse-on-surface: "#303033"
    inverse-primary: "#4C5E89"
```

## Typography

**Manrope** handles all display, headline, and title levels with geometric warmth and strong legibility for Turkish diacritics (`ğ, ş, ı, ö, ü, ç`). **Source Sans 3** powers body copy, product descriptions, input labels, and metadata. All prices and ratings use `tabular-nums` for clean vertical alignment.

```yaml
typography:
  display-lg:
    fontFamily: "Manrope"
    fontSize: 36px
    fontWeight: 800
    lineHeight: 44px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Manrope"
    fontSize: 28px
    fontWeight: 800
    lineHeight: 34px
    letterSpacing: -0.4px
  headline-lg:
    fontFamily: "Manrope"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 40px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Manrope"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.2px
  headline-sm:
    fontFamily: "Manrope"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: -0.1px
  title-lg:
    fontFamily: "Manrope"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Manrope"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  title-sm:
    fontFamily: "Manrope"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Source Sans 3"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Source Sans 3"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Source Sans 3"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Manrope"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Manrope"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Manrope"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.3px
```

## Layout & Spacing

Mobile-first **Fluid Grid** targeting `390px` viewport width with generous `20px` outer horizontal padding (`page-margin`) and `16px` grid gutters (`gutter-md`) for an airy boutique feel. Product grids use 2 equal columns (`grid-cols-2`) with `16px` gaps. All spacing follows a strict `4px` base grid.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 20px
  gutter-xl: 24px
  section: 32px
  page-margin: 20px
```

## Elevation & Depth

AldinAldin uses **tonal layering paired with subtle hairline borders** (`1px` `outline-variant`) rather than heavy drop shadows. Product cards and auth containers sit on `surface-container-lowest` (`#FFFFFF`) against the soft sage `surface` (`#F6FBF2`). Floating bottom action bars (such as the Product Detail sticky cart dock) use a crisp top hairline border and a gentle upward surface separation.

## Shapes

A **Soft Pill & Rounded Cards** language gives the app a friendly, tactile mobile feel:
- Cards and image containers use `16px` (`lg`) radius.
- Form inputs and inner thumbnails use `12px` (`md`) radius.
- Primary CTAs, category filter chips, and quick-add buttons use `9999px` (`full`) pill corners.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Interactions are crisp and responsive, matching native React Native spring/timing expectations. Tap feedback and chip selections resolve in `100ms`, while sheets and screen transitions decelerate smoothly over `250ms`. Only `transform`, `opacity`, and color properties animate.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Warm, direct, and helpful Turkish retail copy—clear and approachable without hype or buzzwords.
- **Capitalisation:** Sentence case for headings, labels, and chips (`Giriş Yap`, `Tüm Ürünler`, `Sepete Ekle`).
- **Currency & numbers:** Turkish Lira format with `₺` prefix or suffix consistently (`₺1.299`, `₺449,90`) using `tabular-nums`.
- **Action labels:** Clear verb phrases (`Giriş Yap`, `Kayıt Ol`, `Sepete Ekle`, `Şimdi Al`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Searchbar** → `@components/searchbar.html` — `searchbar-standard`, `searchbar-with-suggestions`
