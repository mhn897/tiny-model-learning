(() => {
  const layout = `
    <style>
      .rq{min-width:0;overflow-wrap:anywhere}
      .rq .rq-nav,.rq .rq-grid,.rq .rq-card,.rq .rq-fields{display:grid;gap:10px;grid-template-columns:repeat(3,minmax(0,1fr))}
      .rq .rq-nav button{padding:8px 3px}
      .rq .rq-nav [aria-current]{background:var(--sky);border-color:var(--blue);color:var(--blue)}
      .rq .rq-grid{grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:16px;align-items:start}
      .rq .rq-card{grid-template-columns:minmax(0,2fr) minmax(0,1fr)}
      .rq .rq-fields{grid-template-columns:repeat(4,minmax(0,1fr))}
      .rq .rq-pad{background:var(--paper);border:1px solid var(--rule);border-radius:12px;padding:14px;gap:10px}
      .rq .rq-ask input{flex:1 1 140px}
      .rq label{display:grid;gap:4px;font-size:14px;color:var(--muted);font-weight:600}
      .rq select{color:var(--ink);font-size:16px;font-weight:400;padding-inline:8px;width:100%}
      .rq .rq-chip button{border-radius:20px;padding:6px 7px;min-height:36px;font-size:14px}
      .rq .rq-chip [aria-pressed=true]{color:var(--jade);background:var(--mint);border-color:var(--jade)}
      .rq textarea,.rq code{font:14px/1.55 var(--mono)}
      .rq textarea{white-space:pre;tab-size:10;overflow:auto}
      .rq code{white-space:pre-wrap;display:block}
      .rq summary{color:var(--blue);padding-block:6px}
      .rq details[open]>summary{margin-bottom:6px}
      .rq .rq-warn{color:var(--warm)}
      .rq p:empty,.rq div:empty{display:none}
      .rq .rq-note{color:var(--jade);background:var(--mint);border-radius:9px;padding:10px 13px;font-size:15px}
      .rq .rq-field{padding:12px;border-radius:10px;background:var(--sky)}
      .rq .rq-field+.rq-field{background:var(--mint)}
      .rq .rq-field+.rq-field .tag{color:var(--jade)}
      .rq .rq-field p{font:22px/1.3 var(--serif);margin-top:3px}
      .rq .rq-score strong{display:block;font:32px/1.25 var(--serif);color:var(--blue)}
      .rq .rq-score{background:var(--sky);border-radius:10px;padding:12px}
      .rq .rq-line{border-top:1px dashed var(--line);padding:9px 0;font-size:15px}
      .rq .rq-line code{color:var(--muted);margin-top:5px}
      .rq .rq-practice{margin-top:8px}
      .rq .rq-practice button{max-width:100%;white-space:normal}
      .rq .rq-compare{grid-template-columns:repeat(2,minmax(0,1fr))}
      .rq .rq-compare .rq-field:only-child{grid-column:1/-1}
      @media(max-width:1100px){
        .rq .rq-pad .rq-fields{grid-template-columns:repeat(2,minmax(0,1fr))}
      }
      @media(max-width:760px){
        .rq .rq-grid,.rq .rq-card{grid-template-columns:minmax(0,1fr)}
        .rq .rq-fields{grid-template-columns:repeat(2,minmax(0,1fr))}
        .rq .rq-nav{gap:5px}
        .rq .rq-nav button{font-size:14px}
      }
    </style>
    <section class="rq panel stack" aria-label="Request lab">
      <div class="row"><span class="tag">Request lab · Fictional data only</span><small data-rq="model"></small></div>
      <h2>Can it handle a catering request?</h2>
      <p><strong>Inference</strong> is the café trainee reading an order and answering with what it has learned so far. Asking and checking leave its weights alone. Training changes those settings.</p>
      <div class="rq-nav" role="group" aria-label="Request lab steps">
        <button>1 · Prepare forms</button><button>2 · Ask questions</button><button>3 · Check results</button>
      </div>
      <p data-rq="guide" class="rq-note"></p>
      <section data-rq="lesson" class="stack rq-pad" aria-label="Retry a missed question" hidden>
        <h3 data-rq="original"></h3>
        <code data-rq="savedPrompt"></code>
        <p class="small" data-rq="context"></p>
        <div class="rq-card rq-compare" data-rq="comparison" aria-live="polite"></div>
        <p class="small" data-rq="suggestion"></p>
        <p class="rq-warn" data-rq="retryError" role="alert"></p>
        <div class="row start">
          <button class="primary" data-rq="retry">Retry without help</button>
          <button class="soft" data-rq="compare" hidden>Compare all checks</button>
        </div>
      </section>
      <div class="stack" data-stage>
        <div class="rq-grid">
          <div class="stack">
            <h3 data-rq="count"></h3>
            <p>Each training form makes five practice cards. Two ask about the venue and time. The others ask what’s missing, what to do next and which team took the order.</p>
            <p class="small">Keep whole forms aside for checks. Only the training cards go into Examples. The team label stays out of every question. A reviewer’s past choice can reflect old habits or mistakes.</p>
            <div><button class="primary" data-rq="use">Use examples</button></div>
          </div>
          <div class="stack rq-pad" data-rq="preview">
            <label>Preview a training card<select data-rq="pick"></select></label>
            <div class="rq-card">
              <div class="rq-field"><span class="tag">Prompt</span><code data-rq="prompt"></code></div>
              <div class="rq-field"><span class="tag">Target</span><p data-rq="target"></p></div>
            </div>
            <p class="small" data-rq="explain"></p>
          </div>
        </div>
        <details>
          <summary>Prepare your own fictional forms · Edit, import or save TSV</summary>
          <div class="stack rq-pad">
            <div class="rq-grid">
              <p><strong>Keep one row per request.</strong> Give each a unique ID. Record the fields as submitted. Mark a missing venue or time with a minus sign (-). Add the team only after review.</p>
              <p><strong>Vary one detail at a time.</strong> Include complete and incomplete forms, both teams and different combinations of size and service. Remove duplicates and revisions. Save fresh cases for a final check.</p>
            </div>
            <p class="small">Copy a spreadsheet with the header and seven tab-separated columns. Use 1–6 train rows and 1–4 check rows. Choose hall / pier, noon / dusk, small / large, pickup / delivery and counter / events. Only venue or time may be missing, one per form.</p>
            <textarea data-rq="tsv" rows="7" aria-label="Fictional request forms, tab-separated" spellcheck="false" autocomplete="off"></textarea>
            <div class="row start">
              <input type="file" accept=".tsv,.txt" aria-label="Import fictional requests in TSV format" data-rq="file">
              <button data-rq="save">Save TSV</button><button class="text" data-rq="restore">Restore sample</button>
            </div>
            <small>UTF-8 · Up to 64 KB · Save edits before you reload the page.</small>
            <p class="small rq-warn" role="alert" data-rq="fileError"></p>
            <p class="small rq-warn" role="alert" data-rq="invalid"></p>
          </div>
        </details>
      </div>
      <div data-stage class="stack" hidden>
        <div class="rq-grid">
          <div class="rq-pad stack">
            <label>Source form<select data-rq="case"></select></label>
            <div class="rq-fields">
              <label>Venue<select data-field="venue"><option>hall</option><option>pier</option><option value="-">missing</option></select></label>
              <label>Time<select data-field="time"><option>noon</option><option>dusk</option><option value="-">missing</option></select></label>
              <label>Size<select data-field="size"><option>small</option><option>large</option></select></label>
              <label>Service<select data-field="service"><option>pickup</option><option>delivery</option></select></label>
            </div>
            <p class="small">Change a field to try your own form. It has no reviewer label. For a follow-up, ask “What is missing?” first, then “And next?”</p>
          </div>
          <form class="stack" data-rq="form" autocomplete="off">
            <div class="row start rq-chip" data-rq="chips"></div>
            <div class="row rq-ask">
              <input type="text" maxlength="160" data-rq="question" aria-label="Question about this fictional form" placeholder="Write a short question">
              <button class="primary" data-rq="ask">Ask</button>
            </div>
            <div>
              <div class="row"><span class="tag">What the model will see</span><button type="button" class="text" data-rq="clear" hidden>Clear context</button></div>
              <code data-rq="next"></code>
            </div>
            <p class="small rq-warn" data-rq="hint" role="status"></p>
          </form>
        </div>
        <div class="stack" data-rq="turns" aria-live="polite"></div>
        <p class="small">“And next?” and your own wording carry the last exchange. Only the first part of a long reply fits. If the model stopped immediately, only the earlier question carries over. The other four suggestions start fresh.</p>
      </div>
      <div data-stage class="stack" hidden>
        <div class="row">
          <h3 data-rq="checks"></h3>
          <div class="row start">
            <button class="primary" data-rq="run">Run checks</button>
            <button data-rq="stop" hidden>Stop checks</button>
          </div>
        </div>
        <p class="small">Five questions per reserved form. A match needs the exact answer and a stop. Each follow-up uses the model’s own missing-detail reply, up to seven tokens. Checking leaves the weights alone.</p>
        <p role="status" data-rq="progress"></p>
        <div class="stack" data-rq="report"></div>
        <p class="small">These few examples can give noisy scores. If a guess misses, compare the prompt with the form and check your training labels. Vary the training forms, keep the check forms separate and try again. Repeated tuning on these checks calls for a fresh final set.</p>
      </div>
      <p class="rq-warn" data-rq="error" role="alert"></p>
      <div class="row start" data-rq="links" hidden>
        <button class="soft" data-rq="teach">Go to Teach</button><button class="text" data-rq="chat">Go to Chat</button>
      </div>
    </section>`

  const node = (tag, text, cls = '') => {
    const el = document.createElement(tag)
    el.className = cls
    el.textContent = text
    return el
  }
  const readable = q => q.charAt(0).toUpperCase() + q.slice(1).replace(/ \?$/,'?')
  const fields = row => [row.venue,row.time,row.size,row.service].join(' · ')
  const unknown = pieces => pieces?.length ? 'Unknown pieces read as <unk> · ' + pieces.join(', ') : ''
  const reply = data => data.text || '(empty reply)'
  const ended = data => data.steps.at(-1)?.token === '<eos>' ? 'Stopped' : 'Length limit'
  window.mountRequestLab = (host,{loadExample,ask,goTeach,goChat,practice}) => {
    const data = window.RequestData
    const {questions,tokens} = data
    host.innerHTML = layout
    const get = name => host.querySelector('[data-rq="'+name+'"]')
    const write = (name,value) => { get(name).textContent = value }
    const nav = [...host.querySelectorAll('.rq-nav button')]
    const stages = [...host.querySelectorAll('[data-stage]')]
    const inputs = [...host.querySelectorAll('[data-field]')]
    const question = get('question'), source = get('case'), tsv = get('tsv'), pick = get('pick')
    let rows = [], checks = [], cards = [], state = {}, matched = false, importing = false
    let previous, pending, last, before, lesson

    function stage(i) {
      stages.forEach((panel,n) => {
        panel.hidden = i !== n
        if (n === i) nav[n].setAttribute('aria-current','step')
        else nav[n].removeAttribute('aria-current')
      })
      write('error','')
    }
    function clearTurns() {
      previous = null
      write('turns','')
      write('error','')
      question.value = readable(questions[2])
    }
    function clearLesson() {
      lesson = null
      get('lesson').hidden = true
      for (const name of ['original','savedPrompt','context','comparison','suggestion','retryError']) write(name,'')
    }
    function clearResults() {
      pending = last = before = null
      clearLesson()
      clearTurns()
      write('ask','Ask')
      write('progress','')
      write('report','')
    }
    function selectCase() {
      clearLesson()
      const row = checks[source.value]
      if (row) for (const field of inputs) field.value = row[field.dataset.field]
      clearTurns()
      controls()
    }
    function preview() {
      const card = cards[pick.value]
      get('preview').hidden = !card
      if (!card) return
      write('prompt',card.prompt)
      write('target',card.answer)
      write('explain',pick.value % questions.length === 3 ?
        'Training shows the correct earlier answer. When you ask live, the model gets its own reply, even if it was wrong.' :
        'The prompt includes only what the café knew when the order arrived. The target is the reply you want to teach.')
    }
    function prepare() {
      clearResults()
      stage(0)
      rows = cards = checks = []
      pick.replaceChildren()
      source.replaceChildren()
      write('invalid','')
      write('fileError','')
      try {
        rows = data.parse(tsv.value)
        cards = data.training(rows)
        checks = rows.filter(row => row.split === 'check')
      } catch (error) {
        write('invalid',error.message)
      }
      tsv.setAttribute('aria-invalid',!cards.length)
      const train = rows.filter(row => row.split === 'train')
      write('count',cards.length ? train.length+' to train · '+checks.length+' to check' : 'Fix the forms below before using them.')
      write('use',cards.length ? 'Use '+cards.length+' examples' : 'Use examples')
      write('checks',checks.length+' reserved · '+checks.length*questions.length+' questions')
      train.forEach(row => questions.forEach(q => pick.add(new Option(row.id+' · '+readable(q),pick.length))))
      if (cards.length) pick.value = '3'
      preview()
      checks.forEach((row,i) => source.add(new Option(row.id+' · '+fields(row),i)))
      source.add(new Option('My own form · unlabeled','own'))
      selectCase()
    }
    function draft() {
      const row = checks[source.value] || Object.fromEntries(inputs.map(el => [el.dataset.field,el.value]))
      const q = tokens(question.value).join(' ')
      const i = questions.indexOf(q)
      if (row.venue === '-' && row.time === '-') throw new Error('Supply either the venue or the time. Only one may be missing.')
      if (!q) throw new Error('Type a short question or choose one above.')
      if (i === 3 && previous?.question !== questions[2]) throw new Error('Ask “What is missing?” before this follow-up.')
      return {row,q,i,prompt:data.prompt(row,q,previous)}
    }
    function controls() {
      const locked = !!pending || importing || state.busy
      const ready = matched && !state.offline && state.active !== false
      for (const el of host.querySelectorAll('button,input,select,textarea')) el.disabled = !!locked
      get('use').disabled = locked || state.model || !cards.length
      get('save').disabled = locked || !cards.length
      for (const el of [tsv,get('file'),get('restore')]) el.disabled = locked || state.model
      nav[1].disabled = nav[2].disabled = locked || !cards.length
      get('links').hidden = !matched || state.offline
      get('clear').hidden = !previous
      get('run').disabled = get('ask').disabled = locked || !ready
      for (const button of [get('retry'),get('compare')]) button.disabled = locked || !ready || !lesson?.returned || button.hidden
      write('retry',pending?.retry ? 'Retrying…' : 'Retry without help')
      for (const button of host.querySelectorAll('.rq-practice button')) button.disabled = locked || !ready
      get('stop').hidden = !pending?.batch
      get('stop').disabled = !!pending?.stop
      write('model',state.model ? 'Model · step '+state.step : 'No model built')
      write('guide',state.offline ? 'Model unavailable. Use Reset & edit examples, then build again.' :
        !state.model ? 'Start with the sample or edit the forms. Open the cards in Examples and choose Build random model. Return here at step 0 for a first check, or train in Teach.' :
        !matched ? 'This model uses different examples. Choose Reset & edit examples above to start a new run with these cards.' :
        state.corrected ? 'Chat corrections changed this model. If you taught any check answers, rebuild before comparing scores.' :
        !state.step ? 'Step 0 is a random guess. Run checks now, train in Teach, then check the same forms again.' :
        'Ask the model or run checks. For a comparison, train more in Teach and return to Check results.')
      let next = '', hint = ''
      try {
        const item = draft()
        next = item.prompt
        if (matched) hint = unknown([...new Set(tokens(next).filter(t => !state.vocab.includes(t)))])
      } catch (error) {
        hint = error.message
        get('ask').disabled = true
      }
      write('next',next)
      write('hint',hint)
      const q = tokens(question.value).join(' ')
      for (const [i,button] of [...get('chips').children].entries()) button.setAttribute('aria-pressed',questions[i] === q)
    }
    function update(next) {
      const sameCards = next.model && cards.length && next.examples.length === cards.length &&
        cards.every((p,i) => p.prompt === next.examples[i].prompt && p.answer === next.examples[i].answer)
      const stepChanged = state.step !== next.step
      if (!sameCards || next.step < state.step) {
        if (matched) clearResults()
        if (!sameCards && matched) stage(0)
      } else if (stepChanged || next.corrected !== state.corrected) {
        if (next.corrected !== state.corrected) last = before = null
        clearTurns()
        write('report','')
        write('progress',last ? 'Checks saved at step '+last.step+'. Run again at step '+next.step+' to compare.' : '')
      }
      if (pending && (next.active === false || next.offline || pending.step !== next.step)) pending.stop = true
      if (sameCards && !matched) stage(1)
      matched = !!sameCards
      state = next
      if (stepChanged && lesson?.returned) showRetry()
      controls()
    }
    function reset() {
      clearResults()
      stage(0)
      update({})
    }

    function focusAction(name) {
      const button = get(name)
      button.focus({preventScroll:true})
      button.scrollIntoView({block:'center'})
    }
    function showRetry(after) {
      const {item,source} = lesson
      const {row,q,i,prompt,key,result} = item
      get('lesson').hidden = false
      write('original',row.id+' · '+readable(q)+' · '+(i === 4 ? 'Reviewer label' : 'Target')+' “'+key+'”')
      write('savedPrompt',prompt)
      write('context','Practice card '+source+' stays out of the retry. The model sees only the original prompt above.'+
        (i === 3 ? ' This keeps the earlier reply fixed. A full check generates a fresh reply first.' : ''))
      const box = get('comparison')
      box.replaceChildren()
      for (const [label,turn] of [['Before',item],['After',after]]) {
        if (!turn) continue
        const side = node('div','','rq-field')
        side.append(node('span',label+' · Step '+turn.result.step,'tag'),node('p',reply(turn.result)),
          node('small',ended(turn.result)+' · '+(turn.match ? 'Match' : 'Miss')))
        box.append(side)
      }
      const sameStep = result.step === state.step
      let advice = sameStep ? 'No training step since this miss. Expect the same guess.' :
        'Now at step '+state.step+'. Try the original order again to see what changed.'
      if (after) {
        const same = result.text === after.result.text && ended(result) === ended(after.result)
        advice = after.match ? 'This reply matches. Check whether other orders improved or got worse.' :
          (same ? 'The result stayed the same.' : 'The result changed and still misses.')+
          (sameStep ? ' Try a training step in Teach.' : ' Compare more orders before training again.')
        advice += ' Run checks to update the full score. Save fresh forms for a final test.'
      }
      write('suggestion',(state.step === 0 ? 'Step 0 uses random weights. ' : '')+advice)
      write('retryError','')
      get('retry').hidden = !!after
      get('compare').hidden = !after
    }
    function offerPractice(parent,item,batch,first = false) {
      if (!practice || item.key == null || item.match) return
      const pick = data.practiceCard(rows,item.row,item.i)
      if (!pick) return
      const {source,origin,card,changes} = pick
      const box = node('div','','rq-practice stack')
      if (first) box.append(node('strong',origin+' · '+readable(item.q)),
        node('small','Model · '+reply(item.result)+' ('+ended(item.result)+') / Key · '+item.key))
      const difference = 'Training form '+source+' · '+changes.join(', ')
      box.append(node('small',batch && !first ? difference :
        'Keep '+origin+' for checks. '+difference+'. Opening Chat won’t train the model.'))
      const button = node('button',first ? 'Learn from the first miss' : 'Practice a similar example',first || !batch ? 'primary' : 'soft')
      button.dataset.rq = first ? 'firstMiss' : 'practice'
      if (batch && !first) button.setAttribute('aria-label',button.textContent+' for '+origin+' · '+readable(item.q))
      button.onclick = () => {
        if (get('run').disabled || !host.contains(button) || item.result.step !== state.step) return
        clearLesson()
        const saved = {item,source}
        lesson = saved
        const back = () => {
          if (lesson !== saved || saved.returned || get('run').disabled) return
          saved.returned = true
          stage(batch ? 2 : 1)
          showRetry()
          controls()
          focusAction('retry')
        }
        try {
          if (practice({...card,source,origin,back}) === false) throw new Error('Couldn’t open practice. Check the model and try again.')
        } catch (error) {
          clearLesson()
          write('error',error.message)
          get('error').scrollIntoView({block:'nearest'})
        }
      }
      const actions = node('div','','row start')
      actions.append(button)
      box.append(actions)
      parent.append(box)
    }
    function showTurn(item) {
      const {q,i,result,prompt,key,match} = item
      previous = {question:q,answer:result.text}
      const turn = node('article','','stack rq-pad')
      turn.append(node('strong',readable(q)+' · Step '+result.step),node('code',prompt))
      const pair = node('div','','rq-card')
      const known = i === 4 ? 'Reviewer label' : 'Answer key'
      for (const [label,value] of [['Model reply · '+ended(result),reply(result)],[known,key ?? (i === 4 ? 'Unlabeled' : 'Unscored')]]) {
        const side = node('div','','rq-field')
        side.append(node('span',label,'tag'),node('p',value))
        pair.append(side)
      }
      turn.append(pair)
      if (key != null) turn.append(node('small',match ? 'Exact match and stop.' : 'Miss. Compare the model reply with the key and check where it stopped.',match ? '' : 'rq-warn'))
      if (key == null || !item.row.id) turn.append(node('small','For your own examples, ask in Chat and choose “Correct this reply”. Keep reserved orders out of corrections.'))
      if (result.unknown?.length) turn.append(node('small',unknown(result.unknown),'rq-warn'))
      const turns = get('turns')
      if (i !== 3 && i !== -1) turns.replaceChildren()
      while (turns.childElementCount > 1) turns.firstElementChild.remove()
      offerPractice(turn,item,false)
      turns.append(turn)
      turn.scrollIntoView({block:'nearest'})
      if (i === 2) question.value = readable(questions[3])
      if (i === 3) question.value = readable(questions[4])
    }
    function report(items,step) {
      const target = get('report')
      target.replaceChildren()
      if (last?.step !== step) before = last
      const groups = [['Venue & time',[0,1]],['Missing detail',[2]],['Next action',[3]],['Team',[4]]]
      const scores = node('div','','rq-fields')
      const counts = groups.map(([label,indices],n) => {
        const group = items.filter(item => indices.includes(item.i))
        const count = group.filter(item => item.match).length+' / '+group.length
        const score = node('div',label,'rq-score')
        score.append(node('strong',count))
        if (before) score.append(node('small','Step '+before.step+' · '+before.counts[n]))
        scores.append(score)
        return count
      })
      last = {step,counts}
      const guess = data.baseline(rows)
      const hits = checks.filter(row => row.team === guess).length
      const majority = rows.filter(row => row.split === 'train' && row.team === guess).length
      const tie = majority*2 === rows.length-checks.length
      target.append(scores)
      const firstMiss = items.find(item => !item.match)
      if (firstMiss) offerPractice(target,firstMiss,true,true)
      target.append(node('p','Always guessing “'+guess+'” would get '+hits+' / '+checks.length+' teams right. '+
        (tie ? 'The training labels tie, so the comparison uses counter.' : 'That’s the most common training label.')+
        ' A reviewer’s past choice is a prediction target. A person still decides.','rq-note'))
      for (const row of checks) {
        const evidence = node('details','')
        const group = items.filter(item => item.row === row)
        evidence.append(node('summary',row.id+' · '+fields(row)+' · '+group.filter(item => item.match).length+' / '+group.length+' matched'))
        for (const item of group) {
          const {q,prompt,result,key,match} = item
          const line = node('div','','rq-line')
          line.append(node('strong',(match ? 'Match' : 'Miss')+' · '+readable(q),match ? '' : 'rq-warn'),
            node('p','Model · '+reply(result)+' ('+ended(result)+')   /   Key · '+key),node('code',prompt))
          if (result.unknown?.length) line.append(node('small',unknown(result.unknown),'rq-warn'))
          offerPractice(line,item,true)
          evidence.append(line)
        }
        target.append(evidence)
      }
    }
    async function run(batch,retry = false) {
      if (pending || get(batch ? 'run' : retry ? 'retry' : 'ask').disabled) return
      if (!retry) clearLesson()
      const job = {batch,retry,step:state.step,stop:false}
      pending = job
      write('error','')
      write('retryError','')
      controls()
      const items = []
      let compared = false
      try {
        if (batch) write('report','')
        const live = batch ? null : retry ? lesson.item : draft()
        const cases = batch ? checks : [live.row]
        for (const row of cases) {
          let prior = null
          for (const i of batch ? questions.keys() : [live.i]) {
            if (pending !== job || job.stop) break
            const {q,prompt} = batch ? {q:questions[i],prompt:data.prompt(row,questions[i],i === 3 ? prior : null)} : live
            if (batch) write('progress','Checking '+(items.length+1)+' / '+checks.length*questions.length+' · '+row.id+' · '+readable(q))
            else if (!retry) write('ask','Asking…')
            const result = await ask(prompt)
            if (pending !== job || job.stop) break
            if (result?.step !== job.step || !Array.isArray(result.steps) || !result.steps.at(-1)?.token || typeof result.text !== 'string') throw new Error('Incomplete reply or model step changed. Try again.')
            prior = {question:q,answer:result.text}
            const key = i < 0 || (i === 4 && !row.team) ? null : data.expected(row,i)
            items.push({row,q,i,prompt,result,key,match:key != null && data.matches(result,key)})
          }
          if (pending !== job || job.stop) break
        }
        if (pending !== job) return
        if (job.stop) {
          if (batch) write('progress','Stopped. No partial scores saved.')
          if (retry) write('retryError','Retry interrupted. Check the model and try again.')
        } else if (batch) {
          report(items,job.step)
          write('progress','Step '+job.step+' · '+items.length+' replies checked')
        } else if (retry) {
          showRetry(items[0])
          compared = true
        } else showTurn(items[0])
      } catch (error) {
        if (pending !== job) return
        if (batch) write('progress','Interrupted. No partial scores saved.')
        write(retry ? 'retryError' : 'error',error.message)
      } finally {
        if (pending === job) {
          pending = null
          write('ask','Ask')
          controls()
          if (compared) focusAction('compare')
        }
      }
    }

    nav.forEach((button,i) => { button.onclick = () => stage(i) })
    pick.onchange = preview
    source.onchange = selectCase
    for (const input of inputs) input.onchange = () => {
      source.value = 'own'
      selectCase()
    }
    for (const q of questions) {
      const button = node('button',readable(q))
      button.type = 'button'
      button.onclick = () => {
        question.value = readable(q)
        controls()
        question.focus()
      }
      get('chips').append(button)
    }
    question.oninput = controls
    get('clear').onclick = () => {
      const q = question.value
      clearTurns()
      if (tokens(q).join(' ') !== questions[3]) question.value = q
      controls()
      question.focus()
    }
    get('form').onsubmit = event => {
      event.preventDefault()
      run(false)
    }
    get('run').onclick = () => run(true)
    get('retry').onclick = () => run(false,true)
    get('compare').onclick = () => {
      clearLesson()
      stage(2)
      controls()
      focusAction('run')
    }
    get('stop').onclick = () => {
      if (!pending?.batch) return
      pending.stop = true
      write('progress','Stopping after this reply…')
      controls()
    }
    get('teach').onclick = goTeach
    get('chat').onclick = goChat
    get('use').onclick = () => loadExample(cards)
    get('save').onclick = () => {
      const url = URL.createObjectURL(new Blob([tsv.value],{type:'text/tab-separated-values;charset=utf-8'}))
      const link = document.createElement('a')
      link.download = 'fictional-catering-forms.tsv'
      link.href = url
      link.click()
      setTimeout(() => URL.revokeObjectURL(url),1000)
    }
    function replace(value) {
      if (tsv.value !== data.sample && tsv.value !== value && !confirm('Replace your edits to the fictional forms?')) return
      tsv.value = value
      prepare()
    }
    get('file').onchange = async event => {
      const file = event.target.files[0]
      event.target.value = ''
      if (!file) return
      importing = true
      controls()
      try {
        if (file.size > 65536) throw new Error('Choose a TSV file no larger than 64 KB.')
        const value = new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer())
        data.parse(value)
        if (!state.model) replace(value)
      } catch (error) {
        write('fileError',error instanceof TypeError ? 'Choose a UTF-8 tab-separated file.' : error.message)
      } finally {
        importing = false
        controls()
      }
    }
    get('restore').onclick = () => replace(data.sample)
    tsv.oninput = prepare
    tsv.value = data.sample
    prepare()
    return {update,reset}
  }
})()
