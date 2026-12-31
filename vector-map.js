(() => {
  const layout = `
    <style>
      .vm-map{container-type:inline-size;border:1px solid var(--rule);border-radius:14px;background:var(--card);overflow:hidden;min-width:0}
      .vm-head{display:flex;flex-wrap:wrap;gap:7px 14px;align-items:center;justify-content:space-between;padding:12px 16px}
      .vm-mode,.vm-status,.vm-readout,.vm-score{font:600 13px/1.4 var(--mono)}
      .vm-mode{color:var(--muted);margin-right:auto}
      .vm-status{color:var(--blue)}
      .vm-track{height:3px;background:var(--rule)}
      .vm-track div{height:100%;background:var(--blue);transition:width .16s}
      .vm-body{display:grid;grid-template-columns:minmax(0,1.12fr) minmax(325px,1fr)}
      .vm-plot{display:grid;grid-template-columns:minmax(0,1fr);align-content:center;text-align:center;gap:4px;background:radial-gradient(circle,color-mix(in srgb,var(--line) 30%,transparent) .9px,transparent 1px) 0 0/15px 15px,var(--paper);padding:12px 0}
      .vm-plot svg{display:block;width:100%;max-height:323px}
      .vm-plot text{font:600 14px var(--mono);text-anchor:middle;dominant-baseline:central}
      .vm-plot figcaption{color:var(--muted);font-size:14px;padding:0 13px}
      .vm-scrub{display:grid;grid-template-columns:11ch minmax(0,1fr);align-items:center;gap:8px;margin:0 16px;text-align:left;font:600 13px var(--mono);color:var(--blue)}
      .vm-seek{width:100%;height:32px;margin:0}
      .vm-point{stroke:var(--card);stroke-width:1.7;transform-origin:200px 140px;animation:vm-arrive .35s ease-out}
      .vm-map:is([data-phase=ranked],[data-phase=ready]) svg [data-id]{cursor:pointer}
      .vm-point:hover{stroke:var(--warm);stroke-width:3}
      .vm-ray{stroke:var(--jade);stroke-width:1.8;stroke-dasharray:4 4;animation:vm-link .65s linear 2}
      .vm-map:is([data-phase=comparing],[data-phase=indexing]) .vm-pulse{animation:vm-pulse 1s ease-out infinite;transform-origin:center}
      .vm-view{display:grid;align-content:center;gap:9px;min-width:0;padding:14px 16px;border-left:1px solid var(--rule)}
      .vm-view>*{min-width:0}
      .vm-view .vm-query{font:18px/1.25 var(--serif);color:var(--blue);max-height:46px;overflow:auto}
      .vm-view .vm-pick{width:100%;font-size:14px;padding:5px 7px;min-height:37px;text-overflow:ellipsis}
      .vm-readout{display:flex;justify-content:space-between;align-items:center;gap:10px;color:var(--muted)}
      .vm-score{flex:none;color:var(--jade)}
      .vm-phrase{font-size:15px;line-height:1.38;max-height:63px;overflow:auto;white-space:pre-wrap}
      .vm-phrase mark{color:var(--jade);background:var(--mint);border-radius:3px;animation:vm-cell .2s ease-out}
      .vm-features{display:grid;grid-template-columns:auto repeat(var(--n),minmax(0,1fr));align-items:center;gap:3px;font:600 12px/1.5 var(--mono);text-align:center}
      .vm-features span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .vm-features span:first-child,.vm-features b{color:var(--muted);text-align:left;font-weight:600}
      .vm-features i{font-style:normal;color:var(--ink);padding:3px 0;border-radius:4px;animation:vm-cell .32s ease-out both;animation-delay:var(--delay)}
      .vm-rows{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
      .vm-rows:empty,.vm-features:empty,.vm-query:empty,.vm-phrase:empty,.vm-readout:empty{display:none}
      .vm-rows button{display:grid;gap:3px;text-align:left;font:600 13px/1.35 var(--mono);padding:5px 8px;min-height:43px}
      .vm-rows button[aria-pressed=true]{border-color:var(--jade);color:var(--jade);background:var(--mint)}
      .vm-rows button span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .vm-rows small{font:inherit;font-size:12px}
      .vm-map details{padding:9px 16px;border-top:1px solid var(--rule);font-size:14px;color:var(--muted)}
      .vm-map summary{color:var(--blue);font-size:14px}
      .vm-map details p{margin-top:7px}
      .vm-map[data-replay] *{animation:none!important;transition:none!important}
      @keyframes vm-arrive{from{opacity:.1;transform:scale(.07)}}
      @keyframes vm-link{to{stroke-dashoffset:-16}}
      @keyframes vm-pulse{from{opacity:.6;transform:scale(.1)}to{opacity:0;transform:scale(1)}}
      @keyframes vm-cell{from{opacity:.25;transform:translateY(-5px)}}
      @container (max-width:675px){
        .vm-body{grid-template-columns:minmax(0,1fr)}
        .vm-view{border:0;border-top:1px solid var(--rule);padding:12px}
        .vm-plot svg{max-height:258px}
        .vm-plot text{font-size:16px}
      }
      @container (max-width:350px){
        .vm-features{font-size:11px}
        .vm-rows button{padding:5px}
        .vm-head{padding:11px}
      }
      @media(prefers-reduced-motion:reduce){.vm-map *{animation:none!important;transition:none!important}}
    </style>
    <div class="vm-head"><h3 class="vm-title"></h3><span class="vm-mode"></span><span class="vm-status" role="status"></span></div>
    <div class="vm-track"><div></div></div>
    <div class="vm-body">
      <figure class="vm-plot">
        <svg viewBox="0 0 400 280" role="img" aria-label="One dot per usable chunk vector. Inspect any chunk using the slider.">
          <g fill="none" stroke="var(--rule)">
            <path d="M68 140h264M200 8v264"/>
            <circle cx="200" cy="140" r="120" fill="var(--card)" fill-opacity=".56"/>
            <g stroke-dasharray="4 4"><circle cx="200" cy="140" r="90"/><circle cx="200" cy="140" r="60"/><circle cx="200" cy="140" r="30"/></g>
          </g>
          <circle class="vm-pulse" cx="200" cy="140" r="120" fill="none" stroke="var(--blue)" opacity="0"/>
          <g class="vm-links"></g><g class="vm-dots"></g>
          <g class="vm-labels" pointer-events="none"></g>
        </svg>
        <label class="vm-scrub">
          <span class="vm-position"></span>
          <input class="vm-seek" type="range" min="1" value="1" step="1" aria-label="Inspect a chunk without choosing it">
        </label>
        <figcaption></figcaption>
      </figure>
      <div class="vm-view">
        <p class="vm-query"></p>
        <div class="vm-rows"></div>
        <select class="vm-pick" aria-label="Inspect a chunk by number"></select>
        <div class="vm-readout"><span class="vm-source"></span><span class="vm-score"></span></div>
        <p class="vm-phrase"></p>
        <div class="vm-features"></div>
        <small class="vm-hint"></small>
      </div>
    </div>
    <details><summary>How did these words become points?</summary>
      <p class="vm-method"></p>
      <p>Picture two arrows showing which way two cars are heading. A cosine score of 1 means the same direction, 0 means a right angle and −1 means opposite directions. We compare the full lists of numbers (vectors). The grid shows a few rounded values. Stronger color means a larger size. Orange means negative.</p>
      <p>Cars heading the same way can have different destinations. “Open Sunday” and “closed Sunday” can score well together. Read the source. On this map, distance from the center tracks 1 minus the score. Angle only spreads out the dots. Green means above zero. The orange ring marks the chunk you’re inspecting. Drag to look through chunks. Choose a positive match with the list or a point.</p>
    </details>`

  function svg(group,name,attrs,text) {
    const node = document.createElementNS('http://www.w3.org/2000/svg',name)
    for (const [key,value] of Object.entries(attrs)) node.setAttribute(key,value)
    if (text !== undefined) node.textContent = text
    group.append(node)
    return node
  }
  const location = ({id,name,page,line,endLine}) => '#' + id + ' · ' + name +
    (/\.pdf$/i.test(name) ? ' · p. ' + page : '') + ' · ' + (line === endLine ? 'line ' + line : 'lines ' + line + '–' + endLine)
  const number = n => n !== 0 && Math.abs(n) < .001 ? (n < 0 ? '>−.001' : '<.001') : n.toFixed(3)
  const short = s => s.length > 50 ? s.slice(0,49) + '…' : s

  window.mountVectorMap = (host,{select,onInspect} = {}) => {
    const root = document.createElement('section')
    root.className = 'vm-map'
    root.innerHTML = layout
    host.replaceChildren(root)
    const elements = new Map(Array.from(root.querySelectorAll('[class^="vm-"]'),node=>[node.getAttribute('class').slice(3),node]))
    const get = name => elements.get(name)
    const write = (name,text) => { get(name).textContent = text }
    const dots = get('dots'), labels = get('labels'), links = get('links')
    const pick = get('pick'), rows = get('rows'), grid = get('features')
    const seek = get('seek'), available = []
    const note = root.querySelector('figcaption')
    const points = new Map()
    let index, reference, query, dense, total, count, active, ranked, inspected
    let revision = 0, indexRevision, settings, text, position, replay
    const notice = document.createElement('p')
    notice.className = 'small'
    notice.textContent = 'That map has changed. The timeline keeps the recorded numbers. Select Live for the current map.'
    notice.hidden = true
    host.before(notice)

    function status(phase,title,summary) {
      root.dataset.phase = phase
      pick.disabled = phase === 'indexing' || phase === 'comparing'
      get('status').setAttribute('aria-busy',pick.disabled)
      write('title',title)
      write('status',summary)
      get('track').firstElementChild.style.width = (total ? count / total * 100 : 0) + '%'
    }
    function resetSeek() {
      available.length = 0
      inspected = null
      seek.disabled = true
      seek.max = seek.value = 1
      seek.removeAttribute('aria-valuetext')
      write('position','Chunk —')
    }
    function clear() {
      revision++
      indexRevision = null
      if (position) project(position)
      resetSeek()
      root.hidden = true
      delete root.dataset.phase
      index = reference = query = active = ranked = null
      points.clear()
      for (const el of [dots,labels,links,pick,rows,grid]) el.replaceChildren()
      for (const key of ['title','status','query','phrase','source','score','hint']) write(key,'')
      count = 0
    }
    function start({mode,step,total:n}) {
      clear()
      settings = {mode,step,total:n}
      indexRevision = revision
      total = n
      dense = mode === 'model'
      root.hidden = !total
      write('mode',dense ? 'Model · step ' + step : 'Word weights · TF-IDF')
      write('method',dense ?
        'Imagine mixing a drink by averaging several recipes, one ingredient at a time. Here we average 64 numbers across known content words and scale the resulting vector to length one. Each word’s list is its embedding. The 64 slots have no preset meanings. They start random and can change with practice.' :
        'Give each card the same checklist, one slot for each useful word. Repeats on the card add weight. Words on many cards count less. This is TF-IDF. We scale each nonempty vector to length one so a long card gets no automatic advantage.')
      status('indexing','Building the vector map','Preparing ' + total)
      pick.hidden = true
      caption()
    }
    function caption() {
      if (query && !query.features.length) {
        note.textContent = 'No usable arrow for this question. Try a name from a passage.'
        return
      }
      const center = query ? 'your question' : reference ? 'chunk #' + reference.chunk.id : ''
      const skipped = count - points.size
      note.textContent = (center ?
        'Blue center · ' + center + '. Closer means more similar. The angle only separates points.' :
        'Each card with a usable vector adds one point.') +
        (skipped ? ' ' + skipped + ' without a usable vector.' : '')
    }
    function draw(batch) {
      const fragment = document.createDocumentFragment()
      for (const item of batch) {
        available.push(item)
        count++
        if (!item.features.length || (query && !query.features.length)) continue
        if (!query) reference ??= item
        const score = query ? item.score : DocumentVectors.similarity(reference.vector,item.vector)
        const distance = (1 - score) * (dense ? 60 : 120)
        const id = item.chunk.id, angle = 2.4 * id - 3.1
        const x = 200 + distance * Math.cos(angle), y = 140 + distance * Math.sin(angle)
        const radius = total <= 16 ? 8 : total <= 120 ? 5 : 2.8
        const mark = svg(fragment,'circle',{class:'vm-point','data-id':id,cx:x,cy:y,r:radius,
          fill:score > 0 ? 'var(--jade)' : 'var(--muted)'})
        svg(mark,'title',{},location(item.chunk) + ' · ' + number(score))
        points.set(id,{x,y,item,score,radius,mark})
      }
      dots.append(fragment)
      caption()
    }
    function highlight(id) {
      labels.replaceChildren()
      links.replaceChildren()
      if (query?.features.length || reference) {
        svg(labels,'circle',{cx:200,cy:140,r:reference?.chunk.id >= 100 ? 19 : 11,fill:'var(--blue)',stroke:'var(--card)','stroke-width':2})
        svg(labels,'text',{x:200,y:140,fill:'var(--card)'},query ? 'Q' : reference.chunk.id)
      }
      const shown = new Set([id,...(ranked || []).slice(0,3).map(h=>h.chunk.id)])
      if (total <= 8) for (const key of points.keys()) shown.add(key)
      const occupied = [{x:200,y:140}]
      for (const key of shown) {
        const p = points.get(key)
        if (!p) continue
        const {x,y,score,radius} = p
        const tone = score > 0 ? 'var(--jade)' : 'var(--muted)'
        if (key === id || ranked?.slice(0,3).some(h=>h.chunk.id === key)) {
          if (score > 0) svg(links,'line',{x1:200,y1:140,x2:x,y2:y,class:'vm-ray'})
          if (key === id) svg(labels,'circle',{cx:x,cy:y,r:Math.max(radius+5,14),fill:'none',stroke:'var(--warm)','stroke-width':2})
        }
        if (!query && key === reference?.chunk.id) continue
        const right = x >= 200 ? 1 : -1
        const dx = Math.min(355,Math.max(45,x + 32 * right))
        const dy = [0,23,-23,46,-46].map(d=>y+d).find(top=>top>=13 && top<=267 && occupied.every(o=>Math.abs(dx-o.x)>54 || Math.abs(top-o.y)>19))
        if (dy === undefined) continue
        occupied.push({x:dx,y:dy})
        svg(labels,'line',{x1:x+right*radius,y1:y,x2:dx,y2:dy,stroke:tone})
        const w = 19 + String(key).length * 9
        svg(labels,'rect',{'data-id':key,'pointer-events':'all',x:dx-w/2,y:dy-10,width:w,height:20,rx:5,fill: key === id ? tone : 'var(--card)',stroke:tone})
        svg(labels,'text',{x:dx,y:dy,fill:key === id ? 'var(--card)' : tone},'#'+key)
      }
    }
    function features(item) {
      const columns = new Set()
      for (let i=0;i<5 && columns.size<5;i++) {
        if (query?.features[i]) columns.add(query.features[i].label)
        if (columns.size < 5 && item?.features[i]) columns.add(item.features[i].label)
      }
      grid.replaceChildren()
      if (!columns.size) return
      grid.style.setProperty('--n',columns.size)
      function cell(tag,text) {
        const node = document.createElement(tag)
        node.textContent = text
        node.title = text
        grid.append(node)
        return node
      }
      cell('span','')
      for (const key of columns) cell('span',key)
      for (const row of [query,item]) {
        if (!row) continue
        cell('b',row === query ? 'Q' : '#' + row.chunk.id)
        let delay = 0
        for (const key of columns) {
          const n = dense ? row.vector[Number(key.slice(1))-1] : row.vector.get(key) || 0
          const tile = cell('i',n && Math.abs(n) < .005 ? '≈0' : n ? n.toFixed(2).replace(/^(-?)0\./,'$1.') : '0')
          tile.title = key + ' · ' + number(n)
          const tint = n < 0 ? 'warm' : row === query ? 'blue' : 'jade'
          tile.style.background = 'color-mix(in srgb,var(--' + tint + ') ' + Math.min(35,Math.abs(n)*75) + '%,var(--paper))'
          tile.style.setProperty('--delay',delay++ * 32 + 'ms')
        }
      }
    }
    function excerpt(item) {
      const target = get('phrase')
      target.replaceChildren()
      if (!item) return
      const text = item.chunk.text
      const words = new Set(query || dense ? item.terms : item.features.map(f=>f.label))
      let at = 0
      for (const {index:i,0:word} of text.matchAll(/[\p{L}\p{N}_]+/gu)) {
        if (!words.has(DocumentCore.tokens(word)[0])) continue
        const mark = document.createElement('mark')
        mark.textContent = word
        target.append(text.slice(at,i),mark)
        at = i + word.length
      }
      target.append(text.slice(at))
      if (!pick.disabled) target.scrollTop = 0
    }
    function inspect(item) {
      const chunk = item?.chunk
      active = chunk?.id
      if (chunk) {
        seek.max = available.length
        seek.disabled = available.length < 2
        seek.value = active
        write('position','Chunk #' + active)
      }
      if (!pick.hidden) pick.selectedIndex = chunk ? active-1 : -1
      for (const button of rows.children) button.setAttribute('aria-pressed',Number(button.dataset.id) === active)
      write('source',chunk ? location(chunk) : '')
      excerpt(item)
      const point = points.get(active)
      const score = point ? (query ? 'Cosine ' : 'vs #' + reference.chunk.id + ' · ') + number(point.score) : ''
      write('score',score)
      if (chunk) seek.setAttribute('aria-valuetext','Chunk ' + active + ' of ' + total + ' · ' + chunk.name + (score ? ' · ' + score : ''))
      features(item)
      highlight(active)
      write('hint',item && !item.features.length ? 'This chunk has no usable words in this index.' :
        query && !query.features.length ? 'No query words have vectors here. Try a term from a passage.' :
        query && !ranked?.length && root.dataset.phase === 'ranked' ? 'No positive scores. Try another question.' :
        query && item ? (item.terms.length ? 'Shared words · ' + short(item.terms.join(', ')) : 'No shared search words.') :
        'These numbers describe one card. Select a point to see its words.')
    }
    function add(items) {
      if (!items.length) return
      draw(items)
      status('indexing','Words → vector → point',count + ' / ' + total + ' built')
      inspect(inspected || items.at(-1))
    }
    function ready(data) {
      if (!data?.items.length) return clear()
      const restore = count !== data.items.length || query || !reference || reference !== data.items[reference.chunk.id-1]
      if (restore) {
        start({...data,total:data.items.length})
        draw(data.items)
      }
      index = data
      status('ready','Chunk vectors',total + ' built · ' + data.dimensions + ' dimensions')
      pick.replaceChildren()
      const options = document.createDocumentFragment()
      for (const {chunk} of data.items) options.append(new Option('#' + chunk.id + ' · ' + short(chunk.name),chunk.id))
      pick.append(options)
      pick.hidden = false
      rows.replaceChildren()
      inspect(inspected || reference || data.items[0])
    }
    function begin(value,vector) {
      if (!index) return
      text = value
      revision++
      resetSeek()
      query = vector
      ranked = reference = null
      count = 0
      points.clear()
      dots.replaceChildren()
      rows.replaceChildren()
      write('query','Q · ' + text)
      status('comparing','Comparing vectors','0 / ' + total)
      caption()
      inspect(null)
    }
    function scan(hits) {
      if (!query || !hits.length) return
      draw(hits)
      status('comparing','Comparing vectors',count + ' / ' + total + ' checked')
      inspect(inspected || hits.at(-1))
    }
    function finish(hits) {
      if (!query) return
      ranked = hits
      status('ranked',hits.length ? 'Best match · #' + hits[0].chunk.id : 'No positive match',count + ' checked · ' + hits.length + ' positive')
      rows.replaceChildren()
      for (const hit of hits.slice(0,3)) {
        const button = document.createElement('button')
        button.type = 'button'
        button.dataset.id = hit.chunk.id
        const label = document.createElement('span')
        label.textContent = '#' + hit.chunk.id + ' ' + hit.chunk.name
        const score = document.createElement('small')
        score.textContent = number(hit.score)
        button.append(label,score)
        rows.append(button)
      }
      inspect(inspected || hits[0] || points.values().next().value?.item || available[0])
    }
    function focus(id,notify=false) {
      if (notify && (!index || pick.disabled)) return
      const item = available[id-1]
      if (!item) return
      inspected = null
      inspect(item)
      if (notify && ranked && item.score > 0) select?.(item)
      else if (notify) onInspect?.(item,query)
    }
    seek.oninput = () => {
      const item = available[seek.valueAsNumber-1]
      if (!item) return
      inspected = item
      inspect(item)
      onInspect?.(item,query)
    }
    dots.onclick = labels.onclick = e => focus(Number(e.target.dataset.id),true)
    rows.onclick = e => focus(Number(e.target.closest('button')?.dataset.id),true)
    pick.onchange = () => focus(Number(pick.value),true)
    function diagram(id) {
      return {map:host.id,revision,chunk:id,checked:count,mapPhase:root.dataset.phase}
    }
    function project(point) {
      const prior = position
      position = point?.map === host.id ? point : null
      if (!position) {
        if (prior) host.replaceChildren(root)
        replay = null
        host.hidden = false
        notice.hidden = true
        return
      }
      const {chunk,checked,mapPhase} = position
      const building = mapPhase === 'indexing' || mapPhase === 'ready'
      const items = building && index ? index.items : available
      const missing = position.revision !== (building ? indexRevision : revision) || !items[chunk-1]
      notice.hidden = !missing
      host.hidden = missing
      if (missing) {
        replay = null
        host.replaceChildren(root)
        return
      }
      if (!replay || prior.revision !== position.revision || prior.checked !== checked || prior.mapPhase !== mapPhase) {
        const view = document.createElement('div')
        replay = window.mountVectorMap(view,{select,onInspect:(item,target) => onInspect?.(item,target,position)})
        replay.start(settings)
        if (mapPhase === 'indexing') replay.add(items.slice(0,checked))
        else {
          replay.ready(index)
          if (!building) {
            replay.begin(text,query)
            replay.scan(items.slice(0,checked))
            if (mapPhase === 'ranked') replay.finish(ranked)
          }
        }
        view.firstElementChild.toggleAttribute('data-replay',true)
        host.replaceChildren(view.firstElementChild)
      }
      replay.focus(chunk)
    }
    clear()
    return {clear,start,add,ready,begin,scan,finish,focus,diagram,project}
  }
})()
