const test = require('node:test')
const assert = require('node:assert/strict')
const vm = require('node:vm')
const script = require('node:fs').readFileSync(require.resolve('./cafe-sync.js'),'utf8')
const platform = require('node:fs').readFileSync(require.resolve('./platform.js'),'utf8')

function player(withMap=false) {
  const nodes = new Map(), timers = new Map()
  const element = () => ({
    dataset:{},hidden:false,children:[],style:{setProperty(){}},
    classList:{names:new Set(),add(name){this.names.add(name)},contains(name){return this.names.has(name)},
      toggle(name,on){if (on) this.names.add(name); else this.names.delete(name)}},
    setAttribute(name,value){this[name]=value},
    toggleAttribute(name,on){this[name]=on},
    addEventListener(name,fn){this['on'+name]=fn},
    append(...items){this.children.push(...items)},
    replaceChildren(){this.children=[]},
    getBoundingClientRect(){return {width:640}},
    scrollIntoView(){},
    insertAdjacentHTML(){}
  })
  const get = name => {
    if (!nodes.has(name)) nodes.set(name,element())
    return nodes.get(name)
  }
  const stage = get('#cafeSync'), titles = [element(),element()]
  stage.querySelectorAll = s => s === '.cafe-frame' ? [element(),element()] : titles
  const bar = get('.pf-bar')
  bar.querySelector = get
  const frames = [[],[]], selections = []
  const art = i => () => Object.assign(e => frames[i].push(e),{
    pause:() => frames[i].push('pause'),resume:() => frames[i].push('resume')
  })
  const window = {mountCafeArt:art(0),mountLabArt:art(1),explainCafeStep:e => 'About '+e.phase,
    compareCafeStep:e => ({cafe:'Order '+e.phase,model:'Task '+e.phase,evidence:'Step '+e.step})}
  window.dispatchEvent = ({type,detail}) => {
    if (type !== 'workshop-selection') return
    assert.equal(detail.frame.phase,stage.dataset.phase)
    assert.equal(detail.mode,stage.dataset.playback)
    if (!stage.hidden) assert.equal(frames[1].findLast(e => e.phase),detail.frame)
    selections.push(detail)
  }
  const context = {window,document:{createElement:element},CustomEvent:class {
    constructor(type,{detail}) { Object.assign(this,{type,detail}) }
  },setTimeout(fn) { timers.set(fn,fn); return fn },clearTimeout:id => timers.delete(id)}
  vm.runInNewContext(script,context)
  let send
  if (withMap) {
    vm.runInNewContext(require('node:fs').readFileSync(require.resolve('./cafe-lesson.js'),'utf8'),context)
    const host = element()
    host.querySelector = get
    get('.pf-map').hidden = true
    for (const selector of ['.pf-bar svg','.pf-board svg']) {
      const units = Array.from('BPTGR',unit => Object.assign(element(),{dataset:{unit}}))
      get(selector).querySelectorAll = name => name==='[data-unit]' ? units : []
    }
    vm.runInNewContext(platform,{...context,document:{documentElement:element(),createElement:element},
      matchMedia:() => ({matches:true}),getComputedStyle:() => ({}),ResizeObserver:class {observe(){}}})
    send = window.mountPlatform(host,element())
  } else send = window.mountCafeSync(bar,element())
  const push = (phase,event) => send({phase,action:'train',source:'one',labTitle:phase,...event})
  const seek = value => {
    const slider = get('.cafe-seek')
    assert.ok(!slider.disabled)
    slider.value = String(value)
    slider.oninput()
  }
  const click = name => {
    const button = get('.cafe-'+name)
    assert.ok(!button.disabled)
    button.onclick()
  }
  const tick = () => {
    assert.equal(timers.size,1)
    const [fn] = timers.keys()
    timers.delete(fn)
    fn()
  }
  const check = phase => {
    assert.equal(stage.dataset.phase,phase)
    assert.equal(titles[1].textContent,phase === 'idle' ? 'Watch your text become tokens' : phase)
    assert.equal(get('.cafe-explanation').textContent,'About '+phase)
    assert.equal(get('.cafe-match').textContent,'Order '+phase)
    assert.equal(get('.cafe-model').textContent,'Task '+phase)
    assert.deepEqual(frames[0],frames[1])
    assert.equal(frames[0].findLast(e => e.phase)?.phase,phase)
  }
  const text = node => typeof node === 'string' ? node : node.textContent || node.children.map(text).join('')
  const rows = () => get('.cafe-metrics').children.map(row => row.children.map(text).filter(Boolean).join(' · '))
  return {get,click,timers,tick,push,seek,check,send,selections,rows,art:frames[0]}
}

