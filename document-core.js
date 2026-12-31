(() => {
  const token = /[\p{L}\p{N}_]+|[^\p{L}\p{N}_\s]/gu
  const normalize = text => text.toLowerCase().replaceAll('café','cafe')
  const tokens = text => normalize(text).match(token) || []
  const word = text => /[\p{L}\p{N}]/u.test(text)
  const length = text => [...text].length
  const filler = new Set('a an the and or to of in on at for by from with about is are am was were be been do did does have has had can could would should which what when where how who why please tell me show find give my i you it this that'.split(' '))
  const words = text => tokens(text).filter(t => word(t) && !filler.has(t))
  const keywords = query => new Set(words(query))

  function validate(docs) {
    if (!docs.length || docs.length > 6) throw new Error('Choose between one and six documents.')
    let count = 0
    for (const {pages} of docs) {
      if (!Array.isArray(pages) || pages.length > 50 || pages.some(p => typeof p !== 'string' ||
          /[\x00-\x08\x0b\x0e-\x1f\x7f-\x9f\ud800-\udfff]/u.test(p))) {
        throw new Error('Unreadable document. Try a plain UTF-8 text export.')
      }
      if (!pages.some(word)) throw new Error('No readable words found. Use a document with selectable text.')
      for (const page of pages) count += length(page)
      if (count > 100000) throw new Error('Use shorter documents, up to 100,000 characters in total.')
    }
  }

  async function read(file) {
    const name = file.name
    const type = name.match(/\.([a-z]+)$/i)?.[1].toLowerCase()
    if (!file.size || file.size > 4 * 1024 * 1024) throw new Error('Choose a nonempty file up to 4 MiB.')
    let pages
    if (type === 'pdf' || type === 'docx') {
      const response = await fetch('/api/document/' + type, {
        method:'POST', headers:{'Content-Type':'application/octet-stream'}, body:file, cache:'no-store'
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Unable to extract text from this document.')
      pages = data.pages
    } else {
      if (!['txt','md','csv','tsv','json'].includes(type)) {
        throw new Error('Choose a TXT, MD, CSV, TSV, JSON, PDF or DOCX document.')
      }
      const bytes = await file.arrayBuffer()
      try {
        pages = [new TextDecoder('utf-8',{fatal:true}).decode(bytes)]
      } catch {
        throw new Error('Save this file as UTF-8 and try again.')
      }
    }
    validate([{pages}])
    if (type === 'json') {
      try {
        JSON.parse(pages[0])
      } catch {
        throw new Error('Fix the JSON syntax or import the text as a TXT file.')
      }
    }
    return {name,pages}
  }

  function spans(text) {
    const parts = []
    let end = 0, line = 1
    for (const {index:start,0:raw} of text.matchAll(token)) {
      const gap = text.slice(end,start)
      line += gap.match(/\r\n|[\r\n\f\u2028\u2029]/g)?.length || 0
      end = start + raw.length
      parts.push({start,end,line,raw,width:tokens(raw).length})
    }
    return parts
  }

  function* iterate(docs,size,overlap) {
    validate(docs)
    if (!Number.isInteger(size) || size < 12 || size > 40 || !Number.isInteger(overlap) || overlap < 0 || overlap > 10 || overlap >= size) {
      throw new Error('Choose 12–40 tokens per chunk and 0–10 tokens of overlap.')
    }
    let id = 0
    for (const {name,pages} of docs) {
      for (const [page,source] of pages.entries()) {
        const parts = spans(source)
        let i = 0, next = 0, repeated = 0
        while (i < parts.length) {
          if (++id > 2500) throw new Error('More than 2,500 chunks. Increase the chunk size, reduce overlap or remove a document.')
          const {start,line} = parts[i]
          const overlapChars = repeated ? parts[next - 1].end - start : 0
          let count = repeated
          while (next < parts.length && count + parts[next].width <= size) count += parts[next++].width
          if (count === repeated) throw new Error('A word splits into too many tokens. Shorten it or increase the chunk size.')
          const last = parts[next - 1]
          yield {id,name,page:page + 1,start,line,endLine:last.line,text:source.slice(start,last.end),count,overlap:repeated,overlapChars}
          if (next === parts.length) break
          i = next
          repeated = 0
          const limit = Math.min(overlap,size - parts[next].width)
          while (i && repeated + parts[i - 1].width <= limit) repeated += parts[--i].width
        }
      }
    }
  }
  const chunks = (docs,size,overlap) => [...iterate(docs,size,overlap)]

  function rank(chunks,query) {
    const wanted = keywords(query)
    if (!wanted.size) return []
    const frequency = new Map()
    const hits = []
    for (const chunk of chunks) {
      const terms = [...new Set(tokens(chunk.text).filter(t => wanted.has(t)))]
      if (!terms.length) continue
      for (const t of terms) frequency.set(t,(frequency.get(t) || 0) + 1)
      hits.push({chunk,terms})
    }
    const weight = t => 1 + Math.log((1 + chunks.length) / (1 + (frequency.get(t) || 0)))
    const total = [...wanted].reduce((sum,t) => sum + weight(t),0)
    for (const hit of hits) hit.score = Math.min(1,hit.terms.reduce((sum,t) => sum + weight(t),0) / total)
    return hits.sort((a,b) => b.score - a.score || a.chunk.id - b.chunk.id)
  }

  function passage(chunk,query,eligible) {
    const asked = keywords(query)
    const wanted = eligible ? new Set(eligible) : asked
    const budget = 22 - tokens(query).length
    const room = 240 - length(query) - 1
    if (!asked.size || !wanted.size || budget <= 0 || room <= 0) return ''
    const parts = spans(chunk.text)
    let best = '', score = 0
    for (let i = 0; i < parts.length; i++) {
      const found = new Set()
      let first
      for (let j = i; j < parts.length && j < i + budget; j++) {
        const text = chunk.text.slice(parts[i].start,parts[j].end)
        if (text.length > 2 * room || length(text) > room || tokens(text).length > budget) break
        const term = normalize(parts[j].raw)
        if (wanted.has(term)) {
          found.add(term)
          first ??= j
        }
        if (!found.size) continue
        const value = found.size * 22 + j - i - Math.abs((j - i) / 3 - (first - i)) / 22
        if (value > score) {
          score = value
          best = text
        }
      }
    }
    return best
  }

  function split(text) {
    const parts = spans(text)
    if (parts.length < 2 || parts.length > 44 || /<(pad|unk|bos|answer|eos)>/.test(tokens(text).join(''))) return
    let best, score = -Infinity
    for (let i = Math.max(1,parts.length - 22); i < Math.min(23,parts.length); i++) {
      const left = parts[i - 1], right = parts[i]
      if (/^[,.;!?:)\]}]$/.test(right.raw) || /^[([{]$/.test(left.raw)) continue
      const gap = text.slice(left.end,right.start)
      const priority = left.raw === ':' && word(right.raw) && !/\d:\d/.test(text.slice(left.start - 1,left.end + 1)) ? 3 :
        /[\n\r]/.test(gap) || /[.!?;]/.test(left.raw) ? 2 : gap ? 1 : 0
      const value = 44 * priority - Math.abs(i - parts.length / 2)
      if (value <= score) continue
      const prompt = text.slice(0,left.end).trim().replace(/\s+/gu,' ')
      const answer = text.slice(right.start).trim().replace(/\s+/gu,' ')
      if (![prompt,answer].every(s => s.length <= 240 && word(s) && tokens(s).length <= 22)) continue
      best = {prompt,answer}
      score = value
    }
    return best
  }

  function lessons(selected) {
    const rows = [], prompts = new Set(), vocabulary = new Set()
    let bytes = new TextEncoder().encode(JSON.stringify({action:'start',examples:[],slow:false})).length
    for (const {id,text} of selected) {
      if (rows.length === 32) break
      const row = split(text)
      if (!row) continue
      const prefix = tokens(row.prompt)
      const key = prefix.join(' ')
      if (prompts.has(key)) continue
      const fresh = new Set([...prefix,...tokens(row.answer)].filter(t => !vocabulary.has(t)))
      if (fresh.size + vocabulary.size > 507) continue
      const size = new TextEncoder().encode(JSON.stringify(row)).length + Number(!!rows.length)
      if (bytes + size > 65536) continue
      bytes += size
      for (const t of fresh) vocabulary.add(t)
      prompts.add(key)
      rows.push({...row,id})
    }
    return {rows,skipped:selected.length - rows.length}
  }

  globalThis.DocumentCore = {read,tokens,words,chunks,iterate,rank,passage,lessons}
})()
