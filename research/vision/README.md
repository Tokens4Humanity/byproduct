# Reproduce the item matcher

The browser checks an item against three sets of text embeddings from the same CLIP model. Try the [scanner](https://byproduct.io/?scan=1) with the illustrated catalog, a real skyr barcode, or an unlisted pair of scissors. A photo can suggest a combination of materials even when the item has no catalog entry.

| Text prompts | Browser file | What they describe |
| --- | --- | --- |
| [prompts.json](prompts.json) | `/labels.json` | 44 illustrated items plus a rejection class |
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

[recognition.ts](../../public/src/recognition.ts) checks print, protective handling cues, the saved barcode and the ranking of catalog names against broader shapes. The nearest catalog name must clear both a minimum score and a margin over the next item. A stronger, incompatible shape can block that match. A known mark may describe a cap or a sleeve, so conflicting resins require review.

[inference.ts](../../public/src/inference.ts) separates clues from the printed label, an optional product lookup, shape, surface evidence and the user's edits. With no recognized family it looks for a clear surface or agreement across views. A close contest between different shapes can still suggest shared materials. A recognizable pair of scissors can suggest metal and plastic, but no degree of image similarity proves the plastic is PP. A user can correct the mix or select a specific code. The broad fallback can also abstain entirely.

[advice.ts](../../public/src/advice.ts) gives special handling priority over ordinary sorting. It only links components to comparisons with the appropriate inputs. For example, an unmarked metal part cannot borrow a beverage can's rate. A manual correction replaces the inferred part. The original photograph stays available for inspection during the check.

[Test the inference rules](../../tests/inference.test.ts) with simulated rankings and [exercise the real scanner](../../tests/browser.py) with the public photographs. Include unfamiliar objects, near ties, non-product images, mixed materials and failed reads. The thresholds are heuristics. The examples and prompts are development aids, so a successful check of these fixtures is not an accuracy estimate.
