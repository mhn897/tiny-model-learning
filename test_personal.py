import json
import unittest
from contextlib import closing
from http.client import HTTPConnection
from math import log
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Event, Thread
from types import SimpleNamespace
from unittest.mock import Mock, patch

import mlx.core as mx

import serve
from model import ANSWER, BOS, EOS, PAD, SPECIAL, UNK, Predictor
from personal import Exercise, InputError


EXAMPLES = [dict(prompt="Where is Nori?", answer="at home"),
            dict(prompt="Where is Lumi?", answer="in orbit")]
RUN = serve.LAB / "runs/default"


class ProbeTests(unittest.TestCase):
    def test_snapshot_keeps_token_id_order_and_the_original_rows(self):
        model = Mock()
        model.token.weight.tolist.side_effect = [[[.1, .2], [.3, .4]], [[.1, .2], [.5, .6]]]
        exercise = SimpleNamespace(step=0, model=model, probe=lambda: {})
        initial = Exercise.snapshot(exercise)
        exercise.step = 1
        current = Exercise.snapshot(exercise)
        self.assertEqual(initial["embeddingRows"][1], [.3, .4])
        self.assertEqual(current["embeddingRows"][1], [.5, .6])
        self.assertEqual(current["step"], 1)

    def test_probe_scores_first_target_outside_top_three_without_seeing_answer(self):
        rows = mx.array([[BOS, 5, 6, ANSWER, 7, EOS, PAD], [BOS, 6, ANSWER, 5, 6, 7, EOS]])
        logits = mx.log(mx.array([[[.02, .03, .01, .02, .22, .36, .30, .04]]]))
        model = Mock(return_value=logits)
        exercise = SimpleNamespace(rows=rows, vocab=SPECIAL + ["where", "nori", "home"], model=model)
        probe = Exercise.probe(exercise)
        model.assert_called_once()
        self.assertEqual(model.call_args.args[0].tolist(), [[BOS, 5, 6, ANSWER]])
        self.assertEqual(probe["target"], "home")
        self.assertEqual(probe["guess"], "where")
        self.assertAlmostEqual(probe["probability"], .04)


