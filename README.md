# byproduct

**Does a yogurt lid really get recycled like a can?** [Check a photo](https://byproduct.io/?scan=1) · [Browse 46 items](https://byproduct.io/items) · [Compare materials](https://byproduct.io/materials) · [Watch landfills](https://byproduct.io/landfills)

[![byproduct showing the yogurt lid check, photo scanner and common packaging questions](docs/byproduct.png)](https://byproduct.io/)

A recycling symbol can survive a lot longer than the material. We follow everyday packaging past the bin, through sorting, resale, reprocessing and disposal.

- **How clean is clean?** Compare a smear with a spoonful in a [yogurt cup](https://byproduct.io/check/yogurt?wash=1). See how a recycler handles [unwashed milk jugs](https://byproduct.io/check/jug?wash=1) and why leftover liquid can send a [carton](https://byproduct.io/check/carton?wash=1) to an incinerator.
- **What survives the furnace?** See the difference between [loose foil](https://byproduct.io/check/foil), [formed trays](https://byproduct.io/check/foilpan) and drink cans. Compare [used cling wrap](https://byproduct.io/check/cling) with clean film.
- **Which bit gets recycled?** Separate the [pizza box](https://byproduct.io/check/pizza) from its scraps and liner. Pick a [carton layer](https://byproduct.io/check/carton) or [tray marking](https://byproduct.io/check/tray) for its own [illustrated comparison](docs/comparison.png).
- **Do the arrows close?** See [the recycling symbol, to scale](https://byproduct.io/materials/symbol). Of 100 pounds of plastic drink bottles that US homes throw out, an estimated 28 are sold for recycling.
- **Glass or plastic?** See [how many fills a glass bottle needs](https://byproduct.io/materials/refill). For still water from one Italian company it takes 8 to beat plastic on CO₂. The company gets 7, where the two are about even.
- **Is it worth it?** [Office paper](https://byproduct.io/materials/paper) shows the fiber lost for every 100 pounds collected. [Enzymatic PET](https://byproduct.io/materials/pet?route=enzymatic) shows how a process can save energy and produce more CO₂.

Select the US, the EU or one of its 27 members. A national table can group several formats. Each measurement identifies its scope, and unreported values stay unknown. [Read the evidence](docs/SOURCES.md).

## The Periodic Table of Recycling

[![The Periodic Table of Recycling comparing mechanical and alternative processes for PET and HDPE](public/static/images/periodic-preview.png)](https://byproduct.io/materials/periodic)

[Explore the table](https://byproduct.io/materials/periodic) · [Full image](https://byproduct.io/images/periodic-table.png) · [Research data](https://byproduct.io/research/recycling.csv) · [Reproduce the chart](research/materials/#the-periodic-table-of-recycling)

The same HDPE resin can come out ahead or behind on emissions. Select a tile to see the process, its alternative and the source. The data cover 54 comparisons across 30 material groups.

## Landfill watch

[![A growing trash pile and a 3D globe of estimated municipal waste generation](docs/landfills.png)](https://byproduct.io/landfills)

The pile illustrates global municipal waste generation using the World Bank’s 2022 estimate. Turn the globe to compare totals and per-person rates across 217 economies. [Reproduce the calculation](research/waste/).

The satellite viewer measures surface change separately. Start with exposed ground at [Fairless](https://byproduct.io/landfills?site=fairless), switch to change seen by both sensors, then try the same detector on [a construction site](https://byproduct.io/landfills?site=stadium).

## Run locally

Use Node.js 24 and npm from the repository root.

```sh
npm ci
npm start
```

Open [the local app](http://localhost:5173/). The first start fetches an 89 MB pinned CLIP vision model and verifies its checksum. To supply it locally set `CLIP_DIR` to a directory containing `vision_model_quantized.onnx`. See [model details](research/vision/).

Try **Check a photo → Try an unlisted item**. The result appears immediately. Choose **Edit materials** to change the construction and recalculate the verdict. The scanner remembers the selected mode and market in this browser.

In production, Gemini reads the product and label from a resized copy via OpenRouter. The app supplies the usual parts and the evidence. **On device** runs CLIP and Tesseract locally, works without an API key and is the default in Vite development. Both modes read barcodes locally. Choosing a product lookup sends the digits via the Worker to Open Food Facts.

## Check the result

```sh
npm test
npm run seo:check
npm run cf:check
npm run preview
```

The search check builds and audits all prerendered pages offline after model setup. The Cloudflare check stages a dry run. Preview runs the built Worker locally. For browser and overlay checks, use a Python 3.12 environment in another terminal. Change the URL if Wrangler selects a different port.

```sh
python3 -m pip install -r tests/requirements.txt
python3 -m playwright install chromium
python3 tests/check_masks.py
python3 tests/browser.py http://127.0.0.1:8787
```

For cross-browser testing, install the matching Playwright binaries and set `BROWSER_ENGINE=webkit` or `BROWSER_ENGINE=firefox`. Set `SCREENSHOTS` to an output directory to save each layout.

## Publish

[Deploy byproduct.io](https://github.com/Tokens4Humanity/byproduct/actions/workflows/deploy.yml) publishes site changes merged or pushed to `main`. Research-only changes and pull requests skip production. To republish the latest commit, choose **Run workflow** on `main`. The [workflow](.github/workflows/deploy.yml) tests the app, builds the site, checks the satellite overlays and runs a Worker dry run. It verifies the commit before switching traffic and checks the public pages, bundled assets and API routes after release.

The GitHub `production` environment allows only the `main` branch. Its two secrets are `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN`. Scope the token to **Individual Workers Editor** for `byproduct`. CI uploads and activates versions of the existing Worker. Use `npm run deploy` with maintainer access for initial provisioning, domain changes or new Durable Object migrations in [wrangler.jsonc](wrangler.jsonc). Forks need a separate Worker and domain.

The Worker handles `/api/product/<GTIN>` and `POST /api/scan`. Set the Gemini key directly on Cloudflare with `npx wrangler secret put OPENROUTER_API_KEY`. For a local Worker use a private `.dev.vars` file. [Scanner setup and limits](research/vision/) cover the bindings and the on-device fallback. Never commit credentials.

The [release script](scripts/deploy.ts) saves the last successful build under `.cache/published`. When its entry point matches the live site, it stages new destinations, hashed assets, image paths and vision files alongside the previous pages. It waits for propagation and verifies the new files byte for byte before switching the navigation. Previously opened tabs can request chunks from the last build. First deployments and machines without a matching snapshot use a single upload. `npm run cf:check` exercises the upload plan without publishing.

## Investigate a different question

| Directory | Contents |
| --- | --- |
| [public](public/) | Consumer app, Worker, reviewed datasets and assets |
| [research](research/) | Independent investigations, source extraction and tests of the methods |
| [scripts](scripts/) | Model preparation, static HTML, licenses and discovery audit |
| [tests](tests/) | Data, UI, scan and imagery checks |
| [docs](docs/) | Evidence, visual provenance and public URL inventory |

A research topic can live in its own folder without becoming a page. See [how to contribute](CONTRIBUTING.md), [editorial rules](AGENTS.md), [visuals](docs/VISUALS.md), [credits](CONTRIBUTORS.md), [license](LICENSE) and [third-party notices](NOTICE).

Created by [Tokens4Humanity](https://tokens4humanity.com/).
