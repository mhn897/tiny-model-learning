(() => {
  const game = [
    {prompt:'red flag. what does pip do?',answer:'wait'},
    {prompt:'blue flag. what does pip do?',answer:'jump'},
    {prompt:'red flag. what does sol do?',answer:'wait'},
    {prompt:'blue flag. what does kit do?',answer:'jump'}
  ]
  const presets = [
    ['what does sol do?', 'blue flag.', 'jump'],
    ['blue flag. what does sol do?', 'blue flag. what does pip do? jump.', 'jump'],
    ['what does kit do?', 'red flag.', 'wait']
  ]
  const tokens = text => text.toLowerCase().replaceAll('café','cafe').match(/[\p{L}\p{N}_]+|[^\p{L}\p{N}_\s]/gu) || []
  const normalize = text => tokens(text).join(' ')
  const layout = `
    <style>
      .ic-lab{min-width:0;overflow-wrap:anywhere}
      .ic-lab .ic-lead{max-width:78ch}
      .ic-lab .ic-lock{font:600 13px var(--mono);color:var(--jade);display:flex;align-items:center;gap:7px}
      .ic-lab .ic-lock svg{width:18px;height:21px}
      .ic-lab .ic-game{background:var(--paper);border:1px solid var(--rule);border-radius:13px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:center;gap:16px;padding:16px}
      .ic-lab .ic-game svg{width:100%;max-width:430px;display:block;margin:auto;font:600 15px var(--mono);fill:var(--ink)}
      .ic-lab .ic-game p{margin-top:6px}
      .ic-lab .ic-game rect{fill:var(--card);stroke:var(--rule)}
      .ic-lab .ic-game .ic-hold{fill:var(--mint);stroke:var(--jade);stroke-dasharray:4 3}
      .ic-lab .ic-fields,.ic-lab .ic-sequence{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
      .ic-lab label{display:grid;gap:4px;color:var(--blue);font-weight:600;font-size:14px}
      .ic-lab input{font-weight:400;font-size:16px;color:var(--ink)}
      .ic-lab .ic-fields label:last-child{color:var(--jade)}
      .ic-lab .ic-steps{border-block:1px solid var(--rule);padding-block:11px}
      .ic-lab .ic-card{display:flex;flex-direction:column;gap:9px;border-radius:12px;background:var(--paper);border:1px solid var(--rule);padding:14px;position:relative}
      .ic-lab .ic-card+.ic-card:before{content:'→';position:absolute;left:-20px;top:42%;font-weight:700;color:var(--muted);background:var(--card);border-radius:50%;width:24px;text-align:center}
      .ic-lab .ic-card:nth-child(2){background:var(--sky);border-color:transparent}
      .ic-lab .ic-card[data-stage=waiting]{border:1px solid var(--blue)}
      .ic-lab .ic-card svg{width:100%;height:28px;color:var(--muted)}
      .ic-lab .ic-card[data-stage=waiting] svg{color:var(--blue);animation:ic-travel 1s linear infinite}
      .ic-lab .ic-card[data-stage=done] svg{color:var(--jade)}
      .ic-lab .ic-card[data-stage=done] .ic-output{animation:ic-land .35s ease-out}
      .ic-lab .ic-prompt{flex:1;font-size:15px}
      .ic-lab .ic-prompt b{color:var(--blue)}
      .ic-lab .ic-output{padding:10px 12px;background:var(--card);border-radius:9px;font:21px/1.25 var(--serif);max-height:155px;overflow:auto}
      .ic-lab .ic-meter{height:6px;border-radius:4px;background:var(--rule);overflow:hidden}
      .ic-lab .ic-meter i{display:block;height:100%;background:var(--jade);animation:ic-grow .55s ease-out;transform-origin:left}
      .ic-lab .ic-coach{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:15px;padding:15px;background:var(--mint);border-radius:12px}
      .ic-lab .ic-coach h3{color:var(--jade);margin-bottom:4px}
      .ic-lab .ic-coach p{font-size:15px}
      .ic-lab .ic-prior{grid-column:1/-1;border-top:1px dashed var(--jade);padding-top:10px}
      .ic-lab .ic-warn{color:var(--warm)}
      .ic-lab .ic-skills{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:15px;margin-top:12px}
      .ic-lab .ic-skills h3{margin-bottom:5px}
      .ic-lab .ic-skills p{font-size:15px}
      .ic-lab summary{color:var(--blue);padding-block:6px}
      .ic-lab [data-note]:empty,.ic-lab .ic-progress:empty{display:none}
      @keyframes ic-travel{to{stroke-dashoffset:-22}}
      @keyframes ic-grow{from{transform:scaleX(.01)}}
      @keyframes ic-land{from{transform:translateY(-7px);opacity:.3}}
      @media(max-width:760px){
        .ic-lab .ic-game,.ic-lab .ic-fields,.ic-lab .ic-sequence,.ic-lab .ic-coach,.ic-lab .ic-skills{grid-template-columns:minmax(0,1fr)}
        .ic-lab .ic-card+.ic-card:before{top:-20px;left:46%;transform:rotate(90deg)}
        .ic-lab .ic-card{gap:6px}
      }
      @media(prefers-reduced-motion:reduce){.ic-lab *{animation:none!important}}
    </style>
    <section class="ic-lab panel stack" aria-label="Inference and improvement">
      <div class="row"><span class="tag">Inference · Use what you know</span><span class="ic-lock"><svg viewBox="0 0 20 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="10" width="16" height="12" rx="3"/><path d="M5 10V7a5 5 0 0 1 10 0v3M10 14v4"/></svg><span data-name="step">Weights stay fixed</span></span></div>
      <h2>Does a clue stick?</h2>
      <p class="ic-lead">A regular orders “the usual”. Add “oat milk” to one order slip, then take it away. What changes? Making a prediction from the slip using current settings is <strong>inference</strong>.</p>
      <div class="stack" data-name="start">
        <div class="ic-game">
          <svg viewBox="0 0 360 152" role="img" aria-label="Teach both flags to Pip, red to Sol and blue to Kit. Leave two combinations for testing.">
            <path d="M133 33V5M266 33V5" fill="none" stroke="var(--ink)" stroke-width="2"/>
            <path d="M134 5l26 9-26 10z" fill="#d64d4b"/><path d="M267 5l26 9-26 10z" fill="#3376ce"/>
            <text x="168" y="23">Red</text><text x="300" y="23">Blue</text>
            <rect x="99" y="39" width="124" height="32" rx="8"/><rect x="231" y="39" width="124" height="32" rx="8"/>
            <rect x="99" y="77" width="124" height="32" rx="8"/><rect x="231" y="77" width="124" height="32" rx="8" class="ic-hold"/>
            <rect x="99" y="115" width="124" height="32" rx="8" class="ic-hold"/><rect x="231" y="115" width="124" height="32" rx="8"/>
            <text x="30" y="60">Pip</text><text x="30" y="98">Sol</text><text x="30" y="136">Kit</text>
            <g text-anchor="middle"><text x="161" y="60">wait</text><text x="293" y="60">jump</text><text x="161" y="98">wait</text><text x="293" y="136">jump</text>
            <g fill="var(--jade)"><text x="293" y="98">test ?</text><text x="161" y="136">test ?</text></g></g>
          </svg>
          <div><h3>Try a flag game</h3><p>Like a traffic signal, the flag tells players what to do. Red means wait. Blue means jump. Pip sees both. Sol only sees red in practice. What will Sol do on blue?</p><p class="small">Load four examples, build your model, then return to Explore. Keep the two question marks out of training so you can test new combinations.</p></div>
        </div>
        <div class="row start"><button type="button" class="primary" data-name="load">Load 4 game examples →</button><button type="button" data-name="own">Use my examples</button><small>Loading only fills the editor.</small></div>
      </div>
      <div class="stack" data-name="experiment" hidden>
        <div class="row start" data-name="presets">
          <button type="button" data-preset="0">Give Sol a clue</button>
          <button type="button" data-preset="1">Show a worked example</button>
          <button type="button" data-preset="2">Test Kit</button>
        </div>
        <p class="small" data-name="guide"></p>
        <form class="stack" autocomplete="off">
          <div class="ic-fields">
            <label>Question for all three tries<input type="text" required maxlength="240" data-name="question" placeholder="What does Sol do?"></label>
            <label>Clue or example for try 2<input type="text" required maxlength="240" data-name="clue" placeholder="Blue flag."></label>
            <label>Expected on try 2 · optional<input type="text" maxlength="240" data-name="expected" placeholder="jump"></label>
          </div>
          <div class="row ic-steps">
            <button class="primary" data-name="run">Compare 3 replies</button>
            <small data-name="bounds"></small>
            <small>The expected answer field stays in this tab.</small>
          </div>
        </form>
        <div id="inferenceProgress" class="ic-progress" role="status"></div>
        <p class="small ic-warn" data-note data-name="warn"></p>
        <div class="ic-sequence"></div>
        <div class="ic-coach" data-name="coach">
          <div><h3 data-name="headline">What to watch</h3><p data-name="observation"></p></div>
          <div><h3>Try next</h3><p data-name="next"></p></div>
          <p class="ic-prior" data-name="prior" hidden></p>
        </div>
        <div class="row start"><button type="button" class="soft" data-name="teach">Back to Teach</button><button type="button" data-name="chat">Review replies in Chat</button><small>These three tries each start fresh. Chat can include earlier turns. Training changes the weights.</small></div>
      </div>
      <details>
        <summary>How can a model learn nuance? Four experiments</summary>
        <div class="ic-skills">
          <div><h3>1 · Change the context</h3><p>Show a player one round before their turn. In the model, <strong>attention</strong> lets pieces of text influence the next guess. Following an example in the prompt is called in-context learning. A correct guess might also come from copying.</p></div>
          <div><h3>2 · Teach a distinction</h3><p>If Sol always waits, is it because of the name or the red flag? Try the same person with both flags, then the same flag with different people. Add the missing detail when two identical questions need different answers. Save the pairs before resetting, rebuilding and practicing.</p></div>
          <div><h3>3 · Check for memorization</h3><p>A student can memorize a practice quiz and struggle on the real one. If the model gets better at predicting the practice text (lower loss) while answers on several fresh questions get worse, suspect <strong>overfitting</strong>. Try fewer steps or more varied examples. Set aside fresh questions for the final check.</p></div>
          <div><h3>4 · Decide what to scale</h3><p>For a changed closing time, check today’s notice. For a new kind of order, practice varied examples. A larger model can fit more patterns but costs more to run. Sending a message here leaves the weights unchanged. <strong>Teach once</strong> in Chat deliberately changes them.</p></div>
        </div>
      </details>
    </section>`

  const card = (i,title) => `
    <article class="ic-card">
      <div class="row"><b>${i + 1} · ${title}</b><small></small></div>
      <p class="ic-prompt"></p>
      <svg aria-hidden="true" viewBox="0 0 200 28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
        <path d="M100 1v19" stroke-dasharray="5 6"/><path d="M94 15l6 6 6-6"/>
      </svg>
      <div class="ic-output"></div><div class="ic-meter"><i></i></div><small class="ic-score"></small>
    </article>`

  window.mountInference = (host,{compare,loadExample,goTeach,goData,goChat}) => {
    host.innerHTML = layout
    const get = name => host.querySelector('[data-name="'+name+'"]')
    const write = (name,text) => { get(name).textContent = text }
    const progress = host.querySelector('#inferenceProgress')
    const form = host.querySelector('form')
    const fields = ['question','clue','expected'].map(get)
    const presetsUI = [...host.querySelectorAll('[data-preset]')]
    const sequence = host.querySelector('.ic-sequence')
    sequence.innerHTML = ['Question only','Add the clue','Remove it'].map((title,i)=>card(i,title)).join('')
    const cards = [...sequence.children]
    let state = {vocab:[],examples:[],step:0}
    let active = false, running = false, version = 0, toy = false
    const history = new Map()
    function lock() {
      for (const field of host.querySelectorAll('button,input')) field.disabled = running || state.busy
      get('run').disabled ||= !active || state.offline
      get('teach').disabled ||= state.offline
    }
    function inputs() {
      const [q,cue,expected] = fields.map(el=>el.value.trim())
      const joined = (cue + ' ' + q).trim()
      return {q,cue,expected,prompts:[q,joined,q],key:JSON.stringify([q,cue,expected])}
    }
    function validate({q,cue,expected,prompts}) {
      if (!q || !cue) return 'Enter a question and a clue before comparing.'
      if (prompts[1].length > 240 || tokens(prompts[1]).length > 22) return 'Shorten the question or clue. Together they can use up to 240 characters and 22 tokens.'
      if (expected.length > 240 || tokens(expected).length > 22) return 'Keep your expected answer within 240 characters and 22 tokens.'
      return ''
    }
    function unseen(words) {
      return [...new Set(tokens(words).filter(t=>!state.vocab.includes(t)))]
    }
    function seen(text) {
      return state.examples.some(row=>normalize(row.prompt)===normalize(text))
    }
    function stage(i,status,reply) {
      const row = cards[i]
      row.dataset.stage = status
      row.querySelector('.ic-output').textContent = reply ? reply.text || 'Stopped immediately' : status==='waiting'?'Asking…':'Awaiting a guess'
      row.querySelector('.ic-meter i').style.width = (reply ? 100*reply.p : 0)+'%'
      row.querySelector('.ic-score').textContent = reply ? 'First choice “'+reply.first+'” · '+(100*reply.p).toFixed(1)+'%'+(reply.stopped?'':' · Hit length limit') : ''
    }
    function preview(guide) {
      const input = inputs()
      const {cue,q,prompts,expected} = input
      const n = tokens(prompts[1]).length
      if (guide) write('guide',guide)
      write('bounds',n+' / 22 tokens · '+prompts[1].length+' / 240 characters')
      const missed = unseen(prompts[1]), unavailable = unseen(expected)
      const hints = []
      if (missed.length) hints.push('Unknown pieces share one ID → '+missed.join(', ')+'.')
      if (unavailable.length) hints.push('The model cannot output '+unavailable.join(', ')+' with this vocabulary.')
      if (seen(prompts[1])) hints.push('Try 2 repeats an example. A correct answer can come from memory.')
      if (expected && (' '+normalize(cue)+' ').includes(' '+normalize(expected)+' ')) hints.push('The clue contains your target text, so copying might work.')
      write('warn',validate(input) || hints.join(' '))
      cards.forEach((row,i)=>{
        const block = row.querySelector('.ic-prompt')
        block.replaceChildren()
        if (i===1) {
          const prefix = document.createElement('b')
          prefix.textContent = (cue || 'Your clue')+' '
          block.append(prefix)
        }
        block.append(q || 'Your question')
        row.querySelector('small').textContent = !q || (i===1 && !cue) ? '' : seen(prompts[i]) ? 'In examples' : 'New prompt'
        stage(i,'ready')
      })
      progress.textContent = ''
      write('headline','What to watch')
      write('observation','Only the middle slip has a clue. Watch the first piece and its score. Can a guess become more likely but stay the same?')
      write('next',state.step ? 'Compare, then change one detail and try again. One correct answer can happen by luck.' : 'Record a step-zero guess. Use Teach for a few updates and repeat this exact check.')
      write('prior','')
      get('prior').hidden = true
      const saved = history.get(input.key)
      if (saved) {
        saved.current.rows.forEach((r,i)=>stage(i,'done',r))
        describe(input,saved)
      }
    }
    function summary(data,step) {
      if (data?.step!==step || !data.steps?.length || !data.steps[0].top?.length) throw new Error('The three replies must come from the same training step.')
      return {text:data.text,first:data.steps[0].token,p:data.steps[0].top[0].p,stopped:data.steps.at(-1).token==='<eos>'}
    }
    function describe(input,{current,previous}) {
      const {expected,prompts} = input
      const [a,b,c] = current.rows
      const equal = (x,y) => x.text===y.text && x.stopped===y.stopped
      const change = !equal(a,b), restored = equal(a,c)
      const hit = b.stopped && b.text===normalize(expected)
      write('headline','Recorded at step '+current.step+' · '+(change?'Reply changed':'Same reply'))
      const why = !restored ? 'Tries 1 and 3 disagree even with the same question. Check this run before drawing conclusions.' :
        change ? 'Removing the clue brought the original reply back. A temporary change alone says little about whether the model understood the clue.' :
        a.p!==b.p ? 'The first score moved but the reply stayed the same. A clue can shift scores without changing the winner.' :
        'All three replies matched. This clue produced no visible change in the answer.'
      write('observation',why+(expected ? hit ? ' Try 2 matched the expected tokens and stopped.' : ' Try 2 missed the expected tokens or stop.' : ' No expected answer was scored.'))
      let next = 'Compare a second clue that should change the answer. Keep the rest of the prompt fixed.'
      if (current.step!==state.step) next = 'You are now at step '+state.step+'. Compare again to see both steps side by side.'
      else if (unseen(prompts[1]+' '+expected).length) next = 'Try known words. To teach a missing word, include it in a new set of examples and rebuild the vocabulary.'
      else if (!current.step) next = 'These are random weights. Choose a few updates in Teach, then rerun this exact check.'
      else if (seen(prompts[1])) next = 'Try a combination you left out. Repeating a training question tests recall.'
      else if (toy && input.cue===presets[1][1]) next = 'Try a worked example with a different answer. If the prediction follows the demonstrated answer, copying is one possible reason.'
      else if (expected && !hit) next = 'Test a familiar example in Chat. If it works, teach more contrasts with other characters or subjects. Keep this case out of training.'
      else if (expected && hit) next = 'Test another unseen combination where the right answer changes. A single match cannot show that it learned the rule.'
      write('next',next)
      get('prior').hidden = !previous
      if (previous) {
        const show = run => 'Step '+run.step+' → '+(run.rows[1].text || 'immediate stop')+(run.rows[1].stopped?'':' (limit)')
        write('prior','Same middle prompt. '+show(previous)+'  ·  '+show(current))
      }
    }
    function fill(values,guide) {
      fields.forEach((field,i)=>{field.value=values[i]})
      preview(guide)
    }
    const general = 'Write your answer key first. On try 2 only, the model sees your fact or example before the question.'
    function preset(i) {
      fill(presets[i],i===1 ? 'The clue demonstrates a complete turn for Pip. A model can infer a pattern from examples in a prompt or simply copy the answer. Compare both possibilities.' :
        'Red means wait. Blue means jump. Only the middle question names a flag. The other two leave the color open.')
    }
    function clueBeat() {
      const {prompts,cue} = inputs()
      window.workshopBeat?.({page:4,kind:'live',action:'explore',phase:'clue',scene:'write',words:tokens(prompts[1]),
        cafeTitle:cue?'Pin a note to order two':'Prepare the three orders',
        labTitle:cue?'Clue for try two only':'Draft the comparison'})
    }
    for (const button of presetsUI) button.onclick = ()=>{
      preset(+button.dataset.preset)
      clueBeat()
    }
    get('load').onclick = ()=>loadExample(game.map(row=>({...row})))
    get('own').onclick = ()=>goData()
    get('teach').onclick = ()=>goTeach()
    get('chat').onclick = ()=>goChat()
    form.oninput = ()=>{
      preview(general)
      clueBeat()
    }
    form.onsubmit = async event=>{
      event.preventDefault()
      if (state.busy || state.offline || running || !active) return
      const input = inputs()
      if (validate(input)) return preview()
      const snapshot = version, step = state.step
      running = true
      lock()
      preview()
      get('prior').hidden = true
      write('headline','Comparing at step '+step)
      write('observation','Each question starts fresh. Only the middle one includes your clue.')
      write('next','Watch the model choose the first token on each try.')
      cards.forEach((_,i)=>stage(i,i===0?'waiting':'ready'))
      progress.textContent = 'Asking 1 of 3…'
      try {
        const replies = await compare(input.prompts,(reply,index)=>{
          if (version!==snapshot || !running) return
          stage(index,'done',summary(reply,step))
          if (index<2) {
            stage(index+1,'waiting')
            progress.textContent = 'Asking '+(index+2)+' of 3…'
          }
        })
        if (version!==snapshot) return
        if (state.step!==step || replies?.length!==3) throw new Error('The comparison needs three replies at the same step.')
        const rows = replies.map(r=>summary(r,step))
        const saved = history.get(input.key)
        const previous = saved?.current.step===step?saved.previous:saved?.current
        history.set(input.key,{current:{rows,step},previous})
        if (history.size>32) history.delete(history.keys().next().value)
        preview()
        progress.textContent = 'Three replies at step '+step+'. The weights stayed fixed.'
      } catch (error) {
        if (version!==snapshot) return
        preview()
        progress.textContent = 'Comparison incomplete. '+(error?.message || 'Check your local server.')+' Any results still shown are from a completed comparison.'
      } finally {
        if (version===snapshot) {
          running = false
          lock()
        }
      }
    }
    function reset() {
      version++
      history.clear()
      running = active = false
      state = {vocab:[],examples:[],step:0}
      fill(['','',''],general)
      write('step','Weights stay fixed')
      get('experiment').hidden = true
      get('start').hidden = false
      lock()
    }
    function update(next) {
      const oldStep = state.step
      state = next
      const ready = !!state.vocab.length
      if (active && !ready) reset()
      get('start').hidden = ready
      get('experiment').hidden = !ready
      if (ready && !active) {
        toy = game.every(pair=>state.examples.some(row=>normalize(row.prompt)===normalize(pair.prompt) && normalize(row.answer)===pair.answer))
        get('presets').hidden = !toy
        if (toy) preset(0)
        else fill([state.examples[0]?.prompt || '','',''],general)
      } else if (ready && !running && oldStep!==state.step) preview()
      active = ready
      write('step',ready ? 'Fixed for comparison · Step '+state.step : 'Weights stay fixed')
      if (state.offline) progress.textContent = 'This model is unavailable. Reset and build a new run to continue.'
      lock()
    }
    function setClue(text) {
      if (!active || running || state.busy) return
      fields[1].value = text
      fields[2].value = ''
      preview('Your chosen note is on the middle slip. Check its wording and enter the answer you expect. Retrieval leaves the weights alone.')
      clueBeat()
      fields[1].focus({preventScroll:true})
    }
    reset()
    return {update,reset,setClue}
  }
})()
