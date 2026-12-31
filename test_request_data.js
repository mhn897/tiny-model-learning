const test = require('node:test')
const assert = require('node:assert/strict')
const {sample,parse,questions,expected,prompt,training,practiceCard,matches,baseline} = require('./request-data.js')
require('./document-core.js')
const {tokens} = globalThis.DocumentCore
const [header,first,...rest] = sample.split('\n')
const lines = [first,...rest]
const tsv = (...records) => [header,...records].join('\n')

test('the café sample holds out four distinct requests with known vocabulary',() => {
  const rows = parse('\ufeff' + sample.replaceAll('\n','\r\n') + '\r\n')
  const checks = rows.filter(row => row.split === 'check')
  const cards = training(rows)
  assert.equal(rows.length,10)
  assert.equal(checks.length,4)
  assert.deepEqual(checks[0],{id:'c7',split:'check',venue:'-',time:'noon',size:'small',service:'pickup',team:'counter'})
  assert.equal(cards.length,30)
  assert.equal(new Set(cards.map(card => card.prompt)).size,30)
  assert.deepEqual(cards,training(rows.filter(row => row.split === 'train')))
  const vocabulary = new Set()
  for (const card of cards) {
    assert.deepEqual(Object.keys(card).sort(),['answer','prompt'])
    for (const text of Object.values(card)) {
      assert.ok(text.length <= 240 && tokens(text).length <= 22)
      for (const token of tokens(text)) vocabulary.add(token)
    }
    assert.doesNotMatch(card.prompt,/\b(c\d+|train|check|counter|events)\b/)
  }
  for (const row of checks) {
    for (const [i,question] of questions.entries()) {
      const text = prompt(row,question)
      assert.ok(!cards.some(card => card.prompt.startsWith(text.split(' ').slice(0,8).join(' '))))
      assert.ok(tokens(text + ' ' + expected(row,i)).every(token => vocabulary.has(token)))
    }
  }
})

test('the TSV reader points to invalid fields, missing data, or unsafe identifiers',() => {
  for (const raw of [null,'',header.replaceAll('\t',','),'x'.repeat(65537)]) {
    assert.throws(()=>parse(raw),/Row 1/)
  }
  for (const [i,value] of [[0,'<a>'],[0,'-c1'],[0,'a'.repeat(33)],[1,'test'],[2,'park'],[3,''],[4,'medium'],[5,' delivery'],[6,'owner']]) {
    const fields = first.split('\t')
    fields[i] = value
    assert.throws(()=>parse(tsv(fields.join('\t'),lines[6])),/Row 2/)
  }
  for (const invalid of [first + '\t',first.slice(0,6),first.replace('hall\tnoon','-\t-')]) {
    assert.throws(()=>parse(tsv(lines[6],invalid)),/Row 3/)
  }
})

test('different IDs, splits and labels cannot disguise duplicates',() => {
  const duplicate = first.replace('c1','other').replace('counter','events')
  for (const record of [lines[6].replace('c7','c1'),duplicate,duplicate.replace('train','check')]) {
    assert.throws(()=>parse(tsv(first,record)),/Row 3.*row 2/)
  }
})

test('each split has lower and upper limits before building cards',() => {
  assert.equal(parse(tsv(first,lines[6])).length,2)
  assert.throws(()=>parse(tsv(first)),/check/)
  assert.throws(()=>parse(tsv(lines[6])),/train/)
  assert.throws(()=>parse(tsv(...lines, 'more\ttrain\tpier\tnoon\tsmall\tpickup\tcounter')),/Row 12.*6.*train/)
  assert.throws(()=>parse(tsv(...lines, 'more\tcheck\tpier\tnoon\tsmall\tpickup\tcounter')),/Row 12.*4.*check/)
})

test('targets separate intake facts, missing fields, the next question and recorded team',() => {
  const [venue,time,complete] = parse(sample).slice(6)
  const answers = row => questions.map((_,i) => expected(row,i))
  assert.deepEqual(answers(venue),['unknown','noon','venue','which venue ?','counter'])
  assert.deepEqual(answers(time),['hall','unknown','time','what time ?','events'])
  assert.deepEqual(answers(complete),['pier','dusk','nothing','ready','counter'])
  const changed = {...venue,team:'events'}
  assert.equal(expected(changed,4),'events')
  assert.equal(prompt(changed,questions[4]),prompt(venue,questions[4]))
  const train = {...venue,split:'train'}
  assert.deepEqual(training([train])[3],{
    prompt:'venue blank time noon size small service pickup what is missing ? venue and next ?',
    answer:'which venue ?'
  })
})

test('an incorrect or empty reply enters the next turn unchanged, without a target',() => {
  const row = parse(sample)[6]
  const prior = {question:questions[2],answer:'time'}
  const form = 'venue blank time noon size small service pickup '
  assert.equal(prompt(row,'And next?',prior),form + 'what is missing ? time and next ?')
  assert.equal(prompt(row,'Say more?',prior),form + 'what is missing ? time say more ?')
  assert.equal(prompt(row,questions[3],{...prior,answer:''}),form + 'what is missing ? and next ?')
  assert.equal(prompt(row,questions[3]),form + 'and next ?')
  assert.equal(prompt(row,questions[4],prior),form + 'which team ?')
})

