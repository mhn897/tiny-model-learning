import json
import re
from pathlib import Path

import mlx.core as mx
import mlx.nn as nn


CONTEXT, WIDTH, HEADS, LAYERS = 48, 64, 4, 2
MAX_NEW = 24
SPECIAL = ["<pad>", "<unk>", "<bos>", "<answer>", "<eos>"]
PAD, UNK, BOS, ANSWER, EOS = range(len(SPECIAL))


def tokenize(text):
    return re.findall(r"\w+|[^\w\s]", text.lower().replace("café", "cafe"))


class Block(nn.Module):
    def __init__(self):
        super().__init__()
        self.before_attention = nn.LayerNorm(WIDTH)
        self.attention = nn.MultiHeadAttention(WIDTH, HEADS)
        self.before_mlp = nn.LayerNorm(WIDTH)
        self.mlp = nn.Sequential(nn.Linear(WIDTH, 4 * WIDTH), nn.GELU(), nn.Linear(4 * WIDTH, WIDTH))

    def __call__(self, x):
        z = self.before_attention(x)
        x = x + self.attention(z, z, z, mask="causal")
        return x + self.mlp(self.before_mlp(x))


class TinyLM(nn.Module):
    def __init__(self, vocab_size):
        super().__init__()
        self.token = nn.Embedding(vocab_size, WIDTH)
        self.position = nn.Embedding(CONTEXT, WIDTH)
        self.blocks = [Block() for _ in range(LAYERS)]
        self.norm = nn.LayerNorm(WIDTH)
        self.readout = nn.Linear(WIDTH, vocab_size, bias=False)

    def __call__(self, ids):
        x = self.token(ids) + self.position(mx.arange(ids.shape[1]))
        for block in self.blocks:
            x = block(x)
        return self.readout(self.norm(x))


class Predictor:
    def __init__(self, run_dir):
        run_dir = Path(run_dir)
        self.vocab = json.loads((run_dir / "vocab.json").read_text())
        self.ids = {word: i for i, word in enumerate(self.vocab)}
        self.models = {}
        for stage in ("random", "trained"):
            model = TinyLM(len(self.vocab))
            model.load_weights(str(run_dir / f"{stage}.safetensors"))
            model.eval()
            mx.eval(model.parameters())
            self.models[stage] = model

    def generate(self, prompt, *, stage="trained", temperature=0.0):
        if stage not in self.models or not 0 <= temperature <= 1.5:
            raise ValueError("Choose random or trained and a temperature from 0 to 1.5.")
        tokens = tokenize(prompt)
        limit = CONTEXT - MAX_NEW - 2
        if not 1 <= len(tokens) <= limit:
            raise ValueError(f"Use between 1 and {limit} prompt tokens.")
        unknown = list(dict.fromkeys(t for t in tokens if t not in self.ids))
        ids = [BOS, *(self.ids.get(t, UNK) for t in tokens), ANSWER]
        steps, words = [], []
        for _ in range(MAX_NEW):
            logits = self.models[stage](mx.array([ids]))[0, -1]
            scaled = logits / max(temperature, 1e-6) if temperature else logits
            probabilities = mx.softmax(scaled).tolist()
            best = sorted(range(len(self.vocab)), key=probabilities.__getitem__, reverse=True)[:3]
            index = mx.random.categorical(scaled).item() if temperature else best[0]
            top = [dict(token=self.vocab[i], p=probabilities[i]) for i in best]
            steps.append(dict(token=self.vocab[index], top=top))
            if index == EOS:
                break
            ids.append(index)
            words.append(self.vocab[index])
        return dict(text=" ".join(words), tokens=tokens, unknown=unknown, steps=steps)
