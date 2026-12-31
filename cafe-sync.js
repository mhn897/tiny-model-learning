(() => {
  const layout = `
    <style>
      .cafe-alone{position:sticky;top:3px;z-index:5;padding:8px 13px;border:1px solid var(--rule);border-radius:14px;background:var(--card);box-shadow:0 4px 9px #112f3709;margin-bottom:14px}
      .cafe-alone,.pf-bar.cafe-open{display:grid;align-items:center;grid-template-columns:minmax(0,1fr) auto;gap:5px 12px;font:15px/1.35 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
      .pf-bar.cafe-open>svg,.pf-bar.cafe-open>.pf-text,.pf-bar:not(.cafe-open)>.cafe-state,:not(.cafe-open,.cafe-map)>.cafe-player{display:none}
      .cafe-actions,.cafe-state{display:flex;align-items:center;gap:7px}
      .cafe-state{min-width:0;color:var(--muted);font:600 13px/1.4 var(--mono)}
      .cafe-badge{flex:none;white-space:nowrap;border-radius:5px;background:var(--sky);color:var(--blue);padding:3px 7px;font-size:12px;text-transform:uppercase;letter-spacing:.04em}
      .cafe-badge[data-kind=live]{background:var(--mint);color:var(--jade)}
      .cafe-badge[data-kind=replay],.cafe-badge[data-kind=paused]{background:var(--peach);color:var(--warm)}
      .cafe-detail{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      :root:has(.cafe-player:focus-within){scroll-padding-top:0!important}
      .cafe-player{grid-column:1/-1;display:grid;grid-template-columns:auto minmax(0,1fr) 13em;align-items:center;gap:10px;font:13px/1.3 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:var(--muted)}
      .cafe-buttons{display:flex;align-items:center;gap:5px}
      .cafe-player button,.cafe-actions button.cafe-toggle,.pf-shell .cafe-actions .pf-open{font-size:14px;min-height:34px;padding:5px 10px;color:var(--blue);white-space:nowrap}
      .cafe-player .cafe-pause{min-width:80px;color:var(--jade);background:var(--mint);border-color:transparent}
      .cafe-progress{display:flex;align-items:center;gap:8px;min-width:0}
      .cafe-position{flex:none;width:8em;text-align:center;color:var(--ink);font-variant-numeric:tabular-nums;font-weight:650}
      .cafe-player .cafe-seek{min-width:0;width:100%;height:34px;accent-color:var(--blue);margin:0;padding:0;touch-action:pan-y}
      .cafe-player .cafe-seek:focus-visible{outline-offset:-3px;border-radius:6px}
      .cafe-player .cafe-seek:disabled{cursor:default}
      #cafeSync{grid-column:1/-1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px 10px;text-align:center}
      #cafeSync .cafe-frame{width:min(100%,48vh,435px);margin:auto;aspect-ratio:440/148}
      #cafeSync .cafe-frame svg{display:block;width:100%;height:100%;max-width:none}
      #cafeSync .cafe-caption{display:flex;justify-content:center;align-items:baseline;gap:8px;font-size:15px;line-height:1.3}
      #cafeSync .cafe-caption b{flex:none;color:var(--warm);font:600 12px/1.3 var(--mono);letter-spacing:.03em;text-transform:uppercase}
      #cafeSync .cafe-caption span{min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
      #cafeSync .cafe-caption .cafe-lab{color:var(--blue)}
      .cafe-comparison{grid-column:1/-1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;position:relative;font-weight:600;text-wrap:balance}
      .cafe-match,.cafe-model{display:grid;place-items:center;padding:4px 16px;border-radius:8px}
      .cafe-match{background:var(--peach);color:var(--warm)}
      .cafe-model{background:var(--sky);color:var(--blue)}
      .cafe-link{position:absolute;place-self:center;display:grid;place-items:center;width:30px;height:30px;border:1px solid var(--rule);border-radius:50%;background:var(--card);font-size:19px;line-height:1}
      .cafe-reading,.cafe-explanation{grid-column:1/-1;align-content:center;text-wrap:balance}
      .cafe-reading{font:600 13px/1.4 var(--mono);color:var(--jade)}
      .cafe-source{color:var(--muted)}
      .cafe-explanation{min-height:2.7em;color:var(--ink)}
      @media(max-width:940px){
        #cafeSync .cafe-caption{display:block;text-align:center;font-size:14px}
        #cafeSync .cafe-caption span{height:2.6em;white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
        .cafe-comparison{font-size:14px;min-height:3.4em}
      }
      @media(max-width:760px){
        .cafe-actions{gap:4px}
        .cafe-alone,.pf-bar.cafe-open{padding:6px;gap:5px}
        .cafe-player{grid-template-columns:minmax(0,1fr) 8em;gap:0 6px;font-size:12px}
        .cafe-buttons{gap:4px}
        .cafe-player button,.cafe-actions button.cafe-toggle,.pf-shell .cafe-actions .pf-open{font-size:12px;padding:4px 6px}
        .cafe-player .cafe-pause{min-width:64px}
        .cafe-progress{display:contents}
        .cafe-position,.cafe-notice{text-align:right}
        .cafe-state{gap:4px;font-size:11px}
        .cafe-badge{padding:3px 4px;font-size:10px}
        #cafeSync{gap:5px}
        .cafe-match,.cafe-model{padding:5px 12px}
        .cafe-link{width:26px;height:26px;font-size:16px}
        .cafe-reading{font-size:12px}
        .cafe-explanation{font-size:14px;min-height:4.05em}
        #cafeSync .cafe-caption{font-size:13px;line-height:1.2}
        #cafeSync .cafe-caption b{font-size:11px}
        #cafeSync .cafe-caption span{height:2.4em}
      }
      @media(max-width:730px){.cafe-actions{grid-column:2;grid-row:1}}
      @media(max-width:365px){
        .cafe-player button{padding-inline:3px}
        .cafe-player .cafe-pause{min-width:58px}
        .cafe-position{width:auto;font-size:11px}
      }
      @media(max-height:680px),(max-width:760px) and (max-height:850px){
        .cafe-alone.cafe-open,.pf-bar.cafe-open{position:static}
      }
      @media(max-height:450px){.cafe-alone{position:static}}
    </style>
    <div class="cafe-state"><span class="cafe-badge"></span><span class="cafe-detail"></span></div>
    <div class="cafe-actions"><button class="cafe-toggle" type="button" aria-controls="cafeSync" aria-expanded="true">Hide scenes</button></div>
    <div class="cafe-player" role="group" aria-label="Scene playback">
      <div class="cafe-buttons">
        <button class="cafe-pause" type="button" aria-controls="cafeSync">Pause</button>
        <button class="cafe-back" type="button" aria-controls="cafeSync" title="Go back one recorded event" disabled>Back</button>
        <button class="cafe-next" type="button" aria-controls="cafeSync" title="Show the next recorded event" disabled>Next</button>
        <button class="cafe-live" type="button" aria-controls="cafeSync" title="Jump to the newest event and follow live" disabled>Live</button>
      </div>
      <label class="cafe-progress"><span class="cafe-position"></span>
        <input class="cafe-seek" type="range" min="1" max="1" value="1" step="1" aria-label="Scene timeline" aria-controls="cafeSync" aria-describedby="cafeHint" disabled>
      </label>
      <span class="cafe-notice" id="cafeHint" role="status"></span>
    </div>
    <div id="cafeSync" role="group" aria-label="The café and the model, side by side">
      <div><div class="cafe-caption"><b>The café</b><span></span></div><div class="cafe-frame" aria-hidden="true"></div></div>
      <div><div class="cafe-caption"><b class="cafe-lab">In the app</b><span></span></div><div class="cafe-frame" aria-hidden="true"></div></div>
      <div class="cafe-comparison">
        <div class="cafe-match"></div><span class="cafe-link" aria-hidden="true">↔</span><div class="cafe-model"></div>
      </div>
      <div class="cafe-reading"><span class="cafe-source"></span><span class="cafe-evidence"></span></div>
      <div class="cafe-explanation"></div>
    </div>`

  const scenes = {
    idle:'idle', preview:'write', send:'send', server:'file', tokens:'encode', weights:'brew',
    forward:'brew', loss:'score', update:'adjust', token:'serve', reply:'serve', reset:'clear',
    read:'write', chunk:'cut', index:'encode', compare:'search', rank:'search', ranked:'match',
    lessons:'file', clear:'clear', error:'error'
  }
  const story = {
    idle:'Write your first order', preview:'Write on the order slip', send:'Pass the ticket to the kitchen',
    server:'Check the ticket', tokens:'Look up the menu codes', weights:'Start with random settings',
    forward:'Brew with the current settings', loss:'Taste and check for mistakes', update:'Adjust the machine’s dials',
    token:'Add one item to the order', reply:'Hand over the order', reset:'Clear the counter',
    read:'Read a new recipe book', chunk:'Cut out recipe cards', index:'List each card’s flavors',
    compare:'Look for similar flavors', rank:'Search the cards', ranked:'Show the closest cards',
    lessons:'Make practice cards', clear:'Put away the recipe book', error:'Pause the order'
  }
  const historyLimit = 4096
  const short = value => typeof value === 'string' && value.length > 240 ? value.slice(0,239)+'…' : value
  function describe(e) {
    const {result,phase,source,action,group,step,loss,index,total,count,score,mode,missingVector,words,ids,features} = e
    const {stamp,binary,parameters,probability,priorLoss,weightBefore,weightAfter,penalty,component,offset} = e
    const chat = e.action === 'chat'
    const last = result?.steps?.at(-1)
    let cafeTitle = story[e.phase], labTitle = e.labTitle
    if (e.phase === 'idle') labTitle = 'Watch your text become tokens'
    if (e.phase === 'preview' && !chat) cafeTitle = 'Write practice cards'
    if (e.phase === 'forward' && !chat) cafeTitle = 'Guess what comes next'
    if (e.phase === 'token' && e.token === '<eos>') cafeTitle = 'Mark the order complete'
    if (e.phase === 'reply' && !chat) cafeTitle = e.action === 'start' ? 'The machine is ready' : 'Keep the new settings'
    if (e.phase === 'reply' && chat && result) labTitle = result.text || 'The model chose to stop'
    if (e.phase === 'ranked' && !e.count) cafeTitle = 'No matching cards'
    return {phase,source,action,group,step,loss,index,total,count,score,mode,missingVector,
      stamp,binary,parameters,probability,priorLoss,weightBefore,weightAfter,penalty,component,offset,
      guess:short(e.guess),target:short(e.target),
      kind:e.kind || (phase === 'idle' ? 'guide' : 'live'),scene:e.scene || scenes[phase] || 'idle',
      cafeTitle:short(e.cafeTitle || cafeTitle),labTitle:short(labTitle),token:short(e.token ?? last?.token),
      words:(phase === 'preview' ? words?.slice(-3) : words?.slice(0,3))?.map(short),ids:ids?.slice(0,3),
      features:features?.slice(0,8).map(({value}) => ({value})),
      top:(e.top ?? last?.top)?.slice(0,3).map(({token,p}) => ({token:short(token),p}))}
  }

  window.mountCafeSync = (bar,map,onSelection) => {
    if (!window.mountCafeArt || !window.mountLabArt) return
    if (!map) bar.classList.add('cafe-alone')
    bar.classList.add('cafe-open')
    bar.insertAdjacentHTML('beforeend',layout)
    const get = selector => bar.querySelector(selector)
    const stage = get('#cafeSync'), toggle = get('.cafe-toggle'), badge = get('.cafe-badge'), detail = get('.cafe-detail')
    if (map) get('.cafe-actions').append(map)
    else {
      const measure = () => {
        const offset = getComputedStyle(bar).position === 'sticky' ? bar.offsetHeight + 10 : 0
        document.documentElement.style.scrollPaddingTop = offset + 'px'
        document.documentElement.style.setProperty('--cafe-offset',offset + 'px')
      }
      new ResizeObserver(measure).observe(bar)
      measure()
    }
    const [left,right] = stage.querySelectorAll('.cafe-frame')
    const [cafeCaption,labCaption] = stage.querySelectorAll('.cafe-caption span')
    const cafe = window.mountCafeArt(left), lab = window.mountLabArt(right)
    const pause = get('.cafe-pause'), back = get('.cafe-back'), next = get('.cafe-next'), live = get('.cafe-live')
    const position = get('.cafe-position'), notice = get('.cafe-notice'), explanation = get('.cafe-explanation')
    const seek = get('.cafe-seek'), match = get('.cafe-match'), model = get('.cafe-model')
    const source = get('.cafe-source'), evidence = get('.cafe-evidence')
    if (map) seek.setAttribute('aria-controls','cafeSync pf-panel')
    const events = []
    let cursor = -1, mode = 'live', timer, painted
    let selected, selectedMode
    function controls() {
      const paused = mode === 'paused'
      const pending = events.length - cursor - 1
      const current = events[cursor]
      const kind = mode === 'live' ? current?.kind : paused ? 'paused' : 'replay'
      stage.dataset.playback = mode
      badge.dataset.kind = kind
      badge.textContent = paused ? 'Paused' : kind === 'live' ? 'Live' : kind === 'replay' ? 'Replay' : 'Guide'
      pause.textContent = paused ? 'Resume' : 'Pause'
      pause.title = paused ? 'Play recorded events, then follow live' : 'Pause both pictures while work continues'
      back.disabled = cursor < 1
      next.disabled = !pending
      live.disabled = mode === 'live'
      position.textContent = 'Event '+(cursor+1)+'/'+events.length
      seek.disabled = events.length < 2
      seek.max = Math.max(1,events.length)
      seek.value = Math.max(1,cursor+1)
      seek.setAttribute('aria-valuetext',position.textContent+' · '+(current?.labTitle || 'Waiting'))
      const message = paused ? (pending ? pending+' waiting' : 'Paused')+' · Work continues' :
        pending ? 'Replaying · '+pending+' waiting' : seek.disabled ? 'Waiting for more events' : 'Drag or use ← → to pause'
      if (notice.textContent !== message) notice.textContent = message
      explanation.setAttribute('aria-live',paused ? 'polite' : 'off')
      if (current && (current !== selected || mode !== selectedMode)) {
        selected = current
        selectedMode = mode
        source.textContent = current.kind === 'guide' ? 'Guide' : current.kind === 'replay' ? 'Replay' :
          mode === 'live' ? 'Live event' : 'Recorded event'
        onSelection?.(events,cursor,mode)
      }
    }
    function paint() {
      painted = events[cursor]
      cafe(painted)
      lab(painted)
    }
    function show(index) {
      cursor = index
      controls()
      const current = events[cursor]
      const {scene,phase,kind,action,cafeTitle,labTitle,group,step,loss} = current
      Object.assign(stage.dataset,{scene,phase,kind,action:action || 'examples'})
      const summary = [group || action || 'Examples']
      if (Number.isFinite(step)) summary.push('Step '+step)
      if (Number.isFinite(loss)) summary.push('Loss '+loss.toFixed(3))
      detail.textContent = detail.title = summary.join(' · ')
      cafeCaption.textContent = cafeCaption.title = cafeTitle || 'Follow the order'
      labCaption.textContent = labCaption.title = labTitle || 'Watch the model'
      const comparison = window.compareCafeStep?.(current)
      get('.cafe-comparison').hidden = !comparison
      match.textContent = comparison?.cafe || ''
      model.textContent = comparison?.model || ''
      evidence.textContent = comparison?.evidence ? ' · '+comparison.evidence : ''
      explanation.textContent = window.explainCafeStep?.(current) || ''
      if (!stage.hidden || phase === 'reset' || phase === 'clear') paint()
    }
    function play(index=cursor) {
      mode = index === events.length-1 ? 'live' : 'playing'
      if (index !== cursor) show(index)
      else controls()
      if (mode === 'playing') timer = setTimeout(() => play(cursor+1),1400)
    }
    pause.onclick = () => {
      if (mode === 'paused') {
        cafe.resume?.()
        lab.resume?.()
        play()
      } else {
        clearTimeout(timer)
        mode = 'paused'
        cafe.pause?.()
        lab.pause?.()
        controls()
      }
    }
    function jump(index) {
      if (!Number.isInteger(index) || index < 0 || index >= events.length) return
      clearTimeout(timer)
      mode = 'paused'
      show(index)
    }
    seek.oninput = () => jump(+seek.value-1)
    back.onclick = () => jump(cursor-1)
    next.onclick = () => jump(cursor+1)
    live.onclick = () => {
      clearTimeout(timer)
      mode = 'live'
      if (cursor < events.length-1) show(events.length-1)
      else {
        cafe.resume?.()
        lab.resume?.()
        controls()
      }
    }
    toggle.onclick = () => {
      stage.hidden = !stage.hidden
      bar.classList.toggle('cafe-open',!stage.hidden)
      toggle.textContent = stage.hidden ? 'Show scenes' : 'Hide scenes'
      toggle.setAttribute('aria-expanded',String(!stage.hidden))
      if (!stage.hidden && painted !== events[cursor]) paint()
    }
    controls()
    return event => {
      const latest = events.at(-1)
      if (event.follow && latest?.source !== event.source) return false
      const frame = describe(event)
      const clear = frame.phase === 'reset' || frame.phase === 'clear'
      const failure = frame.phase === 'error' || (frame.action === 'request' && frame.scene === 'error')
      if (clear || failure) {
        clearTimeout(timer)
        mode = 'live'
        if (clear) events.length = 0
      }
      const draft = ['preview','draft','query'].includes(frame.phase) || (frame.phase === 'play' && frame.scene === 'write')
      if (draft && latest?.phase === frame.phase && latest.scene === frame.scene && latest.source === frame.source &&
          latest.action === frame.action && (mode === 'live' || cursor < events.length-1)) events.pop()
      events.push(frame)
      if (events.length > historyLimit) {
        events.splice(cursor === 0 ? 1 : 0,1)
        if (cursor > 0) cursor--
      }
      if (mode === 'live') show(events.length-1)
      else if (frame.action === 'map') jump(events.length-1)
      else controls()
    }
  }
})()