class PersonalTests(unittest.TestCase):
    def setUp(self):
        directory = TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.folder = Path(directory.name)
        self.server = serve.LabServer(0, self.folder)
        self.addCleanup(self.server.server_close)
        Thread(target=self.server.serve_forever, args=(0.05,), daemon=True).start()
        self.addCleanup(self.server.shutdown)

    def test_exploration_is_available_without_a_model(self):
        with closing(HTTPConnection(*self.server.server_address, timeout=5)) as client:
            client.request("GET", "/new")
            page = client.getresponse().read().decode()
            for path in ("vectors.js", "inference.js", "feedback.js"):
                self.assertIn(f'<script src="/{path}"></script>', page)
                client.request("GET", "/" + path)
                response = client.getresponse()
                self.assertEqual(response.status, 200)
                self.assertIn("text/javascript", response.getheader("Content-Type"))
                self.assertTrue(response.read())
        self.assertEqual(self.server.sessions, {})

    def post(self, body, status=200, origin=True, live=False):
        headers = {"Content-Type": "application/json"}
        if origin:
            headers["Origin"] = f"http://127.0.0.1:{self.server.server_port}" if origin is True else origin
        with closing(HTTPConnection(*self.server.server_address, timeout=20)) as client:
            path = "/api/personal/live" if live else "/api/personal"
            client.request("POST", path, json.dumps(body) if isinstance(body, dict) else body, headers)
            response = client.getresponse()
            self.assertEqual(status, response.status)
            self.assertEqual(response.getheader("Cache-Control"), "no-store")
            self.assertIsNone(response.getheader("Set-Cookie"))
            if live and status == 200:
                self.assertEqual(response.getheader("Content-Type"), "application/x-ndjson")
                self.assertEqual(response.getheader("Connection"), "close")
                return [json.loads(line) for line in response]
            result = json.loads(response.read())
            if status != 200:
                self.assertEqual(set(result), {"error"})
                self.assertNotIn("private", result["error"])
            return result

    @patch("personal.Exercise")
    @patch("serve.sleep")
    def test_live_flushes_before_work_and_keeps_one_session(self, delay, factory):
        release = Event()
        delay.side_effect = lambda seconds: release.wait(3)
        model = Mock()
        model.start.return_value = dict(step=0)

        def build(examples, progress):
            progress("tokens", count=14)
            progress("weights", step=0)
            return model

        factory.side_effect = build
        headers = {"Content-Type": "application/json", "Origin": f"http://127.0.0.1:{self.server.server_port}"}
        with closing(HTTPConnection(*self.server.server_address, timeout=5)) as client:
            body = dict(action="start", examples=EXAMPLES, slow=True)
            client.request("POST", "/api/personal/live", json.dumps(body), headers)
            response = client.getresponse()
            try:
                self.assertEqual(json.loads(response.readline()), dict(action="start", phase="server"))
                factory.assert_not_called()
            finally:
                release.set()
            events = [json.loads(line) for line in response]
        self.assertEqual([e["phase"] for e in events], ["tokens", "weights", "reply"])
        self.assertEqual([call.args[0] for call in delay.call_args_list], [.15, .4, .4])
        key = events[-1]["result"]["session"]

        def update(steps, progress):
            for phase in ("forward", "loss", "update"):
                progress(phase, step=1, index=1, total=steps)
            return dict(step=1)

        model.train.side_effect = update
        events = self.post(dict(action="train", session=key, steps=1, slow=True), live=True)
        self.assertEqual([e["phase"] for e in events], ["server", "forward", "loss", "update", "reply"])
        self.assertEqual(events[-1]["result"], dict(step=1))
        self.assertEqual([c.args[0] for c in delay.call_args_list[-4:]], [.15, .6, .6, .6])
        model.train.assert_called_once()

        def reply(prompt, progress):
            progress("tokens", count=4, step=1)
            progress("forward", step=1, index=1)
            progress("token", token="home", top=[dict(token="home", p=.9)], step=1, index=1)
            return dict(text="home")

        model.chat.side_effect = reply
        events = self.post(dict(action="chat", session=key, prompt="Where?"), live=True)
        self.assertEqual([e["phase"] for e in events], ["server", "tokens", "forward", "token", "reply"])
        self.assertEqual(events[-2]["top"][0]["token"], events[-1]["result"]["text"])
        model.chat.side_effect = InputError("Use a shorter question.")
        events = self.post(dict(action="chat", session=key, prompt="private"), live=True)
        self.assertEqual(events[-1], dict(action="chat", phase="error", status=400, error="Use a shorter question."))
        self.assertEqual(delay.call_count, 7)
        self.assertEqual(self.post(dict(action="reset", session=key)), {"ok": True})

    @patch("personal.Exercise")
    def test_live_rejects_unsafe_requests_and_releases_lock_on_disconnect(self, factory):
        start = dict(action="start", examples=EXAMPLES)
        self.post(start, 403, origin=False, live=True)
        self.post(start, 403, origin="http://elsewhere.invalid", live=True)
        self.post(" " * 65537, 413, live=True)
        self.post(dict(start, slow=1), 400, live=True)
        self.post(dict(start, slow=True), 400)
        self.post(dict(action="reset", session="private"), 400, live=True)
        self.post(dict(action="chat", session="private", prompt="private"), 410, live=True)
        with self.server.lock:
            self.post(start, 429, live=True)
        with self.assertRaises(BrokenPipeError):
            self.server.personal(start, progress=Mock(side_effect=BrokenPipeError()))
        factory.assert_not_called()
        self.assertFalse(self.server.lock.locked())

    def correction_fixture(self):
        exercise = object.__new__(Exercise)
        exercise.vocab = SPECIAL + ["where", "nori", "at", "home", "<", ">", "eos"]
        exercise.ids = {word: i for i, word in enumerate(exercise.vocab)}
        exercise.rows = mx.array([[BOS, 5, ANSWER, 6, EOS]])
        exercise.history = [dict(step=0, loss=3)]
        exercise.model = Mock()
        exercise.model.parameters.return_value = {}
        exercise.model.token.weight.tolist.return_value = [[0.1]]
        exercise.probe = Mock(return_value={"guess": "nori"})
        exercise.optimizer = Mock(state={})
        self.server.sessions["local"] = serve.monotonic(), exercise
        body = dict(action="correct", session="local", prompt="Where Nori", answer="at home", step=0)
        return exercise, body

    @patch("serve.sleep")
    @patch("personal.loss", return_value=mx.array(2.75))
    @patch("personal.nn.value_and_grad")
    def test_correction_scores_only_answer_and_stop_and_keeps_dataset(self, gradient, baseline, delay):
        exercise, body = self.correction_fixture()
        width = len(exercise.vocab)

        prefixes = []
        probabilities = iter([[.5, .25, .125], [.5, .5, .5]])

        def logits(inputs):
            prefixes.append(inputs.tolist())
            rows = [[1 / width] * width] * 3
            for target, p in zip([7, 8, EOS], next(probabilities)):
                row = [(1 - p) / (width - 1)] * width
                row[target] = p
                rows.append(row)
            return mx.log(mx.array([rows]))

        exercise.model.side_effect = logits
        gradients = object()
        gradient.side_effect = lambda model, fn: lambda m, row: (fn(m, row), gradients)
        events = self.post(dict(body, slow=True), live=True)
        self.assertEqual([e["phase"] for e in events], ["server", "forward", "loss", "update", "reply"])
        for event in events[1:4]:
            self.assertEqual((event["action"], event["step"], event["index"], event["total"]), ("correct", 1, 1, 1))
        self.assertEqual([c.args[0] for c in delay.call_args_list], [.15, .6, .6, .6])
        result = events[-1]["result"]
        self.assertEqual(result["feedback"], dict(before=events[2]["loss"], after=events[3]["loss"]))
        self.assertAlmostEqual(result["feedback"]["before"], log(4), places=5)
        self.assertAlmostEqual(result["feedback"]["after"], log(2), places=5)
        self.assertEqual(result["history"], [dict(step=0, loss=3), dict(step=1, loss=2.75)])
        self.assertEqual(result["step"], 1)
        self.assertEqual(result["embeddingRows"], [[.1]])
        self.assertEqual(result["probe"], {"guess": "nori"})
        self.assertIs(self.server.sessions["local"][1], exercise)
        self.assertEqual(prefixes, [[[BOS, 5, 6, ANSWER, 7, 8]]] * 2)
        baseline.assert_called_once_with(exercise.model, exercise.rows)
        self.assertEqual(exercise.rows.tolist(), [[BOS, 5, ANSWER, 6, EOS]])
        self.post(body, 409)
        exercise.optimizer.update.assert_called_once_with(exercise.model, gradients)

    @patch("personal.nn.value_and_grad")
    def test_correction_rejects_invalid_or_stale_requests_before_updating(self, gradient):
        exercise, body = self.correction_fixture()
        self.post(body, 403, origin="http://elsewhere.invalid", live=True)
        self.post(dict(body, session="expired"), 410, live=True)
        self.post(dict(body, steps=2), 400, live=True)
        self.post(dict(body, slow=1), 400, live=True)
        for field in ("prompt", "answer"):
            for value in ("private", "", ["home"], "at " * 23, " " * 240 + "at", "<EOS>", "\x00", "\ud800"):
                self.post({**body, field: value}, 400)
        for step in (False, 0.0, -1, "0"):
            self.post(dict(body, step=step), 400)
        self.assertEqual(self.post(dict(body, step=1), live=True)[-1]["status"], 409)
        self.assertEqual(exercise.step, 0)
        exercise.history *= 601
        self.post(dict(body, step=600), 400)
        gradient.assert_not_called()
        exercise.optimizer.update.assert_not_called()

    @patch("personal.loss", return_value=mx.array(2.75))
    @patch("personal.nn.value_and_grad")
    def test_correction_disconnect_cannot_apply_the_same_step_twice(self, gradient, baseline):
        exercise, body = self.correction_fixture()
        exercise.model.return_value = mx.zeros((1, 6, len(exercise.vocab)))
        gradient.return_value.return_value = mx.array(1.), object()
        for stop in ("loss", "update"):
            def disconnect(phase, **fields):
                if phase == stop:
                    raise BrokenPipeError
            with self.assertRaises(BrokenPipeError):
                self.server.personal(body, progress=disconnect)
            self.assertFalse(self.server.lock.locked())
            self.assertEqual(exercise.step, 0 if stop == "loss" else 1)
        self.post(body, 409)
        exercise.optimizer.update.assert_called_once()

    @patch("personal.loss", side_effect=RuntimeError("scoring failed"))
    @patch("personal.nn.value_and_grad")
    def test_unrecorded_final_update_expires_session_before_retry(self, gradient, score):
        gradient.return_value.return_value = mx.array(1.), object()
        for action in ("correct", "train"):
            with self.subTest(action=action):
                exercise, body = self.correction_fixture()
                exercise.history = [dict(step=i, loss=3) for i in range(600)]
                if action == "correct":
                    body["step"] = 599
                else:
                    body = dict(action="train", session="local", steps=1)
                    exercise.optimizer.update.side_effect = RuntimeError("partial update")
                self.post(body, 503)
                self.assertEqual(exercise.step, 599)
                self.post(body, 410)
                exercise.optimizer.update.assert_called_once()
        score.assert_called_once()

    def test_zero_to_chat_and_reset_are_independent_per_model(self):
        a = self.post(dict(action="start", examples=EXAMPLES))
        swapped = [dict(row, answer=other["answer"]) for row, other in zip(EXAMPLES, reversed(EXAMPLES))]
        b = self.post(dict(action="start", examples=swapped))
        self.assertNotEqual(a["session"], b["session"])
        self.assertEqual(a["vocab"], b["vocab"])
        self.assertEqual(a["step"], 0)
        self.assertEqual(a["example"]["tokens"], ["<bos>", "where", "is", "nori", "?",
                                                 "<answer>", "at", "home", "<eos>"])
        self.assertEqual([a["vocab"][i] for i in a["example"]["ids"]], a["example"]["tokens"])
        ask = dict(action="chat", session=a["session"], prompt=EXAMPLES[0]["prompt"])
        before = self.post(ask)
        self.assertEqual(before["step"], 0)
        self.assertEqual(before["tokens"], a["example"]["tokens"][:6])
        train = dict(action="train", session=a["session"], steps=1)
        first = self.post(train)
        after = self.post(dict(train, steps=29))
        self.assertEqual(after["history"][:2], first["history"])
        self.assertEqual(after["history"][0]["loss"], a["loss"])
        self.assertLess(after["history"][-1]["loss"], a["loss"])
        self.assertEqual([r["step"] for r in after["history"]], list(range(31)))
        self.assertEqual(self.post(dict(ask, session=b["session"])), before)
        self.post(dict(train, session=b["session"], steps=30))
        self.assertEqual(self.post(dict(ask, session=b["session"]))["text"], "in orbit")
        reply = self.post(ask)
        self.assertEqual(reply["step"], 30)
        self.assertEqual(reply["text"], "at home")
        self.assertEqual(reply["steps"][-1]["id"], EOS)
        self.assertEqual(self.post(dict(action="reset", session=a["session"])), {"ok": True})
        self.post(ask, 410)
        self.assertEqual(self.post(dict(ask, session=b["session"]))["text"], "in orbit")
        self.assertEqual(list(self.folder.iterdir()), [])

    def test_trace_matches_native_output_for_each_growing_prefix(self):
        exercise = Exercise(EXAMPLES)
        novel = exercise.chat("Mochi Mochi")
        self.assertEqual(novel["unknown"], ["mochi"])
        self.assertEqual(novel["ids"], [BOS, UNK, UNK, ANSWER])
        self.assertEqual(novel["tokens"], ["<bos>", "<unk>", "<unk>", "<answer>"])
        exercise.train(30)
        reply = exercise.chat(EXAMPLES[0]["prompt"])
        ids = reply["ids"].copy()
        model = exercise.model
        for decision in reply["steps"]:
            p = mx.softmax(model(mx.array([ids]))[0, -1]).tolist()
            best = sorted(range(len(p)), key=p.__getitem__, reverse=True)[:3]
            self.assertEqual(decision["id"], best[0])
            self.assertEqual(decision["top"], [dict(token=exercise.vocab[i], p=p[i]) for i in best])
            x = model.token(mx.array([ids])) + model.position(mx.arange(len(ids)))
            attention = mx.array(decision["attention"])
            self.assertEqual(attention.shape, (2, 4, len(ids)))
            for i, block in enumerate(model.blocks):
                z = block.before_attention(x)
                head = block.attention
                values = head.value_proj(z).reshape(len(ids), 4, 16).transpose(1, 0, 2)
                joined = (attention[i, :, None, :] @ values).reshape(64)
                native = head(z, z, z, mask="causal")[0, -1]
                self.assertTrue(mx.allclose(head.out_proj(joined), native, atol=1e-5).item())
                x = block(x)
            ids.append(decision["id"])
        self.assertEqual(reply["vectors"], model.token(mx.array(ids)).tolist())

    def test_request_limits_and_session_expiry(self):
        start = dict(action="start", examples=EXAMPLES)
        self.post(start, 403, origin=False)
        self.post(start, 403, origin="http://elsewhere.invalid")
        self.post(" " * 65537, 413)
        self.post('{"action":"start","action":"start"}', 400)
        self.post(dict(start, extra="private"), 400)
        self.post(dict(action="reset", session=[]), 410)
        for examples in ([], EXAMPLES * 17, [dict(prompt="private", answer=" ")],
                         [dict(prompt="private " * 23, answer="a")], [dict(prompt="p", answer="x" * 241)],
                         [dict(prompt="p", answer="a", file="private")],
                         [dict(prompt=str(n), answer=" ".join(f"x{n}_{i}" for i in range(22))) for n in range(32)]):
            self.post(dict(start, examples=examples), 400)
        error = self.post(dict(start, examples=EXAMPLES + [dict(prompt="WHERE IS  NORI ?", answer="private")]), 400)
        self.assertIn("Row 3", error["error"])
        with self.server.lock:
            self.post(start, 429)
        key = self.post(" " * 4096 + json.dumps(start))["session"]
        for steps in (False, 0, 121, 1.0):
            self.post(dict(action="train", session=key, steps=steps), 400)
        for _ in range(5):
            self.post(start)
        self.post(start, 429)
        with patch.object(serve, "monotonic", return_value=serve.monotonic() + 1801):
            self.post(dict(action="chat", session=key, prompt="private"), 410)
            self.assertFalse(self.server.sessions)

    @unittest.skipUnless((RUN / "report.json").is_file(), "Train the guided model first.")
    def test_guided_weights_and_sampling_are_unchanged(self):
        guided = Predictor(RUN)
        prompt = "notice says 8 pm . when does the cafe close ?"
        before = guided.generate(prompt)
        key = mx.random.state[0].tolist()
        exercise = Exercise(EXAMPLES)
        exercise.train(3)
        exercise.chat(prompt)
        self.assertEqual(guided.generate(prompt), before)
        self.assertEqual(key, mx.random.state[0].tolist())
