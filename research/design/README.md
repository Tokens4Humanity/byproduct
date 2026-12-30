# Cup artwork

The homepage places a custom printed sleeve on an unprinted product image. [dairy.mjs](dairy.mjs) lays out an illustrative US Nutrition Facts panel, the type and the [pasture illustration](pasture.webp). It samples each angle around a taper between two projected circular edges and writes a transparent ink layer. Browser blending preserves the original highlights. The arrow shares the cup's coordinate system at each breakpoint.

For a new print, run these commands from this folder. The reference render used macOS fonts including Arial Narrow. Inspect and adjust the type on other systems.

```sh
npm install --no-save --no-package-lock --prefix . sharp@0.35.6
FLAT=1 node dairy.mjs ../../public/static/images/sleeve.webp
```

Inspect the flat `proof.png` and the assembled homepage on desktop and phone. The [label proof](label.png) and the [product image prompts](../../docs/VISUALS.md) document the original artwork. The Nutrition Facts are fictional packaging graphics.
