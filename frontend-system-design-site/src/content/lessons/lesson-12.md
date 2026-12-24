---
title: "Icon Rendering: Basics"
description: "Raster vs. vector, what SVG is, and svg vs. symbol."
number: 12
group: "Icons"
duration: "29:18"
---


Icons look small, but they are a real system design decision. A big app can show hundreds of icons in navigation bars, tables, buttons, and feeds. The way you render icons affects speed, design, and how easy your code is to maintain.

> Choosing how to render icons is a basic Frontend System Design decision.

## Why Icon Rendering Matters

- **Consistency:** All icons should have the same size, stroke weight, and alignment. They should look like one family in your design system.
- **Performance:** Good icon rendering means fewer network requests, smaller files, better caching, and no Cumulative Layout Shift (CLS). CLS is when the page jumps because something loads late.
- **Maintainability:** Icons should live in one place. When you add, update, or replace an icon, you should not search in dozens of components.
- **Flexibility:** Sometimes you need to change an icon's color with CSS, make it bigger without losing quality, or animate it. Your rendering choice decides if this is easy or hard.

## Overview: The Six Techniques

In modern frontend work, there are six main ways to render icons:

- **Separate Images:** Each icon is its own image file, for example `<img src="home.png" />`. Every icon makes its own HTTP request.
- **Image Sprites (CSS Sprites):** Many raster icons live in one big image. CSS `background-position` shows only one part of the image at a time.
- **Icon Fonts:** Icons live inside a font file, for example `.woff2`. You load the font with `@font-face` and use icons with CSS classes, like text.
- **SVG as Assets:** Each icon is a separate `.svg` file. You use it like a normal image: `<img src="icon.svg" />` or CSS `background-image: url(icon.svg)`.
- **Inline SVG:** The raw `<svg>...</svg>` code lives directly inside your HTML or JSX component.
- **SVG Sprites:** Many `<symbol>` definitions live in one `<svg>` container. You use each icon by its `id` with `<use href="#id" />`.

We will study the first three techniques in Lesson 13, and the SVG techniques in Lesson 14. First, you need two basic ideas: raster vs vector, and what SVG really is.

## Raster vs Vector Graphics

Before you choose a technique, you must understand the image format under it.

### Raster Graphics (Pixel-Based)

A raster image is a fixed grid of pixels. Every pixel stores its own color and transparency data.

- **File size:** Bigger, because the file stores data for every pixel. A bigger image means a much bigger file.
- **Scalability:** Poor. When you make a raster image bigger, the browser stretches the pixels. The image becomes blurry and the edges look jagged.
- **Common formats:** `PNG`, `JPG` / `JPEG`, `GIF`, and `WebP`.
- **Best for:** Photographs and complex textures. Not good for UI icons.

### Vector Graphics (Math and Path-Based)

A vector image is not made of pixels. It is made of math: lines, curves, and shapes with coordinates.

- **File size:** Much smaller for icons, because a few lines of path instructions describe the whole shape.
- **Scalability:** Infinite. The browser calculates the math again at any size, so edges stay sharp on normal screens, Retina screens, and 4K screens.
- **Common formats:** `SVG`, `PDF`, `EPS`, and `AI`.
- **Best for:** UI icons and logos.

### Quick Comparison

- **Raster (`PNG`, `JPG`):** Fixed pixel grid, bigger file size, blurry when you zoom. Best for photographs.
- **Vector (`SVG`):** Math and paths, smaller file size, sharp at any size. Best for UI icons and logos.

## What Is SVG?

**SVG** means **Scalable Vector Graphics**. It is an XML-based language for 2D vector graphics.

Because SVG is text, you can:

- read and inspect it,
- style it with CSS,
- change it with JavaScript,
- compress it with Gzip or Brotli,
- and render it sharp on any screen.

## The Three Groups of SVG Elements

SVG elements fall into three main groups.

### 1. Structural Elements

These elements define, group, and reuse graphics:

- **`<svg>`:** The root container. It sets the viewport with `width` and `height`, and the internal coordinate system with `viewBox`.
- **`<g>`:** Groups many elements together. Shared attributes like `fill`, `stroke`, `transform`, and `opacity` apply to the whole group.
- **`<defs>`:** Short for "definitions". It holds reusable elements, like gradients, symbols, and clip paths. Elements inside `<defs>` are **not rendered directly**. They render only when you reference them.
- **`<symbol>`:** Defines a reusable graphic template with its own `viewBox` and `id`. You render it later with `<use>`.
- **`<use>`:** References and renders an existing element, like a `<symbol>` or a `<g>`, by its `id`.

