(() => {
  const layout = `
    <style>
      .vx{--edge:1px solid var(--rule)}
      .vx :is(.row,.stack) > *{min-width:0}
      .vx .vx-source{padding:6px 10px;border-radius:7px;background:var(--peach);color:var(--warm);font:600 13px/1.4 var(--mono)}
      .vx .vx-source[data-real]{color:var(--jade);background:var(--mint)}
      .vx .vx-tabs{width:min(100%,325px);gap:4px;background:var(--paper);border:var(--edge);border-radius:12px;padding:4px}
      .vx .vx-tabs button{flex:1;padding:7px 12px;border:0;background:none;min-height:36px}
      .vx .vx-tabs [aria-pressed=true]{color:var(--card);background:var(--blue)}
      .vx .vx-tabs [aria-pressed=false]:hover{background:var(--sky)}
      .vx .vx-toolbar{display:flex;gap:10px;align-items:end;flex-wrap:wrap}
      .vx .vx-toolbar label,.vx .vx-notes label{display:grid;gap:4px;color:var(--muted);font-size:14px;font-weight:600;min-width:0}
      .vx .vx-toolbar label{flex:1 1 160px}
      .vx .vx-toolbar :is(input,select),.vx textarea{width:100%;font:400 16px/1.3 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:var(--ink)}
      .vx .vx-toolbar button{min-height:42px}
      .vx .vx-grid{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(295px,1fr);border:var(--edge);border-radius:14px;overflow:hidden}
      .vx figure{display:grid;grid-template-columns:minmax(0,1fr);align-content:center;gap:4px;background:radial-gradient(circle,color-mix(in srgb,var(--line) 30%,transparent) .9px,transparent 1px) 0 0/14px 14px,var(--paper);padding:10px 0}
      .vx figure svg{width:100%;max-height:364px;display:block}
      .vx figcaption{text-align:center;font-size:14px;color:var(--muted);padding:0 14px 4px}
      .vx .vx-ring{fill:none;stroke:var(--rule);stroke-width:1.4;stroke-dasharray:3 5}
      .vx .vx-map text{font:600 15px var(--mono);text-anchor:middle}
      .vx .vx-map .vx-number{font:700 13px var(--mono);fill:var(--card)}
      .vx .vx-map [data-index]{cursor:pointer}
      .vx .vx-map [data-index]:hover circle{stroke:var(--blue);stroke-width:3}
      .vx .vx-map [data-inspected] circle{stroke:var(--warm);stroke-width:3.5}
      .vx .vx-scrub{display:grid;grid-template-columns:12ch minmax(0,1fr);align-items:center;gap:8px;margin:0 16px;font:600 13px var(--mono);color:var(--blue)}
      .vx .vx-seek{width:100%;height:32px;margin:0}
      .vx .vx-map .vx-burst{fill:var(--sky);stroke:var(--blue);stroke-width:1;transform-origin:240px 166px;animation:vx-wave .96s ease-out infinite}
      @keyframes vx-wave{from{opacity:.8;transform:scale(.16)}to{opacity:0;transform:scale(1)}}
      .vx .vx-list{display:flex;flex-direction:column;gap:9px;min-width:0;border-left:var(--edge);padding:clamp(14px,2vw,23px)}
      .vx .vx-list h3{font:400 24px/1.1 var(--serif);letter-spacing:-.025em}
      .vx .vx-rank{display:grid;grid-template-columns:minmax(0,1fr);gap:5px}
      .vx .vx-match{border:var(--edge);width:100%;display:grid;grid-template-columns:23px minmax(0,1fr) auto;align-items:center;gap:7px;min-height:43px;padding:6px 9px;text-align:left;border-radius:9px;position:relative}
      .vx .vx-match:after{content:'';position:absolute;height:3px;border-radius:2px;bottom:1px;background:var(--tone);left:var(--left);width:var(--span)}
      .vx .vx-match span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .vx .vx-match b{font:600 13px var(--mono)}
      .vx .vx-match i{font:600 12px var(--mono);color:var(--muted)}
      .vx button.vx-match[aria-pressed=true]{color:var(--jade);border-color:var(--jade);background:var(--mint)}
      .vx .vx-read{border-top:var(--edge);padding-top:9px;margin-top:auto;display:grid;gap:7px;font-size:14px}
      .vx .vx-pair{display:grid;grid-template-columns:102px minmax(0,1fr);align-items:center;gap:8px}
      .vx .vx-angle{width:100%}
      .vx .vx-strips{width:100%;max-width:385px;height:34px}
      .vx .vx-message{color:var(--warm);font-size:14px}
      .vx .vx-message:empty{display:none}
      .vx details{border-top:var(--edge);padding-top:10px}
      .vx summary{color:var(--blue)}
      .vx details p{margin-top:8px;color:var(--muted);font-size:15px}
      @media(max-width:870px){
        .vx .vx-grid{grid-template-columns:minmax(0,1fr)}
        .vx .vx-list{border:0;border-top:var(--edge)}
        .vx .vx-toolbar label{flex-basis:135px}
      }
      @media(max-width:570px){
        .vx .vx-toolbar button,.vx .vx-tabs{width:100%}
        .vx .vx-tabs button{padding:5px 6px;font-size:14px}
        .vx .vx-map text{font-size:19px}
        .vx .vx-toolbar label{flex-basis:100%}
      }
      @media(prefers-reduced-motion:reduce){.vx .vx-map .vx-burst{animation:none}}
    </style>
    <div class="row"><h2>What looks similar?</h2><span class="vx-source"></span></div>
    <p>Picture cars leaving a junction. Which ones head your way? A <strong>vector</strong> is a list of numbers you can picture as an arrow. Search ranks arrows by how closely their directions match yours.</p>
    <div class="row">
      <div role="group" aria-label="Search type" class="vx-tabs row start">
        <button type="button" aria-pressed="true">Word neighbors</button>
        <button type="button" aria-pressed="false">Search notes</button>
      </div>
      <p class="small vx-origin"></p>
    </div>
    <div class="vx-notes stack" hidden>
      <label>Search these notes · one per line, up to six<textarea rows="3" maxlength="1450" spellcheck="false"></textarea></label>
      <p class="small">A bag of words holds the same pieces whether you write “boat ship” or “ship boat”. Here we average each line’s known word vectors. Order and punctuation drop out. Try reversing two known words.</p>
    </div>
    <div class="vx-toolbar">
      <label>Choose a token<select class="vx-word"></select></label>
      <label hidden>Search words<input class="vx-query" type="text" maxlength="240" autocomplete="off" spellcheck="false"></label>
      <label hidden>Compare weights<select class="vx-when"><option value="now">Current</option><option value="initial">Before training · step 0</option></select></label>
      <button type="button" class="vx-scan primary">Search vectors</button>
    </div>
    <p class="vx-message" role="status"></p>
    <p class="vx-history small" hidden></p>
    <div class="vx-grid">
      <figure>
        <svg class="vx-map" viewBox="0 0 480 332" role="img" aria-label="Similarity to the selected query"></svg>
        <label class="vx-scrub" hidden>
          <span class="vx-position"></span>
          <input class="vx-seek" type="range" min="1" value="1" step="1" aria-label="Inspect a vector match by rank">
        </label>
        <figcaption>Closer to the center means a closer match. The angle simply spaces the dots out.</figcaption>
      </figure>
      <div class="vx-list">
        <div class="row"><h3>Closest matches</h3><span class="small vx-count"></span></div>
        <p class="small vx-scale">−1 opposite · 0 right angle · +1 same direction</p>
        <div class="vx-rank"></div>
        <div class="vx-read">
          <p class="vx-pick"></p>
          <div class="vx-pair">
            <svg class="vx-angle" viewBox="0 0 110 62" role="img"></svg>
            <svg class="vx-strips" viewBox="0 0 320 34" preserveAspectRatio="none" role="img" aria-label="Query above and selected match below"></svg>
          </div>
          <p class="small vx-insight"></p>
          <button type="button" class="vx-use teal" hidden>Use as clue ↓</button>
        </div>
      </div>
    </div>
    <p class="vx-tip small" role="status"></p>
    <details>
      <summary>How does this search help an answer?</summary>
      <p>Think of two rows of dials. A token’s row of numbers is its <strong>embedding</strong>. In your model the 64 dials start random, with no preset labels like “size” or “color”. Blue shows positive numbers and orange shows negative ones. Deeper colors are farther from zero.</p>
      <p><strong>Cosine similarity</strong> compares the directions of the full rows. On the small gauge, your search is blue and the selected match is green. A narrower angle puts the dot closer to the center of the big map. Only that distance matters on the map.</p>
      <p>A trainee who sees “oat latte” and “soy latte” often may use oat and soy in similar ways. During training, errors can nudge the dials for words used in similar settings closer together. This tiny model might just memorize an order. Try different wording.</p>
      <p>Searching notes is like finding today’s notice. Choose <strong>Use as clue</strong> after building a model to put that note in the middle test below. Inside the model, <strong>attention</strong> mixes information already on the order slip. The model scores the next piece while its settings stay fixed.</p>
      <p>Two cars can head the same way and stop at different cafés. “Open Sunday” and “closed Sunday” can score highly together. Read the note before using it. The model can still miss a good clue.</p>
    </details>`

  const illustration = new Map(Object.entries({
    boat:[1,.1], sail:[.9,.4], ship:[1,-.1], wave:[.3,.8], gull:[.1,1],
    anchor:[.5,-.8], moon:[-.9,-.3], sun:[-.9,.5], star:[-1,.1]
  }))
  const words = text => text.toLowerCase().replaceAll('café','cafe').match(/[\p{L}\p{N}_]+/gu) || []
  const shorten = (text,max) => [...text].length <= max ? text : [...text].slice(0,max-1).join('')+'…'
  const norm = a => Math.hypot(...a)
  function similarity(a,b) {
    const value = a.reduce((sum,x,i)=>sum+x*b[i],0)/(norm(a)*norm(b))
    return Math.max(-1,Math.min(1,value))
  }
  function averaged(list,table) {
    const rows=list.map(t=>table.get(t)).filter(Boolean)
    if (!rows.length) return null
    const row = rows[0].map((_,index)=>rows.reduce((sum,r)=>sum+r[index],0)/rows.length)
    return norm(row)>1e-12 ? row : null
  }
  function svg(parent,name,props,caption) {
    const el=document.createElementNS('http://www.w3.org/2000/svg',name)
    for (const [attr,value] of Object.entries(props)) el.setAttribute(attr,value)
    if (caption!==undefined) el.textContent=caption
    parent.append(el)
    return el
  }

  window.mountVectors=(host,{useClue})=>{
    const section=document.createElement('section')
    section.className='vx stack panel'
    section.innerHTML=layout
    host.replaceChildren(section)
    const get=s=>section.querySelector('.vx-'+s)
    const tabs=[...get('tabs').children]
    const word=get('word'), query=get('query'), when=get('when'), notes=get('notes').querySelector('textarea')
    const scan=get('scan'), map=get('map'), rank=get('rank'), use=get('use')
    const seek=get('seek')
    const reduce=matchMedia('(prefers-reduced-motion: reduce)')
    let state, real=false, mode=0, pool=illustration, timer, pending, selected
    let revision=0, position, visible=[]
    const write=(key,text)=>{get(key).textContent=text}

    function draw(label,results,scanning) {
      map.replaceChildren()
      const center={cx:240,cy:166}
      const color=name=>'var(--'+name+')'
      for (const r of [69,108,147]) svg(map,'circle',{...center,r,class:'vx-ring'})
      if (scanning) svg(map,'circle',{...center,r:147,class:'vx-burst'})
      const bearings=[-2.42,-.72,.72]
      const dots=results.map((entry,i)=>{
        const angle=bearings[i]??(2.4*i)
        const radius=69+(1-entry.score)*39
        return [240+Math.cos(angle)*radius,166+Math.sin(angle)*radius]
      })
      for (let i=results.length-1;i>=0;i--) {
        const {name,score}=results[i]
        const [x,y]=dots[i]
        const group=svg(map,'g',{'data-index':i})
        const main=i<3, tone=main?'jade':'line'
        if (main) {
          const x2=i===0?78:402, y2=i===2?294:38
          svg(group,'path',{d:'M240 166L'+x+' '+y+' L'+x2+' '+y2,fill:'none',stroke:color(tone),'stroke-width':1.5,'stroke-dasharray':'4 4'})
          svg(group,'rect',{x:x2-70,y:y2-19,width:140,height:38,rx:10,fill:color('mint'),stroke:color(tone)})
          svg(group,'text',{x:x2,y:y2+6,fill:color(tone)},shorten(name,10))
        }
        svg(group,'circle',{cx:x,cy:y,r:main?11:5,fill:color(tone),stroke:color('card'),'stroke-width':1.5})
        if (main) svg(group,'text',{x,y:y+4,class:'vx-number'},i+1)
        svg(group,'title',{},name+' · '+score.toFixed(3))
      }
      svg(map,'rect',{x:185,y:146,width:110,height:40,rx:12,fill:color('blue')})
      svg(map,'text',{x:240,y:172,fill:color('card')},shorten(label,8))
      svg(map,'text',{x:240,y:136,fill:color('blue')},'QUERY')
      map.setAttribute('aria-label',label+' at the center. '+results.slice(0,3).map(r=>r.name+' '+r.score.toFixed(3)).join(', '))
    }

    function showMatch(item) {
      selected=item
      const strips=get('strips')
      const arrows=get('angle')
      strips.replaceChildren()
      arrows.replaceChildren()
      for (const [i,button] of Array.from(rank.children).entries()) button.setAttribute('aria-pressed',visible[i]===item)
      get('read').hidden=!item
      use.hidden=!mode || !real || !item || visible.length<pending.queue.length
      use.disabled=state.busy || state.offline
      if (!item) return
      const index=visible.indexOf(item)
      get('scrub').hidden=false
      seek.max=visible.length
      seek.disabled=visible.length<2
      seek.value=index+1
      const label='Rank '+seek.value+' of '+seek.max
      write('position',label)
      seek.setAttribute('aria-valuetext',label+' · '+item.name+' · '+item.score.toFixed(3))
      map.querySelector('[data-inspected]')?.removeAttribute('data-inspected')
      map.querySelector('[data-index="'+index+'"]').setAttribute('data-inspected','')
      write('pick',pending.label+' ↔ '+item.name+' · '+item.score.toFixed(3))
      const angle=Math.acos(item.score)*180/Math.PI
      arrows.setAttribute('aria-label','Angle between the two vectors · '+angle.toFixed(1)+' degrees')
      svg(arrows,'path',{d:'M8 54a47 47 0 0 1 94 0H8',stroke:'var(--rule)',fill:'none'})
      for (const [turn,length,color] of [[0,47,'blue'],[angle,36,'jade']]) {
        const group=svg(arrows,'g',{transform:'translate(55 54) rotate('+(-turn)+')',stroke:'var(--'+color+')','stroke-width':3,fill:'none','stroke-linecap':'round'})
        svg(group,'path',{d:'M0 0H'+length+'m-7 -5l7 5-7 5'})
      }
      const vectors=[pending.vector,item.vector]
      const high=Math.max(...vectors.flat().map(Math.abs))
      vectors.forEach((row,i)=>row.forEach((v,j)=>{
        const width=320/row.length
        svg(strips,'rect',{x:j*width,y:18*i,width:width-1,height:15,rx:1,fill:v>0?'#3388df':'#ee812e',opacity:Math.sqrt(Math.abs(v)/high)})
      }))
      const direction=angle<.01?'Same direction':angle>179.99?'Opposite directions':Math.abs(angle-90)<.01?'Quarter turn':'Angle '+angle.toFixed(1)+'°'
      let insight=direction+'. The blue arrow and top strip show the query. Arrows heading the same way score highest.'
      if (real && state.step>0) {
        const alt=when.value==='now'?state.initial:state.rows
        const table=tableFor(alt)
        const a=mode?averaged(words(pending.label),table):table.get(pending.label)
        const b=mode?averaged(words(item.name),table):table.get(item.name)
        if (a && b && norm(a) && norm(b)) {
          const other = similarity(a,b)
          if (when.value==='now') item.priorScore = other
          insight=direction+'. This pair at step '+(when.value==='now'?0:state.step)+' scored '+other.toFixed(3)+'.'
        }
      }
      write('insight',insight)
    }

    function beat(item,scanning=false,follow=false,scrub=false,results=visible) {
      const index=scanning ? results.length : results.indexOf(item)+1
      const total=pending.queue.length
      window.workshopBeat?.({page:4,kind:real?'live':'guide',source:'explore-scan',follow,
        diagram:{search:revision,candidate:item.index,checked:results.length},scrub,priorScore:item.priorScore,
        action:'explore',phase:scanning?'compare':'pick',scene:scanning?'search':'match',
        score:item.score,index,total,words:[pending.label,item.name],
        cafeTitle:scanning?'Compare recipes':'Inspect a recipe',
        labTitle:scanning?'Checked '+index+' of '+total+' · best so far':'Compare directions'})
    }
    function render(follow,projecting=false) {
      const {label,queue}=pending
      const point=position?.search===revision ? position : null
      const results=point ? pending.results.filter(item=>item.index<point.checked) : pending.results
      visible=results
      const scanning=results.length<queue.length
      results.sort((a,b)=>b.score-a.score || a.index-b.index)
      write('count',results.length+' / '+queue.length+' checked')
      draw(label,results,scanning && !point)
      rank.replaceChildren()
      results.slice(0,mode?6:4).forEach(({name,score},i)=>{
        const button=document.createElement('button')
        button.type='button'
        button.className='vx-match'
        button.disabled=scanning
        button.innerHTML='<i></i><span></span><b></b>'
        button.children[0].textContent=String(i+1).padStart(2,'0')
        button.children[1].textContent=name
        button.children[2].textContent=score.toFixed(3)
        button.style.setProperty('--span',Math.abs(score)*47+'%')
        button.style.setProperty('--left',50+Math.min(score,0)*47+'%')
        button.style.setProperty('--tone',score<0?'var(--warm)':'var(--jade)')
        button.title=name
        rank.append(button)
      })
      showMatch(point ? results.find(item=>item.index===point.candidate) : pending.inspected || results[0])
      if (!projecting && pending.interactive && !pending.inspected && !state.busy) beat(results[0],scanning,follow)
      if (scanning) return write('tip','')
      const tie=results.length>1 && Math.abs(results[0].score-results[1].score)<1e-10
      const advice=mode?'Select a note and inspect it before using it. Similarity alone cannot verify a fact.':
        !real?'These directions are invented. Build a random model in Examples to see your own numbers.':
        when.value==='initial'||!state.step?'Randomly set dials can line up by chance. Revisit the same word after a few training steps.':
        'Compare step 0 with the current step. Practice can improve the next guess while the nearest words still look odd.'
      write('tip',(tie?'The top scores tie. Order alone cannot break the tie. ':'')+advice)
    }
    function project(frame) {
      if (!position && !frame?.diagram?.search) return
      position=frame?.diagram?.search ? frame.diagram : null
      const missing=position && (!pending || position.search!==revision)
      get('history').hidden=!missing
      if (missing) write('history','That search has been replaced. The timeline keeps its score. Select Live to see the current map.')
      get('grid').hidden=!!missing
      get('tip').hidden=!!missing
      if (pending && !missing) render(false,true)
    }
    function clear() {
      clearTimeout(timer)
      timer=pending=selected=null
      visible=[]
      if (position) project({diagram:position})
      scan.textContent='Search vectors'
      rank.replaceChildren()
      get('scrub').hidden=true
      seek.disabled=true
      seek.max=seek.value=1
      seek.removeAttribute('aria-valuetext')
      get('read').hidden=true
      use.hidden=true
      for (const field of ['message','tip','count','pick','insight']) write(field,'')
      get('strips').replaceChildren()
      draw('…',[],false)
    }
    function advance(all=false) {
      const {vector,queue,results}=pending
      const follow=!all && results.length>0
      const end=all ? queue.length : Math.min(queue.length,results.length+Math.ceil(queue.length/12))
      for (let index=results.length;index<end;index++) {
        const item=queue[index]
        results.push({...item,index,score:similarity(vector,item.vector)})
      }
      if (end===queue.length) {
        timer=null
        scan.textContent='Search vectors'
      }
      if (position?.search!==revision) render(follow)
      else if (!pending.inspected && !state.busy) {
        results.sort((a,b)=>b.score-a.score || a.index-b.index)
        beat(results[0],end<queue.length,follow,false,results)
      }
      if (end<queue.length) timer=setTimeout(()=>advance(),Math.min(400,1600/Math.min(queue.length,12)))
    }
    const tableFor=rows=>new Map(state.vocab.slice(5).map((term,i)=>[term,rows[i+5]]))
    function search(animate=true) {
      clear()
      pool=real?tableFor(when.value==='now'?state.rows:state.initial):illustration
      const label=mode?query.value.trim():word.value
      const vector=mode?averaged(words(label),pool):pool.get(label)
      const fail=reason=>{
        write('message',reason)
        if (animate) window.workshopBeat?.({page:4,kind:'live',action:'explore',phase:'error',scene:'error',
          cafeTitle:'Check the order',labTitle:'Check your search words'})
      }
      if (!vector || !norm(vector)) return fail('No usable direction for this search. Try a word from Word neighbors.')
      const queue=[]
      if (mode) {
        const lines=notes.value.split('\n').map(t=>t.trim()).filter(Boolean)
        if (!lines.length || lines.length>6 || lines.some(t=>t.length>240)) return fail('Use one to six notes, each up to 240 characters.')
        const missing=new Set([...words(label),...lines.flatMap(words)].filter(t=>!pool.has(t)))
        for (const name of lines) {
          const row=averaged(words(name),pool)
          if (row) queue.push({name,vector:row})
        }
        if (missing.size) write('message','Skipped unknown words · '+[...missing].join(', '))
        if (lines.length!==queue.length) write('message',get('message').textContent+' Skipped '+(lines.length-queue.length)+' notes with no usable vector.')
      } else {
        for (const [name,row] of pool) if (name!==label && norm(row)) queue.push({name,vector:row})
      }
      if (!queue.length) return fail('No candidates to compare. Try another known word or add more variety in Examples.')
      revision++
      pending={label,vector,queue,results:[],interactive:animate}
      scan.textContent='Finish now'
      advance(!animate||reduce.matches)
    }
    function choose(index) {
      if (timer || !pending) return
      const match=visible[index]
      if (!match) return
      if (!mode && index>=rank.children.length) {
        word.value=match.name
        search()
      } else {
        pending.inspected=match
        showMatch(match)
        beat(match,false,false,true)
      }
    }
    seek.oninput=()=>{
      const match=visible[seek.valueAsNumber-1]
      if (!match) return
      pending.inspected=match
      showMatch(match)
      beat(match,false,false,true)
    }
    map.onclick=e=>{
      const point=e.target.closest('[data-index]')
      if (point) choose(+point.dataset.index)
    }
    rank.onclick=e=>{
      const button=e.target.closest('button')
      if (button) choose([...rank.children].indexOf(button))
    }
    scan.onclick=()=>{
      if (timer) {
        clearTimeout(timer)
        advance(true)
      } else search()
    }
    word.onchange=when.onchange=()=>search()
    query.oninput=notes.oninput=event=>{
      clear()
      window.workshopBeat?.({page:4,kind:'live',action:'explore',phase:'query',scene:'write',
        words:words(event.target.value.slice(-240)).slice(-3),cafeTitle:'Write the recipe notes',labTitle:'Draft a vector search'})
    }
    query.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();search()}}
    use.onclick=()=>{if (mode && selected && real && !state.busy && !state.offline) useClue(selected.name)}
    function switchTo(index,animate=true) {
      mode=index
      tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',i===index))
      word.parentElement.hidden=!!mode
      query.parentElement.hidden=get('notes').hidden=!mode
      search(animate)
    }
    tabs.forEach((button,i)=>button.onclick=()=>switchTo(i))

    function update(next) {
      const ready=!!next.rows.length
      const replace=!state || real!==ready || (ready && (state.vocab.length!==next.vocab.length || state.vocab.some((t,i)=>t!==next.vocab[i])))
      const change=replace || state.step!==next.step || (ready && state.rows!==next.rows)
      state=next
      use.disabled=state.busy || state.offline
      if (!change) return
      real=ready
      write('source',real?'Your model · '+state.rows[0].length+' dimensions':'Illustration · 2 invented dimensions')
      get('source').toggleAttribute('data-real',real)
      write('origin',real?'Search runs in this browser and leaves the weights alone.':'Select Search vectors to watch each comparison.')
      when.parentElement.hidden=!real || !state.step
      when.options[0].textContent='Current · step '+state.step
      when.value='now'
      if (replace) {
        pool=real?tableFor(state.rows):illustration
        const terms=[...pool.keys()]
        const tokens=terms.filter(t=>words(t).length)
        word.replaceChildren(...terms.map(t=>new Option(t,t)))
        word.value=tokens.includes('blue')?'blue':tokens[0]||terms[0]||''
        const flags=['red','blue','flag'].every(t=>pool.has(t))
        query.value=real?word.value:'boat'
        notes.value=!real?'ship sail\nmoon star\ngull wave':flags?'blue flag.\nred flag.':tokens.slice(0,6).join('\n')
      }
      switchTo(replace?0:mode,false)
    }
    function reset() {
      state=null
      update({step:0,rows:[],initial:[],vocab:[],busy:false,offline:false})
    }
    reset()
    return {update,reset,project}
  }
})()
