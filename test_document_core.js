const test = require('node:test')
const assert = require('node:assert/strict')
require('./document-core.js')
const {read,tokens,chunks,rank,passage,lessons} = globalThis.DocumentCore

test('local text stays literal and malformed files fail before becoming lessons',async () => {
  const text = 'Menu: Café <script>unknown()</script>'
  assert.deepEqual(await read(new File([text],'sample.TXT')),{name:'sample.TXT',pages:[text]})
  for (const raw of ['\0work','---',new Uint8Array([255]),'x'.repeat(100001)]) {
    await assert.rejects(read(new File([raw],'sample.txt')))
  }
  await assert.rejects(read(new File(['{"unfinished"'],'sample.json')),/JSON/)
  await assert.rejects(read(new File(['sample'],'sample.exe')),/Choose/)
})

test('source offsets preserve literal overlapping text and restart at each page and file',() => {
  const docs = [{name:'one',pages:['',' 🐋 a b c d e f g h i\r\nCafé Hazel lake end','a b']},{name:'two',pages:['a b c d e f g h i j k İstanbul.']}]
  const rows = chunks(docs,12,2)
  assert.deepEqual(rows.map(r=>r.overlap),[0,2,0,0,2])
  assert.deepEqual(rows.map(r=>r.page),[2,2,3,1,1])
  assert.equal(rows[1].text.slice(0,rows[1].overlapChars),'Café Hazel')
  assert.equal(rows[1].line,2)
  for (const row of rows) {
    assert.equal(row.count,tokens(row.text).length)
    assert.ok(row.count <= 12)
    const page = docs.find(d=>d.name === row.name).pages[row.page-1]
    assert.equal(page.slice(row.start,row.start + row.text.length),row.text)
  }
  assert.throws(()=>chunks(docs,12,12),/overlap/)
  assert.throws(()=>chunks([{name:'long',pages:['word '.repeat(5500)]}],12,10),/2,500/)
})

test('search gives rare query words extra weight and keeps the matched value in the clue',() => {
  const rows = chunks([{name:'sample',pages:['opening hours','opening time','Maple Café']}],20,4)
  assert.deepEqual(rank(rows,'Maple opening').map(h=>h.chunk.id),[3,1,2])
  assert.deepEqual(rank(rows,'where is the?'),[])
  assert.deepEqual(rank(rows,'hourglass'),[])
  const question = 'what is the opening time?'
  const chunk = {text:'one '.repeat(18) + 'Opening time: 09:00'}
  const clue = passage(chunk,question)
  assert.ok(chunk.text.includes(clue) && clue.includes('09:00'))
  assert.ok(tokens(clue + ' ' + question).length <= 22)
  assert.equal(passage(chunk,'opening '.repeat(22)),'')
})

test('completion rows use source words, omit duplicate prompts and respect vocabulary and row budgets',() => {
  const selected = ['Menu: Maple Tea','MENU: Hazel Tea','<eos> marker','Single','w'.repeat(241)+' tail']
  assert.deepEqual(lessons(selected.map((text,id)=>({id,text}))),{rows:[{id:0,prompt:'Menu:',answer:'Maple Tea'}],skipped:4})
  const many = Array.from({length:40},(_,id)=>({id,text:'Table ' + id + ': Hazel'}))
  assert.equal(lessons(many).rows.length,32)
  const unique = many.map(({id})=>({id,text:Array.from({length:40},(_,n)=>'w'+(id*40+n)).join(' ')}))
  const {rows,skipped} = lessons(unique)
  assert.equal(rows.length,12)
  assert.equal(skipped,28)
  for (const {id,prompt,answer} of rows) {
    assert.equal(prompt+' '+answer,unique[id].text)
    assert.ok(tokens(prompt).length <= 22 && tokens(answer).length <= 22)
  }
})
