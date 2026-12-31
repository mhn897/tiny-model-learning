import mlx.core as mx
import mlx.nn as nn
import mlx.optimizers as optim
from mlx.utils import tree_flatten

from inspect_model import attention_map
from model import ANSWER, BOS, CONTEXT, EOS, MAX_NEW, PAD, SPECIAL, UNK, TinyLM, tokenize
from train import RATE, SEED, encode, loss


MAX_STEPS = 600


class InputError(ValueError):
    pass


class StepConflict(InputError):
    pass


class IncompleteUpdate(RuntimeError):
    pass


def pieces(text, name):
    if not isinstance(text, str) or not text.strip() or len(text) > 240:
        raise InputError(f"{name} needs 1 to 240 characters.")
    if any("\ud800" <= char <= "\udfff" or char == "\x00" for char in text):
        raise InputError(f"{name} contains an unreadable character. Try entering it again.")
    tokens = tokenize(text)
    if not 1 <= len(tokens) <= CONTEXT - MAX_NEW - 2:
        raise InputError(f"{name} needs 1 to 22 tokens. Punctuation counts too.")
    return tokens


def vocabulary(examples):
    if not isinstance(examples, list) or not 1 <= len(examples) <= 32:
        raise InputError("Add 1 to 32 fictional example pairs.")
    prompts, words = {}, set()
    for n, row in enumerate(examples, 1):
        if not isinstance(row, dict) or set(row) != {"prompt", "answer"}:
            raise InputError(f"Row {n} needs exactly one prompt and one answer.")
        prompt = tuple(pieces(row["prompt"], f"Row {n} prompt"))
        if prompt in prompts:
            raise InputError(f"Row {n} repeats the prompt in row {prompts[prompt]}. Give it a different prompt.")
        prompts[prompt] = n
        words.update(prompt)
        words.update(pieces(row["answer"], f"Row {n} answer"))
        if len(words) + len(SPECIAL) > 512:
            raise InputError(f"Row {n} exceeds the 512-token vocabulary. Use fewer different words.")
    return SPECIAL + sorted(words)


