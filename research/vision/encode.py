"""Generate CLIP prompt embeddings. Only the image encoder is needed in the browser."""

import json
from pathlib import Path
import sys
import numpy as np
from tokenizers import Tokenizer
import onnxruntime as rt

folder = Path(sys.argv[1])
encoder = rt.InferenceSession(str(folder / "text_model_quantized.onnx"))
tok = Tokenizer.from_file(str(folder / "tokenizer.json"))
prompts = json.loads(Path("research/vision/prompts.json").read_text())
vectors = {}


def unit(x):
    return x / np.linalg.norm(x)


for idx, labels in prompts.items():
    vectors[idx] = []
    for label in labels:
        embeddings = []
        for phrase in [
            f"a photo of {label}.",
            f"a close up photo of {label}.",
            f"{label} on a table.",
        ]:
            ids = tok.encode(phrase.lower()).ids
            assert ids[0] == 49406 and ids[-1] == 49407
            embeddings.append(
                unit(
                    encoder.run(None, {"input_ids": np.array([ids], dtype=np.int64)})[
                        0
                    ][0]
                )
            )
        v = unit(np.mean(embeddings, axis=0))
        vectors[idx].append(np.round(v * 32767).astype(int).tolist())
Path("public/static/labels.json").write_text(
    json.dumps(vectors, separators=(",", ":")) + "\n"
)
