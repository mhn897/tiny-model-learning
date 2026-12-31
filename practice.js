(() => {
  const root = document.getElementById("practice");
  const field = name => root.querySelector("#practice-" + name);
  root.innerHTML = `
    <style>
      #practice{min-width:0;container-type:inline-size}
      #practice .pr-box{background:var(--card);border:1px solid var(--rule);border-radius:16px;padding:clamp(14px,2.6cqw,26px);display:grid;gap:14px;grid-template-columns:minmax(0,1fr)}
      #practice .pr-split{display:grid;gap:24px;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:start}
      #practice .pr-shift{display:grid;grid-template-columns:minmax(0,1fr);gap:9px;padding-top:16px;border-top:1px solid var(--rule);font-size:15px}
      #practice .pr-row{display:flex;align-items:center;flex-wrap:wrap;gap:8px}
      #practice .pr-run{background:var(--blue);color:var(--card);border-color:var(--blue);padding-inline:18px}
      #practice input[type=number]{width:78px;min-height:44px;padding:7px 10px;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:9px;font:16px var(--mono)}
      #practice input[type=range]{width:100%;margin:0;accent-color:var(--blue);min-height:32px}
      #practice .pr-flow{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}
      #practice .pr-flow button{font-size:14px;padding:6px 2px;border-radius:7px;border:1px solid var(--rule);color:var(--ink);background:var(--card)}
      #practice .pr-flow button[aria-pressed=true]{font-weight:700;color:var(--blue);background:var(--sky);border-color:var(--blue);box-shadow:inset 0 -3px var(--blue)}
      #practice .pr-snapshot{display:grid;grid-template-columns:minmax(0,1fr);gap:10px;align-content:start}
      #practice .pr-diagram{width:100%;height:auto;background:var(--paper);border-radius:8px}
      #practice .pr-diagram text{font:600 20px var(--mono);fill:var(--ink);text-anchor:middle}
      #practice .pr-diagram path{stroke-width:2;stroke:var(--line);fill:none;stroke-linejoin:round;stroke-linecap:round}
      #practice .pr-diagram [data-path][data-active]{stroke:var(--blue);stroke-width:3}
      #practice .pr-diagram .pr-shape{fill:var(--rule)}
      #practice .pr-diagram .pr-weight{fill:var(--jade)}
      #practice .pr-diagram .pr-penalty{fill:var(--warm)}
      #practice .pr-equation{overflow-wrap:anywhere;color:var(--jade);background:var(--mint);padding:10px 12px;border-radius:7px;font:600 15px/1.5 var(--mono)}
      #practice .pr-phase-text{font-size:15px;min-height:6.2em}
      @container (max-width:365px){#practice .pr-flow{grid-template-columns:repeat(2,minmax(0,1fr))}}
      #practice .pr-tag{font:600 12px var(--mono);color:var(--blue);letter-spacing:.08em;text-transform:uppercase}
      #practice .pr-note{color:var(--muted);font-size:14px;line-height:1.5}
      #practice .pr-figure{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);gap:20px;align-items:center}
      #practice .pr-value{font:600 16px var(--mono);font-variant-numeric:tabular-nums}
      #practice .pr-chart{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 8px;font:12px var(--mono);color:var(--muted)}
      #practice .pr-between{display:flex;justify-content:space-between}
      #practice .pr-chart svg{display:block;width:100%;height:166px;border-bottom:1px solid var(--line);border-left:1px solid var(--line);overflow:visible}
      #practice .pr-chart path{vector-effect:non-scaling-stroke;fill:none;stroke-width:2.5}
      #practice .pr-probe{padding:16px;background:var(--mint);color:var(--ink);border-radius:12px;display:grid;gap:8px;font-size:15px}
      #practice .pr-track{background:color-mix(in srgb,var(--jade) 18%,transparent);height:9px;border-radius:6px;overflow:hidden}
      #practice .pr-track div{height:100%;background:var(--jade)}
      #practice .pr-sample{display:flex;gap:5px;flex-wrap:wrap}
      #practice .pr-sample span{font:14px/1.45 var(--mono);padding:4px 7px;background:var(--sky);color:var(--blue);border-radius:6px}
      #practice .pr-sample span.pr-future{color:var(--muted);background:var(--paper)}
      #practice .pr-sample span.pr-target{background:var(--peach);color:var(--warm);outline:2px solid currentColor;outline-offset:-1px}
      #practice .pr-out{background:var(--paper);padding:12px 16px;border-radius:9px;font-size:15px;overflow-wrap:anywhere}
      #practice [hidden]{display:none!important}
      @container (max-width:670px){#practice .pr-split,#practice .pr-figure{grid-template-columns:minmax(0,1fr);gap:14px}}
    </style>
    <p class="pr-tag">Scene 1 · Training</p>
    <h2>Teach a model one update at a time</h2>
    <p id="practice-replaced" class="pr-note" hidden>A newer practice run has replaced this example. The timeline keeps the original readings. Choose Live to see the latest run.</p>
    <div class="pr-box">
      <div class="pr-split">
        <div class="stack">
          <h3>Start with random weights</h3>
          <p>Imagine a new barista facing a grinder with random dial settings. Here the settings are model weights. Seed 42 resets them to the same starting point on this Mac. Saved models stay untouched.</p>
          <form class="pr-row" id="practice-form">
            <label for="practice-steps">Updates</label>
            <input id="practice-steps" type="number" min="1" max="120" step="1" value="30" required>
            <button type="submit" class="pr-run" id="practice-train">Train on this Mac</button>
          </form>
          <p class="pr-note" id="practice-state" role="status">Choose 1 to 120 updates. Try 30 first, then 120.</p>
          <div class="pr-shift">
            <p class="pr-tag" id="practice-example">Illustrative sentence</p>
            <h3>One sentence, many predictions</h3>
            <p>Cover the end of an order slip. Move the slider to reveal blue pieces (tokens) and guess the next one, outlined here.</p>
            <div class="pr-sample" id="practice-sequence" aria-hidden="true"></div>
            <div>
              <label for="practice-position" class="pr-note">Last visible token</label>
              <input id="practice-position" type="range" min="0" step="1" value="0">
              <p id="practice-pair" class="pr-value"></p>
            </div>
            <p class="pr-note">The answer key sits one place to the right. A mask covers the later tokens at each spot, so the model can practice all the guesses at once.</p>
          </div>
        </div>
        <div class="pr-snapshot">
          <p class="pr-tag" id="practice-source">How one update works</p>
          <div class="pr-flow" role="group" aria-label="Phases of one update">
            <button type="button">1 Batch</button><button type="button">2 Predict</button>
            <button type="button">3 Measure</button><button type="button">4 Adjust</button>
          </div>
          <input id="practice-phase" type="range" min="1" max="4" value="1" step="1" aria-label="Phase of one training update">
          <svg class="pr-diagram" viewBox="0 0 410 193" role="img" aria-labelledby="practice-sketch">
            <title id="practice-sketch">Training process. A batch supplies token predictions and penalties. The gradient travels back to adjust a weight.</title>
            <text x="58" y="27">Batch</text><text x="207" y="27">Chance</text><text x="354" y="27">Loss</text>
            <g id="practice-batch"></g>
            <path data-path="1" d="M103 73H137"/><path d="m129 66 8 7-8 7"/>
            <rect class="pr-shape" x="151" y="64" width="112" height="18" rx="3"/>
            <rect x="151" y="64" width="0" height="18" fill="var(--blue)" id="practice-chance"/>
            <text x="207" y="108" id="practice-likelihood">P</text>
            <path data-path="2" d="M276 73H309"/><path d="m301 66 8 7-8 7"/>
            <rect x="327" y="48" width="54" height="64" class="pr-shape" rx="3"/>
            <rect x="327" y="112" width="54" height="0" class="pr-penalty" id="practice-cost"/>
            <path data-path="3" d="M354 119V127Q354 152 329 152H290"/>
            <path d="m298 145-8 7 8 7"/>
            <text x="55" y="159">Weight</text>
            <path d="M112 152H266M112 145V159M266 145V159"/>
            <circle cx="189" cy="152" r="9" fill="var(--paper)" stroke="var(--jade)" stroke-width="3" id="practice-prior"/>
            <circle cx="189" cy="152" r="6" class="pr-weight" id="practice-dot"/>
            <circle r="6" fill="var(--blue)" id="practice-signal" opacity="0"/>
          </svg>
          <p id="practice-caption" class="pr-note">Process sketch · Train to see measured values.</p>
          <div aria-live="polite" aria-atomic="true">
            <div id="practice-equation" class="pr-equation"></div>
            <p class="pr-phase-text" id="practice-description"></p>
          </div>
          <div class="pr-row">
            <button type="button" id="practice-guide">Play slowly</button>
            <button type="button" id="practice-phase-back">Previous phase</button>
            <button type="button" id="practice-phase-next">Next phase</button>
          </div>
        </div>
      </div>
      <div class="stack" id="practice-replay" hidden>
        <div class="pr-row" style="justify-content:space-between">
          <h3>Replay the measurements</h3><span id="practice-counter" class="pr-value"></span>
        </div>
        <div class="pr-figure">
          <div class="stack">
            <div class="pr-row" style="justify-content:space-between">
              <span style="color:var(--blue)">━ Train <b class="pr-value" id="practice-training"></b></span>
              <span style="color:var(--warm)">┄ Validation <b class="pr-value" id="practice-validation"></b></span>
            </div>
            <div class="pr-chart" aria-hidden="true">
              <div class="pr-between" style="flex-direction:column;text-align:right"><span id="practice-max"></span><span>0</span></div>
              <svg viewBox="0 0 500 160" preserveAspectRatio="none">
                <path d="M0 0H500M0 80H500" stroke="var(--rule)" style="stroke-width:1"/>
                <path id="practice-tcurve" stroke="var(--blue)"/>
                <path id="practice-vcurve" stroke="var(--warm)" stroke-dasharray="6 4"/>
                <path id="practice-marker" stroke="var(--line)" style="stroke-width:1.5"/>
              </svg>
              <span></span><div class="pr-between"><span>0</span><span>Updates</span><span id="practice-end"></span></div>
            </div>
            <p class="pr-note">Compare the practice pile (408 examples) with the quiz pile (51). Only practice changes the weights. Lower loss means the model gave the correct next pieces more probability overall.</p>
          </div>
          <div class="pr-probe">
            <strong>Will it say “8” next?</strong>
            <span>For a quick spot check, we hand over the 8 pm sign, the question and the first four words.</span>
            <code>the cafe closes at <b>___</b></code>
            <span class="pr-value" id="practice-probability"></span>
            <div class="pr-track" aria-hidden="true"><div id="practice-fill"></div></div>
            <span>This measures a single token. The whole answer may still be wrong.</span>
          </div>
        </div>
        <div>
          <label class="pr-note" for="practice-step">Scrub through updates · 0 shows the initial weights</label>
          <input id="practice-step" type="range" min="0" value="0" step="1">
          <div class="pr-row">
            <button type="button" id="practice-play" class="pr-run">Play</button>
            <button type="button" id="practice-rewind">Back</button>
            <button type="button" id="practice-forward">Next</button>
          </div>
        </div>
        <div class="pr-out">
          <strong id="practice-final"></strong>
          <p><code id="practice-generated"></code></p>
          <p class="pr-note">Here the reply starts on a blank slip. Each new token is the model’s top choice. Moving the slider only changes the replay.</p>
        </div>
      </div>
    </div>`;

  const position = field("position");
  let run = 0, held;
  function beat(scene,phase,cafeTitle,labTitle,extra={}) {
    const {scrub,...readings} = extra;
    const diagram = {type:"practice",run,position:position.valueAsNumber,phase:phaseSeek.valueAsNumber-1,step:step.valueAsNumber};
    root.cafeEvent = {kind:first ? "replay" : "guide", action:"practice",group:"Training",scene,phase,cafeTitle,labTitle,diagram,...readings};
    if (!root.hidden) root.showCafe?.(scrub);
  }
  function sequence({tokens, ids}) {
    const chips = tokens.map(token => {
      const chip = document.createElement("span");
      chip.textContent = token;
      return chip;
    });
    field("sequence").replaceChildren(...chips);
    position.max = tokens.length - 2;
    position.value = Math.max(0, tokens.includes("<answer>") ? tokens.indexOf("<answer>") : tokens.lastIndexOf("at"));
    const label = i => tokens[i] + (ids ? " (ID " + ids[i] + ")" : "");
    position.oninput = event => {
      const i = position.valueAsNumber;
      chips.forEach((chip, j) => {
        chip.className = j <= i ? "" : j === i + 1 ? "pr-target" : "pr-future";
      });
      const pair = "Through " + label(i) + " → predict " + label(i + 1);
      field("pair").textContent = pair;
      position.setAttribute("aria-valuetext", tokens.slice(0, i + 1).join(" ") + ". " + pair);
      if (event) {
        stopMotion();
        beat("cut","mask","Cover the rest of the slip","Predict after “"+tokens[i]+"”",
          {scrub:true,index:i+1,total:tokens.length,target:tokens[i+1],words:tokens.slice(Math.max(0,i-2),i+1),ids:ids?.slice(Math.max(0,i-2),i+1)});
      }
    };
    position.oninput();
  }
  sequence({tokens: ["the", "cafe", "closes", "at", "8", "pm", "."]});

  const step = field("step");
  const play = field("play");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let rows, timer, ymax;
  const phases = [...root.querySelectorAll(".pr-flow button")];
  const phaseSeek = field("phase");
  const batch = Array.from({length:64}, (_, i) => {
    const cell = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    cell.setAttribute("x", 19 + i % 8 * 10);
    cell.setAttribute("y", 37 + Math.floor(i / 8) * 10);
    cell.setAttribute("width", 8);
    cell.setAttribute("height", 8);
    cell.setAttribute("rx", 1);
    cell.setAttribute("fill", i ? "var(--line)" : "var(--blue)");
    field("batch").append(cell);
    return cell;
  });
  let first, phase = 0, tour, paused = false;
  let motions = [];
  function drawPhase() {
    motions.forEach(item => item.cancel());
    motions = [];
    const moving = !motion.matches && tour;
    const move = (element, frames, duration, delay = 0) => {
      if (moving) motions.push(element.animate(frames, {duration, delay, fill:"backwards", easing:"ease-in-out"}));
    };
    const paths = [...root.querySelectorAll(".pr-diagram [data-path]")];
    paths.forEach((path, i) => path.toggleAttribute("data-active", i + 1 === phase));
    if (phase === 0) {
      batch.forEach((cell, i) => move(cell, [{opacity:0,transform:"translateY(-10px)"}, {opacity:1,transform:"translateY(0)"}], 340, i * 23));
    } else {
      const path = paths[phase - 1];
      const trail = Array.from({length:30}, (_, i) => {
        const point = path.getPointAtLength(path.getTotalLength() * i / 29);
        return {transform:"translate(" + point.x + "px," + point.y + "px)", opacity:i === 0 || i === 29 ? 0 : 1};
      });
      move(field("signal"), trail, 1250);
    }
    const probability = first && phase >= 1 ? first.probability : 0;
    field("chance").setAttribute("width", 112 * probability);
    field("likelihood").textContent = probability ? (100 * probability).toFixed(2) + "%" : "P";
    const cost = first && phase >= 2 ? 64 * first.penalty / Math.ceil(first.penalty) : 0;
    field("cost").setAttribute("height", cost);
    field("cost").setAttribute("y", 112 - cost);
    const shift = first && phase === 3 ? 54 * Math.sign(first.weight_after - first.weight_before) : 0;
    field("dot").setAttribute("cx", 189 + shift);
    if (phase === 1) move(field("likelihood"), [{opacity:0},{opacity:1}], 550, 900);
    if (phase === 2) move(field("cost"), [{transform:"scaleY(0)"},{transform:"scaleY(1)"}], 950, 850);
    if (phase === 3) move(field("dot"), [{transform:"translateX(" + (-shift) + "px)"},{transform:"translateX(0)"}], 1000, 1150);
    field("caption").textContent = first ? [
      "Each square is one practice card. Blue marks the first in the batch.",
      "How much of the 0–100% bar went to the right answer? A sliver means a long shot.",
      "Bar height shows this token’s penalty on a scale from 0 to " + Math.ceil(first.penalty) + ".",
      "The arrow shows feedback from the whole batch. The ring marks the starting weight. The dot shows the direction of change, enlarged for clarity."
    ][phase] : "Process sketch · Train to see measured values.";
  }
  field("cost").style.transformOrigin = "327px 112px";
  function stopTour() {
    clearInterval(tour);
    tour = null;
    motions.forEach(item => paused ? item.pause() : item.cancel());
    field("guide").textContent = paused ? "Resume phases" : phase === 3 ? "Replay slowly" : "Play slowly";
  }
  function showPhase(index,announce=true,scrub=false) {
    phase = index;
    const f = first;
    const target = f ? "“" + f.target_token + "”" : "the target token";
    const expressions = [
      f ? "64 examples → " + f.input_token + " → " + f.target_token : "408 examples → batch of 64",
      f ? "P(" + f.target_token + ") = " + (100 * f.probability).toFixed(4) + "%" : "Scores → token probabilities",
      f ? "−ln(" + f.probability.toFixed(6) + ") ≈ " + f.penalty.toFixed(4) : "Penalty = −ln(target probability)",
      f ? f.weight_before.toFixed(5) + " → " + f.weight_after.toFixed(5) : "Gradient → AdamW → new weight"
    ];
    const lessons = [
      "Take a stack of 64 practice cards, one batch. On the first card, find the answer marker. The word just after it is the target.",
      "Imagine dividing raffle tickets among the possible next words. After the marker, check the share (probability) the model gave " + target + ".",
      "A surprise costs more. The smaller that share, the bigger the penalty (−ln of the probability). Batch loss averages penalties over all the real targets in this stack.",
      f ? "Which tiny turn would affect loss most? Backpropagation found a gradient of " + f.gradient.toFixed(5) + " for weight " + f.dimension + " (counting from 0) in the output row for " + target + ". That’s the steepest change in this row for the batch. AdamW adjusted the dial with a learning rate of 0.003."
        : "Which way should each dial turn? Backpropagation measures how a tiny change in each weight affects batch loss. AdamW uses these measurements (gradients) to adjust the weights."
    ];
    phases.forEach((button, i) => button.setAttribute("aria-pressed", i === phase));
    phaseSeek.value = phase + 1;
    phaseSeek.setAttribute("aria-valuetext", "Phase " + phases[phase].textContent);
    field("phase-back").disabled = phase === 0;
    field("phase-next").disabled = phase === 3;
    field("equation").textContent = expressions[phase];
    field("description").textContent = lessons[phase];
    if (announce) {
      const cue = [
        ["send","batch","Bring the next stack","Take 64 examples"],
        ["brew","predict","Try the current recipe",f ? "Chance of "+target+" · "+(100*f.probability).toFixed(2)+"%" : "Predict the next token"],
        ["score","measure","Taste and check the order",f ? "Token penalty · "+f.penalty.toFixed(3) : "Measure the token penalty"],
        ["adjust","adjust","Turn the dials",f ? "Weight · " + expressions[phase] : "Update the weights"]
      ][phase];
      if (f) frame(phase === 3 ? 1 : 0,false);
      beat(...cue,{scrub,count:64,words:f ? [f.input_token] : [],target:f?.target_token,
        probability:phase >= 1 ? f?.probability : undefined,penalty:phase >= 2 ? f?.penalty : undefined,
        weightBefore:phase === 3 ? f?.weight_before : undefined,weightAfter:phase === 3 ? f?.weight_after : undefined});
    }
    drawPhase();
    if (!tour) stopTour();
  }
  function startTour() {
    pause();
    field("guide").textContent = "Pause phases";
    tour = setInterval(() => {
      if (root.hidden || document.hidden || phase === 3) return stopTour();
      showPhase(phase + 1);
    }, 5200);
    if (paused) {
      paused = false;
      motions.forEach(item => item.play());
    } else {
      showPhase(phase === 3 ? 0 : phase);
    }
  }
  function selectPhase(index) { stopMotion(); showPhase(index,true,true); }
  phaseSeek.oninput = () => selectPhase(phaseSeek.valueAsNumber - 1);
  phases.forEach((button, i) => { button.onclick = () => selectPhase(i); });
  field("phase-back").onclick = () => selectPhase(phase - 1);
  field("phase-next").onclick = () => selectPhase(phase + 1);
  field("guide").onclick = () => {
    if (tour) {
      paused = true;
      stopTour();
    } else startTour();
  };
  showPhase(0);
  function frame(i,announce=true,scrub=false) {
    const row = rows[i];
    const end = rows.length - 1;
    step.value = i;
    field("rewind").disabled = i === 0;
    field("forward").disabled = i === end;
    field("counter").textContent = "Update " + row.step + " / " + end;
    const training = row.train_loss.toFixed(3);
    const validation = row.val_loss.toFixed(3);
    const chance = (100 * row.p).toFixed(2) + "%";
    field("training").textContent = training;
    field("validation").textContent = validation;
    field("probability").textContent = chance;
    field("fill").style.width = chance;
    step.setAttribute("aria-valuetext", "Update " + i + " of " + end + ". Training loss " + training +
      ", validation loss " + validation + ", probability of 8 is " + chance);
    const x = n => 500 * n / end;
    const path = key => rows.slice(0, i + 1).map((r, k) =>
      (k ? "L" : "M") + x(k) + " " + (160 - 160 * r[key] / ymax)).join(" ");
    field("tcurve").setAttribute("d", path("train_loss"));
    field("vcurve").setAttribute("d", path("val_loss"));
    field("marker").setAttribute("d", "M" + x(i) + " 0v160");
    if (announce) beat(i ? "adjust" : "score","history",i ? "Check the new settings" : "Taste before practice",
      "Chance of “8” · "+chance,{scrub,action:"training",group:"Training",step:row.step,loss:row.train_loss,
        priorLoss:rows[i-1]?.train_loss,validationLoss:row.val_loss,priorValidationLoss:rows[i-1]?.val_loss,
        target:"8",probability:row.p,priorProbability:rows[i-1]?.p});
    if (i === end) pause();
  }
  function pause() {
    clearInterval(timer);
    timer = null;
    play.textContent = "Play";
  }
  function start() {
    stopTour();
    if (step.valueAsNumber === rows.length - 1) frame(0);
    play.textContent = "Pause";
    timer = setInterval(() => {
      if (root.hidden || document.hidden) return pause();
      frame(step.valueAsNumber + 1);
    }, Math.min(650, 6500 / (rows.length - 1)));
  }
  play.onclick = () => timer ? pause() : start();
  step.oninput = () => { stopMotion(); frame(step.valueAsNumber,true,true); };
  field("rewind").onclick = () => { stopMotion(); frame(step.valueAsNumber - 1,true,true); };
  field("forward").onclick = () => { stopMotion(); frame(step.valueAsNumber + 1,true,true); };
  function stopMotion() { paused = false; pause(); stopTour(); }
  function restore(diagram) {
    const replaced = diagram.run !== run;
    root.querySelector(".pr-box").hidden = replaced;
    field("replaced").hidden = !replaced;
    if (replaced) return;
    position.value = diagram.position;
    position.oninput();
    showPhase(diagram.phase,false);
    if (rows) frame(diagram.step,false);
  }
  window.addEventListener("workshop-selection",({detail:{frame,mode}}) => {
    const wasHeld = held;
    held = mode !== "live" && frame.diagram?.type === "practice" ? frame.diagram : null;
    for (const button of [play,field("guide")]) {
      button.disabled = mode !== "live";
      button.title = button.disabled ? "Choose Live to play this animation" : "";
    }
    if (mode !== "live") stopMotion();
    if (held || wasHeld) restore(held || root.cafeEvent.diagram);
  });
  motion.addEventListener("change", stopMotion);
  new MutationObserver(() => { if (root.hidden) stopMotion(); }).observe(root, {attributes:true, attributeFilter:["hidden"]});

  field("form").onsubmit = async event => {
    event.preventDefault();
    stopMotion();
    const count = field("steps");
    const train = field("train");
    if (train.disabled) return;
    count.disabled = train.disabled = true;
    beat("send","request","Send the practice order","Request "+count.value+" updates",{kind:"guide"});
    field("state").textContent = "Training now on this Mac. Measurements will be ready after the run.";
    field("replay").hidden = true;
    try {
      const response = await fetch("api/practice", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({steps: count.valueAsNumber})
      });
      const data = await response.json();
      if (!response.ok) {
        beat("error","error","Pause the order","The practice run failed",{kind:"guide"});
        field("state").textContent = data.error;
        return;
      }
      run++;
      rows = data.history;
      stopTour();
      paused = false;
      first = data.first_update;
      field("source").textContent = "Recorded · First update only";
      showPhase(0,false);
      const end = rows.length - 1;
      step.max = end;
      ymax = Math.ceil(Math.max(...rows.flatMap(row => [row.train_loss, row.val_loss])));
      field("max").textContent = ymax;
      field("end").textContent = end;
      field("example").textContent = "From this run · First row in the first batch";
      sequence(data.example);
      field("final").textContent = "Final answer after " + end + (end === 1 ? " update" : " updates");
      field("generated").textContent = data.generated || "(The model immediately stopped.)";
      field("replay").hidden = false;
      field("state").textContent = "Training complete. Replay uses the recorded measurements. No weights were saved.";
      const auto = !motion.matches && !root.hidden && !held;
      frame(end,!auto);
      if (auto) startTour();
      if (held) restore(held);
    } catch {
      beat("error","error","Pause the order","Could not load the run",{kind:"guide"});
      field("state").textContent = "Could not load the run. Open the studio from the local server and try again.";
    } finally {
      count.disabled = train.disabled = false;
    }
  };
})();
