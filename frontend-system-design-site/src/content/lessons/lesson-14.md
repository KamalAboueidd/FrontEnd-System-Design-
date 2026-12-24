---
title: "Icon Rendering: Techniques 2"
description: "SVG assets, inline SVG, and internal/external sprites."
number: 14
group: "Icons"
duration: "42:04"
---


In Lesson 13, we studied Separate Images, Image Sprites, and Icon Fonts. Now we study the three SVG techniques: SVG as Assets, Inline SVG, and SVG Sprites. For each one, we look at how it works, its pros, its cons, and when to use it.

> SVG is vector, so icons stay sharp at any size. The question is how the SVG reaches your page.

## 1. SVG as Assets

Each icon is a separate `.svg` file. You load it like a normal image:

```html
<img src="/icons/home.svg" alt="Home" width="24" height="24" />
```

You can also use CSS: `background-image: url("icon.svg")`.

### Pros

- **Always sharp:** It is vector, so it never looks blurry at any size or screen resolution.
- **Browser caching:** The browser can cache each `.svg` file.
- **Clean HTML:** Your HTML and DOM stay small and easy to read. There are no long `<svg>` paths in your markup.
- **Easy to use:** It works like a normal image. No build tools are needed.

### Cons

- **Many HTTP requests:** Every icon needs its own request. Fifty icons means fifty requests.
- **No CSS styling inside:** You cannot change `fill`, `stroke`, or `currentColor` from outside CSS, because the SVG is a closed image.
- **No part animations:** You cannot animate specific paths inside the icon.

### When to Use It

- Logos, illustrations, or big graphics that do not change color.
- Small projects with only a few icons.
- Static icons that you want the browser to cache separately.

## 2. Inline SVG

You put the `<svg>...</svg>` code directly inside your HTML or component, for example in React JSX:

```html
<button>
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
    <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
  </svg>
  Home
</button>
```

### Pros

- **Zero extra requests:** The icon is already inside the HTML, so it loads immediately with no extra network call.
- **Full CSS and JS control:** You can change colors with `fill`, `stroke`, and `currentColor`. Dark mode and light mode are easy, and you can animate any part of the icon.
- **Multi-color support:** Unlike icon fonts, one inline SVG can have many colors and gradients.
- **No FOIT/FOUT:** There is no flash of missing icons while a font loads, because there is no font.

### Cons

- **No browser caching:** The icon lives inside the HTML or JS bundle, so the browser cannot cache it separately.
- **Larger HTML and bundle size:** Many inline SVGs make your page or JavaScript bundle bigger.
- **DOM bloat:** If you repeat the same icon 100 times in a list or table, all its `<path>` code repeats 100 times in the DOM.

### When to Use It

- Interactive icons that change color on hover, active state, or dark/light mode.
- Animated icons or multi-color icons.
- Small to medium apps, or icons that do not repeat many times on the same page.

## 3. SVG Sprites (Internal and External)

SVG sprites solve two problems at once: repeating SVG code, and making many requests. You put all icons as `<symbol>` blocks inside **one** SVG file or container, and you reuse each icon by `id` with `<use>`.

There are two ways to use SVG sprites.

### A. Internal SVG Sprite

You place one hidden `<svg>` with all `<symbol>` icons directly inside your HTML page. Then you reference each icon by `#id`:

```html
<!-- Hidden sprite inside the HTML page -->
<svg style="display: none;">
  <symbol id="icon-home" viewBox="0 0 24 24">
    <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
  </symbol>
</svg>

<!-- Use it anywhere on the page -->
<svg width="24" height="24" fill="currentColor">
  <use href="#icon-home" />
</svg>
```

**Pros:**

- **Zero extra HTTP requests:** All icons load together with the HTML page.
- **Clean repeated icons:** Even if you use the same icon 100 times, the path code is written only once.
- **CSS color control:** `currentColor` and CSS styling on the `<svg>` wrapper both work.

**Cons:**

- **Not cached separately:** The sprite is inside the HTML, so it reloads every time the HTML reloads.
- **Bigger initial HTML:** All icon definitions sit in the HTML document, even icons this page does not use.
- **Limited internal styling:** It is hard to target individual `<path>` elements inside a `<symbol>` from outside CSS, because of the Shadow DOM boundary.

**When to use it:**

- Server-rendered pages or Single Page Apps (SPAs) where you want zero extra icon requests and a fast first render.
- Repeated UI icons, like table actions or navigation menus, where DOM size matters.

### B. External SVG Sprite

You put all `<symbol>` icons in a separate file, for example `icons.svg`. You reference each icon with the file path plus `#id`:

```html
<!-- References an icon from an external sprite file -->
<svg width="24" height="24" fill="currentColor">
  <use href="/assets/icons.svg#icon-home" />
</svg>
```

**Pros:**

- **One request plus browser caching:** The browser downloads `icons.svg` once and caches it across all pages.
- **Light HTML and JS bundle:** Your HTML and components stay clean and small.
- **CSS color control:** `currentColor` works, so theming for light and dark mode is easy.

**Cons:**

- **Extra network request on first load:** The browser must fetch `icons.svg` before the icons appear.
- **Same-origin rule (CORS):** The `icons.svg` file usually must be on the same domain, or you must configure CORS headers.
- **Loads unused icons:** Users download the whole `icons.svg` file even if the page shows only 3 icons.
- **Limited internal styling:** Like internal sprites, you cannot easily style individual inner paths with external CSS.

**When to use it:**

- Medium to large web apps with many pages and a shared icon set.
- Design systems that want clean HTML, good caching, and easy color control with `currentColor`.

## Quick Summary: When to Use Which SVG Method?

- **SVG as Assets (`<img>`):** Best for logos, illustrations, and static graphics that need caching and do not change color.
- **Inline SVG (`<svg>`):** Best for icons that need animations, multiple colors, or full CSS/JS control, and are not repeated too many times.
- **Internal SVG Sprite (`<use href="#id">`):** Best when you repeat icons a lot on the page and want zero extra HTTP requests.
- **External SVG Sprite (`<use href="icons.svg#id">`):** Best for large multi-page apps that want one cached file, clean HTML, and `currentColor` support.

## Summary

- SVG as Assets is simple and cacheable, but each icon is a request and CSS cannot reach inside it.
- Inline SVG gives full control and zero requests, but it bloats the HTML and cannot be cached separately.
- SVG sprites write each icon once and reuse it by `id`. Internal sprites avoid extra requests; external sprites add caching across pages.
- The right choice depends on repetition, caching, color control, and app size. There is no single best technique for every app.
