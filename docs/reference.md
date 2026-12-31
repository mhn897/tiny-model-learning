# Technical reference

[Setup](../README.md#start-the-workshop) · [Experiments](workshop.md) · [Limits](#limits) · [Local API](#local-api) · [Tests](#tests) · [Troubleshooting](#troubleshooting)

## The model

[model.py](../model.py) implements a causal Transformer in MLX. It learns to predict the next token given all the tokens so far. The workshop and saved runs use this architecture with separately created vocabularies and weights.

```mermaid
flowchart TD
    A["Text"] --> B["Token IDs"]
    B --> C["Add token and position embeddings"]
    C --> D["Two Transformer blocks"]
    D --> E["Normalize and score the vocabulary"]
    E -->|Training| F["Compare with known next tokens"]
    F --> G["Compute gradients and update weights"]
    E -->|Inference| H["Choose the next token"]
    H --> I{"Stop token or limit?"}
    I -- Yes --> J["Return the reply"]
    I -- No --> K["Append the chosen ID"]
    K --> C
```

1. **Tokenization.** Lowercase the text, normalize `café` to `cafe`, and split word runs and punctuation into tokens. Each vocabulary starts with `<pad>` for alignment, `<unk>` for unseen tokens, `<bos>` for the start, `<answer>` for the boundary, and `<eos>` for the stop signal. A new build fixes the vocabulary for that model.
2. **Representation.** Each position adds two learned 64-number rows, one for the token and one for its position. The network has 48 positions. A chat prompt can fill 22, the start and answer markers use two, and generation gets up to 24.
3. **Attention.** Each of two blocks uses four attention heads. Each head compares a query with keys, masks future positions, then uses softmax weights to mix values. A feed-forward network expands 64 values to 256, applies GELU, and projects back to 64. Each sublayer normalizes its input and adds its output to the running representation.
4. **Prediction.** A final normalization and linear layer produce one score per vocabulary token. Softmax turns scores into probabilities. Workshop chat takes the highest score, appends the token, and repeats. Saved runs also support sampling with a positive temperature.

### What one update measures

[train.py](../train.py) shifts a row by one position. The target at every position is the next piece of the original sequence.

```text
Input    <bos>  tea  ?         <answer>  hot
Target   tea    ?    <answer>  hot       <eos>
```

The penalty for one target is the negative natural logarithm of its probability. A probability near one gives a small penalty. **Cross-entropy loss** here averages those penalties over non-padding targets. Training supplies the correct prefix at each position. In free generation, a wrong early choice can change every later prediction.

Gradients estimate how loss responds to small changes in the parameters. The AdamW optimizer uses these gradients and its running state to update the weights with a learning rate of 0.003. The model and generated dataset use seed 42.

| Operation | Examples used for one update | Where results go |
| --- | --- | --- |
| Workshop **Teach** | All current cards, including prompt, boundary, answer, and stop targets | Session in memory |
| Chat **Teach once** | Corrected answer and stop targets for one question | Same session, original rows preserved |
| Studio **Train** | 64 sampled rows from the generated training set | Fresh practice run in memory |
| `train.py` | 64 sampled rows from the generated training set | New output directory |

The saved trainer records training and validation loss at step 0, every 30 steps, and the final step. Each output directory contains `train.jsonl`, `val.jsonl`, `test.jsonl`, `vocab.json`, `random.safetensors`, `trained.safetensors`, and `report.json`. The report includes the configuration, loss history, and test results before and after training. Only the initial and final weights are saved. To inspect an intermediate checkpoint, train a new run ending at that step.

## Code map

| Start here | Follow the data |
| --- | --- |
| [new.html](../new.html) | Manages cards, live training, the four-phase teaching diagram, loss history and chat. [journey.js](../journey.js) replays token choices and attention. [personal.py](../personal.py) owns the session's model, optimizer, history and prediction traces. |
| [cafe-sync.js](../cafe-sync.js) and [cafe-lesson.js](../cafe-lesson.js) | The [scene timeline](workshop.md#follow-the-pictures) selects one event for [cafe-art.js](../cafe-art.js), [lab-art.js](../lab-art.js), Numbers and the [platform map](../platform.js). Each page’s diagrams listen for `workshop-selection` with the selected frame and playback mode. `compareCafeStep` uses readings supplied with that frame. `explainCafeStep` explains the connection. Browsing history leaves weights unchanged. |
| [feedback.js](../feedback.js) and [inference.js](../inference.js) | Pack recent context, run controlled comparisons, and display correction experiments. |
| [request-data.js](../request-data.js) and [request-lab.js](../request-lab.js) | Parse [fictional request tables](request-lab.md), build five cards per training form, compose follow-ups and score held-out replies in the browser. |
| [documents.js](../documents.js) and [document-core.js](../document-core.js) | Read text, split it into chunks, prepare practice pairs, and fit excerpts into prompts. [documents.py](../documents.py) extracts PDF and DOCX text in a bounded local subprocess. |
| [document-vectors.js](../document-vectors.js) and [vector-search.js](../vector-search.js) | Build and search the browser’s document index. [vector-map.js](../vector-map.js) draws the results. [vectors.js](../vectors.js) handles Explore’s separate word and note searches. |
| [serve.py](../serve.py) | Serves local pages, routes requests, expires sessions, and loads saved models on demand. |
| [index.html](../index.html) and [studio.html](../studio.html) | Present saved-run comparisons and the café walkthrough. [walkthrough.js](../walkthrough.js) links lesson controls to the page timeline. [practice.js](../practice.js) links practice phases and recorded updates. [inspect_model.py](../inspect_model.py) computes attention traces and in-memory practice measurements. |

## Limits

| Resource | Limit |
| --- | --- |
| Workshop cards | 1–32 pairs. Questions must be distinct after tokenization. Each field uses 1–22 tokens and up to 240 characters. |
| Request lab | UTF-8 TSV up to 64 KiB with the required header, 1–6 training forms and 1–4 check forms. Each form needs a unique ID and a distinct combination of submitted fields. |
| Workshop vocabulary | 507 content tokens plus five reserved markers. A correction uses only existing vocabulary. |
| Chat | Question and any added context share 22 tokens and 240 characters. The model can generate up to 24 new tokens. |
| Workshop training | 1–120 updates per training request, 600 total per session including corrections. |
| Sessions | Six in-memory workshop models per server, with expiry after 30 idle minutes. |
| Timeline | Up to 4,096 events on each page. A selection stores a short description of its diagram and a few values. Consecutive draft edits can share one entry. Resetting the model, clearing documents or reloading the page clears the history. |
| Documents | Up to six files, 4 MiB each, 100,000 extracted characters in total, and 2,500 chunks. |
| Chunking | 12–40 tokens per chunk, with 0–10 overlapping tokens. A build uses at most 32 eligible pairs. Search checks all chunks. |

The browser reads UTF-8 TXT, Markdown (`.md`), CSV, TSV, and valid JSON as text. It sends PDF and DOCX bytes to the local Python reader. Use unencrypted PDFs of at most 50 pages with selectable text. Scans need optical character recognition first. DOCX body paragraphs and table cells become one text stream. Check complex layouts against the source. PDF page numbers follow the original file and line numbers refer to extracted text.

## Local API

The base URL is `http://127.0.0.1:8778`. Use the same host and port for the `Origin` header. Workshop, document, and practice requests require this header. Send a single UTF-8 JSON object with unique keys, exactly the fields below, and `Content-Type: application/json` unless uploading a document. POST requests require a content length.

### Workshop sessions

Send `POST /api/personal` with `action` plus the listed fields. The server returns JSON. Save the `session` value from `start` for subsequent requests.

| Action | Additional fields | Result |
| --- | --- | --- |
| `start` | `examples`, an array of objects with `prompt` and `answer` | Session ID, vocabulary, example IDs, loss, first prediction, and embeddings |
| `train` | `session`, `steps` | Updated history, first prediction, and embeddings |
| `chat` | `session`, `prompt` | Generated text, unknown tokens, and per-token scores and attention |
| `correct` | `session`, `prompt`, `answer`, current integer `step` | One update, answer loss before and after, and updated history |
| `reset` | `session` | Discards the session and returns `{"ok":true}` |

`POST /api/personal/live` accepts the same actions except `reset` and an optional boolean `slow`. The response streams one JSON object per line. Read through the final `reply` or `error` event. An HTTP 200 alone doesn't confirm completion. Errors before streaming can return an ordinary JSON error response. Both routes accept up to 65,536 request bytes.

The Request lab uses these same actions. Staging the table fills the editor locally. **Build random model** sends the displayed pairs to `start`. Each lab question uses one `chat` request with just the assembled prompt, session and speed setting. The browser compares the returned tokens with the expected answer and requires a final `<eos>`. The lab keeps check labels out of the prompt and supplies the actual previous reply on the follow-up. Training and correction happen through the existing workshop controls.

### Documents and saved runs

| Method and path | Input | Result |
| --- | --- | --- |
| `POST /api/document/pdf` or `/api/document/docx` | Raw file bytes with `Content-Type: application/octet-stream` | Extracted `pages` |
| `GET /api/report` | No body | Saved report loaded at startup |
| `POST /api/generate` | `prompt`, `stage` (`random` or `trained`), numeric `temperature` from 0 to 1.5 | Reply and top three choices per step |
| `POST /api/trace` | Integer `hour` from 1 to 12 and `stage` | Fixed café prefix, embeddings, attention maps, top five choices, target probability, and free reply |
| `POST /api/practice` | Integer `steps` from 1 to 120 | Fresh practice history, first update, and reply |

The last three POST routes accept up to 4,096 bytes. A server started on the default run also exposes the guide, studio, report, generation, trace, and practice routes under `/short/` and `/validation/` for complete matching runs found at startup.

After [creating a saved run](workshop.md#saved-runs), try a prediction without changing any weights.

```sh
curl -sS http://127.0.0.1:8778/api/generate \
  -H 'Content-Type: application/json' \
  -d '{"prompt":"notice says 8 pm . when does the cafe close ?","stage":"trained","temperature":0}'
```

## Tests

Run from the project folder after [setup](../README.md#start-the-workshop). The tests start their own temporary local servers where needed.

**Without training**, check file parsing, HTTP behavior, model masking, padding, and data splits.

```sh
.venv/bin/python -m unittest -v test_documents test_serve test_model.TrainingTests
```

For picture playback, browser-side chunking and vector math, use Node.js 20 or newer with its built-in test runner. These tests require no Python model or npm packages.

```sh
node --test test_cafe_sync.js test_document_core.js test_document_vectors.js test_request_data.js
```

**The complete Python suite includes training.** [test_personal.py](../test_personal.py) updates temporary models. [test_inspect.py](../test_inspect.py) trains a fresh practice model when a default run is available. Checks that depend on the default checkpoints skip until you create `runs/default/` with `.venv/bin/python train.py`. Rerun the suite afterward for that coverage.

```sh
.venv/bin/python -m unittest discover -v
```

## Troubleshooting

| Symptom | What to try |
| --- | --- |
| Python cannot import MLX | Confirm you're using the project environment on Apple silicon. Run `.venv/bin/python -c 'import mlx.core as mx; print(mx.__version__, mx.default_device())'`. Repeat the requirements installation if needed. |
| The browser can't connect | Leave the server running. If the port is busy, run `.venv/bin/python serve.py --port 8779` and open [the alternate address](http://127.0.0.1:8779/new). |
| The guide has no report or returns 503 | Start at [the workshop](http://127.0.0.1:8778/new) or [create the default run](workshop.md#saved-runs) and restart the server. |
| The trainer says the folder exists | Use a fresh `--out` path and pass that same directory to `serve.py --run`. Check for incomplete files if the previous training process stopped early. |
| The timeline is paused or a diagram’s play button is unavailable | **Back** and **Next** step through events. **Resume** plays waiting events. **Live** jumps to the newest one and lets diagrams play again. Training and replies can finish in the background. |
| I can see old numbers but the diagram is unavailable | A newer result can replace the data used to draw an earlier search or run. Select an event from the current result. Replaying a step leaves the model at its latest weights. |
| A question shows `<unk>` or a correction fails | Check spelling and punctuation against this model’s vocabulary. Add missing words to examples and rebuild. |
| The Request lab table and model differ | Save your table, choose **Reset & edit examples**, then load the lab’s training cards again. Build a fresh model before comparing scores. |
| Search shows no passage | Use a distinctive word present in the index and shorten your question. Model embedding search requires a manual selection. |
| The reader rejects a file | Check the [limits](#limits), remove password protection, or export a shorter plain UTF-8 text sample. |
| Busy (429), expired (410), or stale step (409) | Wait for active work, reset an unused session, rebuild an expired model, or ask again at the current step. |
| Connection lost during an update | The step may already have happened. Check the last confirmed step before retrying. If the page can't confirm the current state, rebuild from your saved examples. |