class Exercise:
    def __init__(self, examples, progress=None):
        self.vocab = vocabulary(examples)
        self.ids = {word: i for i, word in enumerate(self.vocab)}
        self.rows = encode(examples, self.vocab)
        if progress:
            progress("tokens", count=len(self.vocab))
        high, low = mx.random.state[0].tolist()
        try:
            mx.random.seed(SEED)
            self.model = TinyLM(len(self.vocab))
            self.history = [dict(step=0, loss=loss(self.model, self.rows).item())]
        finally:
            mx.random.seed((high << 32) | low)
        self.optimizer = optim.AdamW(learning_rate=RATE, bias_correction=True)
        if progress:
            progress("weights", step=0)

    @property
    def step(self):
        return len(self.history) - 1

    def probe(self):
        row = self.rows[0].tolist()
        boundary = row.index(ANSWER)
        target = row[boundary + 1]
        logits = self.model(self.rows[:1, :boundary + 1])[0, -1]
        values = mx.softmax(logits).tolist()
        guess = max(range(len(values)), key=values.__getitem__)
        return dict(target=self.vocab[target], guess=self.vocab[guess], probability=values[target])

    def snapshot(self):
        return dict(step=self.step, probe=self.probe(), embeddingRows=self.model.token.weight.tolist())

    def start(self):
        ids = [i for i in self.rows[0].tolist() if i != PAD]
        parameters = sum(p.size for _, p in tree_flatten(self.model.parameters()))
        return dict(loss=self.history[0]["loss"], parameters=parameters, vocab=self.vocab,
                    example=dict(tokens=[self.vocab[i] for i in ids], ids=ids), **self.snapshot())

    def _apply_update(self, gradients):
        try:
            self.optimizer.update(self.model, gradients)
            score = loss(self.model, self.rows)
            mx.eval(self.model.parameters(), self.optimizer.state, score)
            self.history.append(dict(step=self.step + 1, loss=score.item()))
        except Exception as exc:
            raise IncompleteUpdate from exc

    def train(self, steps, progress=None):
        if type(steps) is not int or not 1 <= steps <= 120:
            raise InputError("Choose a whole number of updates from 1 to 120.")
        if self.step + steps > MAX_STEPS:
            raise InputError(f"This model has {MAX_STEPS - self.step} updates left. Start a new model for more.")
        loss_and_grad = nn.value_and_grad(self.model, loss)
        for index in range(1, steps + 1):
            if progress:
                position = dict(step=self.step + 1, index=index, total=steps)
                progress("forward", **position)
            before, gradients = loss_and_grad(self.model, self.rows)
            if progress:
                progress("loss", loss=before.item(), **position)
            self._apply_update(gradients)
            if progress:
                progress("update", loss=self.history[-1]["loss"], **position)
        return dict(history=self.history.copy(), **self.snapshot())

    def correct(self, prompt, answer, step, progress=None):
        if type(step) is not int or not 0 <= step <= MAX_STEPS:
            raise InputError("Include the current model step.")
        if step != self.step:
            raise StepConflict("The model has changed. Ask again before correcting it.")
        if step == MAX_STEPS:
            raise InputError("This model has no updates left. Start a new model for more.")
        question = pieces(prompt, "Your question")
        correction = pieces(answer, "Your correction")
        for tokens in (question, correction):
            joined = "".join(tokens)
            if any(marker in joined for marker in SPECIAL):
                raise InputError("Leave model markers out of your question and correction.")
            if any(token not in self.ids for token in tokens):
                raise InputError("Use only words and punctuation from this model’s vocabulary.")
        row = encode([dict(prompt=prompt, answer=answer)], self.vocab)
        boundary = 1 + len(question)

        def answer_loss(model, row):
            logits = model(row[:, :-1])[:, boundary:]
            return nn.losses.cross_entropy(logits, row[:, boundary + 1:]).mean()

        position = dict(step=step + 1, index=1, total=1)
        if progress:
            progress("forward", **position)
        score, gradients = nn.value_and_grad(self.model, answer_loss)(self.model, row)
        before = score.item()
        if progress:
            progress("loss", loss=before, **position)
        self._apply_update(gradients)
        after = answer_loss(self.model, row).item()
        if progress:
            progress("update", loss=after, **position)
        return dict(history=self.history.copy(), feedback=dict(before=before, after=after), **self.snapshot())

    def predict(self, ids):
        x = self.model.token(mx.array([ids])) + self.model.position(mx.arange(len(ids)))
        maps = []
        for block in self.model.blocks:
            maps.append(attention_map(block, x)[:, -1, :])
            x = block(x)
        probabilities = mx.softmax(self.model.readout(self.model.norm(x))[0, -1])
        mx.eval(probabilities, maps)
        values = probabilities.tolist()
        best = sorted(range(len(values)), key=values.__getitem__, reverse=True)[:3]
        top = [dict(token=self.vocab[i], p=values[i]) for i in best]
        return dict(token=self.vocab[best[0]], id=best[0], top=top, attention=[a.tolist() for a in maps])

    def chat(self, prompt, progress=None):
        tokens = pieces(prompt, "Your question")
        unknown = list(dict.fromkeys(t for t in tokens if t not in self.ids))
        prefix = [BOS, *(self.ids.get(t, UNK) for t in tokens), ANSWER]
        ids = prefix.copy()
        words, steps = [], []
        if progress:
            progress("tokens", step=self.step, count=len(prefix))
        for index in range(1, MAX_NEW + 1):
            if progress:
                progress("forward", step=self.step, index=index)
            choice = self.predict(ids)
            steps.append(choice)
            ids.append(choice["id"])
            if progress:
                progress("token", step=self.step, index=index, token=choice["token"], top=choice["top"])
            if choice["id"] == EOS:
                break
            words.append(choice["token"])
        return dict(step=self.step, text=" ".join(words), tokens=[self.vocab[i] for i in prefix],
                    ids=prefix, unknown=unknown, steps=steps, vectors=self.model.token(mx.array(ids)).tolist())
