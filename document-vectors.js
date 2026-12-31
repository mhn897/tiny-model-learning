(() => {
  const core = globalThis.DocumentCore
  const width = 64

  function weightTable(chunks) {
    const table = new Map()
    for (const chunk of chunks) {
      for (const term of new Set(core.words(chunk.text))) table.set(term,(table.get(term) || 0) + 1)
    }
    for (const [term,count] of table) table.set(term,1 + Math.log((chunks.length + 1) / (count + 1)))
    return table
  }

  function embeddingTable(vocab,rows) {
    const table = new Map()
    vocab.forEach((term,i) => {
      const row = rows[i]
      if (!term.startsWith('<') && row?.length === width && row.every(Number.isFinite)) table.set(term,row)
    })
    return table
  }

  function query({mode,dimensions,table},text) {
    const covered = core.words(text).filter(term => table.has(term))
    const terms = [...new Set(covered)]
    let vector
    if (mode === 'model') {
      vector = Array(width).fill(0)
      for (const term of covered) {
        const row = table.get(term)
        for (let i = 0; i < width; i++) vector[i] += row[i]
      }
      if (covered.length) vector = vector.map(v => v / covered.length)
    } else {
      vector = new Map()
      for (const term of covered) vector.set(term,(vector.get(term) || 0) + 1)
      for (const [term,count] of vector) vector.set(term,(1 + Math.log(count)) * table.get(term))
    }
    const norm = Math.hypot(...vector.values())
    const features = []
    if (norm) {
      for (const [key,weight] of vector.entries()) {
        const value = weight / norm
        if (mode === 'model') vector[key] = value
        else vector.set(key,value)
        if (value) features.push({label:mode === 'model' ? 'd' + (key + 1) : key,value})
      }
      features.sort((a,b) => Math.abs(b.value) - Math.abs(a.value))
    }
    return {vector,terms,dimensions,features:features.slice(0,8)}
  }

  function* build(chunks,{mode='tfidf',vocab=[],rows=[],step=0} = {}) {
    const table = mode === 'model' ? embeddingTable(vocab,rows) : weightTable(chunks)
    const dimensions = mode === 'model' ? width : table.size
    const index = {mode,step,dimensions,table,items:[]}
    for (const chunk of chunks) {
      const item = {chunk,...query(index,chunk.text)}
      index.items.push(item)
      yield item
    }
    return index
  }

  function similarity(a,b) {
    let score = 0
    if (a instanceof Map && b instanceof Map) {
      for (const [term,value] of a) score += value * (b.get(term) || 0)
    } else if (Array.isArray(a) && a.length === b.length) {
      for (let i = 0; i < a.length; i++) score += a[i] * b[i]
    }
    return Math.max(-1,Math.min(1,score))
  }

  function* search(index,text,target = query(index,text)) {
    const wanted = new Set(target.terms)
    const hits = []
    for (const item of index.items) {
      const score = similarity(item.vector,target.vector)
      const terms = item.terms.filter(term => wanted.has(term))
      const hit = {...item,score,terms,chunkTerms:item.terms}
      if (score > 0) hits.push(hit)
      yield hit
    }
    return hits.sort((a,b) => b.score - a.score || a.chunk.id - b.chunk.id)
  }

  function passage(hit,text) {
    if (!(hit.score > 0)) return ''
    return core.passage(hit.chunk,text,hit.terms.length ? hit.terms : hit.chunkTerms)
  }

  globalThis.DocumentVectors = {build,query,search,similarity,passage}
})()