test('one selection drives diagrams through pause, seeking, autoplay, Live and reset',() => {
  const {push,click,seek,tick,selections} = player()
  const diagram = {name:'curve',index:0,ready:false,graph:[1,2,3]}
  push('loss',{diagram,step:0,loss:0,priorProbability:0,validationLoss:0,priorValidationLoss:0,priorScore:0})
  diagram.index = 42
  click('pause')
  push('forward')
  push('update')
  assert.equal(selections.length,2)
  click('next')
  click('back')
  seek(1)
  const {frame} = selections.at(-1)
  assert.deepEqual({...frame.diagram},{name:'curve',index:0,ready:false})
  for (const key of ['step','loss','priorProbability','validationLoss','priorValidationLoss','priorScore']) assert.equal(frame[key],0)
  click('pause')
  tick()
  tick()
  seek(2)
  click('live')
  push('clear')
  push('reset')
  assert.deepEqual(selections.map(({frame,mode}) => frame.phase+' '+mode),[
    'loss live','loss paused','forward paused','loss paused','loss paused',
    'loss playing','forward playing','update live','forward paused','update live','clear live','reset live'
  ])
  assert.equal(selections.at(-1).frame.diagram,undefined)
})

test('direct diagram input selects its own event while passive arrivals wait',() => {
  const {push,click,seek,timers,selections} = player()
  push('batch',{scrub:true})
  assert.equal(selections.at(-1).mode,'live')
  push('loss')
  seek(1)
  push('update',{scrub:true,diagram:{index:2}})
  push('reply')
  assert.equal(selections.at(-1).frame.diagram.index,2)
  assert.equal(selections.at(-1).mode,'paused')
  click('pause')
  assert.equal(timers.size,1)
  push('pick',{scrub:true,diagram:{index:3}})
  assert.equal(timers.size,0)
  assert.equal(selections.at(-1).frame.diagram.index,3)
  assert.equal(selections.at(-1).mode,'paused')
  click('live')
  assert.equal(selections.at(-1).mode,'live')
})

test('numbers compare only paired measurements, including a real zero, a tiny chance and negative weights',() => {
  const {get,push,seek,rows} = player(true)
  push('history',{loss:1,priorLoss:2,validationLoss:0,priorValidationLoss:0,
    target:'8',probability:.000001,priorProbability:0,kind:'replay'})
  assert.deepEqual(rows(),[
    'Training loss · −1.000 · 2.000→1.000','Validation loss · No change · 0.000→0.000',
    'Chance of “8” · +0.000100 pts · 0.0%→0.000100%'
  ])
  assert.equal(get('.cafe-basis').textContent,'Before → After')
  push('loss',{action:'correct',loss:0})
  assert.deepEqual(rows(),['Answer loss · 0.000'])
  push('adjust',{kind:'replay',action:'practice',weightBefore:-.25,weightAfter:0})
  assert.deepEqual(rows(),['One weight · +0.25000 · -0.25000→0.00000'])
  push('pick',{action:'explore',score:0,priorScore:-.2})
  assert.equal(get('.cafe-basis').textContent,'Initial → Current')
  assert.deepEqual(rows(),['Cosine similarity · +0.200 · -0.200→0.000'])
  push('compare',{action:'document',missingVector:true,score:0})
  assert.deepEqual(rows(),[])
  seek(3)
  assert.deepEqual(rows(),['Answer loss · 0.000'])
})

test('only show measurements from this part of a token journey',() => {
  const {get,push} = player(true)
  const labels = () => get('.cafe-metrics').children.map(row => row.children[0].textContent)
  const event = {action:'chat',source:'journey',words:['a','b'],ids:[0,2],token:'t',top:[{token:'t',p:.5},{token:'a',p:.1}]}
  push('tokens',event)
  assert.deepEqual(labels(),['“a”','“b”'])
  push('attention',{...event,score:0})
  assert.deepEqual(labels(),['Attention to “a”'])
  push('token',event)
  assert.deepEqual(labels(),['Chosen · “t”','“a”'])
  push('clear',{action:'document'})
  assert.deepEqual(labels(),[])
})

test('sorting distinguishes the selected pile from the whole deck',() => {
  const {send,rows} = player(true)
  const cue = {action:'sort',phase:'sort',scene:'file',kind:'guide',total:100}
  send.beat({...cue,cafeTitle:'Shuffle the order slips',count:100})
  assert.deepEqual(rows(),['All cards · 100'])
  send.beat({...cue,cafeTitle:'Save some for a quiz',count:0})
  assert.deepEqual(rows(),['Validation cards · 0','All cards · 100'])
})

