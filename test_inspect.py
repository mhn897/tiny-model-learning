import json
import math
import unittest
from pathlib import Path

import mlx.core as mx

from inspect_model import practice, trace
from model import Predictor
from train import split_examples


RUN = Path(__file__).parent / "runs/default"


@unittest.skipUnless((RUN / "report.json").exists(), "Train the default run first.")
class InspectionTests(unittest.TestCase):
    def test_real_attention_reconstructs_the_native_layer(self):
        predictor = Predictor(RUN)
        for stage, hour in (("random", 1), ("trained", 12)):
            result = trace(predictor, hour, stage)
            json.dumps(result, allow_nan=False)
            model = predictor.models[stage]
            ids = mx.array([result["ids"]])
            self.assertEqual(result["tokens"][3], str(hour))
            self.assertEqual(result["tokens"][-4:], ["the", "cafe", "closes", "at"])
            self.assertEqual(result["embeddings"], model.token(ids)[0].tolist())
            self.assertEqual(result["positions"], model.position(mx.arange(17)).tolist())
            x = (mx.array(result["embeddings"]) + mx.array(result["positions"]))[None]
            for i, block in enumerate(model.blocks):
                a = mx.array(result["attention"][i])
                self.assertEqual(a.shape, (4, 17, 17))
                self.assertTrue(mx.allclose(a.sum(-1), mx.ones((4, 17))).item())
                self.assertEqual(mx.triu(a, k=1).max().item(), 0)
                attn = block.attention
                z = block.before_attention(x)
                values = attn.value_proj(z).reshape(17, 4, 16).transpose(1, 0, 2)
                joined = (a @ values).transpose(1, 0, 2).reshape(1, 17, 64)
                reference = attn(z, z, z, mask="causal")
                self.assertTrue(mx.allclose(attn.out_proj(joined), reference, atol=1e-5).item())
                x = block(x)
            p = mx.softmax(model(ids)[0, -1]).tolist()
            self.assertEqual(result["target_p"], p[predictor.ids[str(hour)]])
            self.assertEqual([item["p"] for item in result["top"]], sorted(p, reverse=True)[:5])
            self.assertEqual(result["generated"], predictor.generate(result["prompt"], stage=stage)["text"])

    def test_retraining_replays_checkpoints_without_changing_sampling(self):
        predictor = Predictor(RUN)
        baseline = trace(predictor, 8, "trained")
        key = mx.random.state[0].tolist()
        run = practice(30)
        json.dumps(run, allow_nan=False)
        self.assertEqual(key, mx.random.state[0].tolist())
        self.assertEqual(baseline, trace(predictor, 8, "trained"))
        for row in practice(1)["history"]:
            for field in ("train_loss", "val_loss", "p"):
                self.assertAlmostEqual(run["history"][row["step"]][field], row[field], places=5)
        self.assertEqual([row["step"] for row in run["history"]], list(range(31)))
        reports = json.loads((RUN / "report.json").read_text())["history"]
        for row in reports[:2]:
            for field in ("train_loss", "val_loss"):
                self.assertAlmostEqual(run["history"][row["step"]][field], row[field], places=5)
        self.assertAlmostEqual(run["history"][0]["p"], trace(predictor, 8, "random")["target_p"], places=6)
        tokens = run["example"]["tokens"]
        self.assertEqual(tokens, [predictor.vocab[i] for i in run["example"]["ids"]])
        self.assertEqual(tokens[-1], "<eos>")
        update = run["first_update"]
        position = tokens.index("<answer>")
        self.assertEqual([update["input_token"], update["target_token"]], tokens[position:position+2])
        target = run["example"]["ids"][position + 1]
        random_model = predictor.models["random"]
        start = mx.array([run["example"]["ids"][:position + 1]])
        probability = mx.softmax(random_model(start)[0, -1])[target].item()
        self.assertAlmostEqual(update["probability"], probability, places=6)
        self.assertAlmostEqual(update["penalty"], -math.log(probability), places=5)
        initial = random_model.readout.weight[target, update["dimension"]].item()
        self.assertAlmostEqual(update["weight_before"], initial)
        self.assertLess((update["weight_after"] - initial) * update["gradient"], 0)
        prompt = " ".join(tokens[1:tokens.index("<answer>")])
        self.assertIn(prompt, {row["prompt"] for row in split_examples()["train"]})
        self.assertNotIn(baseline["prompt"], {row["prompt"] for row in split_examples()["train"]})
