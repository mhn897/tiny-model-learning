import argparse
import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from secrets import token_urlsafe
from threading import Lock
from time import monotonic, sleep

import documents


LAB = Path(__file__).resolve().parent
PAGES = {"": "index.html", "studio": "studio.html",
         "practice.js": "practice.js", "walkthrough.js": "walkthrough.js"}
CAFE = ("cafe-art.js", "lab-art.js", "cafe-lesson.js", "cafe-sync.js")
EXPLORERS = (*CAFE, "vectors.js", "inference.js", "feedback.js", "document-core.js",
             "document-vectors.js", "vector-map.js", "vector-search.js", "documents.js",
             "request-data.js", "request-lab.js")
PERSONAL_PAGES = {"new": "new.html", "journey.js": "journey.js", "platform.js": "platform.js",
                  **{script: script for script in EXPLORERS}}
PERSONAL_POST = ("api/personal", "api/personal/live")
DOCUMENT_POST = ("api/document/pdf", "api/document/docx")
PERSONAL_FIELDS = {"start": {"action", "examples"}, "train": {"action", "session", "steps"},
                   "correct": {"action", "session", "prompt", "answer", "step"},
                   "chat": {"action", "session", "prompt"}, "reset": {"action", "session"}}
POST = ("api/generate", "api/trace", "api/practice")


def live_delay(action, phase, total):
    if phase == "server":
        return 0.15
    if action in ("train", "correct"):
        return min(0.6 if total == 1 else 0.18, 1 / total)
    if action == "chat":
        return {"tokens": 0.3, "forward": 0.06, "token": 0.26}[phase]
    return 0.4


def unique_fields(pairs):
    fields = dict(pairs)
    if len(fields) != len(pairs):
        raise ValueError
    return fields


def read_report(run):
    try:
        report = json.loads((run / "report.json").read_text())
        if isinstance(report, dict) and type(report.get("steps")) is int:
            report.pop("runs", None)
            return report
    except (OSError, ValueError, RecursionError):
        return None


class LabServer(ThreadingHTTPServer):
    def __init__(self, port, run):
        super().__init__(("127.0.0.1", port), Handler)
        self.predictors = {}
        self.sessions = {}
        self.lock = Lock()
        self.reader = Lock()
        root = run.resolve()
        folders = {"/": root}
        self.reports = {root: read_report(root)}
        if root == LAB / "runs" / "default":
            for name in ("short", "validation"):
                folder = root.parent / name
                if folder.is_symlink() or not all((folder / f).is_file() for f in (
                    "vocab.json", "random.safetensors", "trained.safetensors"
                )):
                    continue
                if report := read_report(folder):
                    folders[f"/{name}/"] = folder
                    self.reports[folder] = report
        if len(folders) > 1:
            links = [dict(href=href, steps=self.reports[path]["steps"])
                     for href, path in folders.items() if self.reports[path]]
            for report in self.reports.values():
                if report:
                    report["runs"] = links
        self.routes = {href + endpoint: (folder, endpoint) for href, folder in folders.items()
                       for endpoint in (*PAGES, "api/report", *POST)}
        self.routes.update({"/" + name: (root, name) for name in (*PERSONAL_PAGES, *PERSONAL_POST, *DOCUMENT_POST)})

    def expire(self):
        cutoff = monotonic() - 1800
        for key, (last_used, _) in list(self.sessions.items()):
            if last_used <= cutoff:
                del self.sessions[key]

    def service_actions(self):
        if self.sessions and self.lock.acquire(blocking=False):
            try:
                self.expire()
            finally:
                self.lock.release()

    def personal(self, args, progress=None):
        action = args.get("action")
        if not isinstance(action, str) or PERSONAL_FIELDS.get(action) != set(args):
            return 400, {"error": "Use start, train, chat, correct or reset with just the required fields."}
        if not self.lock.acquire(blocking=False):
            return 429, {"error": "The model is busy. Try again in a moment."}
        try:
            self.expire()
            key = args.get("session")
            if action != "start" and (not isinstance(key, str) or key not in self.sessions):
                return 410, {"error": "This model is unavailable or expired. Start a new model."}
            if action == "reset":
                del self.sessions[key]
                return 200, {"ok": True}
            if action == "start" and len(self.sessions) >= 6:
                return 429, {"error": "Six models are open. Reset one or wait 30 minutes for idle models to expire."}
            if progress:
                progress("server")
            from personal import Exercise, IncompleteUpdate, InputError, StepConflict
            try:
                if action == "start":
                    model = Exercise(args["examples"], progress=progress)
                    key = token_urlsafe(32)
                    output = dict(session=key, **model.start())
                else:
                    _, model = self.sessions[key]
                    if action == "train":
                        output = model.train(args["steps"], progress=progress)
                    elif action == "correct":
                        output = model.correct(args["prompt"], args["answer"], args["step"], progress=progress)
                    else:
                        output = model.chat(args["prompt"], progress=progress)
            except IncompleteUpdate:
                del self.sessions[key]
                return 503, {"error": "An update could not be recorded. This session ended. Start a new model."}
            except StepConflict as exc:
                return 409, {"error": str(exc)}
            except InputError as exc:
                return 400, {"error": str(exc)}
            self.sessions[key] = monotonic(), model
            return 200, output
        except (ConnectionError, TimeoutError):
            raise
        except (ImportError, OSError, RuntimeError, ValueError, LookupError):
            return 503, {"error": "Could not run the model. Check MLX and start a new exercise."}
        finally:
            self.lock.release()

    def predictor(self, run):
        if run not in self.predictors:
            try:
                from model import Predictor
                self.predictors[run] = Predictor(run)
            except (ImportError, OSError, RuntimeError, ValueError, TypeError, LookupError) as exc:
                raise RuntimeError from exc
        return self.predictors[run]

    def generate(self, run, prompt, *, stage, temperature):
        with self.lock:
            return self.predictor(run).generate(prompt, stage=stage, temperature=temperature)


