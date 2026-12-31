# Collect examples and test a conversation

[Start the workshop](../README.md#start-the-workshop) · [Open the Request lab](http://127.0.0.1:8778/new#requests) · [Model limits](reference.md#limits)

An order arrives for a small pickup at noon. The venue is blank. You could ask “Which venue?” immediately. You would have to wait for a reviewer to know which team handled the order. **That difference determines what to collect.**

Use invented café orders only. Keep real submissions, names, contact details and private notes out of the workshop. Save your fictional table before closing the tab. The local server has no sign-in.

## Try one order first

1. In **Prepare forms**, preview the training cards. Six orders produce 30 cards. Four entire orders stay aside for checks. Choose **Use 30 examples** and inspect the rows in **Examples**. Loading cards leaves training up to you.
2. Choose **Build random model**. Look at the first guess at step 0. To measure the untrained model, open **Request lab** → **Check results** → **Run checks** now. Turn off **Slow down live steps** for faster checks. In **Teach**, choose **More steps** and **+30**. Write down the training loss.
3. Select **Request lab** beside the step count. In **Ask questions**, choose `c7`. Select each suggested question in the order below. Predict its answer, choose **Ask** and compare the reply with the table. This is **inference**. The model uses its current weights to answer and the step count stays the same. After “What is missing?” the lab fills in “And next?” for you.
4. Open **Check results** and choose **Run checks**. Each of the four reserved orders gets five live questions. An incorrect answer is useful evidence. Look at which task failed.
5. Choose **Go to Teach**, add **+120**, then return to the lab and repeat the checks. Keep the forms fixed. Compare what improved, what stayed wrong and what got worse.

### Answer key for c7

| Ask in this order | Expected reply | Where the answer comes from |
| --- | --- | --- |
| Which venue? | `unknown` | The customer left the venue blank. A guessed venue would be invented. |
| What time? | `noon` | The customer supplied it. |
| What is missing? | `venue` | The café needs a venue and a time. |
| And next? | `which venue ?` | Ask for the missing detail. A complete form gets `nothing` then `ready`. |
| Which team? | `counter` | A fictional reviewer recorded this later. The model has to predict it. |

Watch **What the model will see** before sending “And next?” The workshop turns the form and a short exchange into one sequence of tokens. If the previous reply was `venue`, the prompt reads

```text
venue blank time noon size small service pickup what is missing ? venue and next ?
```

If the model said `time`, that wrong answer goes into the follow-up. Can it recover? Training cards show a correct exchange. During checks the model gets up to seven tokens of its **own** previous reply. An immediate stop leaves just the earlier question. This is a small example of [turning dialogue into model input](https://huggingface.co/docs/transformers/en/chat_templating).

Try your own wording and compare the preview before and after **Clear context**. Custom questions can carry one earlier exchange. The suggested venue, time, missing-detail and team questions always start from the form alone.

**Change one thing.** Set the venue to `pier`. Ask the last three questions again. You can check `nothing` and `ready` from the fields. The edited order has no recorded review outcome. Treat any team answer as a guess.

## Learn from a miss

Suppose `c7` gets “What is missing?” wrong. Both `c7` and `c4` lack a venue, but only `c4` belongs to the training set. Can practicing on `c4` help the model answer `c7`?

1. On a missed reply, choose **Practice a similar example**. From **Check results**, **Learn from the first miss** opens practice for the first error in the report. Check the form ID in Chat. Opening the card leaves the model untouched.
2. Choose **Try context only**. Compare the training question alone, with a clue and alone again. The clue lasts for one reply. Then choose **Teach once** and compare the replies without a clue. The model takes one step on the training card. A lower **Answer loss** means it gave the target sequence more probability. A different answer can still win.
3. Choose **Back to retry**, then **Retry without help**. Compare the new reply to the original miss and the answer key. The exact same input goes back to the model. For “And next?” that includes the original earlier reply, even if it was wrong.
4. Choose **Compare all checks**, then **Run checks**. This time each conversation starts fresh. Did a better first answer change the follow-up? Check other forms for new misses too. Record the step number, including any **Teach once** updates.

Keep reserved forms out of Chat corrections. If you teach the answer to `c7` directly, it can no longer show whether practice transferred to a new form.

## Collect a second set

Start in a fresh tab to keep the first run. Under **Prepare forms**, open **Prepare your own fictional forms**. Paste this whole table, including the header. The separators are tabs. **Save TSV** keeps a copy you can reopen.

```tsv
id	split	venue	time	size	service	team
m1	train	hall	dusk	small	delivery	counter
m2	train	pier	noon	large	pickup	events
m3	train	-	dusk	large	pickup	events
m4	train	pier	-	small	delivery	counter
m5	check	-	noon	small	delivery	counter
m6	check	pier	-	large	pickup	events
```

1. **Freeze the original form.** Give each order a unique ID such as `m1`. Write down only what the café knew when it arrived. Use `hall` or `pier`, `noon` or `dusk`, `small` or `large`, and `pickup` or `delivery`. Use a single `-` for a missing venue or time. Keep it blank in this snapshot even if a later call fills it in.
2. **Write down what counts as a good answer.** A dash becomes `blank` in the prompt. The desired answer to a question about that field is `unknown`. Separately, an unfamiliar word becomes the vocabulary marker `<unk>`. Try a question with a word the model never practiced and inspect the replay in **Chat**.
3. **Record the later decision separately.** Use the team that handled the fictional order, `counter` or `events`. Leave unresolved cases outside this exercise until reviewed. Keep IDs, later edits, routing notes and team names out of the input. A giveaway like “assigned to counter” would let the model copy the answer. Keep a short [collection record](https://arxiv.org/abs/1803.09010) with the source, label definitions, exclusions and any disagreements.
4. **Reserve whole orders before making cards.** Choose 1–6 `train` and 1–4 `check` orders. Keep revisions and paraphrases of one order together. A new ID cannot make an old order independent. The lab rejects repeated field combinations. [Grouping related examples](https://scikit-learn.org/stable/modules/cross_validation.html#cross-validation-iterators-for-grouped-data) prevents the model from practicing one question about a supposedly unseen order.

**Find the shortcut in this table.** Every small training order uses delivery, and every large one uses pickup. Size and service both predict the team. Add a small pickup and a large delivery to training. Try these two new rows, then rebuild with the expanded set.

```tsv
m7	train	hall	noon	small	pickup	counter
m8	train	pier	dusk	large	delivery	events
```

Change the service on a practice form and watch whether the team guess changes. Compare with an order of the other size. A pattern in invented labels can reflect the examples you chose. A reviewer still needs to check the order and decide who should handle it.

## Read the scores

Copy this sheet for the original sample. Count a reply only if it matches the expected tokens and stops. Find one failure in each task you missed and save its prompt and reply.

| Step | Training loss | Venue and time | Missing field | Next question | Team |
| --- | --- | --- | --- | --- | --- |
| 0 (optional) | | /8 | /4 | /4 | /4 |
| 30 | | /8 | /4 | /4 | /4 |
| 150 | | /8 | /4 | /4 | /4 |

- **Compare with a simple guess.** The sample training teams tie, so the baseline always picks `counter`. It gets 2/4 checks right and misses every `events` case. With three counter orders in four checks, that same guess would score 3/4. Count misses for each team. A team absent from the checks remains untested.
- **Watch for overfitting.** Falling practice loss with worse scores on reserved forms is a warning. Check wrong answers for unknown words, missing training cases and inconsistent labels. Change one thing at a time. One more correct team changes this small sample’s score by 25 percentage points.
- **Save fresh cases.** Once you use the checks to decide how long to train, they serve as validation examples. Set aside new forms for a [final test](https://developers.google.com/machine-learning/crash-course/overfitting/dividing-datasets). Keep those forms out of practice cards and corrections. Record the training rows and step count so you can repeat the run.

This exercise uses fixed choices and permits only one missing field. A simple form check can spot those blanks directly. The tiny model lets you study where a generated follow-up fails and how well a prediction reproduces past decisions. A handful of fictional orders cannot establish reliability on real submissions.
