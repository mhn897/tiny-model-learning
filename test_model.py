import unittest
from pathlib import Path

import mlx.core as mx

from model import PAD, SPECIAL, Predictor, TinyLM, tokenize
from train import evaluate, loss, split_examples


class TrainingTests(unittest.TestCase):
    def test_no_future_tokens_or_padding_affect_earlier_predictions(self):
        model = TinyLM(12)
        x = mx.array([[2, 5, 6, 7, 4], [2, 5, 6, 8, 4]])
        logits = model(x)
        self.assertTrue(mx.allclose(logits[0, :3], logits[1, :3], atol=1e-5).item())
        self.assertFalse(mx.allclose(logits[0, 3], logits[1, 3]).item())
        padded = mx.pad(x, ((0, 0), (0, 2)), constant_values=PAD)
        self.assertAlmostEqual(loss(model, x).item(), loss(model, padded).item(), places=5)

    def test_new_prompts_and_vote_combinations_use_known_words(self):
        splits = split_examples()
        train_words = {w for row in splits["train"] for key in ("prompt", "answer") for w in tokenize(row[key])}
        seen = set()
        for rows in splits.values():
            groups = set()
            for row in rows:
                words = tokenize(row["prompt"])
                self.assertTrue(set(words + tokenize(row["answer"])) <= train_words)
                groups.add(row["answer"] if row["kind"] == "votes" else row["prompt"])
            self.assertTrue(seen.isdisjoint(groups))
            seen.update(groups)


RUN = Path(__file__).parent / "runs/default"


@unittest.skipUnless((RUN / "report.json").exists(), "Train the default run first.")
class CheckpointTests(unittest.TestCase):
    def test_reloaded_checkpoints_match_report(self):
        import json
        predictor = Predictor(RUN)
        report = json.loads((RUN / "report.json").read_text())
        self.assertEqual(predictor.vocab[:len(SPECIAL)], SPECIAL)
        for stage, key in (("random", "before"), ("trained", "after")):
            actual = evaluate(predictor, stage, split_examples()["test"])
            self.assertAlmostEqual(actual["loss"], report[key]["loss"], places=5)
            self.assertEqual(actual["by_kind"], report[key]["by_kind"])
        self.assertLess(report["after"]["loss"], report["before"]["loss"])
        self.assertGreater(report["after"]["correct"], report["before"]["correct"])

    def test_unknown_and_long_input(self):
        predictor = Predictor(RUN)
        result = predictor.generate("Café on mars ?")
        self.assertIn("mars", result["unknown"])
        self.assertNotIn("cafe", result["unknown"])
        self.assertLessEqual(len(result["steps"]), 24)
        for text in ("", "word " * 23):
            with self.assertRaises(ValueError):
                predictor.generate(text)
