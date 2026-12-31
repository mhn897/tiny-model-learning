const test = require('node:test')
const assert = require('node:assert/strict')
require('./document-core.js')
require('./document-vectors.js')
const {build,query,similarity,search,passage} = globalThis.DocumentVectors

function run(steps) {
  const events = []
  let next = steps.next()
  while (!next.done) {
    events.push(next.value)
    next = steps.next()
  }
  return [events,next.value]
}

test('chunk and query weights reflect counts, rarity and the complete shared vocabulary', () => {
  const chunks = [{id:1,text:'Café café sign'}, {id:2,text:'sign'}, {id:3,text:'the sign'}]
  const [items,index] = run(build(chunks))
  assert.equal(index.dimensions,2)
  assert.deepEqual(items,index.items)
  assert.deepEqual(items[0].terms,['cafe','sign'])
  const raw = (1 + Math.log(2)) ** 2
  const expected = raw / Math.hypot(1,raw)
  assert.equal(items[0].vector.get('cafe'),expected)
  const q = query(index,'where is café today?')
  assert.deepEqual(q.features,[{label:'cafe',value:1}])
  const [comparisons,hits] = run(search(index,'where is café today?',q))
  assert.deepEqual(comparisons.map(hit => hit.score),[expected,0,0])
  assert.deepEqual(hits,[comparisons[0]])
  assert.deepEqual(hits[0].terms,['cafe'])
  assert.deepEqual(run(search(index,'sign'))[1].map(hit => hit.chunk.id),[2,3,1])
  const only = run(build([{id:1,text:'one two three four five six seven eight nine'}]))[1]
  assert.equal(only.items[0].features.length,8)
  assert.equal(run(search(only,'nine'))[1][0].score,1/3)
})

test('the current 64th coordinate can retrieve a different word and reverse rankings after an update', () => {
  const row = (a,b) => [a,...Array(62).fill(0),b]
  const vocab = ['<pad>','<unk>','<bos>','<answer>','<eos>','brew','coffee','cake']
  const rows = [...Array(5).fill(row(0,0)),row(0,1),row(3,4),row(0,-1)]
  const chunks = [{id:1,text:'Coffee with oat milk.'},{id:2,text:'Cake'}]
  const [,index] = run(build(chunks,{mode:'model',step:0,vocab,rows}))
  const [comparisons,hits] = run(search(index,'brew'))
  assert.deepEqual(comparisons.map(hit => hit.score),[.8,-1])
  assert.deepEqual(hits.map(hit => hit.chunk.id),[1])
  assert.deepEqual(hits[0].terms,[])
  assert.equal(passage(hits[0],'brew'),chunks[0].text)
  assert.equal(passage(hits[0],'brew '.repeat(21).trim()),'Coffee')
  assert.equal(passage(hits[0],'brew '.repeat(22).trim()),'')
  assert.equal(passage(hits[0],'brew ' + 'x'.repeat(234)),'')
  const updated = [...rows]
  updated[5] = row(0,-1)
  const [,next] = run(build(chunks,{mode:'model',step:1,vocab,rows:updated}))
  assert.equal(next.step,1)
  assert.deepEqual(run(search(next,'brew'))[1].map(hit => hit.chunk.id),[2])
  assert.equal(similarity(query(index,'brew brew cake').vector,query(index,'brew').vector),1)
})

test('a clipped excerpt preserves vector evidence while budgeting the entire question', () => {
  const row = Array(64).fill(1)
  const chunks = [
    {id:1,text:'Coffee served at nine ' + 'later '.repeat(34) + 'Maple Café'},
    {id:2,text:'later '.repeat(39) + 'Coffee'}
  ]
  const [,index] = run(build(chunks,{mode:'model',vocab:['coffee','brew'],rows:[row,row]}))
  const question = 'coffee Maple Café'
  const [shared] = run(search(index,question))[1]
  const clue = passage(shared,question)
  assert.match(clue,/^Coffee served at nine/)
  assert.equal(DocumentCore.tokens(clue + ' ' + question).length,22)
  const [,similar] = run(search(index,'brew'))[1]
  assert.match(passage(similar,'brew'),/Coffee$/)
  assert.equal(passage(similar,''),'')
  const [unknown] = run(search(index,'Maple'))[0]
  assert.equal(passage(unknown,'Maple'),'')
})

test('unknown, cancelled and empty vectors produce zero evidence', () => {
  const row = n => Array(64).fill(n)
  const chunks = [{id:1,text:'light'},{id:2,text:'unseen'}]
  for (const options of [{}, {mode:'model',vocab:['light','dark'],rows:[row(1),row(-1)]}]) {
    const [,index] = run(build(chunks,options))
    const text = options.mode ? 'light dark' : 'what is missing?'
    assert.deepEqual(query(index,text).features,[])
    const [comparisons,hits] = run(search(index,text))
    assert.deepEqual(comparisons.map(hit => hit.score),[0,0])
    assert.deepEqual(hits,[])
    assert.deepEqual(run(search(index,'unknown'))[1],[])
    assert.deepEqual(run(search(run(build([],options))[1],'light')),[[],[]])
  }
})
