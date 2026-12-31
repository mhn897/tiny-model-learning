const test = require('node:test')
const assert = require('node:assert/strict')
const vm = require('node:vm')
const script = require('node:fs').readFileSync(require.resolve('./cafe-sync.js'),'utf8')

function player() {
  const nodes = new Map(), timers = new Map()
  const element = () => ({dataset:{},hidden:false,setAttribute(){},append(){}})
  const get = name => {
    if (!nodes.has(name)) nodes.set(name,element())
    return nodes.get(name)
  }
  const stage = get('#cafeSync'), titles = [element(),element()]
  stage.querySelectorAll = s => s === '.cafe-frame' ? [element(),element()] : titles
  const bar = {querySelector:get,insertAdjacentHTML(){},classList:{add(){},toggle(){}}}
  const frames = [[],[]]
  const art = i => () => Object.assign(e => frames[i].push(e),{
    pause:() => frames[i].push('pause'),resume:() => frames[i].push('resume')
  })
  const window = {mountCafeArt:art(0),mountLabArt:art(1),explainCafeStep:e => 'About '+e.phase}
  vm.runInNewContext(script,{window,setTimeout(fn) { timers.set(fn,fn); return fn },clearTimeout:id => timers.delete(id)})
  const send = window.mountCafeSync(bar,element())
  const push = (phase,event) => send({phase,action:'train',source:'one',labTitle:phase,...event})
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
    assert.deepEqual(frames[0],frames[1])
    assert.equal(frames[0].findLast(e => e.phase)?.phase,phase)
  }
  return {get,click,timers,tick,push,check,art:frames[0]}
}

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
  const {click,push,check,art} = player()
  push('send')
  click('pause')
  for (let step=1;step<=600;step++) for (const phase of ['forward','loss','update']) push(phase,{step})
  click('next')
  assert.equal(art.at(-1).step,1)
  for (let step=601;step<=5000;step++) push('loss',{step})
  check('forward')
  assert.equal(art.at(-1).step,1)
  click('live')
  assert.equal(art.at(-1).step,5000)
})
