# Tiny Model Learning

Train a tiny Transformer from scratch on an Apple silicon Mac. Start with four fictional questions, inspect a random guess, then change the weights one step at a time. Watch the model generate a reply and check whether it can handle a question it has never seen.

Imagine a café that usually closes at five. Tonight the sign says eight. How could you help a new barista give the right answer?

| Action | What it means for the model |
| --- | --- |
| Find tonight’s sign | **Retrieval** selects a passage that might help. |
| Copy the time onto the order slip | **Context** gives the model extra text for this reply. |
| Say when the café closes | **Inference** predicts one piece of text at a time with the current weights. |
| Practice with examples and feedback | **Training** adjusts the weights, which can change later replies too. |

The model can learn patterns and still invent a closing time. The workshop lets you see where that happens.

## Start the workshop

Use an Apple silicon Mac, Python 3.13, Git, and a modern browser. These commands use Terminal and install [the Python dependencies](requirements.txt) into a virtual environment. You’ll need internet access for setup. Training and inference use Apple MLX locally. All weights start on your Mac, with no model download or API key required.

```sh
git clone https://github.com/mhn897/tiny-model-learning.git
cd tiny-model-learning
python3.13 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python serve.py
```

Leave Terminal running and open **[Train from scratch](http://127.0.0.1:8778/new)**. You can start immediately, even with no saved runs. Use fictional examples and files only.

**Want to train on forms?** Open the [Request lab](http://127.0.0.1:8778/new#requests) and follow [Collect examples and test a conversation](docs/request-lab.md). Turn six invented catering requests into 30 practice cards. Keep four whole requests aside to see whether the model can ask for a missing detail and predict which team handled the order.

For a shorter first run, try the lighthouse questions.

1. Choose **Try the lighthouse sample**. Find the answer to “Which boat is blue?” on the practice cards.
2. Choose **Build random model**. This creates a vocabulary and random weights. At step 0, choose **Inspect the first guess**.
3. The green bar tracks the first token of the first answer, `mira`. Predict which way it will move. Select **Adjust once (+1 step)** and check your prediction. Try **More steps** to see how the scores change.
4. Select **Chat now**, ask `Which boat is blue?` and choose **Send**. This is **inference**. The model uses its current weights to answer. Check that the step count stays the same.
5. Expected `Sun` and got something else? Choose **Correct this reply**, enter `Sun` and select **Try context only**. See what happens when the clue disappears. Then choose **Teach once** and compare the replies [before and after one update](docs/workshop.md#context-and-corrections).

For a miss on a reserved form, [practice on a similar training form](docs/request-lab.md#learn-from-a-miss) and retry the original question without a clue.

**Want a closer look?** Drag the [scene timeline](docs/workshop.md#follow-the-pictures) beside the event counter or use **Back** and **Next**. Read across **The café**, **In the app** and **Numbers**. When the barista turns the dials, the training diagram shows the update and the numbers show how much the loss changed.

Each page has one timeline. You can also select a training phase, a point on the loss chart or a token in a reply using the diagram’s own controls. **Resume** plays through waiting events. **Live** jumps to the newest one. Training and replies can finish while you look back. Moving a slider leaves the weights alone.

Press **Control+C** in Terminal to stop. Next time, run `.venv/bin/python serve.py` from the project folder. Save a copy of your examples before leaving the page. Reloading loses access to this model.

## Choose an experiment

| Question | Open on your running server | Instructions |
| --- | --- | --- |
| Can it ask for a missing venue and predict the team? | [Request lab](http://127.0.0.1:8778/new#requests) | [Collect examples and test a conversation](docs/request-lab.md) |
| What changes after a correction? | [Workshop](http://127.0.0.1:8778/new) | [Compare a clue with one training step](docs/workshop.md#context-and-corrections) |
| Can a model learn a rule from four cards? | [Explore](http://127.0.0.1:8778/new#explore) | [Try the flag game](docs/workshop.md#the-flag-game) |
| Can search find a fact the model never practiced? | [Documents](http://127.0.0.1:8778/new#documents) | [Search and teach from fictional documents](docs/workshop.md#document-search) |
| Does more training always help? | [Guide](http://127.0.0.1:8778/) | [Create and compare saved runs](docs/workshop.md#saved-runs) |
| How does attention relate to the next prediction? | [Café studio](http://127.0.0.1:8778/studio) | [Inspect one sentence](docs/workshop.md#caf%C3%A9-studio) |

You can read the guide and use **Train** and **Search** in the studio right away. For checkpoint comparisons, [generate a saved run](docs/workshop.md#saved-runs) locally. A model you build on `/new` lives in memory and stays separate.

For the implementation, see [model architecture and training](docs/reference.md#the-model), [local API](docs/reference.md#local-api), [tests](docs/reference.md#tests), and [troubleshooting](docs/reference.md#troubleshooting).

## Privacy and cleanup

The server listens on `127.0.0.1` and has no sign-in or user isolation. Other local processes can reach it. Keep it on your own machine, without port forwarding or a public tunnel. Use only invented text and trusted sample files.

- **Reset & edit examples** discards the current model and replies, keeping your editable examples, Request lab table and loaded documents. **Clear documents** removes the source collection. Copies in examples, replies, or model weights may remain. **Save TSV** downloads a separate copy of the fictional forms, including the review labels.
- Up to six workshop models can be open. The server expires idle models after 30 minutes. Stop the server to release all in-memory models and close the tabs to clear their workshop state.
- The command-line trainer writes to `runs/` by default. Those files survive restarts. To clean up, stop the server and move only the run folders you no longer need to Trash. You can also remove `.venv/` and repeat the environment setup later.