### 2. Shape Elements

These are the geometric shapes that draw visible graphics:

- **`<rect>`:** Rectangles and squares. It uses `x`, `y`, `width`, `height`, and `rx` / `ry` for rounded corners.
- **`<circle>`:** Circles. It uses `cx`, `cy`, and `r`.
- **`<ellipse>`:** Ovals. It uses `cx`, `cy`, `rx`, and `ry`.
- **`<path>`:** The most powerful element. It draws lines, curves, and complex icons with path commands, for example `d="M10 10 L90 90 Z"`.
- There are also `<line>`, `<polyline>`, and `<polygon>`.

### 3. Gradient Elements

Gradients live inside `<defs>`. You apply them to a shape with `fill="url(#gradient-id)"`:

- **`<linearGradient>`:** Colors change smoothly along a straight line: horizontal, vertical, or diagonal.
- **`<radialGradient>`:** Colors change outward from a center point, in a circle or an ellipse.

Here is one example with all three groups together:

```xml
<svg width="120" height="120" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="brandGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#3b82f6" />
      <stop offset="100%" stop-color="#8b5cf6" />
    </linearGradient>
  </defs>

  <g stroke="#1e293b" stroke-width="2">
    <rect x="10" y="10" width="100" height="100" rx="16" fill="url(#brandGrad)" />
    <circle cx="60" cy="60" r="24" fill="#ffffff" />
  </g>
</svg>
```

## `<svg>` vs `<symbol>`: The Key Difference

Many developers confuse `<svg>` and `<symbol>`. The difference is simple:

- **`<svg>` is the rendering container.** Shapes inside it draw on the page immediately. If you copy the same 20-line `<svg>` icon 50 times in a table, you repeat all its path code 50 times in the DOM.
- **`<symbol>` is a reusable blueprint.** It usually lives inside a hidden `<svg>` sprite or a `<defs>` block.
  - A `<symbol>` is **never rendered** where you define it.
  - You can define **many `<symbol>` elements** in one `<svg>` container: one per icon, each with its own `id` and `viewBox`.
  - To render an icon, you do not rewrite its paths. You only reference its `id` with `<use href="#icon-id" />` inside a small `<svg>` wrapper.

### Example: Define Once, Use Anywhere

```html
<!-- 1. Define all icons once inside a hidden SVG sprite -->
<svg style="display: none;" xmlns="http://www.w3.org/2000/svg">
  <symbol id="icon-search" viewBox="0 0 24 24">
    <circle cx="11" cy="11" r="8" fill="none" stroke="currentColor" stroke-width="2" />
    <path d="M21 21l-4.35-4.35" stroke="currentColor" stroke-width="2" />
  </symbol>

  <symbol id="icon-check" viewBox="0 0 24 24">
    <path d="M20 6L9 17l-5-5" fill="none" stroke="currentColor" stroke-width="2" />
  </symbol>
</svg>

<!-- 2. Reuse anywhere in the UI by referencing only the ID -->
<button>
  <svg width="20" height="20" aria-hidden="true">
    <use href="#icon-search" />
  </svg>
  Search
</button>

<button>
  <svg width="20" height="20" aria-hidden="true">
    <use href="#icon-check" />
  </svg>
  Confirm
</button>
```

> Using `<symbol>` with `<use href="#id" />` keeps the DOM light. You write the path code once, and you can still control color with `currentColor` and size for each use.

## Summary

- Icon rendering affects consistency, performance, maintainability, and flexibility.
- There are six techniques: Separate Images, Image Sprites, Icon Fonts, SVG as Assets, Inline SVG, and SVG Sprites.
- Raster images are pixels: bigger files, blurry when scaled. Vector images are math: smaller files, sharp at any size.
- SVG is text-based XML, so CSS and JavaScript can control it.
- SVG elements are structural (`<svg>`, `<g>`, `<defs>`, `<symbol>`, `<use>`), shapes (`<rect>`, `<circle>`, `<ellipse>`, `<path>`), or gradients (`<linearGradient>`, `<radialGradient>`).
- `<svg>` renders now. `<symbol>` is a blueprint you reuse by `id`.

Next, in Lesson 13, we study Separate Images, Image Sprites, and Icon Fonts in detail.