class Handler(BaseHTTPRequestHandler):
    timeout = 5

    def local(self):
        host = self.headers.get("Host")
        port = self.server.server_port
        return (host in (f"127.0.0.1:{port}", f"localhost:{port}")
                and self.headers.get_all("Host") == [host]
                and self.headers.get_all("Origin") in (None, [f"http://{host}"]))

    def do_GET(self):
        if not self.local():
            return self.error(403, "Use this lab's local address.")
        run, endpoint = self.server.routes.get(self.path, (None, None))
        try:
            if endpoint in PAGES or endpoint in PERSONAL_PAGES:
                mime = "text/javascript" if endpoint.endswith(".js") else "text/html"
                page = PERSONAL_PAGES.get(endpoint) or PAGES[endpoint]
                content = (LAB / page).read_bytes()
                if mime == "text/html":
                    group, names = ("explorers", EXPLORERS) if endpoint == "new" else ("cafe-scripts", CAFE)
                    scripts = "".join(f'<script src="/{name}"></script>' for name in names)
                    content = content.replace(f'<template id="{group}"></template>'.encode(), scripts.encode())
                return self.send(200, content, mime + "; charset=utf-8")
            if endpoint == "api/report":
                report = self.server.reports[run]
                if not report:
                    return self.error(503, "Train a model and restart the server to load its report.")
                return self.json(report)
        except OSError:
            return self.error(503, "Lab files missing. Check that the workshop files are beside serve.py.")
        self.error(404, "Unknown path.")

    def do_POST(self):
        if not self.local():
            return self.error(403, "Use this lab's local address.")
        run, endpoint = self.server.routes.get(self.path, (None, None))
        if endpoint not in (*POST, *PERSONAL_POST, *DOCUMENT_POST):
            return self.error(404, "Unknown path.")
        document = endpoint in DOCUMENT_POST
        if (document or endpoint in PERSONAL_POST) and "Origin" not in self.headers:
            return self.error(403, "Open the workshop at its local address.")
        if endpoint == "api/practice" and "Origin" not in self.headers:
            return self.error(403, "Start practice from the local studio.")
        content_type = "application/octet-stream" if document else "application/json"
        if self.headers.get_all("Content-Type") != [content_type]:
            return self.error(415, f"Use {content_type}.")
        length = self.headers.get("Content-Length", "")
        if ("Transfer-Encoding" in self.headers or self.headers.get_all("Content-Length") != [length]
                or not length.isascii() or not length.isdecimal()):
            return self.error(400, "Invalid content length.")
        if document:
            if len(length) > len(str(documents.MAX_BYTES)) or int(length) > documents.MAX_BYTES:
                return self.error(413, "Choose a document up to 4 MiB.")
            return self.document(endpoint.rsplit("/", 1)[1], int(length))
        limit = 65536 if endpoint in PERSONAL_POST else 4096
        if len(length) > len(str(limit)) or int(length) > limit:
            return self.error(413, "Request too large.")
        try:
            raw = self.rfile.read(int(length))
            args = json.loads(raw.decode("utf-8"), object_pairs_hook=unique_fields)
            if len(raw) != int(length) or not isinstance(args, dict):
                raise ValueError
        except (ValueError, RecursionError):
            return self.error(400, "Use a single JSON object with unique fields.")

        if endpoint == "api/personal/live":
            return self.live(args)
        if endpoint == "api/personal":
            status, output = self.server.personal(args)
            return self.send(status, json.dumps(output).encode())

        if endpoint in ("api/practice", "api/trace"):
            return self.studio(run, endpoint, args)

        if set(args) != {"prompt", "stage", "temperature"}:
            return self.error(400, "Supply prompt, stage and temperature.")
        prompt, stage, temp = args["prompt"], args["stage"], args["temperature"]
        if not isinstance(prompt, str) or not prompt.strip() or len(prompt) > 240:
            return self.error(400, "Use a fictional prompt of 1 to 240 characters.")
        if stage not in ("random", "trained") or type(temp) not in (float, int) or not 0 <= temp <= 1.5:
            return self.error(400, "Use random or trained and a temperature between 0 and 1.5.")
        try:
            output = self.server.generate(run, prompt, stage=stage, temperature=temp)
        except ValueError:
            return self.error(400, "Use 1 to 22 prompt tokens. Punctuation counts too.")
        except RuntimeError:
            return self.error(503, "Model unavailable. Check your environment and training run.")
        self.json(output)

    def document(self, kind, size):
        if not size:
            return self.error(400, "Choose a nonempty document.")
        if not self.server.reader.acquire(blocking=False):
            return self.error(429, "Another document is being read. Try again in a moment.")
        try:
            data = self.rfile.read(size)
            if len(data) != size:
                return self.error(400, "The upload stopped early. Choose the document again.")
            status, result = documents.extract(kind, data)
        finally:
            self.server.reader.release()
        self.send(status, json.dumps(result).encode())

    def live(self, args):
        slow = args.pop("slow", False)
        action = args.get("action")
        if type(slow) is not bool or action not in ("start", "train", "chat", "correct"):
            return self.error(400, "Choose start, train, chat or correct and a true or false slow setting.")
        started = False

        def emit(phase, **fields):
            nonlocal started
            if not started:
                self.begin(200, "application/x-ndjson")
                started = True
            line = json.dumps(dict(phase=phase, action=action, **fields))
            self.wfile.write((line + "\n").encode())
            self.wfile.flush()
            if slow and phase not in ("reply", "error"):
                sleep(live_delay(action, phase, fields.get("total")))

        try:
            status, output = self.server.personal(args, progress=emit)
            if not started:
                return self.send(status, json.dumps(output).encode())
            if status == 200:
                emit("reply", result=output)
            else:
                emit("error", status=status, error=output["error"])
        except OSError:
            self.close_connection = True

    def studio(self, run, endpoint, args):
        try:
            if endpoint == "api/practice":
                steps = args.get("steps")
                if set(args) != {"steps"} or type(steps) is not int or not 1 <= steps <= 120:
                    return self.error(400, "Choose a whole number of updates from 1 to 120.")
                if not self.server.lock.acquire(blocking=False):
                    return self.error(429, "The model is busy. Try again in a moment.")
                try:
                    from inspect_model import practice
                    output = practice(steps)
                finally:
                    self.server.lock.release()
            else:
                hour = args.get("hour")
                if (set(args) != {"hour", "stage"} or type(hour) is not int
                        or not 1 <= hour <= 12 or args["stage"] not in ("random", "trained")):
                    return self.error(400, "Choose an hour from 1 to 12 and random or trained.")
                with self.server.lock:
                    from inspect_model import trace
                    output = trace(self.server.predictor(run), hour, args["stage"])
        except (ImportError, OSError, RuntimeError, ValueError, LookupError):
            return self.error(503, "Could not run the studio. Check MLX and your training files.")
        self.json(output)

    def error(self, status, message):
        self.send(status, json.dumps({"error": message}).encode())

    def json(self, result):
        self.send(200, json.dumps(result).encode())

    def begin(self, status, content_type, length=None):
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        if length is None:
            self.close_connection = True
            self.send_header("Connection", "close")
        else:
            self.send_header("Content-Length", str(length))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Security-Policy", "default-src 'none'; connect-src 'self'; "
                         "style-src 'unsafe-inline'; script-src 'self' 'unsafe-inline'; "
                         "img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
        self.end_headers()

    def send(self, status, data, content_type="application/json"):
        try:
            self.begin(status, content_type, len(data))
            self.wfile.write(data)
        except (BrokenPipeError, ConnectionResetError):
            self.close_connection = True

    def log_message(self, fmt, *args):
        return


def main():
    parser = argparse.ArgumentParser(description="Run the local, synthetic language model lab.")
    parser.add_argument("--port", type=int, default=8778)
    parser.add_argument("--run", type=Path, default=LAB / "runs" / "default")
    args = parser.parse_args()
    with LabServer(args.port, args.run) as server:
        print(f"Open http://127.0.0.1:{server.server_port}/new  •  Press Control-C to stop.", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
