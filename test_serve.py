import json
import unittest
from contextlib import closing
from http.client import HTTPConnection
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from unittest.mock import Mock, patch

import serve


def draft(text):
    return dict(text=text, unknown=[], steps=[dict(token="<eos>")])


class ServerTests(unittest.TestCase):
    prompt = dict(prompt="notice says 8 pm .", stage="random", temperature=0.0)

    @classmethod
    def setUpClass(cls):
        run = TemporaryDirectory()
        cls.addClassCleanup(run.cleanup)
        cls.server = serve.LabServer(0, Path(run.name))
        cls.addClassCleanup(cls.server.server_close)
        Thread(target=cls.server.serve_forever, daemon=True).start()
        cls.addClassCleanup(cls.server.shutdown)

    def request(self, body=None, path="/api/generate", **headers):
        with closing(HTTPConnection(*self.server.server_address, timeout=3)) as client:
            headers.setdefault("Content-Type", "application/json")
            if isinstance(body, dict):
                body = json.dumps(body)
            client.request("GET" if body is None else "POST", path, body, headers)
            response = client.getresponse()
            return response.status, json.loads(response.read())

    def test_generation_uses_requested_stage_and_temperature(self):
        model = Mock()
        model.generate.return_value = draft("hello")
        folder, _ = self.server.routes["/"]
        with patch.dict(self.server.predictors, {folder: model}):
            self.assertEqual(self.request(self.prompt), (200, draft("hello")))
            model.generate.assert_called_once_with(self.prompt["prompt"], stage="random", temperature=0)

    def test_only_complete_curated_runs_get_routes_and_separate_models(self):
        with TemporaryDirectory() as lab, patch.object(serve, "LAB", Path(lab).resolve()):
            root = serve.LAB / "runs"
            for name, steps in (("default", 600), ("short", 30), ("validation", 120), ("other", 60)):
                folder = root / name
                folder.mkdir(parents=True)
                (folder / "report.json").write_text(json.dumps({"steps": steps}))
                if name != "validation":
                    for file in ("vocab.json", "random.safetensors", "trained.safetensors"):
                        (folder / file).touch()
            with serve.LabServer(0, root / "default") as server:
                self.assertNotIn("/validation/", server.routes)
                self.assertNotIn("/other/", server.routes)
                links = [dict(href="/", steps=600), dict(href="/short/", steps=30)]
                for href in ("/", "/short/"):
                    run, _ = server.routes[href + "api/report"]
                    self.assertEqual(server.reports[run]["runs"], links)
                    self.assertEqual(server.routes[href + "api/generate"][0], run)
                    self.assertEqual(server.routes[href + "api/trace"][0], run)
                with patch.dict("sys.modules", {"model": Mock()}):
                    import model
                    model.Predictor.side_effect = lambda path: Mock(generate=Mock(return_value=path.name))
                    for name in ("default", "short", "default"):
                        self.assertEqual(server.generate(root / name, **self.prompt), name)
                    self.assertEqual(model.Predictor.call_count, 2)
            with serve.LabServer(0, root / "short") as isolated:
                self.assertNotIn("/short/", isolated.routes)
                self.assertEqual(isolated.reports[(root / "short").resolve()], {"steps": 30})

    def test_missing_or_invalid_model_returns_unavailable(self):
        for error in (FileNotFoundError(), ValueError(), RuntimeError(), TypeError()):
            with self.subTest(error=error), patch.dict("sys.modules", {"model": Mock()}):
                import model
                model.Predictor.side_effect = error
                self.assertEqual(self.request(self.prompt)[0], 503)

    def test_unknown_routes_return_not_found(self):
        self.assertEqual(self.request(path="/api/unknown")[0], 404)
        self.assertEqual(self.request({}, "/api/unknown")[0], 404)

    def test_workshop_pages_open_before_training(self):
        self.assertEqual(self.request(path="/api/report")[0], 503)
        for path in ("/new", "/", "/studio"):
            with self.subTest(path=path), closing(HTTPConnection(*self.server.server_address, timeout=3)) as client:
                client.request("GET", path)
                response = client.getresponse()
                self.assertEqual(response.status, 200)
                self.assertEqual(response.headers.get_content_type(), "text/html")
                self.assertIn(b"<html", response.read().lower())

    def test_strict_loopback_and_request_validation(self):
        self.assertEqual(self.server.server_address[0], "127.0.0.1")
        self.assertEqual(self.request(path="/api/report", Host="elsewhere.invalid")[0], 403)
        self.assertEqual(self.request(self.prompt, Origin="http://elsewhere.invalid")[0], 403)
        self.assertEqual(self.request(self.prompt, **{"Content-Type": "text/plain"})[0], 415)
        self.assertEqual(self.request(path="/serve.py")[0], 404)
        self.assertEqual(self.request(" " * 4097)[0], 413)
        for body in (dict(self.prompt, prompt=" "), dict(self.prompt, prompt="x" * 241),
                     dict(self.prompt, stage="else"), dict(self.prompt, temperature=True),
                     dict(self.prompt, temperature=float("nan")), dict(self.prompt, temperature=2),
                     dict(self.prompt, extra="private"), b"\xff", "[]"):
            with self.subTest(body=body):
                self.assertEqual(self.request(body)[0], 400)

    def test_studio_only_accepts_fixed_examples_and_bounded_local_training(self):
        origin = f"http://127.0.0.1:{self.server.server_port}"
        for args in ({"steps": 0}, {"steps": 121}, {"steps": True}, {"steps": 1.0},
                     {"steps": 30, "prompt": "private"}):
            self.assertEqual(self.request(args, "/api/practice", Origin=origin)[0], 400)
        for args in ({"hour": 13, "stage": "trained"}, {"hour": True, "stage": "random"},
                     {"hour": 1, "stage": "other"}, {"hour": 1, "stage": "trained", "x": 1}):
            self.assertEqual(self.request(args, "/api/trace")[0], 400)
        for headers in ({}, {"Origin": "http://elsewhere.invalid"}):
            self.assertEqual(self.request({"steps": 1}, "/api/practice", **headers)[0], 403)
        with self.server.lock:
            self.assertEqual(self.request({"steps": 1}, "/api/practice", Origin=origin)[0], 429)

    def test_studio_releases_shared_lock_and_preserves_checkpoint(self):
        origin = f"http://127.0.0.1:{self.server.server_port}"
        folder, _ = self.server.routes["/"]
        predictor = Mock()
        studio = Mock()
        studio.practice.side_effect = [RuntimeError(), {"history": []}]
        studio.trace.return_value = {"hour": 8}
        with (patch.dict("sys.modules", {"inspect_model": studio}),
              patch.dict(self.server.predictors, {folder: predictor})):
            self.assertEqual(self.request({"steps": 1}, "/api/practice", Origin=origin)[0], 503)
            self.assertEqual(self.request({"steps": 120}, "/api/practice", Origin=origin),
                             (200, {"history": []}))
            self.assertEqual(self.request({"hour": 8, "stage": "trained"}, "/api/trace"),
                             (200, {"hour": 8}))
            studio.trace.assert_called_once_with(predictor, 8, "trained")


if __name__ == "__main__":
    unittest.main()
