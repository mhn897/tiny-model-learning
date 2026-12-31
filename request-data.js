(() => {
  const choices = {
    split:['train','check'],
    venue:['hall','pier','-'],
    time:['noon','dusk','-'],
    size:['small','large'],
    service:['pickup','delivery'],
    team:['counter','events']
  }
  const fields = ['id',...Object.keys(choices)]
  const header = fields.join('\t')
  const sample = [
    header,
    'c1\ttrain\thall\tnoon\tsmall\tpickup\tcounter',
    'c2\ttrain\tpier\tdusk\tlarge\tdelivery\tevents',
    'c3\ttrain\t-\tdusk\tsmall\tdelivery\tcounter',
    'c4\ttrain\t-\tnoon\tlarge\tpickup\tevents',
    'c5\ttrain\tpier\t-\tsmall\tpickup\tcounter',
    'c6\ttrain\thall\t-\tlarge\tdelivery\tevents',
    'c7\tcheck\t-\tnoon\tsmall\tpickup\tcounter',
    'c8\tcheck\thall\t-\tlarge\tpickup\tevents',
    'c9\tcheck\tpier\tdusk\tsmall\tdelivery\tcounter',
    'c10\tcheck\thall\tnoon\tlarge\tdelivery\tevents'
  ].join('\n')
  const questions = ['which venue ?','what time ?','what is missing ?','and next ?','which team ?']
  const tokens = text => text.toLowerCase().replaceAll('café','cafe').match(/[\p{L}\p{N}_]+|[^\p{L}\p{N}_\s]/gu) || []
  const printable = value => value === '-' ? 'blank' : value
  const form = row => ['venue',printable(row.venue),'time',printable(row.time),'size',row.size,'service',row.service]

  function parse(tsv) {
    if (typeof tsv !== 'string' || tsv.length > 65536 || new TextEncoder().encode(tsv).length > 65536) {
      throw new Error('Row 1 needs a TSV table of up to 64 KiB.')
    }
    const [first,...lines] = tsv.replace(/^\ufeff/,'').replace(/[\r\n]+$/,'').split(/\r\n?|\n/)
    if (first !== header) throw new Error('Row 1 must list ' + fields.join(', ') + ' in order, separated by tabs.')
    const ids = new Map(), forms = new Map()
    const counts = {train:0,check:0}
    const limits = {train:6,check:4}
    const rows = lines.map((line,index) => {
      const number = index + 2
      const fail = message => { throw new Error('Row ' + number + ' ' + message) }
      const values = line.split('\t')
      if (values.length !== fields.length) fail('needs seven columns separated by tabs.')
      const row = Object.fromEntries(fields.map((field,i) => [field,values[i]]))
      if (!/^[a-z0-9](?:[a-z0-9_-]{0,30}[a-z0-9])?$/.test(row.id)) {
        fail('needs an ID of 1–32 lowercase letters or digits. Hyphens and underscores can go inside.')
      }
      for (const [field,allowed] of Object.entries(choices)) {
        if (!allowed.includes(row[field])) fail('needs a ' + field + ' value of ' + allowed.join(' or ') + '.')
      }
      if (row.venue === '-' && row.time === '-') fail('needs a venue or a time. Only one can be missing.')
      const key = form(row).join(' ')
      if (ids.has(row.id)) fail('repeats the ID from row ' + ids.get(row.id) + '.')
      if (forms.has(key)) fail('repeats the request from row ' + forms.get(key) + '. Keep each request in one row.')
      ids.set(row.id,number)
      forms.set(key,number)
      if (++counts[row.split] > limits[row.split]) fail('exceeds the limit of ' + limits[row.split] + ' ' + row.split + ' requests.')
      return row
    })
    if (!counts.train || !counts.check) {
      throw new Error('Row ' + (rows.length + 2) + ' needs a ' + (counts.train ? 'check' : 'train') + ' request. Include both splits.')
    }
    return rows
  }

  const missingField = row => row.venue === '-' ? 'venue' : row.time === '-' ? 'time' : 'nothing'

  function expected(row,i) {
    const missing = missingField(row)
    const next = missing === 'venue' ? questions[0] : missing === 'time' ? questions[1] : 'ready'
    return [row.venue === '-' ? 'unknown' : row.venue,row.time === '-' ? 'unknown' : row.time,missing,next,row.team][i]
  }

  function prompt(row,question,previous=null) {
    const current = tokens(question)
    if (!current.length) throw new Error('Enter a question.')
    const task = questions.indexOf(current.join(' '))
    const history = previous && (task === 3 || task === -1)
    const prefix = form(row)
    if (history) prefix.push(...tokens(previous.question))
    const reply = history ? tokens(previous.answer) : []
    const fits = parts => parts.length <= 22 && [...parts.join(' ')].length <= 240
    if (!fits([...prefix,...current])) {
      throw new Error('Shorten the question or start a new turn. The request and questions must fit 22 tokens and 240 characters.')
    }
    for (const [index,token] of reply.entries()) {
      if (!fits([...prefix,token,...current])) {
        if (!index) throw new Error('No room for the previous reply. Shorten the question or start a new turn.')
        break
      }
      prefix.push(token)
    }
    return [...prefix,...current].join(' ')
  }

  function training(rows) {
    return rows.filter(row => row.split === 'train').flatMap(row => {
      const previous = {question:questions[2],answer:expected(row,2)}
      return questions.map((question,i) => ({
        prompt:prompt(row,question,i === 3 ? previous : null),
        answer:expected(row,i)
      }))
    })
  }

  function practiceCard(rows,row,i) {
    if (row?.split !== 'check' || !rows.includes(row) || !Number.isInteger(i) || !questions[i] || (i === 4 && !row.team)) return null
    const fields = ['venue','time','size','service']
    let closest, changes, best = Infinity
    for (const candidate of rows) {
      if (candidate.split !== 'train') continue
      const different = fields.filter(field => candidate[field] !== row[field])
      if (!different.length) return null
      const distance = different.length + (missingField(candidate) === missingField(row) ? 0 : fields.length)
      if (distance >= best) continue
      best = distance
      closest = candidate
      changes = different
    }
    if (!closest) return null
    return {
      origin:row.id,source:closest.id,card:training([closest])[i],
      changes:changes.map(field => field+' '+printable(row[field])+' → '+printable(closest[field]))
    }
  }

  function matches(result,answer) {
    return typeof result?.text === 'string' && Array.isArray(result.steps) && result.steps.at(-1)?.token === '<eos>' &&
      tokens(result.text).join(' ') === tokens(answer).join(' ')
  }

  function baseline(rows) {
    const train = rows.filter(row => row.split === 'train')
    return train.filter(row => row.team === 'events').length > train.length / 2 ? 'events' : 'counter'
  }

  const api = {sample,parse,questions,expected,prompt,training,practiceCard,matches,baseline,tokens}
  if (typeof module !== 'undefined') module.exports = api
  else window.RequestData = api
})()
