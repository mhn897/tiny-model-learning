(() => {
  const vectors = window.DocumentVectors
  const delay = ms => new Promise(resolve => setTimeout(resolve,ms))

  window.mountDocumentSearch = ({get,chatHost,ask,feedback,signal,slow,cite,choose,search,resetSearch,dataset}) => {
    if (!vectors || !window.mountVectorMap || !chatHost || !feedback) return
    const docHost = get('Vectors')
    const modes = '<option value="tfidf">Word vectors · TF-IDF</option><option value="model" disabled>Model embeddings · 64D</option>'
    const modePicker = (id,extra = '') => '<label class="row start small">Search with<select id="' + id + 'Mode">' + modes + extra + '</select></label>'
    docHost.innerHTML = `
      <style>
        #docMap,#chatMap{min-width:0}
        #chatAuto{min-height:19px;width:19px;height:19px;margin:0}
        #chatVectors{border-top:1px solid var(--rule);padding-top:14px}
        #chatVectorNote,#docMethod,#docSkipped{overflow-wrap:anywhere}
        #docSkipped,#chatSkipped{color:var(--warm)}
        #chatVectorNote{max-height:5.8em;overflow:auto}
      </style>
      <div class="row"><h3>From words to points</h3>${modePicker('doc','<option value="keyword">Keyword coverage</option>')}</div>
      <p class="small"><strong id="docSkipped"></strong><span id="docMethod"></span></p>
      <div id="docMap"></div>
      <button class="soft" id="docReview" hidden>Review passage &amp; use in Chat ↓</button>`
    get('Map').before(get('Search'))
    get('Lookup').querySelector('details summary').textContent = 'How does keyword coverage work?'
    chatHost.className = 'stack'
    chatHost.innerHTML = `
      <div class="row">
        <label class="row start"><input type="checkbox" id="chatAuto" checked>Search documents</label>
        ${modePicker('chat')}
      </div>
      <p class="small" id="chatVectorNote" role="status"><strong id="chatSkipped"></strong><span id="chatAdvice"></span></p>
      <div id="chatMap"></div>`
    const chat = id => chatHost.querySelector('#chat' + id)
    const enabled = chat('Auto')
    const note = text => { chat('Advice').textContent = text }
    const indexes = new Map()
    let state = {}, chunks = [], generation = 0, pending, question, removed = false
    let refreshDocs = false, refreshChat = false, reveal = false, sending = false
    const manual = () => feedback.source() && !feedback.automatic()
    const inspect = page => (item,target,position) => {
      const show = details(item,target)
      window.workshopBeat?.({page,kind:'live',action:'document',phase:'inspect',scene:target ? 'search' : 'encode',
        diagram:{...(position || point(page === 3 ? chatMap : docMap,item)),chunk:item.chunk.id},scrub:true,
        mode:page === 3 ? chat('Mode').value : get('Mode').value,total:chunks.length,...show,
        cafeTitle:'Read a recipe card',labTitle:'Inspect chunk #' + item.chunk.id + ' only'})
    }
    const docMap = window.mountVectorMap(get('Map'),{onInspect:inspect(5),select:hit => choose(hit,get('Query').value.trim())})
    const chatMap = window.mountVectorMap(chat('Map'),{onInspect:inspect(3),select:hit => {
      if (!state.busy && question && question === ask.value.trim() && enabled.checked && !manual()) {
        removed = false
        attach(hit)
        const added = feedback.automatic()
        window.workshopBeat?.({page:3,kind:'live',action:'document',phase:'pick',scene:'match',
          diagram:point(chatMap,hit),scrub:true,
          mode:chat('Mode').value,...details(hit),cafeTitle:added ? 'Pin the chosen card' : 'Check the chosen card',
          labTitle:'Chunk #' + hit.chunk.id + (added ? ' added for one send' : ' did not fit')})
      }
    }})
    const describe = mode => mode === 'model'
      ? 'Step ' + state.step + (state.step ? '' : ' · random weights') + '. Think of 64 dials per known word. We average each dial across words. Matches can happen by chance.'
      : mode === 'keyword' ? 'Think of ticking items off a shopping list. Each bar shows how much of the list matched. Rare words count more.'
      : 'On a noticeboard, “Maple” stands out if several cards say “opening”. TF-IDF gives extra weight to words frequent on one card but rare across cards.'

    function point(map,hit) {
      if (hit) return {...map.diagram(hit.chunk.id),dataset:dataset()}
    }
    function details(hit,target) {
      return hit ? {index:hit.chunk.id,features:hit.features,score:hit.score,words:hit.terms,
        missingVector:target && (!target.features.length || !hit.features.length)} : {}
    }
    const sequence = (follow = true) => ({source:'document-search',follow:follow && !sending})
    async function consume(iterator,draw,job,chatting,mode,target) {
      const animate = slow() && !matchMedia('(prefers-reduced-motion: reduce)').matches
      const batch = Math.max(1,Math.ceil(chunks.length / (animate ? 24 : 10)))
      for (let frame = 0; job === generation; frame++) {
        const items = []
        let item
        while (items.length < (animate && frame < 5 ? 1 : batch)) {
          item = iterator.next()
          if (item.done) break
          items.push(item.value)
        }
        if (items.length) {
          draw(items)
          const last = items.at(-1)
          const comparing = Number.isFinite(last.score)
          window.workshopBeat?.({page:chatting ? 3 : 5,kind:'live',action:'document',mode,...sequence(),
            diagram:point(chatting ? chatMap : docMap,last),
            phase:comparing ? 'compare' : 'index',scene:comparing ? 'search' : 'encode',
            total:chunks.length,...details(last,target),
            cafeTitle:comparing ? 'Check a recipe' : 'Mark the recipe card',
            labTitle:(comparing ? 'Compare' : 'Encode') + ' chunk ' + last.chunk.id + ' of ' + chunks.length})
          if (!document.hidden) await new Promise(resolve => requestAnimationFrame(resolve))
          if (job !== generation) return
          if (!chatting && reveal) {
            reveal = false
            get(innerHeight > 780 && innerWidth > 800 ? 'Search' : 'Map').scrollIntoView({block:'start',behavior:'instant'})
          }
          if (animate && frame < 5) await delay(chatting ? 220 : 620)
        }
        if (item.done && job === generation) return item.value
      }
    }

    function revealChat() {
      if (!sending && document.activeElement !== ask) return
      const box = ask.form.getBoundingClientRect()
      const chart = chat('Map').querySelector('.vm-plot')
      const bar = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
      if (box.top < bar - 2 || (box.top > bar + 2 && chart.getBoundingClientRect().bottom > innerHeight)) {
        ask.form.scrollIntoView({block:'start',behavior:'instant'})
      }
    }
    async function run(map,mode,text,job,follow = false) {
      const emit = (phase,count,hit) => {
        signal({action:'document',chat:map === chatMap,phase,mode,count,diagram:point(map,hit),...details(hit),...sequence(follow)})
        follow = true
      }
      let index = indexes.get(mode)
      if (!index) {
        map.start({mode,step:state.step,total:chunks.length})
        emit('index',chunks.length)
        index = await consume(vectors.build(chunks,{...state,mode}),map.add,job,map === chatMap,mode)
        if (!index || job !== generation) return
        indexes.set(mode,index)
        if (!text) window.workshopBeat?.({page:map === chatMap ? 3 : 5,kind:'live',action:'document',
          phase:'indexed',scene:'file',mode,count:chunks.length,diagram:point(map,index.items.at(-1)),...details(index.items.at(-1)),...sequence(),
          cafeTitle:'File the recipe cards',labTitle:chunks.length + ' vectors ready to search'})
      }
      map.ready(index)
      if (!text) return []
      emit('compare',chunks.length)
      const target = vectors.query(index,text)
      const skipped = [...new Set(window.DocumentCore.words(text).filter(term => !index.table.has(term)))]
      if (skipped.length) {
        const chars = [...skipped.join(', ')]
        const label = chars.length > 52 ? chars.slice(0,52).join('') + '…' : chars.join('')
        const warning = map === chatMap ? chat('Skipped') : get('Skipped')
        warning.textContent = 'Outside this index · ' + label + '. Check the match. '
      }
      map.begin(text,target)
      if (map === chatMap) revealChat()
      const hits = await consume(vectors.search(index,text,target),map.scan,job,map === chatMap,mode,target)
      if (!hits || job !== generation) return
      map.finish(hits)
      emit('ranked',hits.length,hits[0])
      return hits
    }

    function edit() {
      generation++
      get('Skipped').textContent = ''
      get('Review').hidden = true
      const index = indexes.get(get('Mode').value)
      if (index) docMap.ready(index)
      else docMap.clear()
    }
    async function find(text) {
      if (state.page !== 5 || !chunks.length) return
      const job = ++generation
      const mode = get('Mode').value
      get('Skipped').textContent = ''
      get('Review').hidden = true
      get('Method').textContent = describe(mode)
      if ([...text].length > 240) {
        get('Method').textContent = 'Shorten the search to 240 characters.'
        docMap.clear()
        return []
      }
      refreshDocs = true
      let hits
      if (mode === 'keyword') {
        docMap.clear()
        hits = window.DocumentCore.rank(chunks,text)
        if (text && !hits.length) get('Method').textContent = 'No words in common. Try a name from the text.'
      } else hits = await run(docMap,mode,text,job)
      if (job !== generation) return
      refreshDocs = false
      get('Review').hidden = !hits.length
      return hits
    }
    function attach(hit) {
      feedback.detach()
      const passage = vectors.passage(hit,question).replace(/[\r\n]/g,' ')
      if (!passage) return note('No room for this passage on the 22-token slip. Shorten your question or choose another point.')
      const source = cite(hit.chunk)
      feedback.attach({query:question,prompt:passage + ' ' + question,source,automatic:true})
      note('For one send · ' + source + ' · ' + passage)
      revealChat()
    }
    async function preview(wait = 0,follow = !!wait) {
      const job = ++generation
      const mode = chat('Mode').value
      question = ask.value.trim()
      refreshChat = false
      chat('Skipped').textContent = ''
      chatMap.clear()
      if (manual()) return note('Using the passage you chose in Documents. Remove it to use recent chat.')
      feedback.detach()
      if (!enabled.checked) return note('Document search is off. Your usual chat settings apply.')
      if (question && [...question].length > 240) return note('Shorten the question to 240 characters.')
      note(question ? 'Checking each card for a match…' : describe(mode) + (mode === 'model'
        ? ' Pick a match to add it.' : ' The best match goes on this slip if it fits. Uncheck to skip it.'))
      if (wait) await delay(wait)
      if (job !== generation) return
      const hits = await run(chatMap,mode,question,job,follow)
      if (job !== generation || !question || question !== ask.value.trim()) return
      if (!hits.length) return note('No positive match. No passage will go in. Try a word from the document.')
      if (removed) return note('No passage for this send. Choose a match to add one back.')
      if (mode === 'model') return note(describe(mode) + ' Pick a positive match to use it. Nothing added yet.')
      attach(hits[0])
    }
    function schedule(wait,follow) {
      pending = preview(wait,follow)
    }
    function replace(next) {
      generation++
      chunks = next
      indexes.clear()
      docMap.clear()
      chatMap.clear()
      question = ''
      get('Skipped').textContent = chat('Skipped').textContent = ''
      note('')
      feedback.detach()
      resetSearch()
      docHost.hidden = !chunks.length
      chatHost.hidden = !chunks.length
      refreshDocs = refreshChat = true
      reveal = state.page === 5 && !!chunks.length && get('Mode').value !== 'keyword'
      if (state.page === 3 && chunks.length && !state.busy) schedule()
    }
    function update(next) {
      const moved = state.page !== next.page
      if (moved) generation++
      if (state.rows !== next.rows || state.step !== next.step) {
        indexes.delete('model')
        if (get('Mode').value === 'model') {
          resetSearch()
          edit()
          refreshDocs = true
        }
        if (chat('Mode').value === 'model' || !next.model) {
          generation++
          chatMap.clear()
          if (feedback.automatic()) feedback.detach()
          refreshChat = true
        }
        if (!next.model) removed = false
        for (const control of [get('Mode'),chat('Mode')]) {
          const available = !!next.model && !!next.rows?.length
          control.querySelector('[value=model]').disabled = !available
          if (!available && control.value === 'model') control.value = 'tfidf'
        }
      }
      state = next
      chatHost.inert = state.busy || state.offline
      chat('Mode').disabled = !enabled.checked || !!manual()
      if (state.busy || !chunks.length) return
      if (state.page === 5 && refreshDocs) search()
      if (state.page === 3 && (refreshChat || (moved && !feedback.automatic()))) schedule(0,!moved)
    }
    get('Review').onclick = () => {
      get('Lookup').focus({preventScroll:true})
      get('Lookup').scrollIntoView({block:'start'})
    }
    get('Mode').onchange = () => {
      if (get('Mode').value !== 'keyword' && chat('Mode').value !== get('Mode').value) {
        chat('Mode').value = get('Mode').value
        refreshChat = true
        if (feedback.automatic()) feedback.detach()
      }
      search()
    }
    chat('Mode').onchange = () => {
      get('Mode').value = chat('Mode').value
      resetSearch()
      refreshDocs = true
      schedule()
    }
    enabled.onchange = () => {
      if (!enabled.checked) feedback.detach()
      chat('Mode').disabled = !enabled.checked
      window.workshopBeat?.({page:3,kind:'live',action:'document',phase:'toggle',scene:enabled.checked ? 'file' : 'clear',
        cafeTitle:enabled.checked ? 'Open the recipe box' : 'Set the recipe box aside',
        labTitle:enabled.checked ? 'Document search on' : 'Skip document search'})
      schedule()
    }
    ask.addEventListener('input',() => {
      if (!chunks.length || state.page !== 3) return
      chat('Mode').disabled = !enabled.checked
      schedule(240)
    })
    document.getElementById('fbDocRemove').addEventListener('click',() => {
      removed = true
      if (chat('Mode').disabled && enabled.checked) schedule()
      chat('Mode').disabled = !enabled.checked
      note('Passage removed for this send. Choose a match to add one back.')
    })
    async function beforeSend() {
      if (!chunks.length || !enabled.checked || manual()) return
      if (question !== ask.value.trim()) schedule()
      const job = generation
      sending = true
      try {
        await pending
        if (job !== generation || question !== ask.value.trim()) throw new Error('The search changed. Check the passage and send again.')
        revealChat()
      } finally {
        sending = false
      }
    }
    function sent(citation) {
      const keepMap = !!question && enabled.checked && !chat('Map').querySelector('.vm-map').hidden
      generation++
      question = ''
      removed = false
      note(citation ? 'Last send · ' + citation + ' · The passage was used once.' : 'Last send · No document passage used.')
      return keepMap
    }
    function project(spot) {
      docMap.project(spot)
      chatMap.project(spot)
    }
    return {replace,find,edit,update,beforeSend,sent,focus:id => docMap.focus(id),point:hit => point(docMap,hit),project}
  }
})()
