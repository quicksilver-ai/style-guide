# Quicksilver style guide

[Interactive guide](https://quicksilver-ai.github.io/style-guide/) · [Download intro](https://raw.githubusercontent.com/quicksilver-ai/style-guide/main/motion/intro.mp4) · [Concept archive](concepts/)

<picture>
    <source media="(prefers-color-scheme: dark)" srcset="marks/quicksilver-on-dark.png">
    <img src="marks/quicksilver-on-light.png" width="240" alt="Quicksilver">
  </picture>

## Artwork

Use the [original lockup](marks/quicksilver.png) on black. The [avatar](marks/avatar.png) has extra clearance for circular masks. Both preserve the left design from [study 10](concepts/10-splash.png). The artwork is raster. The [motion mark](marks/axis.png) is a separate procedural interpretation with a transparent background.

## Mercury and the closing card

Mercury is the QuickSilver character. Special thanks to David Dalcu for her design.

Use the [transparent lockup](marks/quicksilver-on-dark.png) on Midnight (`#060C20`). Reflect Horizon blue (`#206DBC`) from the upper right and Rose (`#FF6591`) from the lower left. Keep the light behind the mark and set `qsrv.ai` in Ice (`#98F6FF`). Fade in over 450 ms and leave the URL visible for at least 1.8 seconds. The [web theme](site/src/index.css) includes a static treatment for reduced motion.

## Motion geometry

The [renderer](site/src/metal.ts) uses a 1024 px square with origin at top left. The center is (512, 512). The axis runs 40° clockwise from horizontal. In local coordinates the incoming bead travels along the positive axis and the outgoing bead ends on that same line.

| Parameter | Default | Range |
|---|---:|---:|
| Angle | 40° | 25–55° |
| Ring centerline radius | 245 px | 215–270 |
| Tube radius | 62 px | 46–78 |
| Center to tail bead | 421 px | 375–455 |
| Tail bead radius | 21 px | 14–32 |

The lab exports PNG and JSON. To customize the intro, copy the exported values into the defaults in metal.ts. Run the renderer from site with Node 24 and FFmpeg. The silent H.264 intro runs four seconds at 1920 × 1080 and 30 fps. Use the [poster](motion/poster.png) for reduced motion.

## Develop

From site run npm ci and npm run dev. The guide uses React, Vite, Tailwind CSS 4 and shadcn/ui with Base UI. [Theme variables](site/src/index.css) define the dark palette. [Components](site/src/components/ui) include buttons, badges, sliders, switches, tabs and inputs. Use Geist Variable for the interface.

Run sh render.sh to regenerate the video and stills. Run npm run build and npm run preview, then node smoke.mjs in another terminal with Chrome installed. Publish the contents of site/dist with a .nojekyll file to the gh-pages branch.

## Theme assets

![Light and dark previews](marks/preview.png)

[Transparent symbol](marks/transparent.png) · [White background](marks/quicksilver-light.png) · [Dark background](marks/quicksilver-dark.png) · [All PNGs](marks/)

The on-light and on-dark files have transparent backgrounds and contrasting Geist wordmarks. Run node export-brand.mjs from site to rebuild these from the transparent master.

## Fusion Graph · KGDAG

<img src="marks/fusion-graph.png" width="240" alt="Three mercury streams spiraling together">

Three streams spiral into a luminous center. They represent reusable parts that a [fusion graph](https://github.com/quicksilver-ai/quicksilver/blob/main/docs/KERNEL-GROUPS.md) combines into one GPU kernel. The three inputs are illustrative. Use study 02 for the mark and the 3.7-second impact sequence for motion. [Download the silent intro](motion/fusion-graph.mp4) or [use its still](motion/fusion-poster.png). Rebuild it with `bash impact.sh` from site.

[Transparent symbol](marks/fusion-graph.png) · [For light surfaces](marks/fusion-graph-on-light.png) · [For dark surfaces](marks/fusion-graph-on-dark.png)

[Browse all assets](https://quicksilver-ai.github.io/style-guide/#Assets) · [Download the complete ZIP](https://quicksilver-ai.github.io/style-guide/quicksilver-assets.zip)