test('a held-out test shows the chosen probability even when another token leads',() => {
  const {send,rows} = player(true)
  const cue = {action:'test',phase:'test',scene:'error',kind:'replay',index:5,words:['3','8'],token:'8'}
  send.beat({...cue,top:[{token:'3',p:.7},{token:'8',p:.2}]})
  assert.deepEqual(rows(),['Token position · 5','“3” · 70.0%','Chosen · “8” · 20.0%'])
  send.beat({...cue,top:[{token:'3',p:.7}]})
  assert.deepEqual(rows(),['Token position · 5','“3” · 70.0%'])
})

test('studio keyword matches use the query term count as the denominator',() => {
  const {send,rows} = player(true)
  const cue = {action:'search',phase:'search',scene:'match',kind:'guide',mode:'keyword',total:2}
  send.beat({...cue,count:1,words:['cafe']})
  assert.deepEqual(rows(),['Matched terms · 1','Search terms · 2'])
  send.beat({...cue,count:0,words:[]})
  assert.deepEqual(rows(),['Matched terms · 0','Search terms · 2'])
})

test('practice masking keeps the visible position and only the supplied IDs',() => {
  const {send,rows} = player(true)
  const cue = {action:'practice',phase:'mask',scene:'cut',index:4,total:7,target:'8',words:['cafe','closes','at']}
  send.beat({...cue,kind:'guide'})
  assert.deepEqual(rows(),['Visible tokens (of 7) · 4'])
  send.beat({...cue,kind:'replay',ids:[0,4,9]})
  assert.deepEqual(rows(),['Visible tokens (of 7) · 4','“cafe” · ID 0','“closes” · ID 4','“at” · ID 9'])
})

test('pause holds both scenes while source guards follow incoming work',() => {
  const {get,click,push,check,art} = player()
  push('idle')
  click('pause')
  assert.equal(art.at(-1),'pause')
  push('send',{source:'two'})
  assert.equal(push('tokens',{follow:true}),false)
  push('weights',{follow:true,source:'two'})
  click('toggle')
  click('toggle')
  assert.equal(art.at(-1),'pause')
  check('idle')
  click('next')
  check('send')
  click('next')
  check('weights')
  assert.ok(get('.cafe-next').disabled)
  click('pause')
  click('back')
  check('send')
  click('live')
  check('weights')
})

test('resume advances one event per tick, stops on pause, then rejoins live',() => {
  const {click,push,check,timers,tick} = player()
  push('send')
  click('pause')
  push('forward')
  push('loss')
  click('pause')
  tick()
  check('forward')
  click('pause')
  assert.equal(timers.size,0)
  push('update')
  click('pause')
  tick()
  check('loss')
  tick()
  check('update')
  assert.equal(timers.size,0)
  push('reply')
  check('reply')
})

test('clear and reset erase history and errors interrupt playback',() => {
  for (const phase of ['clear','reset','error']) {
    const {get,click,push,check,timers} = player()
    push('send')
    click('pause')
    push('tokens')
    click('pause')
    click('toggle')
    push(phase)
    click('toggle')
    check(phase)
    assert.equal(timers.size,0)
    assert.equal(get('.cafe-back').disabled,phase !== 'error')
    assert.equal(get('.cafe-seek').disabled,phase !== 'error')
    assert.equal(+get('.cafe-seek').max,phase==='error' ? 3 : 1)
    assert.equal(get('.cafe-seek').value,get('.cafe-seek').max)
  }
})

test('guide mismatches queue normally while a failed request interrupts pause',() => {
  const {click,push,check,get} = player()
  push('idle')
  click('pause')
  push('test',{scene:'error',kind:'replay',action:'test'})
  push('test',{scene:'error',kind:'guide',action:'check'})
  check('idle')
  for (const action of ['test','check']) {
    click('next')
    check('test')
    assert.equal(get('#cafeSync').dataset.action,action)
    assert.equal(get('#cafeSync').dataset.playback,'paused')
  }
  push('play',{scene:'error',kind:'guide',action:'request'})
  check('play')
  assert.equal(get('#cafeSync').dataset.playback,'live')
})

test('draft typing coalesces without replacing a paused frame and saved replies stay small',() => {
  const {get,click,push,art} = player()
  push('preview',{words:['a']})
  push('preview',{words:['b']})
  assert.ok(get('.cafe-back').disabled)
  click('pause')
  push('preview',{words:['c']})
  push('preview',{words:['d']})
  click('next')
  assert.equal(art.at(-1).words[0],'d')
  assert.ok(get('.cafe-next').disabled)
  click('back')
  assert.equal(art.at(-1).words[0],'b')
  push('reply',{action:'chat',result:{text:'ok',steps:[{token:'ok'}]},words:Array(100).fill('word')})
  click('live')
  assert.equal(art.at(-1).token,'ok')
  assert.equal(art.at(-1).result,undefined)
  assert.ok(art.at(-1).words.length < 100)
})

