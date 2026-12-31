(() => {
  const devices = {
    B:['Browser','Keyboard & screen','This is the counter. Write your question here, check the order slip and see the reply. The browser keeps a receipt of each answer for replay.',`
      <rect x="-40" y="-30" width="80" height="52" rx="6" fill="var(--sky)"/>
      <path d="M-40-19H40M-9 22l-3 8h24l-3-8"/>
      <path d="M-32-24h1m6 0h1m6 0h1" stroke-width="3"/>
      <path d="M-26-11H4q5 0 5 5v2q0 5-5 5h-23l-6 4V1h-1q-5 0-5-5v-2q0-5 5-5Z" fill="var(--card)"/>
      <path d="M-24-5h24"/>
      <rect x="2" y="5" width="28" height="9" rx="4" fill="var(--mint)" stroke="var(--jade)"/>
      <path d="M-31 28H31L39 37H-39Z" fill="var(--card)"/><path d="M-26 32h52" stroke-dasharray="2 4"/>`],
    P:['Python server','127.0.0.1','Think of the kitchen taking tickets from the counter. The Python server receives each request and sends back a result. Its local route, called loopback, stays on this Mac.',`
      <path d="M-35-16l10-12h50l10 12" fill="var(--sky)"/>
      <rect x="-35" y="-16" width="70" height="20" rx="4" fill="var(--card)"/>
      <rect x="-35" y="6" width="70" height="20" rx="4" fill="var(--sky)"/>
      <path d="M-26-6h18m-18 22h18"/>
      <g fill="var(--jade)" stroke="none"><circle cx="16" cy="-6" r="3"/><circle cx="25" cy="-6" r="3"/><circle cx="16" cy="16" r="3"/><circle cx="25" cy="16" r="3"/></g>
      <path d="M-26 27v3h9v-3m34 0v3h9v-3"/>`],
    T:['Token splitter','Text → IDs','Read the ticket in pieces. “Tea?” splits into a word and a question mark. Each gets an ID from this run’s vocabulary, like looking up a menu code. Unfamiliar pieces in Chat share one unknown ID.',`
      <rect x="-33" y="-30" width="66" height="22" rx="6" fill="var(--card)"/>
      <path d="M0-8V0H-19V7M0 0H24V7"/>
      <rect x="-42" y="7" width="46" height="22" rx="6" fill="var(--sky)"/><rect x="11" y="7" width="26" height="22" rx="6" fill="var(--peach)" stroke="var(--warm)"/>
      <g fill="currentColor" stroke="none" font-size="15" font-weight="600" text-anchor="middle"><text y="-14">tea?</text><text x="-19" y="23">tea</text><text x="24" y="23" fill="var(--warm)">?</text></g>`],
    G:['Tiny network','MLX · Mac GPU','Like an espresso machine, the network uses its current settings for each order. MLX runs two layers on the Mac’s graphics chip to mix tokens and predict the next piece. Training turns the dials.',`
      <path d="M-20-35v70m10-70v70m10-70v70m10-70v70m10-70v70M-39-20h78m-78 10h78m-78 10h78m-78 10h78m-78 10h78" stroke-width="3"/>
      <rect x="-32" y="-28" width="64" height="56" rx="7" fill="var(--mint)"/>
      <path d="M-17-13L0 0l17-11M-17-13L0-17l17 6M-17 13L0 0l17 11M-17 13L0 17l17-6M-17 0H0" stroke-width="1.6"/>
      <g fill="var(--card)"><circle cx="-17" cy="-13" r="4"/><circle cx="-17" cy="0" r="4"/><circle cx="-17" cy="13" r="4"/><circle cy="-17" r="4"/><circle r="4"/><circle cy="17" r="4"/><circle cx="17" cy="-11" r="4"/><circle cx="17" cy="11" r="4"/></g>`],
    R:['Memory','RAM only','RAM is the worktop. The server keeps the numbered examples, current weights and notes about past adjustments (optimizer state) here. Reset clears the run. Idle runs expire after 30 minutes.',`
      <g transform="rotate(-8)">
        <rect x="-33" y="-25" width="73" height="33" rx="4" fill="var(--mint)"/>
        <path d="M-25-18h54" stroke-dasharray="7 5" stroke-width="5"/>
        <rect x="-41" y="-6" width="78" height="34" rx="4" fill="var(--mint)"/>
        <path d="M-35 28h66" stroke="var(--warm)" stroke-width="5" stroke-dasharray="2 4"/>
        <g fill="var(--card)"><rect x="-34" y="1" width="12" height="17" rx="2"/><rect x="-17" y="1" width="12" height="17" rx="2"/><rect y="1" width="12" height="17" rx="2"/><rect x="17" y="1" width="12" height="17" rx="2"/></g>
      </g>`]
  }
  const layout = `
    <style>
      .pf-shell{display:contents}
      .pf-bar,.pf-map{font:15px/1.42 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;border-radius:14px;background:var(--card);border:1px solid var(--rule);margin:0 0 14px}
      .pf-bar{position:sticky;top:3px;z-index:5;display:grid;align-items:center;grid-template-columns:minmax(240px,335px) minmax(0,1fr) auto;gap:16px;padding:8px 13px;box-shadow:0 4px 9px #112f3709}
      .pf-bar svg,.pf-map svg{display:block;width:100%;height:auto;font-family:var(--mono)}
      .pf-shell [data-active]{color:var(--pf-main)}
      .pf-shell .pf-label{fill:var(--muted)}
      .pf-shell [data-active] .pf-label{fill:var(--pf-main);font-weight:700}
      .pf-shell .pf-glow{fill:transparent}
      .pf-shell [data-active] .pf-glow{fill:var(--pf-tint);stroke:var(--pf-main);stroke-width:1.7}
      .pf-shell .pf-wire{stroke:var(--rule);stroke-width:2.5;fill:none}
      .pf-shell .pf-wire[data-active]{stroke:var(--pf-main)}
      .pf-shell .pf-pulse{stroke:var(--pf-main);stroke-width:8;stroke-linecap:round;stroke-dasharray:.045 1.1;fill:none;pointer-events:none}
      .pf-bar .pf-time,.pf-shell .pf-kicker{color:var(--pf-main);font:600 12px/1.4 var(--mono);letter-spacing:.035em}
      .pf-shell .pf-kicker{text-transform:uppercase}
      .pf-bar .pf-kicker:before{content:'';width:8px;height:8px;display:inline-block;margin-right:6px;background:currentColor;border-radius:50%}
      .pf-shell .pf-top{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap}
      .pf-shell .pf-what{display:block;font-size:16px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
      .pf-shell .pf-sub{color:var(--muted);font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .pf-shell .pf-open{font-size:14px;color:var(--blue);background:var(--sky);border-color:transparent;padding:6px 12px;min-height:40px}
      .pf-shell .pf-open:after{content:' ▾'}
      .pf-shell .pf-open[aria-expanded=true]:after{content:' ▴'}
      .pf-map{overflow:hidden}
      .pf-shell .pf-grid{display:grid;grid-template-columns:minmax(0,2fr) minmax(270px,1fr)}
      .pf-shell .pf-board{display:grid;min-width:0;grid-template-columns:minmax(0,1fr);place-content:center;background:radial-gradient(circle,color-mix(in srgb,var(--line) 30%,transparent) .9px,transparent 1px) 0 0/14px 14px,var(--paper)}
      .pf-board [role=button]{cursor:pointer}
      .pf-board [role=button]:focus-visible{outline:0}
      .pf-board [role=button]:is(:focus-visible,:hover) .pf-glow{stroke:var(--blue);stroke-width:2.5}
      .pf-board [role=button] .pf-label{font:600 15px -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
      .pf-shell .pf-readout{padding:18px;display:flex;flex-direction:column;gap:8px;min-width:0;border-left:1px solid var(--rule)}
      .pf-shell .pf-readout h3{font:400 25px/1.1 var(--serif);letter-spacing:-.02em;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
      .pf-shell .pf-copy{color:var(--muted);font-size:14px}
      .pf-shell .pf-recent{margin-top:auto;display:grid;gap:3px;padding-top:8px;border-top:1px solid var(--rule)}
      .pf-shell .pf-recent div,.pf-shell .pf-best div{display:flex;align-items:baseline;gap:10px;font-size:13px;min-width:0}
      .pf-shell .pf-recent div span,.pf-shell .pf-best span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
      .pf-shell .pf-recent time,.pf-shell .pf-best b{color:var(--muted);font:12px var(--mono);white-space:nowrap}
      .pf-shell .pf-best div{border-radius:4px;padding:3px 6px;justify-content:space-between;margin-top:3px;background:linear-gradient(to right,var(--pf-tint) var(--width),var(--paper) var(--width));font-family:var(--mono)}
      .pf-shell .pf-tip{border-top:1px solid var(--rule);padding:10px 15px;font-size:13px;color:var(--muted)}
      @media(max-width:940px){
        .pf-shell .pf-grid{grid-template-columns:minmax(0,1fr)}
        .pf-shell .pf-board svg{max-width:650px;margin:auto}
        .pf-shell .pf-readout{border-left:0;border-top:1px solid var(--rule);padding:14px}
        .pf-bar{grid-template-columns:223px minmax(0,1fr) auto;gap:9px}
      }
      @media(max-width:730px){
        .pf-bar{grid-template-columns:minmax(0,1fr) auto;padding:7px 10px;gap:3px 8px}
        .pf-bar svg{grid-column:1;max-width:290px}
        .pf-bar .pf-label{font-size:16px}
        .pf-shell .pf-open{grid-column:2;grid-row:1;padding:4px 6px;min-height:34px}
        .pf-bar .pf-text{grid-column:1/-1;display:grid;grid-template-columns:auto minmax(0,1fr);align-items:baseline;gap:0 9px}
        .pf-bar .pf-time{display:none}
        .pf-shell .pf-what{font-size:14px}
        .pf-shell .pf-sub{grid-column:1/-1;font-size:12px}
        .pf-shell .pf-kicker{font-size:11px}
        .pf-shell .pf-board svg{max-width:480px}
      }
      @media(max-height:450px){.pf-bar{position:static}}
    </style>
    <div class="pf-bar">
      <svg viewBox="0 0 330 57" aria-hidden="true"></svg>
      <div class="pf-text"><div class="pf-top"><span class="pf-kicker">Live</span><time class="pf-time"></time></div>
        <strong class="pf-what"></strong><div class="pf-sub"></div>
      </div>
      <button class="pf-open" type="button" aria-controls="pf-panel" aria-label="Map of the local platform" aria-expanded="false">Map</button>
    </div>
    <section class="pf-map" id="pf-panel" aria-label="Platform map for the selected event" hidden>
      <div class="pf-grid">
        <div class="pf-board"><svg role="group" aria-label="Components on this Mac. Choose one to learn what it does."></svg></div>
        <div class="pf-readout">
          <div class="pf-kicker"></div><h3></h3><p class="pf-copy"></p>
          <div class="pf-best" aria-label="Most recent next-token probabilities" hidden></div>
          <div class="pf-recent"></div>
        </div>
      </div>
      <div class="pf-tip">Drag the timeline to follow a recorded step or select a picture to see its job. The lights follow the selected event. Your run stays in memory for up to 30 idle minutes. No cloud calls or saved demo weights.</div>
    </section>`

  const desktop = {
    size:'0 0 644 309',
    nodes:{B:[91,131],P:[309,62],T:[552,62],G:[552,225],R:[309,225]},
    paths:{BP:'M145 126 C205 126 193 62 255 62',PT:'M363 62H498',TG:'M552 147V181',GR:'M498 225H363',PR:'M309 147V181',GP:'M498 225C424 225 434 85 363 85'}
  }
  const phone = {
    size:'0 0 344 450',
    nodes:{B:[172,47],P:[82,201],T:[262,201],G:[262,355],R:[82,355]},
    paths:{BP:'M118 47Q82 47 82 157',PT:'M136 201H208',TG:'M262 286V311',GR:'M208 355H136',PR:'M82 286V311',GP:'M208 355C164 355 180 223 136 223'}
  }
  const compact = {
    size:'0 0 330 57',nodes:{B:[32,19],P:[99,19],T:[166,19],G:[233,19],R:[300,19]},
    paths:{BP:'M53 19H78',PT:'M120 19H145',TG:'M187 19H212',GR:'M254 19H279',PR:'M99 36 Q199 44 300 36',GP:'M233 36 Q166 44 99 36'}
  }
  const names={B:'Browser',P:'Python',T:'Tokens',G:'MLX',R:'RAM'}
  const chatStages={check:'Recheck',first:'First try',history:'With history',document:'With passage',before:'Alone',withClue:'With clue',withoutClue:'Clue removed',afterCorrection:'After correction'}

  function draw(svg,model) {
    const mini = model===compact
    svg.setAttribute('viewBox',model.size)
    svg.innerHTML = Object.entries(model.paths).map(([id,d]) => `<path class="pf-wire" data-edge="${id}" d="${d}" pathLength="1"/>`).join('') +
      Object.entries(model.nodes).map(([id,[x,y]]) => {
        const [name,sub,,image]=devices[id]
        return `<g transform="translate(${x},${y})" data-unit="${id}" ${mini?'':'role="button" tabindex="0" aria-label="'+name+', '+sub+'"'} color="var(--${['R','G'].includes(id)?'jade':'blue'})">
          <g transform="scale(${mini?.4:1})">
            <rect class="pf-glow" x="-52" y="-43" width="104" height="86" rx="23"/>
            <g stroke-width="2.3" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${image}</g>
          </g>
          <text text-anchor="middle" y="${mini?35:61}" class="pf-label" font-size="13">${mini?names[id]:name}</text>
          ${mini?'':'<text text-anchor="middle" y="78" font-size="13" fill="var(--muted)">'+sub+'</text>'}
        </g>`
      }).join('')
  }

  function explain(e) {
    const train=e.action==='train', chat=e.action==='chat'
    const n=e.index, step=e.step
    if (e.action==='document') {
      switch (e.phase) {
        case 'read': return e.binary
          ? ['BP','Extracting text on this Mac','The local Python reader extracts text from PDF or Word files and returns it to the browser.']
          : ['B','Reading file text','The browser reads the text in this tab. No model is involved.']
        case 'chunk': return ['B','Splitting text into chunks','Like cutting up a long menu, the browser makes short passages. Overlap copies a few pieces across each cut.']
        case 'index': return ['B','Turning chunks into vectors',e.mode === 'model' ? 'Like averaging tasting notes, the browser averages the known words’ vectors. Weights stay fixed.' : '“Hazelnut” stands out on a menu full of coffee. Words in fewer chunks get more weight.']
        case 'compare': return ['B','Comparing your question','Like comparing two recipes, the browser checks how closely each chunk’s mix matches your question’s vector.']
        case 'ranked': return ['B',e.count+' positive '+(e.count === 1 ? 'match' : 'matches'),'Similar directions score higher. Two similar orders can differ by one word. Check the passage.']
        case 'rank': return ['B','Searching the passages','The browser looks for shared words. Rare matches count more. Check the original slip.']
        case 'lessons': return ['B',e.count+' practice '+(e.count===1?'example':'examples'),'Like covering the end of a sentence, each practice card pairs a beginning with its actual continuation.']
        case 'clear': return ['B','Documents cleared','Copies in your examples, model and recorded replies stay until you clear or reset them.']
        case 'error': return ['B','Document import stopped','Check the message beside the file picker. No training has started.']
      }
    }
    if (e.action==='correct') {
      switch(e.phase) {
        case 'send': return ['BP','Sending one correction','One practice card goes to Python with just your question and preferred answer.']
        case 'server': return ['PR','Checking this lesson','Python checks the run, step number and vocabulary before touching any weights.']
        case 'forward': return ['RG','Predicting your answer','Uncover the right answer one piece at a time. Each guess uses the question and the correct pieces so far.']
        case 'loss': return ['G','Scoring the correction','Grade just the reply. Only the answer tokens and stop marker count toward this loss.']
        case 'update': return ['GR','Weights adjusted · step '+step,'One turn of the dials. The optimizer updated the weights. Compare answer loss before and after.']
        case 'reply': return ['PB','Correction applied · step '+step,'The weights changed for this run. Next the server will try the question again without hints.']
      }
    }
    if (chat && e.phase==='send' && chatStages[e.source]) {
      const summary={
        first:'Asking the first question',check:'Rechecking the first question',history:'Sending recent chat and question',document:'Sending the passage and question',
        before:'Checking the question alone',withClue:'Adding the clue for one reply',withoutClue:'Removing the clue',afterCorrection:'Rechecking with updated weights'
      }
      return ['BP',summary[e.source],'The model reads this slip using the current settings. Answering leaves the weights unchanged.']
    }
    if (chat && e.phase==='reply') {
      const explanation=e.source==='afterCorrection' ? 'The model used the adjusted weights with the original question alone. The recheck added no training.' :
        e.source==='withoutClue' ? 'The clue is gone. All three replies used the same weights.' :
        'The page received the recorded predictions and attention for replay. The weights stayed the same.'
      return ['PB','Reply received · step '+step,explanation]
    }
    switch(e.phase) {
      case 'preview': return chat
        ? ['B','Drafting a question','Your words stay in this tab until you send the question.']
        : ['B',e.count+' complete '+(e.count===1?'example':'examples'),'Your practice cards are on the counter. Build sends them to Python on this Mac.']
      case 'send': return train
        ? ['BP','Requesting '+e.total+' update'+(e.total===1?'':'s'),'Python will practice with the same stack of cards in memory.']
        : chat ? ['BP','Sending your question','The browser asks for a reply. This reads the weights without changing them.']
        : ['BP','Sending examples','Your examples travel over a local connection to Python.']
      case 'server': return [train?'PR':'P','Python received the request',train?'The server finds this run’s data and weights in memory.':'Python checks the request before running the model.']
      case 'tokens': return chat
        ? ['PT',e.count+' input tokens','The order slip gets start and answer markers. Unfamiliar pieces share one ID.']
        : ['PT',e.count+' vocabulary entries','Like numbering a menu, the splitter gives each distinct token an ID and adds five special markers.']
      case 'weights': return ['TGR','Random model ready','The dials start at random. MLX made the weights. The model and examples are in memory, still untrained.']
      case 'forward': return train
        ? ['RG','Predicting · '+n+' of '+e.total,'Guess the next piece at each spot on every practice card. This is the forward pass.']
        : [n===1?'TG':'RG','Predicting token '+n,'Read the slip so far, including any reply words. The model scores what could come next.']
      case 'loss': return ['G','Checking errors · '+n+' of '+e.total,'The quiz penalty is called loss. Working backward shows how a tiny turn of each dial could change it.']
      case 'update': return ['GR','Updated to step '+step+' · '+n+'/'+e.total,'The optimizer turns the dials. Memory holds the new weights for the next guess.']
      case 'token': return ['GPB',e.token==='<eos>'?'Stop token selected':'Token '+n+' · '+e.token,e.token==='<eos>'?'The model picked the end marker. The server can finish this reply.':'The highest-scoring token joins the slip. The next guess can use it.']
      case 'reply': return ['PB',train?'Training returned · step '+step:'Step 0 · ready to try',train?'Python returned the scores. The browser can ask the first question again to check what changed.':'The browser received the vocabulary and starting score. It will ask the first question before training.']
      case 'reset': return ['B','Back to examples','The page has let go of this run. Edit the examples to build a fresh model.']
      case 'error': return ['B','Request interrupted','Check the message in the workshop. No more events are expected for that request.']
      default: return ['','Live on this Mac','Open the map to follow an order from counter to kitchen on your Mac.']
    }
  }

  window.mountPlatform = (host,toggle) => {
    host.classList.add('pf-shell')
    host.innerHTML=layout
    const get=selector=>host.querySelector(selector)
    const bar=get('.pf-bar'), map=get('.pf-map'), open=get('.pf-open')
    const board=get('.pf-board svg'), strip=get('.pf-bar svg')
    const beat=window.mountCafeSync?.(bar,open,present)
    const recent=get('.pf-recent'), best=get('.pf-best')
    const reduced=matchMedia('(prefers-reduced-motion: reduce)')
    let shape, trail='', last=''
    draw(strip,compact)
    function highlight(svg,animate=false) {
      for (const packet of svg.querySelectorAll('.pf-pulse')) packet.remove()
      for (const unit of svg.querySelectorAll('[data-unit]')) {
        const hot=trail.endsWith(unit.dataset.unit)
        unit.toggleAttribute('data-active',hot)
        if (hot && animate && !reduced.matches) {
          unit.querySelector('.pf-glow').animate([{opacity:.3},{opacity:1}],{duration:390})
        }
      }
      for (const path of svg.querySelectorAll('[data-edge]')) {
        const edge=path.dataset.edge
        const reverse=trail.includes(edge[1]+edge[0])
        const hot=trail.includes(edge) || reverse
        path.toggleAttribute('data-active',hot)
        if (!hot || !animate || reduced.matches) continue
        const packet=path.cloneNode(false)
        packet.removeAttribute('data-edge')
        packet.setAttribute('class','pf-pulse')
        path.after(packet)
        const run=packet.animate([{strokeDashoffset:'.05'},{strokeDashoffset:'-1'}],{duration:420,direction:reverse?'reverse':'normal'})
        run.onfinish=run.oncancel=()=>packet.remove()
      }
    }
    function resize() {
      const top=getComputedStyle(bar).position==='sticky'?bar.offsetHeight+10:0
      document.documentElement.style.scrollPaddingTop=top+'px'
      if (map.hidden) return
      const next=board.getBoundingClientRect().width<495?phone:desktop
      if (shape!==next) {
        shape=next
        draw(board,shape)
        highlight(board)
      }
    }
    function panel(label,title,description) {
      get('.pf-readout .pf-kicker').textContent=label
      get('.pf-readout h3').textContent=title
      get('.pf-copy').textContent=description
    }
    function expand(show) {
      map.hidden=!show
      bar.classList.toggle('cafe-map',show)
      open.setAttribute('aria-expanded',String(show))
      toggle.setAttribute('aria-expanded',String(show))
      resize()
      if (show) {
        highlight(board)
        map.scrollIntoView({block:'start'})
      }
    }
    toggle.addEventListener('click',()=>expand(map.hidden))
    toggle.setAttribute('aria-expanded','false')
    toggle.setAttribute('aria-controls',map.id)
    open.addEventListener('click',()=>expand(map.hidden))
    function inspect(event) {
      const id=event.target.closest('[data-unit]')?.dataset.unit
      if (!id) return
      const [name,sub]=devices[id]
      const [scene,cafeTitle]={
        B:['write','Write at the counter'], P:['send','Send the ticket to the kitchen'],
        T:['cut','Split the order into items'], G:['brew','Brew using the current settings'], R:['file','Keep cards on the counter']
      }[id]
      const frame={scene,kind:'guide',group:'Platform',action:'map',phase:id,cafeTitle,labTitle:name+' · '+sub}
      if (beat) beat(frame)
      else present([frame],0,'live')
    }
    board.addEventListener('click',inspect)
    board.addEventListener('keydown',event=>{
      if (event.key==='Enter'||event.key===' ') {
        event.preventDefault()
        inspect(event)
      }
    })
    host.addEventListener('keydown',event=>{
      if (event.key==='Escape'&&!map.hidden) {
        expand(false)
        open.focus()
      }
    })
    const observer=new ResizeObserver(resize)
    observer.observe(bar)
    observer.observe(map)
    resize()
    function record(stamp,title) {
      const row=document.createElement('div')
      const clock=document.createElement('time')
      const summary=document.createElement('span')
      clock.textContent=stamp
      summary.textContent=title
      row.append(clock,summary)
      recent.append(row)
    }
    function choices(top,index) {
      best.replaceChildren()
      best.hidden=!top?.length
      if (!top?.length) return
      const caption=document.createElement('small')
      caption.textContent=index ? 'Prediction · token '+index : 'Prediction'
      best.append(caption)
      for (const option of top) {
        const row=document.createElement('div')
        const token=document.createElement('span')
        const score=document.createElement('b')
        token.textContent=option.token
        score.textContent=option.p>0&&option.p<.001?'<0.1%':option.p<1&&option.p>.999?'>99.9%':(option.p*100).toFixed(1)+'%'
        row.style.setProperty('--width',option.p*100+'%')
        row.append(token,score)
        best.append(row)
      }
    }
    function score(event,previous) {
      if (!['loss','update'].includes(event.phase) || !Number.isFinite(event.loss)) return ''
      const prior=event.priorLoss ?? (previous?.phase==='loss' ? previous.loss : undefined)
      const before=event.phase==='update' && Number.isFinite(prior) ? prior.toFixed(3)+' → ' : ''
      return (event.action==='correct'?'Answer loss ':'Loss ')+before+event.loss.toFixed(3)
    }
    function replySoFar(events,cursor) {
      const words=[]
      for (let i=cursor;i>=0 && words.length<24;i--) {
        const entry=events[i]
        if (entry.action!=='chat'||entry.kind!=='live'||!['token','forward','reply'].includes(entry.phase)) break
        if (entry.phase==='reply' && i!==cursor) break
        if (entry.phase==='token') words.unshift(entry.token==='<eos>'?'✓ End':entry.token)
      }
      return words.join(' ')
    }
    function describeMap(event) {
      if (event.stamp) return explain(event)
      if (event.action==='map') {
        const [name,,copy]=devices[event.phase]
        return [event.phase,name,copy]
      }
      const path=event.source==='journey' ? {tokens:'T',attention:'G',token:'GPB'}[event.phase] :
        event.action==='train' || event.action==='correct' ? {batch:'R',forward:'G',loss:'G',update:'GR'}[event.phase] : 'B'
      return [path || 'B',event.labTitle,window.explainCafeStep?.(event) || event.cafeTitle]
    }
    function present(events,cursor,playback) {
      const event=events[cursor], previous=events[cursor-1]
      const {phase,group,stamp}=event
      const [path,title,copy]=describeMap(event)
      trail=path
      const status=playback==='paused'?'Paused':playback==='playing'?'Replay':event.kind==='guide'?'Guide':event.kind==='replay'?'Replay':'Live'
      const label=status+' · '+group
      const mode=event.action==='train' || event.action==='correct' || phase==='error'?'warm':event.action==='chat'?'jade':'blue'
      host.style.setProperty('--pf-main','var(--'+mode+')')
      host.style.setProperty('--pf-tint','var(--'+({warm:'peach',jade:'mint',blue:'sky'})[mode]+')')
      get('.pf-bar .pf-kicker').textContent=label
      get('.pf-time').textContent=stamp || ''
      get('.pf-what').textContent=title
      const subtitle=get('.pf-sub')
      const chain=replySoFar(events,cursor)
      subtitle.textContent=chain || score(event,previous) || copy
      if (chain && !bar.classList.contains('cafe-open')) subtitle.scrollLeft=subtitle.scrollWidth
      panel(stamp ? label+' · '+stamp : label,title,copy)
      recent.replaceChildren()
      for (let i=cursor;i>=0 && i>cursor-4;i--) {
        const entry=events[i]
        if (entry.phase==='idle') break
        record(entry.stamp || entry.kind,score(entry,events[i-1]) || entry.labTitle)
        if (entry.phase==='send' && entry.action==='start') break
      }
      const prediction=event.action==='chat' && ['forward','reply'].includes(phase) && previous?.phase==='token' ? previous : event
      choices(prediction.top,prediction.index)
      const animate=playback!=='paused'
      highlight(strip,animate)
      if (!map.hidden) highlight(board,animate)
    }
    function signal(event) {
      const phase=event.phase
      if (phase==='idle' && last) return
      const group=phase==='idle'?'Examples':phase==='preview'?'Preview':phase==='error'?'Stopped':phase==='reset'?'Reset':
        event.action==='document'?'Documents':event.action==='correct'?'Correction':event.action==='train'?'Train':event.action==='chat'?chatStages[event.source] || 'Chat':'Build'
      const frame={...event,group,stamp:new Date().toTimeString().slice(0,8),labTitle:explain(event)[1]}
      if (beat) {
        if (beat(frame)===false) return
      } else present([frame],0,'live')
      last=phase
    }
    signal.beat=beat
    signal({phase:'idle'})
    return signal
  }
})()
