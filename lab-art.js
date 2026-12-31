(() => {
  const color = tone => tone ? 'var(--'+tone+')' : 'none'
  const number = Number.isFinite
  function svg(parent,tag,attrs) {
    const el = document.createElementNS('http://www.w3.org/2000/svg',tag)
    for (const [k,v] of Object.entries(attrs)) el.setAttribute(k,v)
    parent.append(el)
    return el
  }
  const group = (parent,x,y) => svg(parent,'g',{transform:'translate('+x+' '+y+')'})
  const line = (g,d,tone='blue',fill) => svg(g,'path',{d,stroke:color(tone),fill:color(fill)})
  const dot = (g,cx,cy,r,tone='blue',fill='card') => svg(g,'circle',{cx,cy,r,stroke:color(tone),fill:color(fill)})
  const box = (g,x,y,width,height,tone='blue',fill='sky',rx=6) =>
    svg(g,'rect',{x,y,width,height,rx,stroke:color(tone),fill:color(fill)})
  function text(g,y,str,tone='ink',size=19,max=12) {
    const value = String(str).replace(/\s+/g,' ')
    const chars = [...value]
    const el = svg(g,'text',{y,fill:color(tone),'font-size':size,'text-anchor':'middle','font-weight':650})
    el.textContent = chars.length>max ? chars.slice(0,max-1).join('')+'…' : value
    if (max===7 && el.textContent.length>=6 && /[^a-z0-9]/.test(el.textContent)) {
      el.setAttribute('textLength',76)
      el.setAttribute('lengthAdjust','spacingAndGlyphs')
    }
    return el
  }
  window.mountLabArt = host => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    const root = svg(host,'svg',{class:'lab-art',viewBox:'0 0 440 148',width:'100%',height:'100%',
      'stroke-linecap':'round','stroke-linejoin':'round','stroke-width':2.8,'aria-hidden':'true'})
    let motions = []
    function animate(node,frames,delay=0,duration=340) {
      if (reduce.matches || !node.animate) return
      motions.push(node.animate(frames,{duration,delay,easing:'ease-out',fill:'backwards'}))
    }
    function render(e={}) {
      for (const motion of motions) motion.cancel()
      motions = []
      root.replaceChildren()
      const {scene='idle',phase,action,words=[],ids=[],features=[],top=[],score,loss,token,index,count,step} = e
      root.dataset.scene = scene
      const doc = action==='document'
      const explore = action==='explore'
      const stop = token==='<eos>'
      const card = doc && number(index) ? 'Chunk #'+index : 'Text'
      const stepLabel = number(step) ? 'Step '+step : 'Weights'
      const grid = line(root,Array.from({length:8},(_,i)=>'M10 '+(10+i*14)+'h420').join(' '),'rule')
      grid.setAttribute('stroke-dasharray','0.1 13.9')
      grid.setAttribute('opacity',.65)

      function paper(g) {
        line(g,'M-30-39H11L31-19V39H-30Z','blue','sky')
        line(g,'M11-39V-19H31','blue','card')
        line(g,'M-18-23H-6M-18-8H17M-18 7H17M-18 22H2')
        animate(box(g,-22,0,46,13,'jade','mint',3),[{transform:'translateY(-16px)'},{transform:'translateY(0)'}])
        line(g,'M-15 7H10','jade')
      }
      function tiles(g,values) {
        const rows = values.length ? values.slice(0,3) : ['','','']
        rows.forEach((value,i)=>{
          const row=group(g,0,(i-(rows.length-1)/2)*32)
          const chip=group(row,0,0)
          box(chip,-46,-13,92,26,i?'blue':'jade',i?'sky':'mint')
          if (value !== '') text(chip,6,value,i?'blue':'jade',17,7)
          else line(chip,'M-22 0h44',i?'blue':'jade')
          animate(chip,[{transform:'translateX(-14px)'},{transform:'translateX(0)'}],i*65)
        })
      }
      function split(g) {
        box(g,-45,-32,90,25)
        box(g,-45,7,90,25,'jade','mint')
        line(g,'M-34-19H-5m9 0h27M-34 19h15m9 0h41','ink')
        const blade = line(g,'M-48 0H48','warm')
        blade.setAttribute('stroke-dasharray','5 7')
        animate(blade,[{strokeDashoffset:'48'},{strokeDashoffset:'0'}])
      }
      function model(g) {
        const layers = [[-39,[-23,23]],[0,[-36,0,36]],[39,[-23,23]]]
        for (const [x,ys] of layers.slice(0,2)) {
          for (const y of ys) for (const ny of layers[x===0?2:1][1]) {
            line(g,'M'+x+' '+y+'l39 '+(ny-y),'line')
          }
        }
        layers.forEach(([x,ys],i)=>ys.forEach(y=>{
          const node = dot(g,x,y,9,i===1?'jade':'blue',i===1?'mint':'sky')
          animate(node,[{fill:color('warm')},{fill:color(i===1?'mint':'sky')}],i*86)
        }))
      }
      function dials(g) {
        for (const [i,x] of [-22,19,-8].entries()) {
          const y=(i-1)*31
          line(g,'M-39 '+y+'h78','line')
          line(g,'M-39 '+y+'H'+x,'jade')
          const knob=dot(g,x,y,9,'jade','mint')
          animate(knob,[{transform:'translateX('+(-x*1.5)+'px)'},{transform:'translateX(0)'}],i*55)
        }
      }
      function data(g) {
        for (const y of [13,-8,-29]) {
          const layer = group(g,0,y)
          line(layer,'M-36 0v18a36 12 0 0 0 72 0V0','blue','sky')
          svg(layer,'ellipse',{rx:36,ry:12,stroke:color('blue'),fill:color('card')})
          dot(layer,22,19,2,'jade','jade')
        }
        animate(line(g,'M-18-30h36','jade'),[{transform:'translateY(-14px)'},{transform:'translateY(0)'}])
      }
      function vector(g) {
        if (!features.length) {
          line(g,'M-19-36h-10v72h10M19-36h10v72H19','jade')
          for (const y of [-20,0,20]) dot(g,0,y,4,'jade','mint')
          return
        }
        line(g,'M-48 0H48','line')
        const w=88/features.length
        features.forEach(({value},i)=>{
          const h=Math.abs(value)*43
          const bar=box(g,-44+w*i,value>0?-h:0,w-2,h,null,value>0?'jade':'warm',2)
          animate(bar,[{transform:'scaleY(.15)'},{transform:'scaleY(1)'}],i*18)
        })
      }
      function compare(g) {
        if (number(score) && !e.missingVector && e.mode!=='keyword') {
          line(g,'M-45 21a45 45 0 0 1 90 0','line')
          const origin=group(g,0,21)
          line(origin,'M0 0h45m-9-6 9 6-9 6')
          const turn=-Math.acos(Math.max(-1,Math.min(1,score)))*180/Math.PI
          const arm=line(origin,'M0 0h32m-9-6 9 6-9 6','jade')
          arm.style.transform='rotate('+turn+'deg)'
          animate(arm,[{transform:'rotate(-90deg)'},{transform:arm.style.transform}])
          dot(origin,0,0,4,'ink','card')
        } else {
          dot(g,-9,-8,28,'blue','sky')
          line(g,'M11 12l25 25').setAttribute('stroke-width',9)
          for (const [x,y] of [[-22,-15],[0,-21],[1,0],[-18,5]]) dot(g,x,y,4,'jade','mint')
          animate(line(g,'M-29-7h40','warm'),[{transform:'translateY(-10px)'},{transform:'translateY(12px)'}])
        }
      }
      function screen(g) {
        box(g,-42,-33,84,57,'blue','sky',8)
        line(g,'M-14 36h28m-14 0V24M-29-16l12 11-12 11M-7 6h27')
        animate(line(g,'M24 0v10','jade'),[{opacity:0},{opacity:1}])
      }
      function reply(g) {
        line(g,'M-47-31H47V21H-10L-29 38V21H-47Z','jade','mint')
        if (token) text(g,2,stop?'STOP':token,'jade',18,7)
        else line(g,'M-30-12H31M-30 3H7','jade')
        animate(g.lastChild,[{opacity:.3},{opacity:1}],110)
      }
      function chances(g) {
        if (!top.length) {
          text(g,18,'?','blue',56)
          return
        }
        top.slice(0,3).forEach(({p},i)=>{
          const y=i*18-35
          box(g,-46,y,92,11,null,'rule')
          const bar=box(g,-46,y,92*p,11,null,i?'blue':'jade')
          animate(bar,[{transform:'translateX(-6px)',opacity:.3},{transform:'translateX(0)',opacity:1}],i*45)
        })
        text(g,39,(top[0].p*100).toFixed(1)+'%','jade',21)
      }
      function measure(g) {
        dot(g,0,0,41,'warm','peach')
        if (number(loss)) text(g,7,loss.toFixed(3),'warm',20)
        else {
          dot(g,0,0,25,'warm','card')
          dot(g,0,0,8,'warm','warm')
        }
      }
      function status(g) {
        const fail=scene==='error'
        dot(g,0,0,37,fail?'warm':'jade',fail?'peach':'mint')
        line(g,fail?'M0-19v22m0 13v1':scene==='clear'?'M-16-16l32 32m0-32-32 32':'M-17 0l12 13 24-27',fail?'warm':'jade').setAttribute('stroke-width',6)
      }
      const pieces = g=>tiles(g,scene==='write' && phase==='preview' ? words.slice(-3) : words)
      const codes = g=>tiles(g,ids.map(id=>'#'+id))
      const matching = number(score)
      const rating = g=>text(g,8,score!==0 && Math.abs(score)<.001 ? (score<0?'>−.001':'<.001') : score.toFixed(3),'jade',24)
      const rows = {
        idle:[paper,'Examples',model,'Model',reply,'Reply'],
        write:[paper,phase==='draft'?'Correction':'Draft',split,'Split',pieces,'Pieces'],
        cut:[paper,card,split,'Split',pieces,number(count)&&number(index)?count+' tokens':'Pieces'],
        encode:doc?[pieces,card,vector,'Vector',data,'Index']:[pieces,'Pieces',codes,'Token IDs',data,'Lookup'],
        file:[paper,'Examples',pieces,'Batch',data,'Memory'],
        search:matching?[pieces,explore?'Pair':card,compare,'Compare',rating,'Score']:[paper,'Query',compare,'Search',data,explore?'Vectors':'Chunks'],
        match:matching?[pieces,explore?'Pair':card,compare,e.mode==='keyword'?'Keywords':'Compare',rating,'Score']:[paper,'Query',compare,'Compare',data,count===0?'No match':'Results'],
        send:[screen,'Browser',paper,'Request',data,'Local app'],
        brew:[pieces,'Input',model,phase==='attention'?'Attention':'Predict',token&&!top.length?reply:chances,top.length?'Top chance':'Next piece'],
        score:[model,'Predict',token?reply:paper,'Target',measure,'Loss'],
        adjust:[model,'Model',dials,'Weights',number(loss)?measure:data,number(loss)?'New loss':stepLabel],
        serve:[model,'Model',chances,'Top chance',reply,stop?'End':'Reply'],
        clear:[screen,'Browser',paper,'Selection',status,'Cleared'],
        error:[paper,'Request',status,'Stopped',screen,'Check input']
      }
      let row=rows[scene] || rows.idle
      if (e.missingVector) row=[paper,card,compare,'Compare',g=>text(g,16,'?','warm',50),'No vector']
      if (phase==='rank' && count===0) row=[paper,'Query',compare,'Keywords',data,'No match']
      if (phase==='server') row=[screen,'Local app',paper,'Request',compare,'Check']
      if (phase==='weights') row=[dials,'Random',model,'Model',data,'Memory']
      if (phase==='read' || phase==='text') row=[paper,'File',screen,'Read',pieces,'Text']
      if (phase==='attach') row=[paper,'Clue',pieces,'Context',screen,'Chat draft']
      if (phase==='lessons') row=[paper,'Chunks',split,'Split',pieces,'Examples']
      if (phase==='indexed' || phase==='toggle') row=[paper,'Chunks',vector,'Vectors',data,scene==='clear'?'Search off':'Index']
      if (action==='attention') row=[pieces,'Context',model,'Attention',compare,'Focus']
      if (action==='test') row=[g=>tiles(g,words.slice(0,1)),'Expected',g=>tiles(g,words.slice(1,2)),'Actual',status,scene==='error'?'Different':'Match']
      if (action==='sort') row=[paper,'Examples',split,'Separate',data,'Sets']
      if (action==='check') row=[paper,'Reply',compare,'Check',status,scene==='error'?'Mismatch':'Match']
      if (action==='practice' && scene==='score') row=[model,'Predict',paper,'Target',measure,'Penalty']
      if (action==='practice' && phase==='batch') row=[paper,'Examples',pieces,'Batch',model,'Model']
      if (scene==='serve' && action!=='chat' && !token && !top.length) row=[data,'Memory',screen,'Local app',status,stepLabel]
      for (let i=0;i<3;i++) {
        const stage=group(root,64+156*i,61)
        row[i*2](stage)
        text(stage,72,row[i*2+1])
        if (i===2) continue
        line(stage,'M56 0H98m-8-7 8 7-8 7','line')
        const pulse=dot(stage,80,0,4,'jade','jade')
        animate(pulse,[{transform:'translateX(-22px)'},{transform:'translateX(12px)'},{transform:'translateX(0)'}],i*150)
      }
    }
    render.pause = () => {
      for (const motion of motions) if (motion.playState === 'running') motion.pause()
    }
    render.resume = () => {
      for (const motion of motions) if (motion.playState === 'paused') motion.play()
    }
    render()
    return render
  }
})()