test('a full 600 updates fit and overflow never moves a held event',() => {
  const {click,push,check,art,get,seek} = player()
  push('send')
  click('pause')
  for (let step=1;step<=600;step++) for (const phase of ['forward','loss','update']) push(phase,{step})
  click('next')
  assert.equal(art.at(-1).step,1)
  for (let step=601;step<=5000;step++) push('loss',{step})
  check('forward')
  assert.equal(art.at(-1).step,1)
  assert.equal(+get('.cafe-seek').max,4096)
  assert.equal(+get('.cafe-seek').value,1)
  seek(4095)
  assert.equal(art.at(-1).step,4999)
  click('live')
  assert.equal(art.at(-1).step,5000)
  assert.equal(+get('.cafe-seek').value,4096)
})

test('a range input jumps directly in either direction and cancels autoplay while work queues',() => {
  const {get,click,seek,push,check,timers,art} = player()
  const slider = get('.cafe-seek')
  push('idle')
  assert.ok(slider.disabled)
  push('forward',{step:7,index:3,total:6})
  push('loss',{step:7,loss:2.7,kind:'replay'})
  push('update',{step:7})
  const before=art.length
  seek(2)
  assert.equal(art.length,before+1)
  check('forward')
  assert.equal(art.at(-1).total,6)
  assert.equal(get('.cafe-evidence').textContent,' · Step 7')
  assert.equal(get('.cafe-source').textContent,'Recorded event')
  assert.equal(get('.cafe-badge').textContent,'Paused')
  push('reply',{step:7})
  check('forward')
  assert.equal(+slider.value,2)
  assert.equal(+slider.max,5)
  assert.match(slider['aria-valuetext'],/2\/5 · forward/)
  assert.match(get('.cafe-notice').textContent,/3 waiting/)
  click('pause')
  assert.equal(timers.size,1)
  seek(5)
  assert.equal(timers.size,0)
  check('reply')
  assert.equal(+slider.max,5)
  seek(1)
  assert.equal(get('.cafe-source').textContent,'Guide')
  seek(3)
  assert.equal(get('.cafe-source').textContent,'Replay')
  click('live')
  assert.equal(get('.cafe-source').textContent,'Live event')
  check('reply')
})

test('map opened after a seek follows the selected event, including with scenes hidden',() => {
  const {get,click,seek,push,send} = player(true)
  const active=() => get('.pf-board svg').querySelectorAll('[data-unit]').find(el => el['data-active']).dataset.unit
  push('send',{total:3,count:4})
  push('loss',{step:1,index:1,total:3,loss:2})
  push('update',{step:1,index:1,total:3,priorLoss:2,loss:1})
  seek(3)
  click('toggle')
  get('.pf-open').onclick()
  assert.ok(get('.pf-bar').classList.contains('cafe-map'))
  assert.equal(active(),'G')
  assert.match(get('.pf-readout .pf-kicker').textContent,/Paused/)
  assert.equal(get('.pf-readout h3').textContent,'Checking errors · 1 of 3')
  assert.equal(get('.pf-what').textContent,get('.pf-readout h3').textContent)
  push('token',{action:'chat',token:'<test>',index:1,top:[{token:'<test>',p:.7}]})
  assert.equal(active(),'G')
  assert.ok(get('.pf-best').hidden)
  seek(4)
  assert.equal(active(),'R')
  assert.equal(get('.pf-sub').textContent,'Loss 2.000 → 1.000')
  assert.match(get('.cafe-evidence').textContent,/2\.000 → 1\.000/)
  click('toggle')
  seek(5)
  assert.equal(active(),'B')
  assert.match(get('.cafe-evidence').textContent,/<test>.*70\.0%/)
  assert.equal(get('.pf-readout h3').textContent,'Token 1 · <test>')
  assert.equal(get('.pf-best').children[1].children[0].textContent,'<test>')
  click('live')
  send.beat({kind:'guide',group:'Platform',action:'map',phase:'T',scene:'cut'})
  assert.equal(active(),'T')
  assert.equal(get('.pf-readout h3').textContent,'Token splitter')
  push('clear',{action:'document'})
  assert.equal(get('.pf-recent').children.length,1)
  assert.ok(get('.pf-best').hidden)
  assert.ok(get('.cafe-seek').disabled)
})
