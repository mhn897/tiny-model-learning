(() => {
  const tokens = text => text.toLowerCase().replaceAll('café','cafe').match(/[\p{L}\p{N}_]+|[^\p{L}\p{N}_\s]/gu) || []
  const markers = text => /<(pad|unk|bos|answer|eos)>/.test(tokens(text).join(''))
  const normalized = text => tokens(text).join(' ')
  const fits = text => [...text].length <= 240 && tokens(text).length <= 22
  const stopped = data => data.steps.at(-1)?.token === '<eos>'
  const safeReply = data => stopped(data) && data.text && tokens(data.text).length <= 8 &&
    !markers(data.text) && !/(?:^|\s)(\S+(?:\s+\S+)*?)\s+\1(?:\s|$)/u.test(data.text)
  const el = id => document.getElementById(id)
  const write = (id, value) => { el(id).textContent = value }
  const context = `
    <style>
      .fb-box{display:grid;gap:10px;grid-template-columns:minmax(0,1fr);padding:14px 16px;border-radius:13px;background:var(--paper);border:1px solid var(--rule)}
      .fb-box .row{gap:5px 12px}
      .fb-toggle{display:inline-flex;align-items:center;gap:9px;font-size:15px;font-weight:650;cursor:pointer}
      .fb-toggle input{width:18px;height:18px;min-height:18px;margin:0}
      .fb-box .text{min-height:34px;padding:4px;font-size:14px}
      .fb-bits{display:flex;flex-wrap:wrap;align-items:center;gap:5px;font:600 14px/1.5 var(--mono)}
      .fb-bits span{padding:4px 8px;border-radius:7px;color:var(--blue);background:var(--sky);white-space:pre-wrap;max-width:100%}
      .fb-bits .fb-reply{color:var(--jade);background:var(--mint)}
      .fb-bits .fb-passage{color:var(--warm);background:var(--peach)}
      .fb-bits .fb-current{color:var(--card);background:var(--ink)}
      .fb-bits:empty,.fb-box p:empty{display:none}
      .fb-muted{font-size:14px;color:var(--muted)}
      .fb-alert{font-size:14px;color:var(--warm)}
      #fbGuide{display:flex;flex-wrap:wrap;gap:5px;list-style:none;padding:0;margin-bottom:6px}
      #fbGuide li{padding:4px 9px;border-radius:7px;background:var(--paper);font-size:14px;color:var(--muted)}
      #fbGuide [aria-current]{color:var(--card);background:var(--blue);font-weight:650}
      #fbCue{font-size:15px}
      #chat.fb-practice :is(#question,#suggest,#chatVectors,#fbContext,#fbTurns){display:none}
      #fbPractice{scroll-margin-block:14px;color:var(--blue);margin-bottom:10px}
      #fbContext{margin-top:12px}
      #fbTurns{gap:10px}
      #fbBack{justify-self:start}
      #fbPick{max-width:min(100%,46ch);text-overflow:ellipsis;font-size:15px}
      .fb-exchange{display:grid;grid-template-columns:1fr 1.4fr;gap:10px 20px}
      .fb-exchange p{white-space:pre-wrap;font:21px/1.3 var(--serif);margin-top:2px}
      #fbReply{color:var(--jade)}
      #fbEditor{padding-top:15px;border-top:1px dashed var(--line)}
      #fbEditor .fb-fields{display:grid;grid-template-columns:1.25fr 1fr 1fr;gap:12px}
      #fbEditor .fb-fields label{display:grid;align-content:start;gap:5px;font-size:14px;color:var(--blue);font-weight:650}
      #fbEditor :is(input,textarea){color:var(--ink);font-size:16px;font-weight:400}
      #fbQuestion{field-sizing:content;line-height:1.45;resize:vertical}
      #fbEditor :is(input,textarea):read-only{background:var(--paper);border-style:dashed}
      #fbEditor .fb-fields label:nth-child(2){color:var(--jade)}
      .fb-choice{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
      .fb-choice>div,.fb-stage{display:flex;flex-direction:column;align-items:flex-start;gap:8px;padding:13px 15px;background:var(--card);border:1px solid var(--rule);border-radius:12px}
      .fb-choice>div>p:first-of-type{flex:1}
      .fb-choice b{color:var(--blue)}
      .fb-choice>div+div b{color:var(--jade)}
      #fbPreview{align-self:stretch;background:var(--sky);color:var(--blue);border-radius:8px;padding:9px 11px;font-size:14px}
      #fbPreview span{display:block;font:15px/1.5 var(--mono);margin-top:2px}
      #fbPreview span,#fbOriginal,.fb-stage p{white-space:pre-wrap}
      .fb-choice button{margin-top:auto}
      .fb-choice #fbPrepare{padding-left:0}
      #correctionProgress{scroll-margin-block:15px;gap:12px}
      #fbFlow{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(210px,100%),1fr));gap:10px}
      .fb-stage{min-width:0;align-items:stretch;padding:13px;gap:5px;color:var(--muted)}
      .fb-stage svg{width:100%;height:56px;display:block;overflow:visible}
      .fb-stage[data-status=active]{color:var(--blue);background:var(--sky);border-color:var(--blue)}
      .fb-stage[data-status=done]{color:var(--ink)}
      .fb-stage[data-status=done] svg{color:var(--jade)}
      .fb-stage[data-stage=correct][data-status=done]{background:var(--mint);border-color:var(--jade)}
      .fb-stage .fb-wire{stroke-dasharray:5 5}
      .fb-stage[data-status=active] .fb-wire{animation:fb-move .65s linear infinite}
      .fb-stage[data-status=active] .fb-core{transform-origin:78px 26px;animation:fb-beat .8s ease-in-out infinite alternate}
      .fb-output{font:21px/1.33 var(--serif);padding-top:8px;border-top:1px solid var(--rule);overflow:auto;max-height:162px;margin-top:auto}
      .fb-output span{display:inline-block;max-width:100%;animation:fb-pop .22s ease-out}
      .fb-output i{font:600 12px var(--mono);color:var(--jade)}
      .fb-stage progress{width:100%;height:10px;accent-color:var(--jade)}
      #fbLesson{padding:12px 14px;background:var(--sky);color:var(--blue);border-radius:10px;font-size:15px}
      @keyframes fb-pop{from{opacity:.35;transform:translateY(5px)}}
      @keyframes fb-move{to{stroke-dashoffset:-30}}
      @keyframes fb-beat{to{transform:scale(1.12)}}
      @media(max-width:760px){#fbEditor .fb-fields,.fb-choice,.fb-exchange{grid-template-columns:minmax(0,1fr)}.fb-box{padding:12px}}
      @media(prefers-reduced-motion:reduce){#fbFlow *{animation:none!important}}
    </style>
    <div id="fbPractice" tabindex="-1" hidden>
      <h3 id="fbSource"></h3>
      <p class="fb-muted" id="fbOrigin"></p>
    </div>
    <ol id="fbGuide" aria-label="From prediction to practice">
      <li>1 · Predict</li><li>2 · Check</li><li>3 · Try a clue</li><li>4 · Teach once</li><li>5 · Check again</li>
    </ol>
    <p id="fbCue" role="status"></p>
    <div class="fb-box" id="fbContext">
      <div class="row">
        <label class="fb-toggle"><input id="fbInclude" type="checkbox" checked>Include recent chat</label>
        <div class="row start"><span class="tag" id="fbBudget"></span><button type="button" id="fbClear" class="text">Clear context</button></div>
      </div>
      <div class="row" id="fbDoc" hidden>
        <strong id="fbDocSource"></strong>
        <button type="button" class="text" id="fbDocRemove">Remove passage</button>
      </div>
      <div class="fb-bits" id="fbPacked" aria-label="Input in order"></div>
      <p class="fb-muted" id="fbPacking"></p>
      <p class="fb-alert" id="fbUnknown"></p>
      <details class="fb-muted">
        <summary>How does chat become context?</summary>
        <p>Imagine handing a new barista a slip that says “Make it iced”. The earlier order, “one latte”, tells them what “it” means. Words sent along with your question are <strong>context</strong>. Every send starts fresh. The app copies recent wording onto the new slip when it fits.</p>
        <p>Your question gets space first on a 22-token slip. Blue shows earlier questions, green shows short replies and the solid block is your question. An orange passage takes the place of recent chat for one send. “Correct this reply” excludes a bad answer. Clearing context leaves model settings and replays intact.</p>
      </details>
    </div>`
  const editor = `
    <div class="fb-box" id="fbHistory" hidden>
      <div class="stack" id="fbTurns">
        <div class="row">
          <div class="row start"><span class="tag">Your chat</span><select id="fbPick" aria-label="Choose a chat reply"></select></div>
          <button type="button" id="fbFix" class="soft" aria-expanded="false" aria-controls="fbEditor">Correct this reply</button>
        </div>
        <div class="fb-exchange">
          <div><small>You asked</small><p id="fbAsked"></p></div>
          <div><small id="fbWhen"></small><p id="fbReply"></p></div>
        </div>
        <p class="fb-muted" id="fbExpected"></p>
        <div class="row">
          <details id="fbDetails" class="fb-muted"><summary>Original input with context</summary><p id="fbOriginal"></p></details>
          <p class="fb-muted" id="fbUsed"></p>
          <button type="button" id="fbUndo" class="text">Undo exclusion</button>
        </div>
      </div>
      <div class="stack" id="fbEditor" hidden>
        <div>
          <h3>Can a correction change the next answer?</h3>
          <p class="fb-muted">Is it enough to write “oat milk” on one order, or does the barista need practice? Both tests leave out chat history and documents.</p>
        </div>
        <div class="fb-fields">
          <label>Stand-alone question<textarea id="fbQuestion" rows="1" autocomplete="off"></textarea></label>
          <label>Correct answer<input type="text" id="fbAnswer" placeholder="What should it say?" autocomplete="off"></label>
          <label>Optional clue<input type="text" id="fbClue" placeholder="Uses your correction" autocomplete="off"></label>
        </div>
        <p class="fb-alert" id="fbLimits"></p>
        <div class="fb-choice">
          <div>
            <b>Change the input</b>
            <p class="fb-muted">Write a reminder on the middle slip only. Compare all three replies. The model’s settings (weights) stay fixed. A match could be copying the clue.</p>
            <div id="fbPreview" hidden><b id="fbClueSize"></b><span id="fbClueText"></span></div>
            <p class="fb-alert" id="fbTryNote"></p>
            <button type="button" id="fbTry" class="primary">Try context only</button>
          </div>
          <div>
            <b>Change the model</b>
            <p class="fb-muted">Teach once adjusts the weights for this run only, using the question and answer without the clue. The next reply might still be wrong. Future builds start fresh.</p>
            <p class="fb-alert" id="fbTeachNote"></p>
            <button type="button" id="fbPrepare" class="text">Edit training examples →</button>
            <button type="button" id="fbTeach" class="teal">Teach once</button>
          </div>
        </div>
        <div id="correctionProgress" class="stack" tabindex="-1" hidden>
          <div class="row"><h3 id="fbHeading"></h3><span class="tag" id="fbRunning" role="status"></span></div>
          <div id="fbFlow"></div>
          <p id="fbLesson" role="status"></p>
          <p class="fb-muted" id="fbTransfer"></p>
        </div>
        <p id="fbError" class="fb-alert" role="alert"></p>
        <button type="button" id="fbBack" class="soft" hidden>← Back to retry</button>
      </div>
    </div>`
  const icons = {
    before:'<path d="M7 12h29v21H19l-7 6v-6H7zM14 19h14m-14 7h9"/>',
    withClue:'<rect x="2" y="5" width="29" height="20" rx="4" fill="var(--peach)" stroke="var(--warm)"/><path stroke="var(--warm)" d="M9 11h14M9 17h9"/><path fill="var(--card)" d="M12 20h29v18H24l-7 6v-6h-5z"/><path d="M19 27h13m-13 5h8"/>',
    correct:'<rect x="3" y="8" width="35" height="35" rx="7"/><path d="m12 25 6 6 11-12"/>',
    after:'<path d="M35 14a15 15 0 1 0 2 20M35 5v10H25"/><path d="M19 20h10m-10 6h6"/>'
  }
  function diagram(stage) {
    return `<svg viewBox="0 0 156 52" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
      ${icons[stage]}
      <path class="fb-wire" d="M45 26h14m38 0h18"/>
      <g class="fb-core">
        <path d="M66 14l24 12-24 12V14m24 0L66 26l24 12V14" opacity=".6"/>
        <g fill="var(--card)">
          <circle cx="66" cy="14" r="4"/><circle cx="66" cy="26" r="4"/><circle cx="66" cy="38" r="4"/>
          <circle cx="90" cy="14" r="4"/><circle cx="90" cy="26" r="4"/><circle cx="90" cy="38" r="4"/>
        </g>
      </g>
      ${stage === 'correct' ? '<path d="M121 13h32m-32 13h32m-32 13h32"/><g fill="var(--card)"><circle cx="128" cy="13" r="4"/><circle cx="142" cy="26" r="4"/><circle cx="134" cy="39" r="4"/></g>' :
        '<path d="M121 12h30v21h-5v6l-7-6h-18z"/><path d="M128 19h15m-15 7h10"/>'}
    </svg>`
  }
  function card(stage,title,input) {
    const box = document.createElement('article')
    box.className = 'fb-stage'
    box.dataset.stage = stage
    box.innerHTML = '<strong></strong>' + diagram(stage) + '<p class="fb-muted"></p><div class="fb-output"></div><small>Waiting</small>'
    box.firstElementChild.textContent = title
    box.querySelector('p').textContent = input
    el('fbFlow').append(box)
    const output = box.querySelector('.fb-output')
    const note = box.lastElementChild
    function show(reply, target, saved = false) {
      box.dataset.status = 'done'
      output.textContent = reply.text || (stopped(reply) ? 'Stopped immediately' : 'Empty reply')
      const match = stopped(reply) && normalized(target) === reply.text
      note.textContent = (saved ? 'Earlier · ' : '') + 'Step ' + reply.step +
        (match ? ' · Exact match + stop' : stopped(reply) ? ' · Different' : ' · No stop')
    }
    function errorBars(before,after) {
      box.dataset.status = 'done'
      output.replaceChildren()
      for (const [label,value] of [['Before',before],['After',after]]) {
        const meter = document.createElement('progress')
        meter.max = Math.max(before,after,0.001)
        meter.value = value
        meter.setAttribute('aria-label',label + ' answer loss')
        output.append(label + ' ' + value.toFixed(3),meter)
      }
      note.textContent = 'Answer loss · lower means less surprise'
    }
    function advance(event,target) {
      box.dataset.status = 'active'
      const {phase,index,token,result} = event
      if (phase === 'send') box.scrollIntoView({block:'nearest'})
      if (phase === 'reply') {
        box.dataset.status = 'done'
        if (stage !== 'correct' && result) show(result,target)
        if (stage === 'correct' && result?.feedback) errorBars(result.feedback.before,result.feedback.after)
        return
      }
      if (phase === 'token') {
        const word = document.createElement(token === '<eos>' ? 'i' : 'span')
        word.textContent = token === '<eos>' ? 'STOP' : token
        output.append(word,' ')
        output.scrollTop = output.scrollHeight
      }
      const labels = {
        send:'Sending to local model', server:'Checking input', tokens:'Looking up token IDs',
        forward:stage === 'correct' ? 'Scoring the right answer' : 'Predicting token ' + index,
        token:'Read token ' + index, loss:'Measured answer loss', update:'Weights updated'
      }
      note.textContent = labels[phase] || 'Working…'
      if ((phase === 'loss' || phase === 'update') && Number.isFinite(event.loss)) output.textContent = 'Loss ' + event.loss.toFixed(3)
    }
    return {show,advance,errorBars}
  }

  window.mountFeedback = (contextHost,feedbackHost,{askInput,experiment,prepareExamples}) => {
    contextHost.innerHTML = context
    feedbackHost.innerHTML = editor
    const pick = el('fbPick')
    const include = el('fbInclude')
    const question = el('fbQuestion')
    const answer = el('fbAnswer')
    const clue = el('fbClue')
    const emptyProgress = el('correctionProgress').cloneNode(true)
    const history = []
    let step = 0, vocab = new Set(), examples = [], busy = false, offline = false
    let running = false, cleared = 0, version = 0, savedHint
    let draft, lesson, stage
    const selected = () => history[Number(pick.value)]
    const missing = text => [...new Set(tokens(text).filter(token => !vocab.has(token)))]
    function guide(next) {
      stage = next
      const steps = el('fbGuide').children
      for (const item of steps) item.removeAttribute('aria-current')
      steps[stage].setAttribute('aria-current','step')
      write('fbCue',[
        'Pick a question below and guess the answer before you send. This is inference. Like a barista filling an order, the model uses what it knows. It predicts one piece at a time without learning.',
        'Check the reply against the order. If it missed, choose “Correct this reply” below. Asking alone leaves the model unchanged.',
        'Try context only. A clue is a note on one order. Leave it blank to use the correct answer as the note.',
        'Teach once gives the barista one practice order. Check the next reply without the note.',
        lesson ? 'Compare both replies and the loss below. Go back to retry the original form without a clue.' :
          'Compare both replies and the loss below. Then try a different question to see what carried over.'
      ][stage])
    }
    guide(0)
    function practice({prompt,answer:target,source,origin,back}) {
      if (busy || offline || running || lesson || !source || !origin || source === origin || typeof back !== 'function' ||
          !examples.some(row => row.prompt === prompt && row.answer === target)) return false
      const progress = el('correctionProgress')
      lesson = {prompt,target,back,progress,savedHint,stage,hidden:el('fbEditor').hidden,
        question:question.value,answer:answer.value,clue:clue.value,error:el('fbError').textContent}
      progress.replaceWith(emptyProgress.cloneNode(true))
      savedHint = null
      question.value = prompt
      question.rows = 6
      answer.value = target
      clue.value = ''
      question.readOnly = answer.readOnly = true
      el('chat').classList.add('fb-practice')
      el('fbHistory').hidden = el('fbEditor').hidden = el('fbPractice').hidden = el('fbBack').hidden = false
      write('fbSource','Practice with training form ' + source)
      write('fbOrigin','Keep form ' + origin + ' for the retry. Only this training card can be taught here. Your chat stays separate.')
      invalidate()
      correctionBeat()
      el('fbPractice').focus({preventScroll:true})
      el('fbPractice').scrollIntoView({block:'start'})
      return true
    }
    function leavePractice() {
      if (!lesson || running) return
      const saved = lesson
      lesson = null
      el('chat').classList.remove('fb-practice')
      el('fbPractice').hidden = el('fbBack').hidden = true
      el('fbHistory').hidden = !history.length
      el('fbEditor').hidden = saved.hidden
      question.readOnly = answer.readOnly = false
      question.value = saved.question
      question.rows = 1
      answer.value = saved.answer
      clue.value = saved.clue
      savedHint = saved.savedHint
      el('correctionProgress').replaceWith(saved.progress)
      write('fbError',saved.error)
      guide(saved.stage)
      controls()
    }
    function pack(current) {
      const pieces = []
      if (draft) pieces.push({type:'passage',text:draft.passage})
      if (current) pieces.push({type:'current',text:current})
      let kept = 0, replies = 0
      if (!draft && include.checked && fits(current)) {
        for (let i = history.length - 1; i >= cleared; i--) {
          const turn = history[i]
          const rest = pieces.map(piece => piece.text).join(' ')
          const withReply = turn.eligible && !turn.rejected && fits([turn.question,turn.reply,rest].join(' ').trim())
          if (!fits([turn.question,rest].join(' ').trim())) break
          if (withReply) {
            pieces.unshift({type:'reply',text:turn.reply})
            replies++
          }
          pieces.unshift({type:'earlier',text:turn.question})
          kept++
        }
      }
      return {pieces,kept,replies,text:pieces.map(piece => piece.text).join(' ')}
    }
    function preview() {
      const current = askInput.value.trim()
      const {pieces,text,kept,replies} = pack(current)
      const packed = el('fbPacked')
      packed.replaceChildren()
      for (const {type,text} of pieces) {
        const chip = document.createElement('span')
        chip.className = 'fb-' + type
        chip.textContent = text
        chip.title = {current:'New question',earlier:'Earlier question',reply:'Earlier model reply',passage:'Document passage'}[type]
        if (packed.hasChildNodes()) packed.append(' ')
        packed.append(chip)
      }
      const dropped = history.length - cleared - kept
      const unknown = missing(text)
      const issue = fits(text) ? '' : 'Shorten your question to 22 tokens and 240 characters. Punctuation counts too.'
      askInput.setCustomValidity(issue)
      write('fbBudget',tokens(text).length + '/22 tokens · ' + [...text].length + '/240 chars')
      el('fbDoc').hidden = !draft
      write('fbDocSource',draft?.source || '')
      write('fbPacking',draft ? 'The orange passage replaces recent chat on this slip. ' +
        (draft.automatic ? 'Editing searches again. ' : 'Editing removes this passage. ') + 'Compare the reply with the original text.' :
        !include.checked ? 'Recent chat is off. Only your new question is on this slip.' :
        history.length === cleared ? 'Each send gets a fresh order slip. You can carry earlier words forward.' :
        (current ? 'Going in' : 'Available before you type') + ' · ' + kept + ' earlier question' + (kept === 1 ? '' : 's') +
        ' · ' + replies + (replies === 1 ? ' reply' : ' replies') +
        (dropped ? ' · ' + dropped + ' older turn' + (dropped === 1 ? '' : 's') + ' left out' : '') +
        (kept > replies ? ' · ' + (kept - replies) + (kept - replies === 1 ? ' reply' : ' replies') + ' skipped' : '') + '.')
      write('fbUnknown',issue || (unknown.length ? 'These pieces all read as the same unknown token, <unk> · ' + unknown.join(', ') : ''))
      el('fbClear').disabled = busy || running || history.length === cleared
      el('fbDocRemove').disabled = busy || running
      include.disabled = busy || running || !!draft
    }
    function attach({prompt,query,source,automatic = false}) {
      if (!automatic) askInput.value = query
      draft = {passage:prompt.slice(0,-query.length).trimEnd(),source,automatic}
      preview()
    }
    function detach() {
      if (!draft) return
      draft = null
      preview()
    }
    function values() {
      const prompt = lesson?.prompt ?? question.value.trim()
      const target = lesson?.target ?? answer.value.trim()
      return {prompt,answer:target,clue:clue.value.trim() || target,step}
    }
    function controls() {
      const locked = busy || running
      for (const input of [pick,el('fbFix'),el('fbUndo')]) input.disabled = locked || !!lesson
      for (const input of [question,answer,clue,el('fbBack')]) input.disabled = locked
      const {prompt,answer:target,clue:hint} = values()
      const combined = hint + ' ' + prompt
      const unknown = missing(prompt + ' ' + target)
      const missingClue = missing(combined)
      const issue = !fits(prompt) || !fits(target) ? 'Keep the question and answer to 22 tokens and 240 characters each.' :
        markers(prompt) || markers(target) ? 'Leave model control markers out of the question and answer.' : ''
      const contextIssue = !fits(combined) ? 'The clue and question together need to fit 22 tokens and 240 characters. Shorten either one.' :
        markers(hint) ? 'Leave model control markers out of the clue.' : ''
      const valid = prompt && target && !issue
      const key = normalized(prompt)
      const row = examples.findIndex(item => normalized(item.prompt) === key)
      const conflict = valid && row >= 0 && normalized(examples[row].answer) !== normalized(target)
      write('fbLimits',issue)
      el('fbPreview').hidden = !valid || !!contextIssue
      write('fbClueSize','Clue + question · ' + tokens(combined).length + '/22 tokens')
      write('fbClueText',combined)
      write('fbTryNote',contextIssue || (missingClue.length ? 'Input pieces that become <unk> · ' + missingClue.join(', ') : ''))
      write('fbTeachNote',[
        conflict && 'Row ' + (row + 1) + ' teaches “' + examples[row].answer + '”. Training on that row again could pull the model back.',
        unknown.length > 0 && 'New pieces · ' + unknown.join(', ') + '. Add them to examples and rebuild to teach them.',
        step >= 600 && 'All 600 steps used. Start a new model to teach again.'
      ].filter(Boolean).join(' '))
      el('fbPrepare').hidden = !!lesson || !valid || (!conflict && !unknown.length)
      el('fbPrepare').disabled = locked || offline
      el('fbTry').disabled = locked || offline || !valid || !!contextIssue
      el('fbTeach').disabled = locked || offline || !valid || !!unknown.length || step >= 600
      write('fbTeach',step >= 600 ? 'Teach once · limit reached' : 'Teach once · ' + step + ' → ' + (step + 1))
    }
    function showExclusion() {
      const turn = selected()
      const excluded = turn.rejected || !turn.eligible
      write('fbUsed',Number(pick.value) < cleared ? 'This turn was cleared from context.' :
        excluded ? (turn.rejected ? 'This reply is excluded. The question can still carry forward.' :
        'Only the question can carry forward. The reply was empty, long, repetitive or contained model controls.') :
        'This reply can go into the next question if it fits.')
      el('fbUndo').hidden = !turn.rejected || !turn.eligible || Number(pick.value) < cleared
      preview()
    }
    function openEditor(open) {
      el('fbEditor').hidden = !open
      el('fbFix').setAttribute('aria-expanded',open)
      write('fbFix',open ? 'Close correction' : 'Correct this reply')
      guide(open ? 2 : 1)
      if (open) {
        selected().rejected = true
        answer.focus()
      }
      showExclusion()
    }
    function invalidate() {
      el('correctionProgress').hidden = true
      write('fbError','')
      if (!el('fbEditor').hidden) guide(2)
      controls()
    }
    function select() {
      const turn = selected()
      write('fbAsked',turn.question)
      write('fbWhen','Model · step ' + turn.step)
      write('fbReply',turn.reply || 'Stopped immediately')
      el('fbDetails').hidden = turn.prompt === turn.question
      el('fbDetails').open = false
      write('fbOriginal',turn.prompt)
      question.value = turn.question
      answer.value = turn.expected || ''
      clue.value = ''
      write('fbExpected',turn.expected ? 'Training card · “' + turn.expected + '” · ' +
        (turn.match ? 'Exact match and stop.' : 'Different. Open “Correct this reply” to try the card’s answer.') : '')
      savedHint = null
      openEditor(false)
      invalidate()
    }
    function record({question,prompt,data}) {
      if (lesson) return
      draft = null
      const expected = prompt === question && examples.find(row => row.prompt === question)?.answer
      const match = expected && stopped(data) && normalized(expected) === normalized(data.text)
      history.push({question,prompt,reply:data.text,step:data.step,eligible:!!safeReply(data),rejected:false,expected,match})
      const index = history.length - 1
      const label = question.length > 54 ? question.slice(0,54) + '…' : question
      pick.prepend(new Option('Turn ' + (index + 1) + ' · ' + label,String(index)))
      pick.value = String(index)
      el('fbHistory').hidden = false
      select()
    }
    function reset() {
      draft = null
      version++
      running = false
      leavePractice()
      history.length = cleared = 0
      savedHint = null
      include.checked = true
      pick.replaceChildren()
      question.value = answer.value = clue.value = ''
      for (const id of ['fbAsked','fbWhen','fbReply','fbExpected','fbSource','fbOrigin','fbOriginal','fbFlow','fbLesson','fbTransfer','fbUsed']) write(id,'')
      el('fbHistory').hidden = el('fbEditor').hidden = true
      guide(0)
      invalidate()
      preview()
    }
    function update(state) {
      step = state.step
      vocab = new Set(state.vocab)
      examples = state.examples || []
      busy = state.busy
      offline = state.offline
      controls()
      preview()
    }
    function explain({before,withClue,after,feedback},target) {
      const same = a => before.text === a.text && stopped(before) === stopped(a)
      if (feedback) {
        const direction = feedback.after < feedback.before ? 'fell. The correct pieces became less surprising on average.' :
          feedback.after > feedback.before ? 'rose. The correct pieces became more surprising on average.' : 'stayed flat.'
        const changed = same(after) ? 'The reply stayed the same. A shift in scores may leave the top choice unchanged.' :
          stopped(after) && after.text === normalized(target) ? 'The new reply matches your correction, even without a clue.' :
            'The reply changed, but still misses your target.'
        write('fbLesson','One weight update. Answer loss ' + direction + ' ' + changed)
        write('fbTransfer','Loss measures surprise at each correct piece, including the stop signal. ' + (lesson ?
          'Choose Back to retry to see whether that practice helped with the original form. It could still miss.' :
          'Turn off recent chat and document search. Try a reworded question, then an unrelated one to check for side effects.'))
        guide(4)
      } else {
        write('fbLesson',(same(withClue) ? 'The clue left the reply unchanged.' : 'The clue changed the reply.') +
          (same(after) ? ' Remove the clue and you get the original reply.' : ' The final reply differs from the first. Check the replays.') +
          ' All three used the same weights.')
        write('fbTransfer','Only the middle slip had a reminder. Keep these fields and choose Teach once to test what changes after one practice order.')
        guide(3)
      }
      el('fbLesson').scrollIntoView({block:'nearest'})
    }
    async function compare(teach) {
      if (running || el(teach ? 'fbTeach' : 'fbTry').disabled) return
      const run = version
      const {prompt,clue,answer,step} = values()
      const key = JSON.stringify([prompt,clue,answer,step])
      const prior = teach && savedHint?.key === key ? savedHint.reply : null
      running = true
      guide(teach ? 3 : 2)
      controls()
      preview()
      write('fbError','')
      write('fbLesson','')
      write('fbTransfer','')
      write('fbFlow','')
      write('fbHeading',teach ? 'What changes after one step?' : 'What changes when the clue disappears?')
      write('fbRunning','Starting at step ' + step)
      const cards = {before:card('before','Question alone',prompt)}
      if (!teach || prior) cards.withClue = card('withClue',prior ? 'Earlier clue test' : 'With clue',clue + ' ' + prompt)
      if (prior) cards.withClue.show(prior,answer,true)
      if (teach) cards.correct = card('correct','One update','Target · ' + answer + ' + stop')
      cards.after = card('after',teach ? 'After teaching' : 'Clue removed',prompt)
      const panel = el('correctionProgress')
      panel.hidden = false
      panel.focus({preventScroll:true})
      panel.scrollIntoView({block:'nearest'})
      try {
        const result = await experiment({prompt,clue,answer,teach,step},event => {
          if (run !== version) return
          if (event.phase === 'send') {
            const labels = {before:'Question alone',withClue:'Clue added',correct:'Teaching',after:'Rechecking'}
            write('fbRunning','Live · ' + labels[event.stage])
          }
          cards[event.stage]?.advance(event,answer)
        })
        if (run !== version) return
        cards.before.show(result.before,answer)
        if (teach) cards.correct.errorBars(result.feedback.before,result.feedback.after)
        else {
          cards.withClue.show(result.withClue,answer)
          savedHint = {key,reply:result.withClue}
        }
        cards.after.show(result.after,answer)
        write('fbRunning',teach ? 'Step ' + step + ' → ' + result.step : 'Step ' + step + ' · fixed weights')
        explain(result,answer)
      } catch (error) {
        if (run !== version) return
        for (const box of el('fbFlow').querySelectorAll('.fb-stage:not([data-status=done])')) {
          box.dataset.status = 'stopped'
          box.lastElementChild.textContent = 'Incomplete'
        }
        write('fbRunning','Interrupted')
        write('fbError',error.message)
      } finally {
        if (run === version) {
          running = false
          preview()
          controls()
        }
      }
    }
    function contextBeat() {
      const {text,kept} = pack(askInput.value.trim())
      window.workshopBeat?.({page:3,kind:'live',action:'chat',phase:'context',scene:'write',words:tokens(text),
        cafeTitle:kept ? 'Clip earlier orders together' : 'Set earlier orders aside',
        labTitle:kept + ' earlier ' + (kept === 1 ? 'turn' : 'turns') + ' included'})
    }
    function correctionBeat(field) {
      const {prompt,clue:hint,answer:target} = values()
      const edit = !el('fbEditor').hidden
      const reminder = field === clue
      window.workshopBeat?.({page:3,kind:'live',action:'correct',phase:'draft',scene:'write',
        words:tokens(reminder ? hint + ' ' + prompt : edit ? prompt + ' ' + target : prompt),
        cafeTitle:reminder ? 'Add a reminder' : edit ? 'Rewrite the order' : 'Review the order',
        labTitle:reminder ? 'Draft a temporary clue' : edit ? 'Draft only · weights unchanged' : 'Review the previous question'})
    }
    include.onchange = () => { preview(); contextBeat() }
    el('fbClear').onclick = () => {
      cleared = history.length
      showExclusion()
      contextBeat()
    }
    el('fbDocRemove').onclick = () => { detach(); contextBeat() }
    askInput.addEventListener('input',() => {
      draft = null
      preview()
    })
    pick.onchange = () => { select(); correctionBeat() }
    el('fbFix').onclick = () => {
      openEditor(el('fbEditor').hidden)
      correctionBeat()
    }
    el('fbUndo').onclick = () => {
      selected().rejected = false
      openEditor(false)
      contextBeat()
    }
    for (const field of [question,answer,clue]) field.oninput = () => {
      if (field === question && question.value.includes('\n')) question.value = question.value.replaceAll('\n',' ')
      invalidate()
      correctionBeat(field)
    }
    el('fbTry').onclick = () => compare(false)
    el('fbTeach').onclick = () => compare(true)
    el('fbBack').onclick = () => {
      if (busy || running || !lesson) return
      const {back} = lesson
      leavePractice()
      back()
    }
    el('fbPrepare').onclick = async () => {
      const {prompt,answer} = values()
      write('fbError','')
      try {
        await prepareExamples({prompt,answer})
      } catch (error) {
        write('fbError',error.message)
      }
    }
    return {update,reset,record,attach,detach,practice,leavePractice,practicing:() => !!lesson,
      source:() => draft?.source,automatic:() => draft?.automatic,prompt:question => pack(question).text}
  }
})()
