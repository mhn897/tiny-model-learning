# Workshop experiments

[Setup](../README.md#start-the-workshop) · [Model and API reference](reference.md) · [Troubleshooting](reference.md#troubleshooting)

Start at [the workshop](http://127.0.0.1:8778/new). For each experiment, write down the question, the answer you expect, the current step, and the exact input the model saw. Change one thing, then compare. A new workshop tab lets you try different examples without resetting your first model.

## First prediction

Choose **Try the lighthouse sample**. The first card asks “Who keeps the light?” and answers “Mira”. At **Build random model**, look for this sequence.

```text
<bos>  who  keeps  the  light  ?  <answer>  mira  <eos>
```

The model reads pieces of text called **tokens**. A token ID works like an item number on a menu. The number identifies a token. The model learns a separate list of numbers for each token, called an **embedding**.

1. At step 0, use **Replay** to inspect the untrained reply. Random weights can give you repetition, an immediate stop, or a correct guess by chance.
2. Select **Inspect the first guess**. The model sees the sequence up to `<answer>`. The bar shows the probability of `mira`, even if another token leads. Drag **Training phase** through the four pictures or select one directly. At **Guess next tokens**, compare the model’s top guess with the target. Choose **Adjust once (+1 step)** to train.
3. Compare the bar, the winning guess, and **Training loss**. Loss averages the penalty for unlikely correct tokens across all the cards. One update can lower the average while making a particular guess worse. A higher probability for `mira` can still leave it in second place.
4. Under **More steps**, try **+5**, **+30**, or **+120**. Replay an earlier point on the chart. The chart shows the recorded score and the weights stay at the latest step.
5. Choose **Chat now**, select `Who keeps the light?` and press **Send**. That’s **inference**. The model uses its current weights to predict one token at a time. The step count stays the same. Select a prediction to see its leading alternatives. Switch attention heads to see which earlier tokens each head weighted. One head gives a partial view of the calculation.

**Bring your own cards.** Use **Paste or import several examples** and **Add rows to examples**. Paste two columns without headers, or choose a UTF-8 `.tsv` or `.txt` file up to 64 KiB. Each line needs one tab between the question and the answer. See the [limits](reference.md#limits) before preparing a large set.

### Follow the pictures

Drag the **Scene timeline** beside the event counter. **The café**, **In the app**, **Numbers** and the linked diagram now show the same event. In the workshop, open the platform map to see where the work happened. One training step includes several events. Try following one update.

1. After **Inspect the first guess**, choose **Pause** beside the café and model pictures. Select **Adjust once (+1 step)** just once.
2. Drag the slider to the taste check or use **Next** as events arrive. The model has scored its guesses. The loss here measures the average penalty on the practice cards before the weights change.
3. Choose **Next**. The barista turns the dials and the optimizer adjusts the weights. Under **Numbers**, read **Before → After**. The signed difference is the new loss minus the old loss. Use **Back** to check that the first value came from the taste check.
4. Choose **Resume** to play the events waiting for you or **Live** to jump straight to the newest one. To see a different comparison, inspect a chat reply. Looking up menu codes shows tokens paired with their IDs. Serving the next item shows the chosen token and its probability when available.

**Read the numbers.** A bar shows the current value and a marker shows the earlier one, when available. Each loss bar uses the larger value in its own pair as the full width. Probability bars run from 0% to 100%. A rise from 10% to 15% is a gain of 5 percentage points, shown as **+5.0 pts**. The loss chart compares consecutive steps. The first answer token’s chance compares recorded checks, which can span several updates. A single reading means there’s no earlier reading to compare here.

**Check the source.** **Live event** marks a workshop action or server event. That event reads **Recorded event** when you pause or revisit it. **Guide** walks through an example. **Replay** revisits a recorded result. A step such as sending a request may have no measurement. In the workshop, **Slow down live steps** gives you more time between events.

Each page has its own timeline. Dragging it pauses playback while training and replies can continue. New events wait for you. Moving a diagram’s own slider selects that event immediately, even while paused. Choose **Live** to follow incoming events again or to start a diagram’s own playback.

- In **Teach**, the phase slider follows live updates and becomes available again when the run finishes. The loss chart and chat replay sliders browse recorded steps and token choices.
- Use the slider inside a [guide](http://127.0.0.1:8778/) lesson to revisit a step. In the [studio](http://127.0.0.1:8778/studio), choose a tour scene, then explore practice phases, token coordinates, attention rows or reply choices.
- In **Explore**, move through vector matches by rank. On a document map, inspect a chunk by number before choosing a passage.

Looking back leaves the model’s current weights intact. The timeline holds up to 4,096 events. Replacing a search or run can leave an old event’s readings available after its full diagram is gone. Reloading the page, resetting the model or clearing documents clears the earlier events.

## Context and corrections

Think of a note that says “oat milk” on one order slip. What happens on the next order when you leave the note off? Try the same idea with the lighthouse cards.

1. With the lighthouse model, ask `Which boat is red?` and then type `Which boat is blue?`. Toggle **Include recent chat** and compare the prompt previews. Your new question gets space first. The browser can prepend earlier questions and short replies that fit. Send the second question.
2. Check the blue boat reply against `Sun`. If it missed, select that turn under **Your chat** and choose **Correct this reply**. This excludes the reply from future context. Its question can still carry forward. Keep `Which boat is blue?` as the **Stand-alone question** and enter `Sun` under **Correct answer**.
3. Choose **Try context only**. Leave **Optional clue** empty to use `Sun` as the clue. Compare the question alone, the question with the clue and the question alone again. All three use the same weights. Did a better answer disappear with the clue?
4. Choose **Teach once**. It asks the question alone, adjusts the weights once using the correct answer and stop token, then asks the same question alone again. **Answer loss** measures the penalty on that correction. **Training loss** in **Teach** averages over the original cards. Lower is better, and the two measures can move in different directions.
5. Turn off **Include recent chat** and **Search documents** if visible. Remove any attached passage. Send the blue boat question again, then ask about the red boat. Did the update help one and hurt the other? **Replay** lets you inspect a saved prediction. **Send** makes a fresh one.

**Still wrong?** A lower loss can mean `sun` gained ground while `moon` still won. Check the leading tokens. If you see `<unk>`, the model lacked that word when it built its vocabulary. Check the cards for missing words or conflicting answers to the same question before spending more steps.

**Clear context** preserves weights and replays. A correction changes this session's weights while the original training rows stay the same. More practice on those rows can undo the change. To teach new words or change a card for the next build, use **Edit training examples**, review the proposed rows, and confirm the reset. Copy your cards somewhere safe before leaving the tab.

## The Request lab

Open [Request lab](http://127.0.0.1:8778/new#requests) in a new tab, or choose **Request lab** inside **Explore**. The [collection and training guide](request-lab.md) includes a second table you can paste and a score sheet for comparing runs.

1. Preview a practice card and choose **Use 30 examples**. Build the random model. Under **Teach**, try **More steps** and **+30**. Use **Request lab** by the step count to return to the same table.
2. Under **Ask questions**, choose `c7`. Its venue is blank. Ask `What is missing?`, then `And next?`. Read the input preview before each send. Which words did the second question inherit from the model’s first answer?
3. Under **Check results**, choose **Run checks**. Use **Learn from the first miss** to [practice on a similar training form](request-lab.md#learn-from-a-miss). Retry the original question and rerun all checks to see which other answers changed.

Each lab question uses the visible prompt. Regular Chat history and document search stay separate. Open **Chat** and look under **All replies** for the token-by-token replay of a lab answer.

## The flag game

Open [Explore](http://127.0.0.1:8778/new#explore) in a fresh tab. Under **Inference & improvement**, choose **Load 4 game examples**. Build the random model and return to Explore.

| Player | Red flag | Blue flag |
| --- | --- | --- |
| Pip | Wait | Jump |
| Sol | Wait | Save for testing |
| Kit | Save for testing | Jump |

Try **Compare 3 replies** with `what does sol do?` and the clue `blue flag.`. Only the middle prompt specifies the color. The expected answer you enter is for scoring in the browser. Watch whether the model follows the clue. Repeat after training.

Now test `blue flag. what does sol do?` and `red flag. what does kit do?` on their own. Getting Pip right shows the model can reproduce familiar pairs. Sol and Kit test unfamiliar combinations. If you add those pairs to your practice set, reserve different examples for your next test.

### Search notes

Explore starts with illustrated two-dimensional vectors. After a build, compare the actual 64-number token embeddings at step zero and now. Random neighbors can look meaningful by accident.

Select **Search notes** and enter up to six short notes, one per line. Try `red flag blue` and `blue flag red` with the flag model. Averaging the same word vectors loses their order. Select **Use as clue** to put one note into the middle prompt for inspection. Regular Chat doesn't automatically search these notes.

## Document search

Open [Learn from documents](http://127.0.0.1:8778/new#documents) and choose **Try two café notices**. You can search before building any model.

1. **Read.** Inspect a chunk, a short stretch of a source. Change **Overlap** from 4 to 0. Do the café name and time still appear together? Repeated words near the cut can preserve a clue. Changing the split resets your picks.
2. **Find.** Search for `Maple opening`, then `Hazel opening`. Verify the top passages against their sources. Maple opens at **09:00** and Hazel at **16:00**. Search for just `opening` to see why the name matters.
3. **Teach.** Pick chunks and review the beginnings and endings under **Practice finishing the text**. Use **Review examples** to adjust the split. Choose **Build random model** to inspect step zero, or **Build & train 5 steps** to start practice. Learning to finish a passage may still leave the model unable to answer a question about it.
4. **Ask.** In Chat, inspect the search preview and the actual prompt before sending. With **Search documents** on, TF-IDF can add the best positive match that fits. **Use in Chat** gives a manual passage priority. A passage replaces recent chat for one send. Compare with both context switches off.
5. **Check what the model could read.** In a fresh run, leave Hazel out of your practice cards. Try searching for `Hazel opening` in both vector modes. The document index can still contain `hazel` even when the model vocabulary lacks it. Watch for **Outside this index** and `<unk>` in the model input.

| Search method | What drives the score |
| --- | --- |
| Word vectors · TF-IDF | Repeated words gain weight within a chunk. Words common across chunks contribute less. Search compares the directions of these weighted word lists. |
| Keyword coverage | The fraction of distinct useful query terms present in a chunk, weighted by rarity. |
| Model embeddings · 64D | The average of the current model's known word embeddings. Even unrelated passages can score highly. Select a result yourself to use it in Chat. |

**Read the map.** Two lattes can have the same coffee-to-milk ratio despite different sizes. Cosine similarity compares vector directions in a similar way. Closer to the center means a higher score against the selected reference. The angle around the map just spaces the dots apart. The search uses the full vectors, even though the display highlights only a few entries. The vector results list includes only positive scores.

## Saved runs

These commands train a **separate** model on generated café hours and color vote summaries. Save your workshop cards before stopping its server, or use a second Terminal window and leave the workshop open. Run from the project folder. Skip any run you've already created. The trainer refuses to overwrite an existing folder.

```sh
.venv/bin/python train.py
```

This creates `runs/default/` with 600 updates. For optional comparisons, create two shorter runs with the same initial seed and data split.

```sh
.venv/bin/python train.py --steps 30 --out runs/short
.venv/bin/python train.py --steps 120 --out runs/validation
```

Start or restart `.venv/bin/python serve.py` so it discovers the reports. Open the [guide](http://127.0.0.1:8778/) or, if created, the [30-step](http://127.0.0.1:8778/short/) and [120-step](http://127.0.0.1:8778/validation/) guides. If you kept the first server running, start this one with `--port 8779` and use that port in the links.

1. Inspect the examples. The trainer separates 510 pairs into 408 for training, 51 for validation, and 51 for testing. Café prompts can reuse hours. All phrasings of a given color and vote-count combination stay together.
2. Follow tokens through the network. Pick **Café hours** and **Compare both** at temperature 0. Compare the untrained and trained checkpoints. Change the hour, then try **No notice**. What evidence supports any hour the model names?
3. Read the loss chart. Training loss measures practiced examples. Validation loss checks unseen examples during training. Falling training loss alongside rising validation loss is a warning sign for overfitting.
4. Compare exact test matches. Every answer token and the stop marker must agree. Loss can change while the winning tokens stay the same. Decide how much to train using validation data. Repeatedly tuning to the test scores makes them less useful as an independent check.
5. Try **Out of scope** and inspect unknown tokens. At temperature 0 the model takes the highest-scoring token. A positive temperature enables sampling. Higher values spread probability more widely.
6. Try **Votes**. Compare the reply with the input, checking the color, count, and total separately. For `option blue has 2 of 3 votes . summarize .` the target is `review blue with 2 of 3 votes .`. A fluent sentence with a changed count is still wrong.

For a custom run, choose a new folder and tell the server where to find it.

```sh
.venv/bin/python train.py --steps 60 --out runs/sixty
.venv/bin/python serve.py --run runs/sixty --port 8780
```

Open [the custom guide](http://127.0.0.1:8780/) and try the same prompts. Stop each server with **Control+C** when finished.

## Café studio

Open [the studio](http://127.0.0.1:8778/studio). The first two scenes work immediately. To unlock the last three, [create a saved run](#saved-runs), restart the server, and reload the studio.

1. **Train** runs a separate practice session in memory. Inspect the first sampled card, one token's penalty, and the change to one weight. The gradient combines errors across the batch of 64 examples. Practice leaves both saved checkpoints intact.
2. **Search** scores three headings by matching words. See which notice gets added to the question.
3. **Tokens** shows how token and position embeddings combine. Try changing the hour and finding the token that changed.
4. **Attention** shows how each position mixes earlier information. Choose 8 pm, then inspect the final `at` row and the earlier `8` column. Compare heads and checkpoints.
5. **Answer** measures the next-token probability of `8` after supplying `the cafe closes at`. Compare this with the freely generated reply, where the model must also produce the opening words. An attention weight and a next-token probability answer different questions.
