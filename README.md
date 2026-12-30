# byproduct

**Does a yogurt lid really get recycled like a can?** [Check an item](https://byproduct.io/) · [Compare materials](https://byproduct.io/materials) · [Watch landfills](https://byproduct.io/landfills)

[![byproduct showing the yogurt lid check, photo scanner and common packaging questions](docs/byproduct.png)](https://byproduct.io/)

A recycling symbol can survive a lot longer than the material. We follow everyday packaging past the bin, through sorting, resale, reprocessing and disposal.

- [Yogurt](https://byproduct.io/check/yogurt) separates the cup, sleeve and seal. [Liquid cartons](https://byproduct.io/check/carton) show the layers a paper mill has to separate.
- [Office paper](https://byproduct.io/materials/paper) shows the fiber lost for every 100 pounds collected. [Enzymatic PET](https://byproduct.io/materials/pet?route=enzymatic) shows how a process can save energy and produce more CO₂.
- [Fairless](https://byproduct.io/landfills?site=fairless) pairs radar and optical imagery. Try the same detector on [a construction site](https://byproduct.io/landfills?site=stadium).

Select the US, the EU or one of its 27 members. A national table can group several formats. Each measurement identifies its scope, and unreported values stay unknown. [Read the evidence](docs/SOURCES.md).

## Run locally

Use Node.js 24 and npm from the repository root.

```sh
npm ci
npm start
```

Open [the local app](http://localhost:5173/). The first start fetches an 89 MB pinned CLIP vision model and verifies its checksum. To supply it locally set `CLIP_DIR` to a directory containing `vision_model_quantized.onnx`. See [model details](research/vision/).

Try **Check a photo → Try a real barcode photo**. CLIP, OCR and barcode decoding run in the browser. The on-device models load only for a scan. The optional lookup sends the barcode digits through the Worker to Open Food Facts. No account or API key is needed. The site stores the selected market locally.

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

[wrangler.jsonc](wrangler.jsonc) configures a Cloudflare Worker with static assets on [byproduct.io](https://byproduct.io/). The Worker handles `/api/product/<GTIN>`. With deployment access to the project, `npm run deploy` runs tests and the build before publishing. Use a separate Worker name and domain for forks. Never commit credentials.

The [release script](scripts/deploy.ts) saves the last successful build under `.cache/published`. When its entry point matches the live site, it stages new hashed assets with the previous pages, waits for propagation and verifies the files byte for byte before switching pages. Previously opened tabs can request chunks from the last build. First deployments and machines without a matching snapshot use a single upload. `npm run cf:check` exercises the upload plan without publishing.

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
