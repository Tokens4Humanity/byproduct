# From a photo to a verdict

[Check a photo](https://byproduct.io/?scan=1). Both modes identify the item and infer its usual construction, including hidden layers. The first screen shows the verdict. **Edit materials** reruns the comparison locally. **Correct scan** changes the product. A correction never needs a second upload.

## Gemini on the Worker

The [browser](../../public/src/scan.ts) decodes ordinary photos and HEIC, then sends a JPEG up to 1,800 pixels on its longest side and 1,500 KiB. It removes camera metadata and any fresh EXIF, Photoshop or comment segments added by the canvas encoder. Visible text and faces in the frame are still part of the image.

[POST /api/scan](../../public/scan-api.ts) accepts same-origin requests. [The extraction prompt and schema](../../public/gemini.ts) ask Google Gemini 3.5 Flash Lite via OpenRouter for a product, its packaging, relevant print and components for unlisted products. Gemini 3.8 Flash can retry once. The request requires zero data retention routing and denies data collection. The Worker does not persist images, readings or raw responses. The app supplies all handling advice, figures and verdicts from its own data.

Use the Worker secret `OPENROUTER_API_KEY` and the [bindings](../../wrangler.jsonc). The scanner allows ten requests per minute per IP at a Cloudflare location. One SQLite Durable Object stores only an aggregate day and call count, capped at 1,000 model calls per UTC day including retries. The scanner can fall back to the device if authentication, quota or a provider fails. Test without a key using [the Worker tests](../../tests/scanner.test.ts) and the deterministic Gemini fixture in [the browser suite](../../tests/browser.py). Do not use personal images in public fixtures.

## On-device recognition

The browser checks an item against three sets of text embeddings from the same CLIP model. Try the [scanner](https://byproduct.io/?scan=1) with the illustrated catalog, a real skyr barcode, or an unlisted pair of scissors. A photo can suggest a combination of materials even when the item has no catalog entry.

| Text prompts | Browser file | What they describe |
| --- | --- | --- |
| [prompts.json](prompts.json) | `/labels.json` | 46 illustrated items plus a rejection class |
| [forms.json](forms.json) | `/forms.json` | 68 visual hypotheses including mixed objects and non-product views |
| [materials.json](materials.json) | `/surfaces.json` | 15 surface and component classes including an unclear view |

## Reproduce the embeddings

For the model pinned in [the asset script](../../scripts/models.mjs), fetch `tokenizer.json` and `onnx/text_model_quantized.onnx` from [the exact revision](https://huggingface.co/Xenova/clip-vit-base-patch32/tree/6b7c523703ae26e39be4b03774966f8571c7f523). Save them by basename in `.cache/clip`. The optional image model in that folder is `vision_model_quantized.onnx`.

| File | SHA-256 |
| --- | --- |
| tokenizer.json | `f7f3b7af117d467b58374797691a6438d3e6b9e9cef800dfd5dced7f697a90cd` |
| text_model_quantized.onnx | `73baab855d406190da9faa498cfedf65f15cf309f4cc7385b7b032e6d08e5c3a` |
| vision_model_quantized.onnx | `583fd1110a514667812fee7d684952aaf82a99b959760c8d7dca7e0ab9839299` |

With Python 3.12 at the repository root run these commands.

```sh
python3 -m pip install -r research/requirements.txt
python3 research/vision/encode.py .cache/clip
npm test
```

Edit the relevant prompt file to add a visual concept. Each description is embedded three ways, averaged and normalized. Keep the unknown class. A cosine score only ranks prompts. It has no calibrated probability interpretation. Test unfamiliar objects and confusing lookalikes as well as examples that should work. Do not train or test on a person's submitted images without permission.

The [scan pipeline](../../public/src/scan.ts) also runs English and Polish OCR and reads EAN or UPC on the device. Only explicit lookup sends a validated code. The featured example has a saved match from four [Open Food Facts images](../../NOTICE). Everyday illustrations do not establish a product's construction.

## Decision and correction

[scan.ts](../../public/src/scan.ts) rejects nearly featureless images, normalizes the full frame and samples square regions toward opposite ends of the long axis. It sends pixel arrays to [a local worker](../../public/src/vision.worker.ts) that reuses the same model for all views. The extra regions are omitted for very small images. The worker can keep the intact whole-image result if a crop fails.

[recognition.ts](../../public/src/recognition.ts) checks print, protective handling cues, the saved barcode and the ranking of catalog names against broader shapes. The nearest catalog name must clear both a minimum score and a margin over the next item. A stronger, incompatible shape can block that match. A material mark may describe a cap or a sleeve. The first result uses the best available context and can be edited.

[inference.ts](../../public/src/inference.ts) separates clues from the printed label, an optional product lookup, shape, surface evidence and the user's edits. With no recognized family it looks for a clear surface or agreement across views. A close contest between different shapes can still suggest shared materials. A recognizable pair of scissors can suggest metal and plastic, but no degree of image similarity proves the plastic is PP. A user can correct the mix or select a specific code. The broad fallback can also abstain entirely.

Kitchen rolls illustrate the distinction. The photo can identify a foil sheet, foil tray, yogurt seal or food wrap. The food wrap gets its mixed-bin verdict immediately, even when only “Plastic film” is visible. A resin mark comes first. The [manufacturer records](../../docs/SOURCES.md#loose-foil-and-food-wrap) distinguish Japanese Saran Wrap (PVDC) from US Cling Plus (LDPE). Selecting a resin replaces the generic film label and keeps the household verdict.

[advice.ts](../../public/src/advice.ts) gives special handling priority over ordinary sorting. It only links components to comparisons with the appropriate inputs. For example, an unmarked metal part cannot borrow a beverage can's rate. A manual correction replaces the inferred part. The original photograph stays available for inspection during the check.

## Kitchen wrap photo checks

To reproduce the manual checks, open the original images from Wikimedia Commons and try each with both photo modes. The files are linked here under their original credits and licenses.

- Household aluminum foil in a [box](https://commons.wikimedia.org/wiki/File:Aluminumfoil.jpg), as a [flat sheet](https://commons.wikimedia.org/wiki/File:Aluminium_cooking_foil.jpg) and as a [crumpled ball](https://commons.wikimedia.org/wiki/File:Aluminium-foil.jpg).
- Food film in an [Asahi Kasei dispenser](https://commons.wikimedia.org/wiki/File:Saran_Wrap_02.JPG) and on a [roll](https://commons.wikimedia.org/wiki/File:DDR_Frischhaltefolie_%28Ansicht_2%29.jpg).
- [Wrapped sandwich](https://commons.wikimedia.org/wiki/File:Sandwiches_wrapped_in_plastic_wrap.jpg). The focal object is ambiguous. In our check, Gemini identified food and film together. The on-device scan identified the wrap. Both kept the film out of mixed recycling.

We used these photos to refine the visual prompts. Repeating them checks for regressions and does not estimate accuracy on new products.

[Test the inference rules](../../tests/inference.test.ts) with simulated rankings and [exercise the real scanner](../../tests/browser.py) with the public photographs. Include unfamiliar objects, near ties, non-product images, mixed materials and failed reads. The thresholds are heuristics. The examples and prompts are development aids, so a successful check of these fixtures is not an accuracy estimate.
