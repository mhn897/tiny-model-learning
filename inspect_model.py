import math

import mlx.core as mx
import mlx.nn as nn
import mlx.optimizers as optim

from model import ANSWER, PAD, SPECIAL, Predictor, TinyLM, tokenize
from train import BATCH, RATE, SEED, encode, loss, split_examples


def hour_prefix(ids, hour):
    prompt = f"notice says {hour} pm . when does the cafe close ?"
    tokens = ["<bos>", *tokenize(prompt), "<answer>", "the", "cafe", "closes", "at"]
    return prompt, tokens, [ids[t] for t in tokens]


def attention_map(block, x):
    z = block.before_attention(x)
    attn = block.attention
    q = attn.query_proj(z).reshape(1, z.shape[1], attn.num_heads, -1).transpose(0, 2, 1, 3)
    k = attn.key_proj(z).reshape(1, z.shape[1], attn.num_heads, -1).transpose(0, 2, 1, 3)
    scores = (q @ k.swapaxes(-2, -1)) / math.sqrt(q.shape[-1])
    mask = nn.MultiHeadAttention.create_additive_causal_mask(z.shape[1])
    return mx.softmax(scores + mask, axis=-1)[0]


def trace(predictor, hour, stage):
    if type(hour) is not int or not 1 <= hour <= 12 or stage not in ("random", "trained"):
        raise ValueError("Use an hour from 1 to 12 and a random or trained checkpoint.")
    prompt, tokens, ids = hour_prefix(predictor.ids, hour)
    model = predictor.models[stage]
    inputs = mx.array([ids])
    embeddings = model.token(inputs)[0]
    positions = model.position(mx.arange(len(ids)))
    x = (embeddings + positions)[None]
    attention = []
    for block in model.blocks:
        attention.append(attention_map(block, x).tolist())
        x = block(x)
    probabilities = mx.softmax(model(inputs)[0, -1]).tolist()
    best = sorted(range(len(probabilities)), key=probabilities.__getitem__, reverse=True)[:5]
    top = [dict(token=predictor.vocab[i], p=probabilities[i]) for i in best]
    return dict(tokens=tokens, ids=ids, embeddings=embeddings.tolist(), positions=positions.tolist(),
                attention=attention, top=top, target_p=probabilities[predictor.ids[str(hour)]],
                generated=predictor.generate(prompt, stage=stage)["text"], prompt=prompt)


class PracticePredictor(Predictor):
    def __init__(self, examples):
        words = {w for row in examples for field in ("prompt", "answer") for w in tokenize(row[field])}
        self.vocab = SPECIAL + sorted(words)
        self.ids = {word: i for i, word in enumerate(self.vocab)}
        self.models = {"trained": TinyLM(len(self.vocab))}


def practice(steps):
    if type(steps) is not int or not 1 <= steps <= 120:
        raise ValueError("Choose 1 to 120 updates.")
    high, low = mx.random.state[0].tolist()
    try:
        mx.random.seed(SEED)
        return train_in_memory(steps)
    finally:
        mx.random.seed((high << 32) | low)


def train_in_memory(steps):
    splits = split_examples()
    predictor = PracticePredictor(splits["train"])
    model = predictor.models["trained"]
    training = encode(splits["train"], predictor.vocab)
    validation = encode(splits["val"], predictor.vocab)
    prompt, _, prefix = hour_prefix(predictor.ids, 8)
    probe = mx.array([prefix])
    optimizer = optim.AdamW(learning_rate=RATE, bias_correction=True)
    loss_and_grad = nn.value_and_grad(model, loss)
    history = []
    for step in range(steps + 1):
        if step:
            indices = mx.random.randint(0, len(training), shape=(BATCH,))
            batch = training[indices]
            if step == 1:
                ids = [i for i in batch[0].tolist() if i != PAD]
                example = dict(tokens=[predictor.vocab[i] for i in ids], ids=ids)
            _, gradients = loss_and_grad(model, batch)
            if step == 1:
                position = ids.index(ANSWER)
                target = ids[position + 1]
                logits = model(batch[:, :-1])[0, position]
                probability = mx.softmax(logits)[target].item()
                row = gradients["readout"]["weight"][target]
                dimension = mx.argmax(mx.abs(row)).item()
                first_update = dict(input_token=predictor.vocab[ids[position]], target_token=predictor.vocab[target],
                                    probability=probability, penalty=-math.log(probability), dimension=dimension,
                                    weight_before=model.readout.weight[target, dimension].item(),
                                    gradient=row[dimension].item())
            optimizer.update(model, gradients)
            if step == 1:
                first_update["weight_after"] = model.readout.weight[target, dimension].item()
        train_loss = loss(model, training)
        val_loss = loss(model, validation)
        p = mx.softmax(model(probe)[0, -1])[predictor.ids["8"]]
        mx.eval(model.parameters(), optimizer.state, train_loss, val_loss, p)
        history.append(dict(step=step, train_loss=train_loss.item(), val_loss=val_loss.item(), p=p.item()))
    return dict(history=history, example=example, first_update=first_update,
                generated=predictor.generate(prompt)["text"])