test('only the prior reply may shrink to fit, at a whole token boundary',() => {
  const row = parse(sample)[6]
  const prior = {question:questions[2],answer:'one two three four five six seven eight nine'}
  const next = prompt(row,questions[3],prior)
  assert.equal(tokens(next).length,22)
  assert.ok(next.endsWith('one two three four five six seven and next ?'))
  const huge = 'w'.repeat(240)
  const short = prompt(row,'why?',{...prior,answer:'noon ' + huge})
  assert.ok(short.endsWith('noon why ?') && short.length <= 240)
  for (const question of ['',huge,'word '.repeat(15),'word '.repeat(10)]) {
    assert.throws(()=>prompt(row,question,prior),/question|reply/i)
  }
  assert.throws(()=>prompt(row,'?',{...prior,answer:huge}),/reply/i)
})

test('exact normalized answers must end in a stop token',() => {
  const reply = text => ({text,steps:[{token:'<eos>'}]})
  assert.equal(matches(reply('  Which VENUE? '),'which venue ?'),true)
  for (const value of [reply('venue'),reply('which venue'),reply('which venue ? ?'),reply(''),
    {text:'which venue ?',steps:[{token:'?'}]}, {text:'which venue ?'}, null]) {
    assert.equal(matches(value,'which venue ?'),false)
  }
})

test('the majority baseline ignores checks and resolves ties consistently',() => {
  const rows = parse(sample)
  assert.equal(baseline(rows),'counter')
  assert.equal(baseline(rows.toReversed()),'counter')
  assert.equal(baseline(rows.filter(row => row.split === 'train' || row.team === 'events')),'counter')
  assert.equal(baseline(rows.slice(1)),'events')
})

test('each missed question can practice a different order from the actual training cards',() => {
  const rows = parse(sample)
  const cards = training(rows)
  for (const row of rows.filter(r => r.split === 'check')) {
    for (const i of questions.keys()) {
      const pick = practiceCard(rows,row,i)
      const source = rows.find(r => r.id === pick.source)
      assert.equal(source.split,'train')
      assert.equal(pick.origin,row.id)
      assert.deepEqual(pick.card,training([source])[i])
      assert.ok(cards.some(c => c.prompt === pick.card.prompt && c.answer === pick.card.answer))
      assert.ok(!pick.card.prompt.startsWith(prompt(row,questions[i]).split(' ').slice(0,8).join(' ')))
      assert.ok(pick.changes.length)
    }
  }
  const pick = practiceCard(rows,rows[6],4)
  assert.equal(pick.source,'c4')
  assert.deepEqual(pick.changes,['size small → large'])
  assert.equal(pick.card.answer,'events')
  assert.equal(expected(rows[6],4),'counter')
})

test('practice prioritizes the same blank, then shared fields and then table order, regardless of IDs and teams',() => {
  const rows = parse(tsv(lines[0],lines[2],lines[6]))
  const row = rows[2]
  assert.equal(practiceCard(rows,row,2).source,'c3')
  rows.splice(1,1)
  const fallback = practiceCard(rows,row,3)
  assert.equal(fallback.source,'c1')
  assert.match(fallback.card.prompt,/what is missing \? nothing and next \?$/)
  assert.equal(fallback.card.answer,'ready')
  const all = parse(sample)
  const tied = all.at(-1)
  assert.equal(practiceCard(all,tied,4).source,'c1')
  all[0].id = 'zzz'
  tied.id = 'aaa'
  tied.team = 'counter'
  assert.equal(practiceCard(all,tied,4).source,'zzz')
  assert.equal(practiceCard(all.toReversed(),tied,4).source,'c2')
})

test('training rows, personal orders, duplicate forms and unscored questions cannot start practice',() => {
  const rows = parse(sample)
  const check = rows[6]
  for (const index of [-1,5,null,'0']) assert.equal(practiceCard(rows,check,index),null)
  for (const row of [null,rows[0],{...check,split:undefined}]) {
    assert.equal(practiceCard(rows,row,4),null)
  }
  assert.equal(practiceCard([check],check,0),null)
  check.team = undefined
  assert.equal(practiceCard(rows,check,4),null)
  check.venue = 'hall'
  assert.equal(practiceCard(rows,check,2),null)
})

test('the pinned request guide explains held-out orders and counts questions per form',() => {
  const window = {}
  const script = require('node:fs').readFileSync(require.resolve('./cafe-lesson.js'),'utf8')
  require('node:vm').runInNewContext(script,{window})
  const event = {action:'explore',phase:'requests'}
  const guide = window.compareCafeStep(event)
  assert.match(guide.cafe,/set aside.*orders/i)
  assert.match(guide.model,/training form.*five questions/i)
  assert.match(window.explainCafeStep(event),/fair check/i)
  assert.equal(guide.rows.length,1)
  assert.equal(guide.rows[0].label,'Questions per form')
  assert.equal(guide.rows[0].value,questions.length)
  assert.match(window.compareCafeStep({...event,phase:'visit'}).model,/vectors/)
})
