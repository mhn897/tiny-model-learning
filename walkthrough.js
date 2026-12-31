(() => {
  "use strict"
  const style = document.createElement("style")
  style.textContent = `
    .walk{container-type:inline-size;min-width:0;display:grid;grid-template-columns:minmax(0,1fr);gap:15px;padding:clamp(12px,2.4vw,24px)}
    .walk-top,.walk-controls{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap}
    .walk-top small{font:13px var(--mono)}
    .walk-top .walk-seek{flex:1 1 120px;min-width:0;margin:0;height:32px}
    @container (max-width:370px){.walk-top .walk-seek{order:1;flex-basis:100%}}
    .walk-body{display:grid;grid-template-columns:minmax(0,1fr);align-items:center;gap:14px}
    .walk svg{display:block;width:100%;max-width:440px;margin:auto;overflow:hidden}
    .walk svg text{font:600 14px var(--mono);letter-spacing:-.03em}
    .walk figcaption{display:grid;color:var(--muted);font-size:15px}
    .walk figcaption p{grid-area:1/1}
    .walk figcaption strong{display:block;font-size:17px;color:var(--ink);margin-bottom:4px;line-height:1.3}
    .walk-controls{justify-content:flex-start;border-top:1px solid var(--rule);padding-top:12px}
    .walk-controls button{padding:7px 10px;font-size:14px;min-width:44px}
    .walk-controls .walk-play{background:var(--blue);color:var(--card);border-color:var(--blue);min-width:82px}
    .walk-controls .walk-play:hover{background:var(--ink)}
    .walk-controls .walk-replay{margin-left:auto;font-size:20px;line-height:1}
    @container (min-width:580px){.walk-body{grid-template-columns:minmax(0,1.55fr) minmax(0,1fr);gap:22px}}
    @container (max-width:290px){.walk-controls button{padding-inline:6px}.walk-controls .walk-play{min-width:72px}}
    @media(prefers-reduced-motion:no-preference){
      .walk svg *{transition:transform .65s ease-in-out,opacity .4s,fill .4s,width .7s,stroke-dashoffset .75s}
      .walk:has(.walk-seek:focus) svg *,.walk.held svg *{transition:none}
    }
  `
  document.head.append(style)

  const color = name => "var(--" + name + ")"
  function shape(parent, tag, attrs = {}) {
    const el = document.createElementNS("http://www.w3.org/2000/svg",tag)
    for (const [key,value] of Object.entries(attrs)) el.setAttribute(key,value)
    parent.append(el)
    return el
  }
  const group = parent => shape(parent,"g")
  const box = (parent,x,y,width,height,fill,rx=6) => shape(parent,"rect",{x,y,width,height,rx,fill:color(fill)})
  const line = (parent,d) => shape(parent,"path",{d,fill:"none",stroke:color("line"),"stroke-width":1.5})
  function label(parent,x,y,value,fill="ink",anchor="middle") {
    const el = shape(parent,"text",{x,y,fill:color(fill),"text-anchor":anchor})
    el.textContent = value
    return el
  }
  function move(el,x,y,visible=true) {
    el.style.transform = "translate(" + x + "px," + y + "px)"
    el.style.opacity = visible ? 1 : 0
  }

  let stopActive
  const cue = (scene,cafeTitle,extra={}) => ({scene,cafeTitle,...extra})
  function lesson(section, build, data) {
    const root = document.createElement("figure")
    root.className = "walk"
    const title = document.querySelector("#"+section+" h2").textContent
    root.setAttribute("aria-label", title + " Animation")
    root.innerHTML = `
      <div class="walk-top">
        <span class="tag">Under the hood</span>
        <input class="walk-seek" type="range" min="1" step="1" value="1" hidden>
        <small></small>
      </div>
      <div class="walk-body">
        <svg viewBox="0 0 320 146" aria-hidden="true"></svg>
        <figcaption aria-live="polite" aria-atomic="true">Loading the local example…</figcaption>
      </div>
      <div class="walk-controls" hidden>
        <button type="button" class="walk-play">▶ Play</button>
        <button type="button" aria-label="Back one step">Back</button>
        <button type="button" aria-label="Next step">Next</button>
        <button type="button" class="walk-replay" aria-label="Replay from the start" title="Replay from the start">↻</button>
      </div>`
    document.querySelector("#"+section+" > p:not(.tag)").after(root)
    const svg = root.querySelector("svg")
    const caption = root.querySelector("figcaption")
    const counter = root.querySelector("small")
    const seek = root.querySelector(".walk-seek")
    seek.setAttribute("aria-label", title + " · lesson step")
    const controls = root.querySelector(".walk-controls")
    const [play,back,next,replay] = controls.querySelectorAll("button")
    Promise.resolve(data).then(result => {
      const {frames,cues,draw,delay=3900} = build(svg,result)
      const paragraphs = frames.map(([heading,body]) => {
        const p = document.createElement("p")
        const title = document.createElement("strong")
        title.textContent = heading
        p.append(title,body)
        return p
      })
      caption.replaceChildren(...paragraphs)
      seek.max = frames.length
      seek.hidden = false
      controls.hidden = false
      let current = 0, latest = 0, timer
      const last = frames.length - 1
      function stop() {
        clearTimeout(timer)
        timer = undefined
        play.textContent = current === last ? "↻ Replay" : "▶ Play"
        replay.hidden = current === last
      }
      function display(index) {
        current = Math.max(0,Math.min(index,last))
        stop()
        counter.textContent = "Step " + (current+1) + " of " + frames.length
        seek.value = current+1
        seek.setAttribute("aria-valuetext", counter.textContent + " · " + frames[current][0])
        back.disabled = current === 0
        next.disabled = current === last
        paragraphs.forEach((p,i) => { p.style.visibility = i === current ? "visible" : "hidden" })
        draw(current)
      }
      function show(index,playing=false,follow=false) {
        if (!follow) stopActive?.()
        display(index)
        latest = current
        window.guideBeat?.(section,{group:"Lesson · "+(current+1)+" / "+frames.length,
          diagram:{type:"lesson",section,index:current},scrub:!follow,labTitle:frames[current][0],...cues[current]},follow)
        if (playing && current < last) {
          play.textContent = "Ⅱ Pause"
          timer = setTimeout(() => show(current+1,true,true),delay)
        }
      }
      function start(index) {
        show(index,true)
        stopActive = stop
      }
      play.onclick = () => timer ? stop() : start(current === last ? 0 : current+1)
      seek.oninput = () => show(seek.valueAsNumber-1)
      back.onclick = () => show(current-1)
      next.onclick = () => show(current+1)
      replay.onclick = () => start(0)
      controls.onkeydown = event => {
        const steps = {ArrowLeft:current-1,ArrowRight:current+1,Home:0,End:last}
        if (!Object.hasOwn(steps,event.key)) return
        event.preventDefault()
        show(steps[event.key])
      }
      window.addEventListener("workshop-selection",({detail:{frame,mode}}) => {
        const held = mode !== "live"
        const d = frame.diagram
        root.classList.toggle("held",held)
        if (held) stop()
        for (const button of [play,replay]) {
          button.disabled = held
          button.title = held ? "Choose Live to play the lesson" : button === replay ? "Replay from the start" : ""
        }
        const index = d?.type === "lesson" && d.section === section ? d.index : latest
        if (index !== current) display(index)
      })
      show(0,false,true)
    }).catch(() => {
      window.guideBeat?.(section,cue("error","Pause the order",{action:"request",labTitle:"Local run unavailable"}),true)
      svg.remove()
      caption.textContent = "This animation needs the local run. Check the lab server and reload the page."
    })
  }

  function split(svg,report) {
    const sizes = [report.train_examples,report.val_examples,report.test_examples]
    const total = sizes.reduce((a,b) => a+b)
    const bins = ["Train","Validate","Test"]
    const colors = ["blue","jade","warm"]
    const dots = []
    const count = label(svg,160,15,"")
    bins.forEach((name,i) => {
      const x = 54 + 106*i
      box(svg,x-49,62,98,81,["sky","mint","peach"][i])
      label(svg,x,118,name,colors[i])
      label(svg,x,136,sizes[i],colors[i])
      for (let j=0;j<Math.round(30*sizes[i]/total);j++) {
        dots.push({i,x:x-35+14*(j%6),y:97-9*Math.floor(j/6),
          el:box(svg,-5,-3,10,6,colors[i],2)})
      }
    })
    return {
      cues:["Shuffle the order slips","File the practice orders","Save some for a quiz","Seal the final orders"]
        .map((title,i)=>cue("file",title,{action:"sort",count:i ? sizes[i-1] : total,total})),
      frames:[
        ["Shuffle the examples",total+" cards each have a question and the right answer. Each mark stands for part of this deck."],
        ["Set aside practice material",sizes[0]+" practice cards teach the model. Their answers guide changes to the dials, or weights."],
        ["Keep a progress check",sizes[1]+" quiz cards check progress on other combinations. This is validation. It leaves the dials alone."],
        ["Reserve the final exam",sizes[2]+" test cards stay sealed. In lesson 4 we’ll open one with a sign that says 3 pm."]
      ],
      draw(step) {
        count.textContent = total-sizes.slice(0,step).reduce((a,b) => a+b,0) + " left to sort"
        dots.forEach(({i,x,y,el},j) => {
          const k = j*7 % dots.length
          move(el,i<step ? x : 34+28*(k%10),i<step ? y : 26+11*Math.floor(k/10))
        })
      }
    }
  }

  function network(svg,trace) {
    const index = trace.tokens.length-1
    const token = trace.embeddings[index], position = trace.positions[index]
    const table = group(svg)
    label(table,160,17,"First 3 of "+token.length+" values · rounded","muted")
    const rows = [token,position,token.map((v,i) => v+position[i])].map((values,i) => {
      const row = group(table)
      box(row,3,0,314,31,["sky","mint","peach"][i])
      label(row,10,21,["“at”","+ place","≈ sum"][i],"ink","start")
      values.slice(0,3).forEach((v,j) => label(row,111+81*j,21,v.toFixed(3),["blue","jade","warm"][i]))
      return row
    })
    const attention = group(svg)
    const words = ["8","pm","…","closes","at"]
    words.forEach((word,i) => {
      const x = 32+i*64
      line(attention,`M${x} 36 Q${x} 76 226 86`)
      box(attention,x-30,3,60,33,i===4 ? "mint" : "sky")
      label(attention,x,24,word,i===4 ? "jade" : "blue")
    })
    box(attention,134,74,180,34,"mint")
    label(attention,224,96,"Context for “at”","jade")
    label(attention,160,134,"Attention + MLP · twice","muted")
    const scores = group(svg)
    label(scores,160,17,"Next after “the cafe closes at”","muted")
    const bars = trace.top.slice(0,3).map(({token,p},i) => {
      const y = 30+40*i
      label(scores,74,y+18,token,"ink","end")
      box(scores,85,y+5,153,14,"sky")
      label(scores,315,y+18,p<.001 ? "<0.1%" : p>.999 ? ">99.9%" : (p*100).toFixed(1)+"%","blue","end")
      return box(scores,85,y+5,153*p,14,"blue")
    })
    return {
      cues:[
        cue("encode","Look up the menu code",{kind:"replay",words:[trace.tokens[index]],ids:[trace.ids[index]]}),
        cue("write","Mark its place on the slip",{words:trace.tokens.slice(-3)}),
        cue("encode","Pair the item with its place",{kind:"replay",words:[trace.tokens[index]],ids:[trace.ids[index]],component:token[0],offset:position[0]}),
        cue("search","Scan earlier clues",{action:"attention",words:words.slice(0,2)}),
        cue("brew","Try the saved recipe",{kind:"replay",words:trace.tokens.slice(-3),top:trace.top,target:"8",probability:trace.target_p})
      ],
      frames:[
        ["Look up “at”","The sign says 8 pm. After “the cafe closes at”, ID "+trace.ids[index]+" works like a menu number. It picks the row of numbers for “at”."],
        ["Locate the word","Where is “at” on the slip? Position "+index+", counting from zero, has its own row of numbers to preserve word order."],
        ["Add the two rows","Imagine writing both the item and its place in line. The model combines the token and position rows by adding matching entries."],
        ["Mix in earlier words","Like highlighting clues on the slip, attention gives some pieces more weight. In each of two blocks a small network (MLP) processes the mix."],
        ["Score the next token","Which guess gets the biggest share of raffle tickets? Softmax turns the last position’s scores into probabilities. This checkpoint favors “"+trace.top[0].token+"”."]
      ],
      draw(step) {
        move(table,step<3 ? 0 : -320,0,step<3)
        rows.forEach((row,i) => move(row,0,29+40*(step>=i ? i : 0),step>=i))
        move(attention,(3-Math.max(2,step))*320,0,step===3)
        move(scores,0,step===4 ? 0 : 146,step===4)
        bars.forEach((bar,i) => { bar.style.width = (step===4 ? 153*trace.top[i].p : 0)+"px" })
      }
    }
  }

  function train(svg,{history,batch}) {
    const best = history.reduce((a,b) => a.val_loss < b.val_loss ? a : b)
    const snapshots = history.filter((row,i) => i && (i===1 || row===best || i===history.length-1))
    const readings = (row,prior) => ({step:row.step,loss:row.train_loss,validationLoss:row.val_loss,
      priorLoss:prior?.train_loss,priorValidationLoss:prior?.val_loss})
    const max = Math.max(...history.flatMap(row => [row.train_loss,row.val_loss]))
    const points = [[49,29],[146,29],[146,115],[49,115]]
    line(svg,"M82 29H121M146 47V97M112 115H79M49 97V47")
    label(svg,98,34,"→")
    label(svg,146,77,"↓")
    label(svg,98,120,"←")
    label(svg,49,77,"↑")
    const cursor = box(svg,-42,-20,84,40,"sky",10)
    points.forEach(([x,y],i) => label(svg,x,y+5,["Predict","Loss","Gradient","Adjust"][i],"blue"))
    const step = label(svg,263,20,"")
    const meters = ["Train","Validate"].map((name,i) => {
      const y = 43+i*54
      label(svg,211,y,name,"muted","start")
      box(svg,211,y+8,103,9,"rule")
      const bar = box(svg,211,y+8,103,9,i ? "jade" : "blue")
      const value = label(svg,211,y+35,"",i ? "jade" : "blue","start")
      return n => {
        bar.style.width = 103*n/max+"px"
        value.textContent = n.toFixed(4)
      }
    })
    return {
      cues:[
        cue("brew","Try the current recipe",readings(history[0])),
        cue("score","Taste and check for errors",readings(history[0])),
        cue("score","Trace what changed the taste",readings(history[0])),
        cue("adjust","Turn the dials",readings(history[0])),
        ...snapshots.map((row,i)=>cue("score","Check the new recipe",{kind:"replay",...readings(row,snapshots[i-1] || history[0])}))
      ],
      frames:[
        ["Predict from a batch","Start with random dial settings. Practice the next token at many spots on each of "+batch+" cards. The bars show average penalties for the full piles."],
        ["Measure the errors","If the right answer got very few tickets, the penalty is steep. Loss averages the penalties across real tokens, skipping padding."],
        ["Work backward","What would a tiny turn do? Backpropagation works backward to calculate the effect of each dial on loss. The result is the gradient."],
        ["Make one update","AdamW turns the dials using the current gradient and past gradients. The meters keep the last readings until the next measurement."],
        ...snapshots.map(row => ["After "+row.step+" updates",
          "Practice (training) loss is "+row.train_loss.toFixed(4)+". Quiz (validation) loss is "+row.val_loss.toFixed(4)+". "+
          (row===best ? "This is the lowest validation loss recorded in this run." :
            row.step > best.step ? "Validation loss was lower at step "+best.step+"." : "The validation examples only measure progress.")])
      ],
      draw(i) {
        const row = snapshots[i-4] || history[0]
        move(cursor,...points[i%4],i<4)
        step.textContent = "Step "+row.step
        meters[0](row.train_loss)
        meters[1](row.val_loss)
      }
    }
  }

  const prompt = "sign says 3 pm . what time do you close ?"
  function grade(svg,{steps}) {
    const target = "the cafe closes at 3 pm . <eos>".split(" ")
    const n = Math.max(steps.length,target.length)
    const frames = [["Read the held-out sign","“"+prompt+"” Keep the answer key face down. Let the trained model write the whole reply."]]
    const cues = [cue("write","Copy the order",{action:"prompt",words:prompt.split(" ")})]
    const strip = group(svg)
    const cards = []
    let mismatch = ""
    for (let i=0;i<n;i++) {
      const expected = target[i], actual = steps[i]?.token
      const match = expected === actual
      cues.push(cue(match?"match":"error",match?"This item matches":"This item differs",
        {kind:"replay",words:[expected || "—",actual || "—"],index:i+1,token:actual,top:steps[i]?.top}))
      const x = 160+106*i
      const card = group(strip)
      box(card,x-50,22,100,34,"sky")
      label(card,x,44,expected || "—","blue")
      const answer = group(card)
      cards.push({card,answer})
      label(answer,x,77,match ? "✓" : "×",match ? "jade" : "warm")
      box(answer,x-50,90,100,34,match ? "mint" : "peach")
      label(answer,x,112,actual || "—",match ? "jade" : "warm")
      if (!match && !mismatch) mismatch = "Token "+(i+1)+" needed "+(expected || "no more text")+" and got "+(actual || "no token")+"."
      frames.push(["Token "+(i+1)+(match ? " matches" : " differs"),
        "Expected “"+(expected || "—")+"”. The model produced “"+(actual || "—")+"”. "+
        (match ? mismatch || "Every token so far agrees." : "This reply cannot earn a point.")])
    }
    label(svg,160,14,"Expected","blue")
    label(svg,160,142,"Model reply","ink")
    const focus = box(svg,108,20,104,106,"card",8)
    focus.setAttribute("fill","none")
    focus.setAttribute("stroke",color("ink"))
    const sign = group(svg)
    box(sign,50,34,220,76,"sky")
    label(sign,160,62,"sign says 3 pm","blue")
    label(sign,160,90,"what time do you close?","ink")
    frames.push([mismatch ? "No credit for this reply" : "One exact answer",mismatch ?
      mismatch+" Even one wrong item fails the order." :
      "All "+n+" tokens matched, including the <eos> stop signal. This adds one correct answer to the test score."])
    cues.push(cue(mismatch?"error":"match",mismatch?"Send the order back":"Approve the whole order",{kind:"replay",action:"check"}))
    return {
      frames,cues,delay:2100,
      draw(step) {
        const index = Math.min(step,n)-1
        move(sign,0,step ? -146 : 0,!step)
        move(strip,-106*index,0,step>0)
        move(focus,0,0,step>0)
        cards.forEach(({card,answer},i) => {
          move(card,0,0,i<=index+1)
          move(answer,0,i>index ? 18 : 0,i<=index)
        })
      }
    }
  }

  function serve(svg) {
    const stations = ["Browser","Server","Model"]
    const letters = ["POST","IDs","Scores","Loop","JSON"]
    line(svg,"M52 43H268M52 110H268")
    stations.forEach((name,i) => {
      const x = 52+i*108
      box(svg,x-45,52,90,49,i===2 ? "mint" : "sky")
      label(svg,x,82,name,i===2 ? "jade" : "blue")
      line(svg,`M${x} 36V52M${x} 101V120`)
    })
    const packet = group(svg)
    box(packet,-38,-16,76,32,"blue",8)
    const contents = label(packet,0,5,"","card")
    const loop = line(svg,"M302 47C331 45 318 118 292 113L300 106M292 113L302 121")
    const positions = [[52,24],[160,24],[268,24],[268,122],[52,122]]
    return {
      cues:[
        cue("send","Pass the order to the kitchen"),
        cue("encode","Enter the menu codes"),
        cue("brew","Use the saved recipe"),
        cue("write","Add one item and repeat"),
        cue("serve","Hand over the receipt",{action:"chat"})
      ],
      frames:[
        ["Send a local request","Your slip carries the prompt, checkpoint and temperature to /api/generate. This counter is on your Mac at 127.0.0.1 (loopback)."],
        ["Validate and encode","The Python server checks the order. Like entering menu codes, the tokenizer looks up IDs and adds start and answer markers."],
        ["Read the final position","The model uses the saved recipe (weights) to process the IDs. The server converts the final scores into next-token probabilities."],
        ["Append and run again","At zero temperature the favorite always wins. Add its ID to the slip and repeat until the stop signal or 24 tokens."],
        ["Return one JSON response","One receipt comes back with the text and prediction steps. The browser shows the reply and three leading guesses per step."]
      ],
      draw(step) {
        move(packet,...positions[step])
        contents.textContent = letters[step]
        move(loop,0,0,step===3)
      }
    }
  }

  function check(svg) {
    label(svg,160,16,"Illustration · two possible replies","muted")
    box(svg,95,28,130,33,"sky")
    label(svg,160,49,"Blue · 2 of 3","blue")
    line(svg,"M160 61V69H80V78M160 69H240V78")
    const replies = ["2 of 5","2 of 3"].map((count,i) => {
      const x = 80+i*160
      const reply = group(svg)
      const card = box(reply,x-68,77,136,32,"paper")
      label(reply,x,98,"Blue · "+count)
      const verdict = group(svg)
      label(verdict,x,134,i ? "✓ Both match" : "× Wrong total",i ? "jade" : "warm")
      return {reply,card,verdict}
    })
    return {
      cues:[
        cue("write","Count the tickets"),
        cue("brew","Read both replies"),
        cue("error","Spot the extra tickets",{action:"check"}),
        cue("match","Match the tally",{action:"check"})
      ],
      frames:[
        ["Count the tickets","The café has three tickets in the jar. Two are blue, so blue received 2 of 3 votes."],
        ["Compare two possible replies","Both replies give blue two votes. Look at the total in each reply. Can both be right?"],
        ["Find the wrong total","The first reply says 2 of 5. That adds two tickets that were never in the jar."],
        ["Check both counts","The second reply says 2 of 3. The color, number of blue tickets and total all match the original tally."]
      ],
      draw(step) {
        replies.forEach(({reply,card,verdict},i) => {
          const checked = step>=i+2
          move(reply,step ? 0 : i ? -80 : 80,step ? 0 : -49,step>0)
          card.style.fill = color(checked ? i ? "mint" : "peach" : "paper")
          move(verdict,0,checked ? 0 : -28,checked)
        })
      }
    }
  }

  savedReport.then(report => {
    lesson("data",split,report || {train_examples:408,val_examples:51,test_examples:51})
    if (report) {
      lesson("network",network,api("trace",{hour:8,stage:"trained"},AbortSignal.timeout(30000)))
      lesson("train",train,report)
      lesson("test",grade,api("generate",{prompt,stage:"trained",temperature:0},AbortSignal.timeout(30000)))
    } else {
      for (const [section,scene,title] of [
        ["network","encode","Look up the recipe"],
        ["train","adjust","Adjust the grinder"],
        ["test","score","Check a fresh order"]
      ]) {
        window.guideBeat?.(section,cue(scene,title,{labTitle:document.querySelector("#"+section+" h2").textContent}),true)
      }
    }
  })
  lesson("host",serve)
  lesson("apply",check)
})()
