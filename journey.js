(() => {
  const layout = `
    <style>
      .jny{container-type:inline-size;display:grid;grid-template-columns:minmax(0,1fr);gap:14px;background:var(--card);color:var(--ink);padding:clamp(10px,2vw,24px);border:1px solid var(--rule);border-radius:18px;overflow-wrap:anywhere;font:15px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
      .jny *{box-sizing:border-box}
      .jny header,.jny .jny-row{display:flex;align-items:center;flex-wrap:wrap;gap:8px}
      .jny header{justify-content:space-between;padding:0;margin:0;background:none;border:0}
      .jny h3{margin:0;letter-spacing:-.025em;font:400 clamp(24px,3cqw,34px)/1.12 var(--serif)}
      .jny :is(button,select){border-radius:9px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-family:inherit;font-size:14px;font-weight:600;line-height:1.1;min-width:0;min-height:39px;padding:7px 10px;cursor:pointer}
      .jny button:hover,.jny select:hover{color:var(--blue);border-color:var(--blue)}
      .jny button:disabled{opacity:.45;cursor:default}
      .jny .jny-toggle,.jny .jny-toggle:hover{min-width:82px;color:var(--card);background:var(--blue);border-color:var(--blue)}
      .jny .jny-seek{flex:1 1 130px;min-width:0;height:32px;accent-color:var(--blue);margin:0;padding:0;cursor:pointer}
      .jny .jny-count,.jny .jny-tag{font:600 13px/1.4 var(--mono);color:var(--blue)}
      .jny .jny-tag{background:var(--sky);border-radius:8px;padding:6px 10px}
      .jny .jny-figure{border:1px solid var(--rule);border-radius:14px;background:radial-gradient(circle,color-mix(in srgb,var(--line) 25%,transparent) .8px,transparent 1px) 0 0/14px 14px,var(--paper);overflow:hidden}
      .jny svg{width:100%;display:block;max-width:none;height:auto;font:600 14px var(--mono)}
      .jny .jny-prefix,.jny .jny-reply{padding:12px;display:flex;flex-wrap:wrap;align-items:center;gap:5px 7px}
      .jny .jny-prefix{border-bottom:1px solid var(--rule);background:var(--card)}
      .jny .jny-reply{border-top:1px solid var(--rule);background:var(--mint);color:var(--jade);min-height:60px}
      .jny .jny-caption{font:600 12px/1.4 var(--mono);letter-spacing:.065em;text-transform:uppercase;margin-right:6px}
      .jny .jny-piece{color:var(--blue);background:var(--sky);border-radius:6px;padding:3px 6px;font:14px/1.4 var(--mono);max-width:100%}
      .jny .jny-fed{background:var(--mint);color:var(--jade)}
      .jny .jny-special{background:var(--paper);color:var(--muted);font-size:12px}
      .jny .jny-source{box-shadow:inset 0 -2px var(--blue)}
      .jny .jny-out{font:600 17px/1.4 var(--mono);white-space:pre-wrap}
      .jny .jny-new{display:inline-block;color:var(--card);background:var(--jade);padding:3px 7px;border-radius:6px;transform-origin:bottom}
      .jny .jny-hint{font-size:14px;color:var(--muted)}
      .jny .jny-story{display:grid;gap:7px 14px;align-items:start;grid-template-columns:repeat(3,minmax(0,1fr));font-size:14px;color:var(--muted)}
      .jny .jny-story div{padding-top:8px;border-top:3px solid var(--rule)}
      .jny .jny-story strong{display:block;color:var(--ink);margin-bottom:3px;font-size:15px}
      .jny .jny-story div[aria-current=true]{border-color:var(--blue)}
      .jny .jny-story div[aria-current=true] strong{color:var(--blue)}
      .jny details p{margin:8px 0 0;color:var(--muted)}
      .jny summary{cursor:pointer;color:var(--blue);font-weight:600}
      .jny .jny-list{display:flex;flex-wrap:wrap;gap:6px;padding:12px 0}
      .jny .jny-list span{background:var(--sky);border-radius:6px;padding:5px 8px;color:var(--blue);font:14px/1.5 var(--mono);max-width:100%}
      @container(max-width:600px){
        .jny .jny-story{grid-template-columns:1fr}
        .jny .jny-story div{border:0;border-left:3px solid var(--rule);padding:0 0 0 10px}
        .jny .jny-story strong{display:inline;margin-right:5px}
        .jny .jny-seek{flex-basis:100%;order:2}
        .jny .jny-row{gap:6px}
      }
    </style>
    <header><h3>How this reply took shape</h3><span class="jny-tag"></span></header>
    <div class="jny-row">
      <button type="button" class="jny-back" aria-label="Previous choice" title="Previous choice">←</button>
      <button type="button" class="jny-toggle"></button>
      <button type="button" class="jny-next" aria-label="Next choice" title="Next choice">→</button>
      <button type="button" class="jny-again">↻ Replay</button>
      <input class="jny-seek" type="range" min="1" value="1" step="1" aria-label="Inspect a token choice">
      <span class="jny-count"></span>
    </div>
    <div class="jny-figure">
      <div class="jny-prefix"></div>
      <svg xmlns="http://www.w3.org/2000/svg" role="img"></svg>
      <div class="jny-reply">
        <span class="jny-caption">Reply so far</span><span class="jny-out"></span><span class="jny-new"></span>
        <span class="jny-hint"></span>
      </div>
    </div>
    <div class="jny-story">
      <div><strong>1 · Look up</strong>A menu number leads to a recipe. A token ID leads to 64 numbers, its embedding. The model also adds a signal for its place in line.</div>
      <div><strong>2 · Mix</strong>Imagine several baristas marking the same slip. Each dot is one view, an attention head. Underlines mark its top three positions. Thicker lines mean more weight.</div>
      <div><strong>3 · Choose</strong>After “oat” you might guess “milk”. Both layers help pick the highest-scoring token. It joins the slip for the next guess.</div>
    </div>
    <div class="jny-row">
      <select class="jny-layer" aria-label="Attention layer"></select>
      <select class="jny-head" aria-label="Attention head"></select>
      <span class="jny-hint">Switch heads. Which parts of the same slip get more attention now?</span>
    </div>
    <details>
      <summary>Inspect all positions and read the diagram</summary>
      <div class="jny-list"></div>
      <div class="jny-options"></div>
      <p>The order slip is the context. It holds the prompt and the tokens already chosen. A document search can add a note to the prompt before the first guess. The model uses its current weights to answer without paging through training cards.</p>
      <p>“Shot” starts with the same strip of numbers in “espresso shot” and “camera shot”. The layers mix in the words before it, so its numbers can change with the context. Blue and orange show opposite signs. Deeper shades are farther from zero.</p>
      <p>A barista might underline “oat” and still make the wrong drink. The blue percentages show how one head at the last position blends information. They cannot tell us why the whole model chose a word. The green bar shows its top choice, which can still be wrong.</p>
      <p>Start and Answer mark where the slip and reply begin. Unfamiliar pieces share one Unknown label. End finishes the reply, like tearing off a receipt. The paths replay recorded values in slow motion.</p>
    </details>`

  const markers = new Map([['<bos>','Start'],['<eos>','End'],['<answer>','Answer'],['<unk>','Unknown'],['<pad>','Pad']])
  const word = token => markers.get(token) || token
  const percent = n => n === 0 ? '0%' : n < .001 ? '<0.1%' : n > .999 && n < 1 ? '>99.9%' : +(n * 100).toFixed(1) + '%'
  const ramp = (t, from, to) => Math.min(1,Math.max(0,(t-from)/(to-from)))

  function add(parent, tag, attrs, text) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag)
    for (const [k,v] of Object.entries(attrs)) node.setAttribute(k,v)
    if (text !== undefined) node.textContent = text
    parent.append(node)
    return node
  }

  function diagram(svg, inputs, options, layer, head, layers, heads, peak) {
    const width = Math.max(232,Math.round(svg.getBoundingClientRect().width))
    const vertical = width < 590
    const height = vertical ? 416 : 286
    const w = vertical ? (width-24)/3 : Math.min(285,width*.285)
    const pad = vertical ? 6 : Math.min(36,width*.03)
    const x = width/2
    const y = vertical ? 204 : 151
    const font = w < 90 ? 11 : w < 140 ? 12 : 14
    svg.setAttribute('viewBox','0 0 ' + width + ' ' + height)
    svg.replaceChildren()
    const paths = add(svg,'g',{fill:'none','stroke-linecap':'round'})
    const frames = []
    const box = (cx,cy,a,b,r,fill,stroke) => add(svg,'rect',{x:cx-a/2,y:cy-b/2,width:a,height:b,rx:r,fill:'var(--'+fill+')',stroke:'var(--'+stroke+')'})
    const label = (cx,cy,text,color='ink',size=font) => add(svg,'text',{x:cx,y:cy,fill:'var(--'+color+')','font-size':size,'text-anchor':'middle'},text)
    function token(cx,cy,name,space,color) {
      const letters = Array.from(word(name))
      const max = Math.floor(space/(font*.63))
      const shown = letters.length > max ? letters.slice(0,max-1).join('')+'…' : letters.join('')
      const text = label(cx,cy,shown,color)
      if (text.getComputedTextLength() > space) {
        text.setAttribute('lengthAdjust','spacingAndGlyphs')
        text.setAttribute('textLength',space)
      }
      add(text,'title',{},name)
    }
    function stream(a,b,c,d,size,tone,start,end) {
      const middle = vertical ? [a,(b+d)/2,c,(b+d)/2] : [(a+c)/2,b,(a+c)/2,d]
      const path = 'M'+a+' '+b+' C'+middle.join(' ')+' '+c+' '+d
      add(paths,'path',{d:path,stroke:'var(--'+tone+')','stroke-width':size,opacity:.28})
      const pulse = add(paths,'path',{d:path,stroke:'var(--'+tone+')','stroke-width':Math.max(size*.64,2),pathLength:1,'stroke-dasharray':'.19 1.2'})
      frames.push(t => pulse.setAttribute('stroke-dashoffset',.2-1.21*ramp(t,start,end)))
    }
    const cx = (i,count,right) => vertical ? x+(i-(count-1)/2)*(w+6) : right ? width-pad-w/2 : pad+w/2
    const cy = (i,count,right) => vertical ? right ? 355 : 74 : y+(i-(count-1)/2)*79
    const dotX = (l,h) => x+(vertical ? h-(heads-1)/2 : l-(layers-1)/2)*(vertical ? 32 : 54)
    const dotY = (l,h) => y+(vertical ? l-(layers-1)/2 : h-(heads-1)/2)*(vertical ? 36 : 33)
    label(vertical ? x : pad+w/2,20,'Top attention shares','blue',13)
    if (!vertical) label(width-pad-w/2,20,'Next token odds','jade',13)
    for (let l=0;l<layers-1;l++) {
      for (let h=0;h<heads;h++) {
        for (let h2=0;h2<heads;h2++) {
          add(paths,'line',{x1:dotX(l,h),y1:dotY(l,h),x2:dotX(l+1,h2),y2:dotY(l+1,h2),stroke:'var(--line)',opacity:.48})
        }
      }
    }
    inputs.forEach(({name,id,p,vector},i) => {
      const a = cx(i,inputs.length,false), b = cy(i,inputs.length,false)
      const slim = w < 150
      stream(vertical ? a : a+w/2,vertical ? b+43 : b,dotX(layer,head),dotY(layer,head),1+11*p,'blue',.1,.48)
      box(a,b,w,vertical ? 86 : 70,10,'card','rule')
      token(slim ? a : a-w*.13,b-(vertical ? 23 : 10),name,slim ? w-9 : w*.65,'blue')
      label(slim ? a : a+w*.33,b+(vertical ? -8 : slim ? 4 : -10),'#'+id,'muted',11)
      const strip = add(svg,'g',{})
      const span = slim ? w-14 : w*.60
      const left = a-w/2+(slim ? 7 : 10)
      const baseline = b+(vertical ? 0 : slim ? 8 : 5)
      vector.forEach((v,j) => {
        const cell = span/32
        add(strip,'rect',{x:left+cell*(j%32),y:baseline+Math.floor(j/32)*8,width:cell*.84,height:7,fill:v>0 ? '#3388df' : '#ee812e',opacity:.15+.85*Math.sqrt(Math.abs(v)/peak)})
      })
      frames.push(t => strip.setAttribute('opacity',.3+.7*ramp(t,0,.17)))
      label(slim ? a : a+w*.325,b+(vertical ? 32 : slim ? 33 : 19),percent(p),'blue',slim ? 11 : font)
    })
    options.forEach(({token:name,p},i) => {
      const a = cx(i,options.length,true), b = cy(i,options.length,true)
      const chosen = i===0
      const tone = chosen ? 'jade' : 'muted'
      stream(vertical ? x : x+37,vertical ? y+27 : y,vertical ? a : a-w/2,vertical ? b-43 : b,chosen ? 6 : 2,tone,.45,.78)
      box(a,b,w,vertical ? 86 : 70,10,chosen ? 'mint':'card',chosen ? 'jade':'rule')
      token(a,b-12,name,w-12,tone)
      label(a,b+6,(chosen ? '✓ ' : '')+percent(p),tone)
      const length = w-26
      box(a,b+19,length,7,3,'rule','rule')
      const bar = add(svg,'rect',{x:a-length/2,y:b+15.5,height:7,rx:3,fill:'var(--'+tone+')'})
      frames.push(t => bar.setAttribute('width',length*p*ramp(t,.55,.8)))
    })
    for (let l=0;l<layers;l++) {
      const a=vertical ? x : dotX(l,0), b=vertical ? dotY(l,0) : y
      box(a,b,vertical ? 132 : 40,vertical ? 32 : 138,16,'card','rule').setAttribute('fill-opacity','.54')
      label(vertical ? a-86 : a,vertical ? b+4 : b-81,'L'+(l+1),'muted',12)
      for (let h=0;h<heads;h++) {
        const selected = layer===l && head===h
        const dx=dotX(l,h), dy=dotY(l,h)
        if (selected) {
          const ring=add(svg,'circle',{cx:dx,cy:dy,fill:'var(--blue)',opacity:.18})
          frames.push(t => ring.setAttribute('r',14+7*Math.sin(Math.PI*ramp(t,.32,.60))))
        }
        add(svg,'circle',{cx:dx,cy:dy,r:11,fill:selected?'var(--blue)':'var(--sky)',stroke:'var(--blue)'})
        label(dx,dy+4,h+1,selected?'card':'blue',11)
      }
    }
    if (vertical) {
      box(x,294,152,22,10,'paper','paper')
      label(x,298,'Next token odds','jade',13)
    }
    return t => frames.forEach(draw => draw(t))
  }

  window.showJourney = (container,data,{page,focus=false,reply,paused=false,position}={}) => {
    const {steps,tokens,vectors,ids} = data
    const root = document.createElement('section')
    root.className = 'jny'
    root.innerHTML = layout
    container.replaceChildren(root)
    const get = name => root.querySelector('.jny-'+name)
    const svg = root.querySelector('svg')
    const seek = get('seek'), toggle = get('toggle')
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const layers = steps[0].attention.length, heads = steps[0].attention[0].length
    const peak = vectors.reduce((max,v) => Math.max(max,...v.map(Math.abs)),.00001)
    const duration = 3500
    const controls = new AbortController()
    let index=0, progress=motion.matches || paused ? 1 : 0, playing=!motion.matches && !paused
    let frame, last, draw, inputs, layer=0, head=0, stage=-1
    let sync=focus, follow=false
    get('tag').textContent = data.step===0 ? 'Before training' : 'After '+data.step+' update'+(data.step===1?'':'s')
    seek.max = steps.length
    seek.disabled = steps.length===1
    function listen(node,event,fn) {
      node.addEventListener(event,fn,{signal:controls.signal})
    }
    function piece(parent,text,cls='') {
      const node = document.createElement('span')
      node.textContent = text
      node.className = cls
      parent.append(node)
    }
    function paint() {
      const t = motion.matches && !paused ? 1 : progress
      draw(t)
      const arrive = ramp(t,.75,.89)
      get('new').style.opacity = arrive
      get('new').style.transform = 'translateY(' + (arrive-1)*15 + 'px)'
      get('hint').style.opacity = arrive
      const active = t<.2 ? 0 : t<.51 ? 1 : 2
      if (stage!==active) {
        stage=active
        Array.from(get('story').children).forEach((el,i) => el.setAttribute('aria-current',String(i===active)))
        if (sync) {
          const {token,top} = steps[index]
          window.workshopBeat?.({page,kind:'replay',action:'chat',source:'journey',follow,group:'Choice '+(index+1)+' / '+steps.length,
            diagram:{reply,choice:index,stage,layer,head},scrub:!follow,
            phase:['tokens','attention','token'][stage],scene:['encode','brew','serve'][stage],
            step:data.step,index:index+1,token,top,words:inputs.map(item=>item.name),ids:inputs.map(item=>item.id),
            score:stage === 1 ? inputs[0]?.p : undefined,
            cafeTitle:['Look up the recipes','Mix the ingredients',token==='<eos>'?'Finish the order':'Add the next item'][stage],
            labTitle:['Look up the word vectors','Layer '+(layer+1)+' · Head '+(head+1),token==='<eos>'?'Stop token selected':'Next token · '+token][stage]})
          follow=true
        }
      }
    }
    function resize() {
      draw = diagram(svg,inputs,steps[index].top,layer,head,layers,heads,peak)
      paint()
    }
    function show() {
      const step = steps[index]
      const earlier = steps.slice(0,index)
      const prefix = tokens.concat(earlier.map(s=>s.token))
      const weights = step.attention[layer][head]
      const prompt = get('prefix'), list = get('list')
      prompt.replaceChildren()
      list.replaceChildren()
      piece(prompt,'Input','jny-caption')
      const positions = prefix.map((name,i) => {
        const id = i<tokens.length ? ids[i] : earlier[i-tokens.length].id
        const cls = markers.has(name) ? ' jny-special' : i>=tokens.length ? ' jny-fed' : ''
        piece(prompt,word(name),'jny-piece'+cls)
        piece(list,(i+1)+' · '+name+' '+percent(weights[i]))
        return {name,id,vector:vectors[i],p:weights[i],position:i}
      })
      inputs = positions.sort((a,b)=>b.p-a.p).slice(0,3)
      inputs.forEach(item => prompt.children[item.position+1].classList.add('jny-source'))
      const odds = step.top.map(entry=>entry.token+' '+percent(entry.p)).join(', ')
      get('options').textContent = 'The highest probabilities were '+odds+'.'
      svg.setAttribute('aria-label','Strongest attention weights in layer '+(layer+1)+', head '+(head+1)+' were '+inputs.map(item=>item.name+' '+percent(item.p)).join(', ')+'. Next-token predictions were '+odds+'.')
      get('count').textContent = 'Choice '+(index+1)+' of '+steps.length
      get('back').disabled = index===0
      get('next').disabled = index===steps.length-1
      seek.value = index+1
      get('out').textContent = earlier.map(s=>s.token).join(' ')
      get('new').textContent = step.token==='<eos>' ? '✓ End' : step.token
      get('hint').textContent = step.token==='<eos>' ? index ? 'The model chose to stop.' : 'The model stopped before writing a word.' : index===steps.length-1 ? 'Reached the reply limit.' : ''
      resize()
    }
    function playback(on) {
      cancelAnimationFrame(frame)
      playing=on
      toggle.textContent = on ? 'Ⅱ Pause' : '▶ Play'
      if (on) {
        last=performance.now()
        frame=requestAnimationFrame(tick)
      }
    }
    function tick(now) {
      progress = Math.min(1,progress + Math.max(0,now-last)/duration)
      last=now
      paint()
      if (progress===1) {
        if (index===steps.length-1) return playback(false)
        progress=0
        index++
        show()
      }
      if (playing) frame=requestAnimationFrame(tick)
    }
    function selectStage() {
      sync=true
      follow=false
      stage=-1
    }
    function jump(i,run=false) {
      run &&= !paused
      selectStage()
      index=i
      progress=run ? 0 : 1
      show()
      playback(run)
    }
    for (const [name,n] of [['layer',layers],['head',heads]]) {
      const select=get(name)
      for (let i=0;i<n;i++) select.add(new Option((name==='layer'?'Layer ':'Head ')+(i+1),i))
      listen(select,'change',() => {
        layer=get('layer').selectedIndex
        head=get('head').selectedIndex
        jump(index)
      })
    }
    listen(get('back'),'click',()=>jump(index-1))
    listen(get('next'),'click',()=>jump(index+1))
    listen(get('again'),'click',()=>jump(0,true))
    listen(seek,'input',()=>jump(+seek.value-1))
    listen(toggle,'click',()=>{
      if (!playing && progress===1) jump(index===steps.length-1 ? 0 : index,true)
      else {
        selectStage()
        paint()
        playback(!playing)
      }
    })
    listen(motion,'change',()=>{
      if (paused) return
      progress=1
      paint()
      playback(false)
    })
    function project(point,hold) {
      playback(false)
      paused=hold
      toggle.disabled=get('again').disabled=paused
      sync=false
      if (!point) return
      index=point.choice
      layer=get('layer').selectedIndex=point.layer
      head=get('head').selectedIndex=point.head
      progress=[.16,.45,1][point.stage]
      show()
    }
    if (position) project(position,paused)
    else {
      toggle.disabled=get('again').disabled=paused
      show()
      playback(playing)
    }
    const observer = new ResizeObserver(resize)
    observer.observe(svg.parentElement)
    const dispose = () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      controls.abort()
      root.remove()
    }
    dispose.project=project
    dispose.point=()=>({reply,choice:index,stage,layer,head})
    return dispose
  }
})()
