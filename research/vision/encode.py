"""Generate CLIP prompt embeddings. Only the image encoder is needed in the browser."""

import json
import sys
from pathlib import Path

import numpy as np
import onnxruntime as rt
from tokenizers import Tokenizer

folder = Path(sys.argv[1])
encoder = rt.InferenceSession(str(folder / "text_model_quantized.onnx"))
tok = Tokenizer.from_file(str(folder / "tokenizer.json"))


def unit(x):
    return x / np.linalg.norm(x)


def embed(label):
    embeddings = []
    for phrase in [
        f"a photo of {label}.",
        f"a close up photo of {label}.",
        f"{label} on a table.",
    ]:
        ids = tok.encode(phrase.lower()).ids
        assert ids[0] == 49406 and ids[-1] == 49407
        vec = encoder.run(None, {"input_ids": np.array([ids], dtype=np.int64)})[0][0]
        embeddings.append(unit(vec))
    v = unit(np.mean(embeddings, axis=0))
    return np.round(v * 32767).astype(int).tolist()


for name, out in (("prompts", "labels"), ("materials", "surfaces"), ("forms", "forms")):
    prompts = json.loads(Path(f"research/vision/{name}.json").read_text())
    vectors = {
        key: [embed(label) for label in phrases] for key, phrases in prompts.items()
    }
    Path(f"public/static/{out}.json").write_text(
        json.dumps(vectors, separators=(",", ":")) + "\n"
    )
    print(f"{out}: {len(vectors)} classes")
