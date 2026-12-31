(() => {
  const layout = `
    <style>
      .cafe-alone{position:sticky;top:3px;z-index:5;padding:8px 13px;border:1px solid var(--rule);border-radius:14px;background:var(--card);box-shadow:0 4px 9px #112f3709;margin-bottom:14px}
      .cafe-alone,.pf-bar.cafe-open{display:grid;align-items:center;grid-template-columns:minmax(0,1fr) auto;gap:5px 12px;font:15px/1.35 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
      .pf-bar.cafe-open>svg,.pf-bar.cafe-open>.pf-text,.pf-bar:not(.cafe-open)>.cafe-state{display:none}
      .cafe-actions,.cafe-state{display:flex;align-items:center;gap:7px}
      .cafe-state{min-width:0;color:var(--muted);font:600 13px/1.4 var(--mono)}
      .cafe-badge{border-radius:5px;background:var(--sky);color:var(--blue);padding:3px 7px;font-size:12px;text-transform:uppercase;letter-spacing:.04em}
      .cafe-badge[data-kind=live]{background:var(--mint);color:var(--jade)}
      .cafe-badge[data-kind=replay]{background:var(--peach);color:var(--warm)}
      .cafe-detail{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .cafe-actions button.cafe-toggle,.pf-shell .cafe-actions .pf-open{font-size:14px;min-height:34px;padding:5px 10px;color:var(--blue)}
      #cafeSync{grid-column:1/-1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
      #cafeSync .cafe-frame{width:min(100%,60vh,510px);margin:auto;aspect-ratio:440/148}
      #cafeSync .cafe-frame svg{display:block;width:100%;height:100%;max-width:none}
      #cafeSync .cafe-caption{display:flex;justify-content:center;align-items:baseline;gap:8px;font-size:15px;margin:5px 0 1px;line-height:1.3}
      #cafeSync .cafe-caption b{flex:none;color:var(--warm);font:600 12px/1.3 var(--mono);letter-spacing:.03em;text-transform:uppercase}
      #cafeSync .cafe-caption span{min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
      #cafeSync .cafe-caption .cafe-lab{color:var(--blue)}
      @media(max-width:940px){
        #cafeSync .cafe-caption{display:block;text-align:center;font-size:14px}
        #cafeSync .cafe-caption span{display:block;white-space:normal}
      }
      @media(max-width:730px){
        .cafe-actions{grid-column:2;grid-row:1;gap:4px}
        .cafe-alone,.pf-bar.cafe-open{padding:6px;gap:5px}
        .cafe-actions button.cafe-toggle,.pf-shell .cafe-actions .pf-open{font-size:12px;padding:4px 6px}
        .cafe-state{gap:4px;font-size:11px}
        .cafe-badge{padding:3px 4px;font-size:10px}
        #cafeSync{gap:5px}
        #cafeSync .cafe-caption{font-size:13px;line-height:1.2}
        #cafeSync .cafe-caption b{font-size:11px}
        #cafeSync .cafe-caption span{height:2.4em;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
      }
      @media(max-height:450px){.cafe-alone{position:static}}
    </style>
    <div class="cafe-state"><span class="cafe-badge"></span><span class="cafe-detail"></span></div>
    <div class="cafe-actions"><button class="cafe-toggle" type="button" aria-controls="cafeSync" aria-expanded="true">Hide scenes</button></div>
    <div id="cafeSync" role="group" aria-label="The café and the model, side by side">
      <div><div class="cafe-frame" aria-hidden="true"></div><div class="cafe-caption"><b>The café</b><span></span></div></div>
      <div><div class="cafe-frame" aria-hidden="true"></div><div class="cafe-caption"><b class="cafe-lab">Under the hood</b><span></span></div></div>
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
  function describe({result,...e}) {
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
    return {...e,kind:e.kind || (e.phase === 'idle' ? 'guide' : 'live'),scene:e.scene || scenes[e.phase] || 'idle',
      cafeTitle:e.cafeTitle || cafeTitle,labTitle,token:e.token ?? last?.token,top:e.top ?? last?.top}
  }

  window.mountCafeSync = (bar,map) => {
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
    let current
    function paint() {
      cafe(current)
      lab(current)
    }
    toggle.onclick = () => {
      stage.hidden = !stage.hidden
      bar.classList.toggle('cafe-open',!stage.hidden)
      toggle.textContent = stage.hidden ? 'Show scenes' : 'Hide scenes'
      toggle.setAttribute('aria-expanded',String(!stage.hidden))
      if (!stage.hidden && current) paint()
    }
    return event => {
      if (event.follow && current?.source !== event.source) return false
      current = describe(event)
      const {scene,phase,kind,action,cafeTitle,labTitle,group,step,loss} = current
      Object.assign(stage.dataset,{scene,phase,kind,action:action || 'examples'})
      badge.textContent = kind === 'live' ? 'Live' : kind === 'replay' ? 'Replay' : 'Guide'
      badge.dataset.kind = kind
      const summary = [group || action || 'Examples']
      if (Number.isFinite(step)) summary.push('Step '+step)
      if (Number.isFinite(loss)) summary.push('Loss '+loss.toFixed(3))
      detail.textContent = detail.title = summary.join(' · ')
      cafeCaption.textContent = cafeCaption.title = cafeTitle || 'Follow the order'
      labCaption.textContent = labCaption.title = labTitle || 'Watch the model'
      if (!stage.hidden) paint()
    }
  }
})()
