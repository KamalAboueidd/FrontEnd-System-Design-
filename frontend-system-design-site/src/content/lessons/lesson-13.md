---
title: "Icon Rendering: Techniques 1"
description: "Separate images, image sprites, and icon fonts."
number: 13
group: "Icons"
duration: "36:52"
---


In Lesson 12, we learned the six icon rendering techniques. In this lesson, we study the first three in detail: Separate Images, Image Sprites, and Icon Fonts. For each technique, we look at how it works, its pros, its cons, and when to use it.

> No technique is perfect. You choose based on your app, your icon set, and your constraints.

## 1. Separate Image

Each icon is a standalone image file, like `PNG`, `WebP`, or `GIF`. The browser loads one file per icon:

```html
<img src="home.png" alt="Home" width="24" height="24" />
```

You can also load it with CSS: `background-image: url('home.png')`.

### Pros

- **Simple:** No build step. You just use the image.
- **Independent caching:** You can update one icon without downloading the others again.
- **Universal support:** It works in every browser and every context, like email and old CMS systems.

### Cons

- **Many requests:** Dozens of icons means dozens of requests, unless you use HTTP/2 well or bundle them.
- **No scaling without more assets:** You need one file per resolution (`1x`, `2x`, `3x`), or the icon looks blurry when it scales.
- **No CSS color control:** To change the color, you need a new asset file. CSS filters are a hacky workaround.
- **Layout shift:** If you do not reserve width and height, the content jumps when the image loads.

### When to Use It

- Very small icon sets with few states.
- Places where you cannot use fonts or SVG, like some email clients.
- When you need one static asset per icon and minimal tooling.

## 2. Image Sprite

Many requests are slow. An image sprite solves this problem for raster icons: you pack many icons into **one single image file**, and CSS shows only one region at a time with `background-position`.

### How It Works

- Tools, custom scripts, or build plugins generate the combined image.
- They also generate a manifest: a list of each icon's position and size inside the big image.
- In CSS, each icon class sets the same background image but a different `background-position`, so only the right part is visible.

### Pros

- **Fewer requests:** One or two image requests for many icons.
- **Mature tooling:** Many generators and pipelines already exist.
- **Good cache efficiency:** One URL means one request, and after the first load the browser caches the whole sprite. This works best when the icon set is stable and does not change often.

### Cons

- **No color control:** It is still raster. You cannot change icon colors with CSS.
- **Wasted pixels:** Padding and alignment in the grid add to the file size. You download pixels you never show.
- **Hard to maintain:** Adding or removing one icon means regenerating the whole sprite and updating all positions.

### When to Use It

- Large, stable icon sets where request count matters more than color or size flexibility.
- Legacy codebases or CDNs where you cannot move to fonts or SVG.
- Complex or photorealistic "icons" that vector formats cannot draw well.

## 3. Icon Fonts

Icon fonts treat icons as glyphs (characters) inside a custom font. The browser loads one or a few font files, and you use icons like text.

### How It Works

- You load the font with `@font-face`.
- You show an icon with a Unicode character, or with a CSS class that sets `content` on an element.
- Libraries like Font Awesome and Material Icons (font variant) work this way. You can also build a custom icon font with tools like `icomoon.io`.

### Pros

- **One or few requests:** The whole icon set lives in one font file, with good compression.
- **CSS control:** You control icons like text: `color`, `font-size`, and `text-shadow` all work.
- **Scales with `font-size`:** No `2x` or `3x` assets. The font outlines are vector, so icons scale cleanly.
- **Familiar workflow:** Designers often export icon fonts, and many UI kits ship this way.

### Cons

- **Single color:** One glyph means one color. Multi-color icons are not possible in a single glyph.
- **Flash of wrong font (FOIT/FOUT):** If the font loads late, icons are invisible for a moment, or the browser shows fallback characters. FOIT means "flash of invisible text" and FOUT means "flash of unstyled text".
- **Maintenance:** Adding an icon means regenerating the font and updating the mapping between class names and codepoints.

### When to Use It

- Apps that already use an icon font and need color and size control.
- Design systems that ship a font and want minimal integration: just a class plus `font-family`.

## Summary

- **Separate Image:** The simplest technique. One file and one request per icon. Good for very small sets and email, but it does not scale and has no color control.
- **Image Sprite:** Many raster icons in one image, shown with `background-position`. Fewer requests, but no color control and hard maintenance.
- **Icon Fonts:** Icons as font glyphs. One request, CSS color and size control, but single color only and a possible flash while the font loads.

All three techniques have one shared limit: they are not real vector markup in your page. In Lesson 14, we study the SVG techniques: SVG as Assets, Inline SVG, and SVG Sprites.
