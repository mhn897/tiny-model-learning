import argparse
import json
import random
from pathlib import Path
from time import perf_counter

import mlx.core as mx
import mlx.nn as nn
import mlx.optimizers as optim
from mlx.utils import tree_flatten

from model import ANSWER, BOS, CONTEXT, EOS, HEADS, LAYERS, PAD, SPECIAL, WIDTH, Predictor, TinyLM, tokenize


SEED, BATCH, RATE = 42, 64, 0.003


def split_examples():
    notices = ["notice says", "sign says", "today we close at", "closing time is", "hours end at"]
    questions = ["when does the cafe close ?", "what time do you close ?",
                 "when is closing time ?", "when do you close ?"]
    cafe = [[dict(kind="cafe", prompt=f"{notice} {hour} pm . {question}",
                  answer=f"the cafe closes at {hour} pm .")]
            for hour in range(1, 13) for notice in notices for question in questions]
    votes = [[dict(kind="votes", prompt=f"option {color} has {count} of {total} votes . {task}",
                   answer=f"review {color} with {count} of {total} votes .")
              for task in ("summarize .", "give a summary .", "what is the result ?")]
             for color in ("blue", "green", "orange", "red", "purple", "yellow")
             for total in range(1, 6) for count in range(1, total + 1)]
    splits = {"train": [], "val": [], "test": []}
    rng = random.Random(SEED)
    for groups in (cafe, votes):
        rng.shuffle(groups)
        n = len(groups) // 10
        for name, subset in zip(splits, (groups[2*n:], groups[n:2*n], groups[:n])):
            splits[name].extend(example for group in subset for example in group)
    return splits


def encode(examples, vocab):
    ids = {token: i for i, token in enumerate(vocab)}
    rows = []
    for example in examples:
        prompt = [ids[t] for t in tokenize(example["prompt"])]
        answer = [ids[t] for t in tokenize(example["answer"])]
        rows.append([BOS, *prompt, ANSWER, *answer, EOS])
    longest = max(map(len, rows))
    return mx.array([row + [PAD] * (longest - len(row)) for row in rows])


def loss(model, rows):
    logits = model(rows[:, :-1])
    targets = rows[:, 1:]
    mask = targets != PAD
    costs = nn.losses.cross_entropy(logits, targets)
    return (costs * mask).sum() / mask.sum()


def evaluate(predictor, stage, examples):
    test = encode(examples, predictor.vocab)
    score = loss(predictor.models[stage], test).item()
    by_kind = {}
    for row in examples:
        result = predictor.generate(row["prompt"], stage=stage)
        counts = by_kind.setdefault(row["kind"], dict(correct=0, total=0))
        counts["total"] += 1
        if result["text"] == row["answer"] and result["steps"][-1]["token"] == "<eos>":
            counts["correct"] += 1
    return dict(loss=score, correct=sum(c["correct"] for c in by_kind.values()),
                total=len(examples), by_kind=by_kind)


def train(out, steps):
    out.mkdir(parents=True)
    splits = split_examples()
    for name, rows in splits.items():
        (out / f"{name}.jsonl").write_text("".join(json.dumps(row) + "\n" for row in rows))
    words = {w for row in splits["train"] for field in ("prompt", "answer") for w in tokenize(row[field])}
    vocab = SPECIAL + sorted(words)
    (out / "vocab.json").write_text(json.dumps(vocab, indent=2) + "\n")
    train_set = encode(splits["train"], vocab)
    validation = encode(splits["val"], vocab)
    mx.random.seed(SEED)
    model = TinyLM(len(vocab))
    model.save_weights(str(out / "random.safetensors"))
    parameters = sum(p.size for _, p in tree_flatten(model.parameters()))
    optimizer = optim.AdamW(learning_rate=RATE, bias_correction=True)
    loss_and_grad = nn.value_and_grad(model, loss)
    print(f"{parameters:,} parameters on {mx.default_device()}. Training on {len(train_set)} examples.")
    history = []
    start = perf_counter()
    for step in range(steps + 1):
        if step > 0:
            indices = mx.random.randint(0, len(train_set), shape=(BATCH,))
            _, gradients = loss_and_grad(model, train_set[indices])
            optimizer.update(model, gradients)
            mx.eval(model.parameters(), optimizer.state)
        if step % 30 == 0 or step == steps:
            train_loss = loss(model, train_set).item()
            val_loss = loss(model, validation).item()
            history.append(dict(step=step, train_loss=train_loss, val_loss=val_loss))
            print(f"Step {step:4}   training {train_loss:.4f}   validation {val_loss:.4f}", flush=True)
    seconds = round(perf_counter() - start, 3)
    model.save_weights(str(out / "trained.safetensors"))
    predictor = Predictor(out)
    before = evaluate(predictor, "random", splits["test"])
    after = evaluate(predictor, "trained", splits["test"])
    report = dict(parameters=parameters, layers=LAYERS, heads=HEADS, width=WIDTH, context=CONTEXT,
                  vocab=len(vocab), train_examples=len(train_set), val_examples=len(validation),
                  test_examples=len(splits["test"]), seconds=seconds, steps=steps, seed=SEED,
                  device=str(mx.default_device()), mlx=mx.__version__, batch=BATCH, learning_rate=RATE,
                  history=history, before=before, after=after)
    (out / "report.json").write_text(json.dumps(report, indent=2, allow_nan=False) + "\n")
    print(f"Training took {seconds}s. Test answers matched {before['correct']} → {after['correct']} of {after['total']}.")
    print(f"Saved both checkpoints and the report in {out}.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", type=Path, default=Path(__file__).parent / "runs/default")
    parser.add_argument("--steps", type=int, default=600)
    args = parser.parse_args()
    if args.steps < 1:
        parser.error("Choose at least one training step.")
    if args.out.exists():
        parser.error("Run already exists. Choose a new directory with --out.")
    train(args.out, args.steps)
