# Reproduce the item matcher

The browser compares each image with groups of CLIP text vectors. This is a shortlist. A product category cannot identify a hidden layer. Users can inspect the print, correct the item, flag hazards and review a barcode result.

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

Edit [prompts.json](prompts.json) to add visual concepts. Each description is embedded three ways, averaged and normalized. Keep the unknown class. The scores are cosine similarities, not calibrated probabilities. Test unfamiliar objects and confusing lookalikes as well as examples that should work. Do not train or test on a person's submitted images without permission.

The [scan pipeline](../../public/src/scan.ts) also runs English and Polish OCR and reads EAN or UPC on the device. Only explicit lookup sends a validated code. The featured example has a saved match from four [Open Food Facts images](../../NOTICE). Everyday illustrations do not establish a product's construction.
