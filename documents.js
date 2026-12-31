(() => {
  const demo = [
    ['Maple.txt', 'Maple opening time is 09:00.\nThe café serves warm blueberry muffins with tea.\nAsk for cinnamon at the counter.'],
    ['Hazel.txt', 'Hazel opening time is 16:00.\nThe café serves fresh lemon tarts with coffee.\nAsk for honey at the counter.']
  ]
  const picture = (id, label, art) => `
    <div id="doc${id}" class="dc-step">
      <svg viewBox="0 0 105 62" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${art}</svg>
      <strong>${label}</strong><small></small>
    </div>`
  const layout = `
    <style>
      .dc{--edge:1px solid var(--rule);gap:18px}
      .dc .dc-flow{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:15px}
      .dc .dc-step{display:grid;justify-items:center;align-content:start;padding:12px 4px;position:relative;text-align:center;background:var(--paper);border-radius:12px;border:var(--edge)}
      .dc-step svg{width:min(100%,115px);color:var(--blue)}
      .dc-step:last-child svg{color:var(--jade)}
      .dc-step small{font:600 12px/1.5 var(--mono)}
      .dc-step+.dc-step:before{content:"→";position:absolute;left:-21px;top:34%;background:var(--card);color:var(--blue);border-radius:50%;width:25px}
      .dc-step.dc-active{background:var(--sky);border-color:var(--blue)}
      .dc-active svg{animation:dc-lift .65s ease 2 alternate}
      .dc-active .dc-moving{stroke-dasharray:6 5;animation:dc-scan .6s linear 2}
      #docDrop{padding:15px 18px;border:1px dashed var(--line);background:var(--paper);border-radius:12px;gap:8px}
      #docDrop.dc-over{border-color:var(--jade);background:var(--mint)}
      #docFiles{display:none}
      #docList{display:flex;flex-wrap:wrap;gap:7px}
      #docList button{background:var(--sky);color:var(--blue);border:1px solid transparent;min-height:34px;text-align:left;font-size:14px;padding:5px 10px}
      #docList button:hover{border-color:var(--blue)}
      .dc :is(#docError,#docWarning){color:var(--warm);font-size:14px}
      .dc :is(#docError,#docWarning,#docList,#docHits,#docRows):empty{display:none}
      #docBusy{height:7px;background:var(--rule);border-radius:8px;overflow:hidden}
      #docBusy:after{display:block;content:"";width:30%;height:100%;background:var(--blue);animation:dc-travel 1s linear infinite}
      .dc .dc-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
      .dc .dc-grid>.stack{align-content:start}
      .dc .dc-inspect{background:var(--paper);padding:16px;border-radius:12px;border:var(--edge)}
      .dc .dc-scroll{max-height:300px;overflow:auto;padding:6px;margin:-6px;overscroll-behavior:contain;align-content:start;gap:8px}
      #docSource{white-space:pre-wrap;position:relative;padding:14px;font:18px/1.55 var(--serif);min-height:128px;max-height:220px;overflow:auto;background:var(--card);border:var(--edge);border-radius:9px}
      .dc mark{background:var(--sky);color:var(--blue)}
      .dc mark.dc-repeat{background:var(--peach);color:var(--warm)}
      .dc .dc-chunk{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center}
      .dc .dc-chunk label{display:grid;gap:4px;justify-items:center;font-size:13px;cursor:pointer}
      .dc .dc-chunk input{width:19px;height:19px;min-height:19px;margin:0}
      .dc .dc-option{display:grid;gap:6px;text-align:left;overflow-wrap:anywhere;font-size:15px;line-height:1.45;font-weight:400;white-space:pre-wrap}
      .dc .dc-option[aria-pressed=true]{border-color:var(--blue);background:var(--sky);color:var(--ink)}
      .dc .dc-option strong{font:600 13px/1.4 var(--mono);color:var(--blue)}
      .dc .dc-caption{font-size:14px;color:var(--muted)}
      .dc .dc-select label{font-weight:600;font-size:14px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
      .dc .dc-select select{font-size:16px;font-weight:400}
      .dc .dc-action{scroll-margin-top:115px}
      .dc .dc-action h3{font:400 27px/1.16 var(--serif);letter-spacing:-.03em}
      .dc .dc-action button{justify-self:start}
      .dc #docSearch input{flex:1 1 160px}
      .dc #docHits button{width:100%;position:relative;animation:dc-in .35s ease-out}
      .dc #docHits button:after{content:"";display:block;width:var(--share);background:var(--blue);height:4px;border-radius:3px;transform-origin:left;animation:dc-grow .6s ease-out}
      .dc .dc-draft,.dc .dc-pair{padding:12px;border:var(--edge);border-radius:10px;background:var(--paper);font-size:15px;gap:7px}
      .dc .dc-pair>div{display:flex;flex-wrap:wrap;align-items:center;gap:6px}
      .dc .dc-pair span{border-radius:6px;padding:4px 6px;background:var(--sky);color:var(--blue)}
      .dc .dc-pair span:last-child{background:var(--mint);color:var(--jade);animation:dc-in .45s ease-out}
      #docDraft{font:18px/1.45 var(--serif)}
      #docDraft span{color:var(--jade)}
      #docStatus{font:600 13px/1.4 var(--mono);color:var(--jade)}
      #docStatus:empty{display:none}
      .dc summary{color:var(--blue)}
      .dc details p{margin-top:8px}
      @keyframes dc-lift{to{transform:translateY(-4px)}}
      @keyframes dc-grow{from{transform:scaleX(.01)}}
      @keyframes dc-in{from{opacity:.3;transform:translateY(4px)}}
      @keyframes dc-scan{to{stroke-dashoffset:-22}}
      @keyframes dc-travel{from{transform:translateX(-100%)}to{transform:translateX(340%)}}
      @media(max-width:800px){.dc .dc-grid{grid-template-columns:minmax(0,1fr)}}
      @media(max-width:540px){
        .dc .dc-flow{gap:7px}
        .dc .dc-step{padding:8px 2px}
        .dc-step+.dc-step:before{display:none}
        .dc-step strong{font-size:13px}
        .dc-step small{font-size:11px}
        .dc :is(#docDrop,.dc-inspect){padding:12px}
        .dc #docSearch input{flex-basis:100%}
      }
      @media(prefers-reduced-motion:reduce){.dc *,.dc *:after{animation:none!important}}
    </style>
    <div class="dc stack">
      <section class="panel stack">
        <div class="row"><h2>From files to a lesson</h2><span class="tag">Local · Fictional data only</span></div>
        <p>Picture a café noticeboard. Cut a long notice into cards called <strong>chunks</strong>. Look up a card for one reply, or turn its words into practice examples.</p>
        <div class="dc-flow">
          ${picture('Read','Files',`<path d="M27 13h34l10 10v32H27z" fill="var(--sky)"/><path d="M38 6h28l12 12v30H38z" fill="var(--card)"/><path d="M66 6v12h12M46 24h23M46 31h19M46 38h14"/>`)}
          ${picture('Text','Text',`<rect x="23" y="8" width="59" height="46" rx="6" fill="var(--card)"/><path d="M32 18h17m6 0h18M32 27h9m6 0h17M32 36h23m6 0h12M32 45h14m6 0h18"/><path class="dc-moving" d="M15 31h75" stroke="var(--jade)" stroke-width="3"/>`)}
          ${picture('Chunk','Chunks',`<rect x="15" y="8" width="54" height="30" rx="6" fill="var(--sky)"/><path d="M24 18h34M24 26h20"/><rect x="38" y="26" width="54" height="29" rx="6" fill="var(--mint)" stroke="var(--jade)"/><path d="M47 36h35M47 45h22" stroke="var(--jade)"/><rect x="38" y="26" width="31" height="12" rx="4" fill="var(--peach)" stroke="var(--warm)"/>`)}
          ${picture('Use','Use',`<path class="dc-moving" d="M8 32h19l13-15h12M27 32l13 15h12"/><circle cx="65" cy="15" r="10" fill="var(--mint)"/><path d="M72 22l9 8M62 39l14 8-14 8z"/><g fill="var(--card)"><circle cx="62" cy="39" r="4"/><circle cx="62" cy="55" r="4"/><circle cx="77" cy="47" r="4"/></g>`)}
        </div>
        <div class="stack" id="docDrop">
          <div class="row">
            <div class="row start">
              <input id="docFiles" type="file" multiple accept=".txt,.md,.csv,.tsv,.json,.pdf,.docx" aria-label="Select fictional documents">
              <button class="primary" id="docPick">Choose files</button>
              <button class="soft" id="docDemo">Try two café notices →</button>
            </div>
            <button class="text" id="docClear" hidden>Clear documents</button>
          </div>
          <p class="small">Or drop up to 6 files here. The browser reads UTF-8 TXT, MD, CSV, TSV and JSON as text. Your Mac extracts text from PDF and DOCX. Scans need text first.</p>
          <div id="docList"></div>
          <small>4 MiB per file · 100,000 characters total · No training on upload</small>
        </div>
        <div id="docBusy" hidden></div>
        <p id="docStatus" role="status"></p>
        <p id="docLive" class="small" hidden></p>
        <p id="docError" role="alert"></p>
        <div id="docLinks" class="row start" hidden>
          <button class="text" id="docGoFind">Find a passage ↓</button><button class="text" id="docGoTeach">Prepare lessons ↓</button>
        </div>
      </section>
      <section class="panel stack dc-action" id="docVectors" tabindex="-1" hidden></section>
      <div class="stack" id="docWork" hidden>
        <section class="panel stack">
          <div class="row">
            <h3>Where do the chunks break?</h3>
            <div class="row start dc-select">
              <label>Tokens per chunk<select id="docSize"><option>12</option><option>16</option><option selected>20</option><option>24</option><option>32</option><option>40</option></select></label>
              <label>Overlap<select id="docOverlap"><option>0</option><option>2</option><option selected>4</option><option>6</option><option>8</option><option>10</option></select></label>
            </div>
          </div>
          <p class="small">One card ends with “Closes at” and the next starts with “5 pm”. Repeat the last few pieces to keep the time with its label. This is <strong>overlap</strong>. Here, a token is a word or punctuation mark. Changing files or settings selects the first 32 chunks again.</p>
          <p class="small" id="docHistory" hidden>These chunks have changed. The timeline keeps the earlier reading. Select Live to return to the current text.</p>
          <div class="dc-grid" id="docBreaks">
            <div class="stack dc-inspect">
              <div class="row"><span class="tag">Original text</span><small id="docLocation"></small></div>
              <div id="docSource" tabindex="0" aria-label="Source page with selected chunk highlighted"></div>
              <p class="small"><mark>Selected text</mark> · <mark class="dc-repeat">Repeated from previous chunk</mark></p>
              <p id="docDetail" class="small"></p>
            </div>
            <div class="stack">
              <div class="row"><span class="tag" id="docCount"></span><div class="row start"><button id="docFirst" class="text">Pick first 32</button><button id="docNone" class="text">Clear picks</button></div></div>
              <p class="small" id="docSelection"></p>
              <div id="docChunks" class="stack dc-scroll"></div>
              <div id="docPager" class="row"><button id="docPrev">← Previous</button><small id="docRange"></small><button id="docNext">Next →</button></div>
            </div>
          </div>
        </section>
        <div class="dc-grid" id="docPaths">
          <section id="docLookup" class="panel stack dc-action" tabindex="-1">
            <span class="tag">Find · Fixed weights</span>
            <h3>Find a passage</h3>
            <p class="small">Checking today’s notice for closing time is <strong>retrieval</strong>. Search checks every chunk, even those left out of practice. It works before you build a model.</p>
            <form class="row start" id="docSearch" autocomplete="off">
              <input type="text" id="docQuery" aria-label="Words or question to look up" placeholder="Try a name or phrase" required>
              <button class="primary" id="docFind">Find</button>
            </form>
            <p id="docResult" class="small" role="status"></p>
            <div id="docHits" class="dc-scroll stack"></div>
            <div class="dc-draft stack" id="docEvidence" hidden>
              <span class="tag">One clue + your question</span>
              <small id="docCitation"></small>
              <div id="docDraft"></div>
              <p id="docWarning"></p>
              <button id="docChat" class="soft">Use in Chat →</button>
            </div>
            <details><summary>How does the search work?</summary><p class="small">If several cards say “opening” and only one says “Maple”, the name narrows your search. Each bar shows how much of your wording matched. Rarer words count more and filler words drop out. Check the card even when the bar is full.</p></details>
          </section>
          <section id="docPractice" class="panel stack dc-action" tabindex="-1">
            <span class="tag">Teach · Changes weights</span>
            <h3>Practice finishing the text</h3>
            <p class="small">Cover the end of a café order and try to finish it. Each chunk gives the model a <mark>beginning</mark> and the real ending to practice. It may learn the exact phrase and still miss a question about it.</p>
            <p id="docCoverage" role="status"></p>
            <div id="docRows" class="stack dc-scroll"></div>
            <p id="docTeachNote" class="small"></p>
            <button id="docStage" class="teal">Review examples →</button>
            <details><summary>What should I try after training?</summary><p class="small">Could a trainee handle a new order? Leave one notice out of training. Try a familiar beginning, then one from the unseen notice. Compare the guesses with what search finds. This tests how well practice carries over.</p></details>
          </section>
        </div>
      </div>
    </div>`

  const make = (tag, text, kind) => {
    const el = document.createElement(tag)
    el.textContent = text
    if (kind) el.className = kind
    return el
  }
  const cite = c => '#' + c.id + ' · ' + c.name + (/\.pdf$/i.test(c.name) ? ' · p. ' + c.page : '') +
    (c.line === c.endLine ? ' · line ' + c.line : ' · lines ' + c.line + '–' + c.endLine)
  const clip = (s,n) => s.length > n ? s.slice(0,n) + '…' : s

  window.mountDocuments = (host,{stage,chat,signal,slow,ask,feedback,chatHost}) => {
    host.innerHTML = layout
    const core = window.DocumentCore
    const get = name => host.querySelector('#doc' + name)
    const write = (name, text) => { get(name).textContent = text }
    const value = key => Number(get(key).value)
    const pageSize = 8
    let state = {vocab:[]}, working = false, docs = [], chunks = [], rows = []
    let size = value('Size'), overlap = value('Overlap'), selected = new Set(), first = 0, focused, draft
    let dataset = 0, nextDataset = 0, liveChunk, position, livePanel, panel
    const blocked = () => working || state.busy
    const vectors = window.mountDocumentSearch?.({get,chatHost,ask,feedback,signal,slow,cite,choose,search,resetSearch,dataset:() => dataset})
    const subtitle = (key,text) => { get(key).querySelector('small').textContent = text }
    function stats() {
      subtitle('Read', docs.length + ' / 6')
      subtitle('Text', docs.length ? docs.flatMap(d => d.pages).reduce((n,s) => n + [...s].length,0).toLocaleString() + ' chars' : 'Extract')
      subtitle('Chunk', chunks.length ? chunks.length + ' cut' : 'Split')
      subtitle('Use', 'Find or teach')
    }
    function highlightPanel(key) {
      for (const box of host.querySelectorAll('.dc-step')) box.classList.toggle('dc-active',box === get(key))
    }
    function active(key,phase,count,binary) {
      livePanel = key
      highlightPanel(panel || livePanel)
      if (phase) signal({action:'document',phase,count,binary})
    }
    function controls() {
      for (const id of ['Pick','Files','Demo','Clear','Size','Overlap','Find']) get(id).disabled = blocked()
      get('Vectors').inert = blocked()
      get('Work').inert = blocked()
      for (const button of get('List').children) button.disabled = blocked()
      get('Stage').disabled = blocked() || state.model || !rows.length
      write('TeachNote',state.model ? 'You have a model at step ' + state.step + '. To start fresh, use Reset & edit examples above. Your documents stay here.' :
        'Review the examples. Choose Build random model to start at zero or Build & train 5 steps to begin practice. Training scores tokens across both halves.')
      get('Chat').disabled = blocked() || !state.model || state.offline || !draft?.prompt
      if (draft) {
        const unknown = [...new Set(core.tokens(draft.prompt).filter(t => !state.vocab.includes(t)))]
        write('Warning',!draft.prompt ? 'There is no room on the order slip for a matching passage. Try a shorter question.' :
          !state.model ? 'Build a model to use this clue in Chat. Search works on its own.' :
          state.offline ? 'This model is unavailable. Start a new one to use Chat.' :
          unknown.length ? 'The model uses one “unknown” label, <unk>, for all these pieces · ' + clip(unknown.join(', '),200) :
          'Review the draft in Chat before you send it. This test leaves out earlier chat.')
      }
    }
    function resetSearch() {
      draft = null
      for (const name of ['Hits','Result','Warning','Citation','Draft']) write(name,'')
      get('Evidence').hidden = true
      get('Chat').disabled = true
    }
    function cut(chunk,revision,scrub = false) {
      window.workshopBeat?.({page:5,kind:'live',action:'document',phase:'chunk',scene:'cut',
        diagram:{dataset:revision,chunk:chunk.id},scrub,
        index:chunk.id,count:chunk.count,words:core.tokens(chunk.text),
        labTitle:'Chunk #' + chunk.id + ' · ' + chunk.overlap + ' repeated pieces'})
    }
    function source(chunk) {
      liveChunk = chunk.id
      highlightSource()
    }
    function highlightSource() {
      const missing = position && position.dataset !== dataset
      get('History').hidden = !missing
      get('Breaks').hidden = !!missing || !chunks.length
      const chunk = chunks[(position?.chunk || liveChunk)-1]
      if (missing || !chunk) return
      focused = chunk.id
      const start = Math.floor((focused-1)/pageSize)*pageSize
      if (first !== start) displayChunks(start)
      const page = docs.find(d => d.name === chunk.name).pages[chunk.page - 1]
      const box = get('Source')
      const marked = make('mark',chunk.text.slice(chunk.overlapChars))
      const repeated = make('mark',chunk.text.slice(0,chunk.overlapChars),'dc-repeat')
      box.replaceChildren(page.slice(0,chunk.start),repeated,marked,page.slice(chunk.start + chunk.text.length))
      box.scrollTop = (chunk.overlap ? repeated : marked).offsetTop - 32
      write('Location',cite(chunk))
      write('Detail',chunk.count + ' tokens · ' + chunk.overlap + ' repeated · ' + (chunk.count - chunk.overlap) + ' new')
      for (const btn of get('Chunks').querySelectorAll('button')) btn.setAttribute('aria-pressed',Number(btn.dataset.id) === focused)
    }
    function practice() {
      const lessons = core.lessons(chunks.filter(c => selected.has(c.id)))
      rows = lessons.rows
      const box = get('Rows')
      const ids = new Set(rows.map(r => r.id))
      const skipped = [...selected].filter(id => !ids.has(id))
      write('Selection','Choose text to trace it. Tick chunks for training · ' + selected.size + ' of 32 picked.')
      for (const check of get('Chunks').querySelectorAll('input')) {
        check.checked = selected.has(+check.value)
        check.disabled = selected.size >= 32 && !check.checked
      }
      write('Coverage',rows.length + ' examples from ' + selected.size + ' picks out of ' + chunks.length + ' chunks.' +
        (!selected.size ? ' Pick a chunk above to start.' : '') +
        (skipped.length ? ' Skipped #' + skipped.join(', #') + '. Each half needs words and fits 22 tokens and 240 characters. Duplicate beginnings, control markers and words beyond the vocabulary limit also get skipped.' : ''))
      box.replaceChildren()
      for (const row of rows) {
        const tile = make('article','','dc-pair stack')
        const pair = make('div','')
        pair.append(make('span',row.prompt),'→',make('span',row.answer))
        tile.append(make('small',cite(chunks[row.id - 1])),pair)
        box.append(tile)
      }
      controls()
    }
    function displayChunks(at) {
      first = at
      const list = get('Chunks')
      list.replaceChildren()
      list.scrollTop = 0
      for (const chunk of chunks.slice(first, first + pageSize)) {
        const row = make('div','','dc-chunk')
        const btn = make('button','','dc-option')
        btn.dataset.id = chunk.id
        btn.append(make('strong',cite(chunk)),make('span',clip(chunk.text,220)))
        btn.setAttribute('aria-pressed',chunk.id === focused)
        btn.onclick = () => {
          source(chunk)
          cut(chunk,dataset,true)
        }
        const label = make('label','Pick')
        const checkbox = make('input','')
        checkbox.type = 'checkbox'
        checkbox.value = chunk.id
        checkbox.checked = selected.has(chunk.id)
        checkbox.disabled = selected.size >= 32 && !checkbox.checked
        checkbox.setAttribute('aria-label','Include chunk ' + chunk.id + ' in lessons')
        checkbox.onchange = () => {
          if (checkbox.checked) selected.add(chunk.id)
          else selected.delete(chunk.id)
          practice()
          active('Use','lessons',rows.length)
        }
        label.prepend(checkbox)
        row.append(btn,label)
        list.append(row)
      }
      get('Pager').hidden = chunks.length <= pageSize
      get('Prev').disabled = first === 0
      get('Next').disabled = first + pageSize >= chunks.length
      write('Range',(first + 1) + '–' + Math.min(chunks.length, first + pageSize) + ' of ' + chunks.length)
    }
    function choose(hit, query, manual = true) {
      const chunk = hit.chunk
      source(chunk)
      if (hit.vector) vectors?.focus(chunk.id)
      const passage = (hit.vector ? window.DocumentVectors.passage(hit,query) : core.passage(chunk,query)).replace(/[\r\n]/g,' ')
      draft = {query,source:cite(chunk),prompt:passage ? passage + ' ' + query : ''}
      for (const btn of get('Hits').children) btn.setAttribute('aria-pressed',Number(btn.dataset.id) === chunk.id)
      get('Evidence').hidden = false
      write('Citation',draft.source + ' · ' + core.tokens(draft.prompt).length + '/22 tokens')
      get('Draft').replaceChildren(make('span',passage),' ',query)
      controls()
      if (manual) window.workshopBeat?.({page:5,kind:'live',action:'document',phase:'pick',scene:'match',
        diagram:hit.vector ? vectors.point(hit) : {dataset,chunk:chunk.id},scrub:true,
        mode:hit.vector ? get('Mode').value : 'keyword',index:chunk.id,score:hit.score,words:hit.terms,
        cafeTitle:'Check the chosen card',labTitle:'Inspect chunk #' + chunk.id})
    }
    async function search() {
      resetSearch()
      const query = get('Query').value.trim()
      const hits = vectors ? await vectors.find(query) : core.rank(chunks,query)
      if (!hits) return
      if (!query) return write('Result','Type a name or question to search.')
      if ([...query].length > 240) return write('Result','Shorten the search to 240 characters.')
      active('Use',vectors && get('Mode').value !== 'keyword' ? null : 'rank',hits.length)
      write('Result',hits.length ? 'Showing ' + Math.min(4,hits.length) + ' of ' + hits.length + ' matching chunks. Choose a source to see the clue.' :
        'No positive match. Try a specific name or a term from the text.')
      for (const hit of hits.slice(0,4)) {
        const {chunk,terms,score} = hit
        const btn = make('button','','dc-option')
        btn.dataset.id = chunk.id
        btn.style.setProperty('--share',score * 100 + '%')
        btn.append(make('strong',cite(chunk)),make('span',clip(chunk.text,260)),
          make('small',score.toFixed(3) + ' · ' + (terms.join(' · ') || 'No words in common')))
        btn.onclick = () => choose(hit,query)
        get('Hits').append(btn)
      }
      if (hits.length) choose(hits[0],query,false)
    }
    function pickFirst() {
      selected = new Set(chunks.slice(0,32).map(c => c.id))
      practice()
    }
    function render() {
      resetSearch()
      stats()
      write('List','')
      for (const doc of docs) {
        const button = make('button',doc.name + ' ×')
        button.setAttribute('aria-label','Remove ' + doc.name)
        button.onclick = () => {
          if (docs.length === 1) clear()
          else process(docs.filter(d => d !== doc))
        }
        get('List').append(button)
      }
      get('Clear').hidden = get('Links').hidden = get('Work').hidden = !docs.length
      get('Breaks').hidden = get('Paths').hidden = !docs.length
      write('Count',chunks.length + (chunks.length === 1 ? ' chunk' : ' chunks'))
      write('First',chunks.length > 32 ? 'Pick first 32' : 'Pick all')
      pickFirst()
      displayChunks(0)
      if (chunks.length) source(chunks[0])
      else for (const name of ['Source','Location','Detail']) write(name,'')
    }
    function clear() {
      if (blocked()) return
      docs = []
      dataset = ++nextDataset
      chunks = []
      vectors?.replace(chunks)
      focused = undefined
      get('Query').value = ''
      render()
      write('Status','Documents cleared. Existing examples, weights and chat stay in this tab.')
      write('Error','')
      active(null,'clear',0)
    }
    async function pause(ms) {
      if (slow() && !matchMedia('(prefers-reduced-motion: reduce)').matches) await new Promise(resolve => setTimeout(resolve,ms))
      if (!document.hidden) await new Promise(resolve => requestAnimationFrame(resolve))
    }
    async function process(existing,files = [],sample = false) {
      if (blocked()) return
      working = true
      get('Busy').hidden = false
      get('Live').hidden = false
      controls()
      write('Error','')
      write('Status','Reading the text for your cards…')
      const next = [...existing], collected = []
      try {
        if (existing.length + files.length > 6) throw new Error('Use up to 6 files. Remove a document first.')
        for (const file of files) {
          if (next.some(d => d.name === file.name)) throw new Error('A file with this name is already open. Rename it or remove the first one.')
          active('Read','read',next.length + 1,/\.(pdf|docx)$/i.test(file.name))
          write('Live',file.name)
          await pause(150)
          const doc = await core.read(file)
          next.push(doc)
          subtitle('Read',next.length + ' / 6')
          active('Text')
          write('Live',clip(doc.pages.join(' ').trim(),140))
          window.workshopBeat?.({page:5,kind:'live',action:'document',phase:'text',scene:'write',
            cafeTitle:'Copy the menu',labTitle:'Extract text from the file'})
          await pause(240)
        }
        const width = value('Size'), repeat = value('Overlap')
        const revision = ++nextDataset
        active('Chunk','chunk',next.length)
        for (const chunk of core.iterate(next,width,repeat)) {
          collected.push(chunk)
          if (chunk.id <= 5 || chunk.id % 140 === 0) {
            subtitle('Chunk',chunk.id + ' cut')
            write('Status','Cutting chunk #' + chunk.id + ' · ' + chunk.count + ' tokens')
            write('Live',clip(chunk.text,160))
            cut(chunk,revision)
            await pause(chunk.id <= 5 ? 185 : 0)
          }
        }
        docs = next
        dataset = revision
        chunks = collected
        size = width
        overlap = repeat
        if (sample) get('Query').value = 'Maple opening'
        vectors?.replace(chunks)
        render()
        write('Status','Ready · ' + chunks.length + (chunks.length === 1 ? ' chunk.' : ' chunks.') + ' Searching these cards leaves the model’s settings (weights) unchanged.')
        if (vectors || get('Query').value.trim()) search()
        else active('Use','lessons',rows.length)
      } catch(error) {
        if (!docs.length) get('Work').hidden = false
        get('Size').value = size
        get('Overlap').value = overlap
        write('Error', error.message)
        write('Status',docs.length ? 'Previous documents kept.' : 'No files added. Adjust the settings and try again.')
        active(null,'error',0)
        stats()
      } finally {
        working = false
        get('Live').hidden = get('Busy').hidden = true
        write('Live','')
        controls()
      }
    }
    function add(files,sample) {
      if (files.length) process(docs,files,sample)
    }
    get('Pick').onclick = () => get('Files').click()
    get('Files').onchange = e => {
      add([...e.target.files])
      e.target.value = ''
    }
    const drop = get('Drop')
    drop.ondragover = e => {
      e.preventDefault()
      if (!blocked()) drop.classList.add('dc-over')
    }
    drop.ondragleave = () => drop.classList.remove('dc-over')
    drop.ondrop = e => {
      e.preventDefault()
      drop.classList.remove('dc-over')
      add([...e.dataTransfer.files])
    }
    get('Demo').onclick = () => add(demo.map(([name,text]) => new File([text],name,{type:'text/plain'})),true)
    get('Clear').onclick = clear
    get('Size').onchange = get('Overlap').onchange = () => {
      if (docs.length) process(docs)
    }
    get('Prev').onclick = () => displayChunks(first-pageSize)
    get('Next').onclick = () => displayChunks(first+pageSize)
    get('First').onclick = () => { pickFirst(); active('Use','lessons',rows.length) }
    get('None').onclick = () => { selected.clear(); practice(); active('Use','lessons',rows.length) }
    get('Query').oninput = () => {
      resetSearch()
      vectors?.edit()
      window.workshopBeat?.({page:5,kind:'live',action:'document',phase:'query',scene:'write',
        words:core.tokens(get('Query').value.slice(-240)).slice(-3),
        cafeTitle:'Write a request',labTitle:'Draft a document search'})
    }
    get('Search').onsubmit = e => {
      e.preventDefault()
      if (!blocked()) search()
    }
    get('Chat').onclick = () => {
      if (!get('Chat').disabled && draft?.prompt) chat({...draft})
    }
    get('Stage').onclick = () => {
      if (!get('Stage').disabled && rows.length) {
        active('Use','lessons',rows.length)
        stage(rows.map(row => ({...row})))
      }
    }
    for (const [id,target] of [['GoFind',vectors ? 'Vectors' : 'Lookup'],['GoTeach','Practice']]) get(id).onclick = () => {
      get(target).focus({preventScroll:true})
      get(target).scrollIntoView({block:'start'})
    }
    render()
    async function beforeSend() {
      if (working && vectors) throw new Error('Your documents are changing. Check the new search results before sending.')
      await vectors?.beforeSend()
    }
    function project(frame) {
      const held = position
      position = frame?.diagram?.dataset ? frame.diagram : null
      panel = frame?.action === 'document' ? ({read:'Read',text:'Text',chunk:'Chunk'}[frame.phase] || 'Use') : null
      highlightPanel(panel || livePanel)
      if (held || position) highlightSource()
      vectors?.project(position)
    }
    return {beforeSend,sent:vectors?.sent,project,update(next) {
      state = next
      controls()
      vectors?.update(next)
    }}
  }
})()
