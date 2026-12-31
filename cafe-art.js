(() => {
  const poses = {
    idle:   [157,108,256,109, 0],
    write:  [151,101,241,110,-9],
    cut:    [143, 95,239,111,-8],
    encode: [159, 90,241,111,-7],
    file:   [147, 52,248,106,-5],
    search: [155, 67,241,108,-7],
    match:  [146, 75,239,106,-6],
    send:   [135, 87,249,104,-5],
    brew:   [172,111,271, 83, 7],
    score:  [166,102,227, 70, 8],
    adjust: [171,109,285, 55, 6],
    serve:  [137,108,249,110,-7],
    clear:  [147,114,251,110,-5],
    error:  [157, 75,251, 76, 0]
  }
  const arm = side => `
    <g class="${side}" stroke-linecap="round" stroke-linejoin="round" fill="none">
      <path stroke="#653d38" stroke-width="13"/>
      <path stroke="#f3a571" stroke-width="10.5"/>
      <path stroke="#364446" stroke-width="18"/>
      <path stroke="#fffbdf" stroke-width="15"/>
      <path stroke="#dfbf97" stroke-width="3"/>
    </g>`
  const cup = `
    <path d="M10-12q12-3 8 5-2 4-9 4" fill="none" stroke="#673c30" stroke-width="5"/>
    <path d="M10-12q12-3 8 5-2 4-9 4" fill="none" stroke="#fff7db" stroke-width="2.6"/>
    <path d="M-13-14Q-13-4-6 0H6Q13-4 13-14Z" fill="#fff7db"/>
    <path d="M-11-10q3 7 10 9h-5q-4-2-5-9" fill="#edba81" stroke="none"/>
    <ellipse cy="-14" rx="13" ry="3" fill="#fff7db"/>
    <ellipse cy="-13.5" rx="10" ry="1.9" fill="#974927" stroke="none"/>`
  const card = `
    <path d="M-19-15h38v31l-4-2-4 2-4-2-4 2-4-2-4 2-4-2-4 2-6-2Z" fill="#fffdf1"/>
    <path d="M-13-8H3m-16 7h26m-26 6H6" stroke="#b97949" stroke-width="2.6"/>`
  const artwork = `
    <svg xmlns="http://www.w3.org/2000/svg" class="cafe-art" viewBox="0 0 440 148" aria-hidden="true"
      style="width:100%;height:auto;display:block" stroke="#39383b" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
      <path fill="#f8dfb5" stroke="none" d="M0 0h440v148H0z"/>
      <path fill="#f1c18d" stroke="none" d="M0 0h440v8H0zm0 80h440v58H0z"/>
      <path d="M90 98h350M105 80v18m38 0v18m38-36v18m41 0v18m40-36v18m140-18v18m-19 0v18" stroke="#ffe3ba"/>
      <g stroke="none">
        <path fill="#8f5336" d="M0 0h101v92H0z"/>
        <path fill="#bbe5ec" d="M0 0h95v85H0z"/>
        <circle cx="32" cy="35" r="17" fill="#ffcd62"/>
        <path d="M7 25q2-5 10-5 6-11 16-5 7-1 11 5l13 2zM74 13q7-8 17-2l4 1v3z" fill="#fffbee"/>
        <path d="M0 52q13-9 32 0l10-6q21-14 53 0v15H0" fill="#6ba8a3"/>
        <path d="M0 56h95v29H0z" fill="#348793"/>
        <path d="M47 56q10-9 24-7t24 8z" fill="#205c64"/>
        <path d="M63 52l3-23h7l4 23z" fill="#fff8da"/>
        <path d="M63 30v-2h13v2zm2 5h9l1 5H64zm-2-13 7-6 7 6z" fill="#e05c3e"/>
        <path d="M66 28v-6h7v6M69 52v-6" stroke="#284654" fill="#ffd866"/>
        <path d="M13 70h18m9-7h12m-27-3h8m37 5h14M45 77h25m-64 3h19" stroke="#8fddcf" stroke-width="2"/>
        <path d="M36 66l11-18v18zM49 54l6 12h-6z" fill="#fffadd"/>
        <path d="M32 68h26l-5 4H36z" fill="#e35b37"/>
        <path d="M0 0h95v5H0zM13 0h5v85h-5z" fill="#904b34"/>
        <path d="M0 84h104v8H0z" fill="#c17545"/>
      </g>
      <g transform="translate(109 13)">
        <rect width="60" height="59" rx="4" fill="#be7950"/>
        <rect x="4" y="4" width="52" height="51" rx="2" fill="#295753"/>
        <g transform="rotate(-7 20 25)">
          <path d="M10 15h22v28H10z" fill="#ffeda4"/>
          <path d="M14 22h12m-12 5h9m-9 5h14" stroke="#b77946"/>
          <circle cx="21" cy="15" r="2.6" fill="#ee663e"/>
        </g>
        <g transform="rotate(7 40 32)">
          <path d="M30 18h19v29H30z" fill="#fdf4dc"/>
          <path d="M34 26h10m-10 5h9m-9 5h7" stroke="#619691"/>
          <circle cx="39" cy="18" r="2.5" fill="#44ab9b"/>
        </g>
      </g>
      <path d="M254 0v14m-6 1q6-5 12 0l3 6h-18z" fill="#344a49"/>
      <ellipse cx="254" cy="31" rx="8" ry="9" fill="#ffcf4e"/>
      <path d="M233 30q3-14 21-14t21 14z" fill="#ee673b"/>
      <path d="M242 24q2-4 7-4" fill="none" stroke="#ffc77d" stroke-width="3"/>
      <g transform="translate(389 0)">
        <path d="M0 0h51v66H0z" fill="#995236" stroke="none"/>
        <path d="M0 30h51M0 62h51" stroke="#5c3e2e" stroke-width="7"/>
        <path d="M6 12h15l-1 14H7zm25-3h14v17H31z" fill="#ffa968"/>
        <path d="M7 6h13v6H7zm24-2h14v5H31z" fill="#f9da9d"/>
        <path d="M10 18h7m18-1h6" stroke="#fffadd" stroke-width="4"/>
        <path d="M6 43h16v12l-3 3H9l-3-3zM22 46q9 0 1 8M31 40h15v18H31z" fill="#fff4cc"/>
      </g>
      <g fill="#247761" stroke="#1c584e">
        <path d="M17 99Q14 73 3 57Q-4 82 17 99M20 94Q39 80 33 57Q17 68 20 94M23 101Q48 95 45 78Q26 81 23 101M18 104Q11 85-3 82v9q6 12 21 13"/>
        <path d="M17 94Q9 67 20 46q11 25-3 48" fill="#5bab76"/>
      </g>
      <path d="M4 97h31l-5 23H9z" fill="#d95736"/>
      <rect x="2" y="95" width="35" height="6" rx="2" fill="#ff9965"/>

      <path d="M175 125l1-35q1-18 23-19h17q20 3 21 21l1 33" fill="#fff6db"/>
      <path d="M198 60h17v14q-5 11-17 0z" fill="#e68d5f"/>
      <path d="M188 74h5l4 14h20l4-14h5l-3 18 8 32h-51l10-32z" fill="#127568"/>
      <path d="M195 101h25v13l-12 5-13-5z" fill="#268c78"/>
      <path d="M201 91h11v4h-11z" fill="#f9c260" stroke="none"/>
      <g class="portrait">
        <circle cx="224" cy="22" r="13.5" fill="#502e2b"/>
        <path d="M186 62Q172 46 182 30q7-13 24-13 21 0 25 17 5 14-7 28l-15 2z" fill="#57302d"/>
        <path d="M186 46q-4-5-7 0t6 10l3-1m36-9q4-5 7 0t-7 10" fill="#f0a36f"/>
        <path d="M185 38q1-17 19-17 20 0 20 19v9q0 19-19 20-19-1-20-20z" fill="#ffb986"/>
        <path d="M185 47q-5-18 6-23 13-11 28 0 11 6 5 24l-5-1-2-11q-6-2-10-9-10 13-21 12z" fill="#57302d"/>
        <path d="M181 36q4-18 23-18 17 0 24 14" stroke="#ed5b37" stroke-width="6" fill="none"/>
        <path d="M188 27l-7-13q12-1 15 9 3-12 12-14l-5 13" fill="#ff7341"/>
        <circle cx="223" cy="56" r="2.7" fill="#ffdb66"/>
        <g class="features">
          <path d="M190 44q3-2 6-1m11 0q4-2 7 0M201 49l-2 5h3" fill="none"/>
          <g fill="#392c2e"><ellipse cx="194" cy="49.5" rx="1.3" ry="2.1"/><ellipse cx="211" cy="49.5" rx="1.3" ry="2.1"/></g>
          <path d="M190 55h4m16 0h4" stroke="#ef815f" stroke-width="3"/>
          <path class="mouth" d="M198 59q5 5 10 0" fill="none"/>
        </g>
      </g>
      <path d="M0 115h440v33H0z" fill="#ac5b35" stroke="none"/>
      <path d="M0 115h440v17H0" fill="#efae63"/>
      <path d="M0 134h440" stroke="#ffcf7e" stroke-width="3"/>
      <path d="M0 139h440M17 144h45m126 0h86m67 0h28" stroke="#874230"/>

      <g transform="translate(277 34)">
        <rect x="3" y="17" width="96" height="70" rx="6" fill="#144b4b"/>
        <path d="M16 33h65v47H16z" fill="#346562"/>
        <path d="M85 30v46M94 31v45" stroke="#569585" stroke-width="3"/>
        <path d="M10 0v-9h18v9m0-8q10 0 1 7m8 1v-9h17v9m0-8q10 0 1 7m9 1v-9h17v9m0-8q10 0 1 7" fill="#fff9e5"/>
        <rect x="2" y="-2" width="94" height="7" rx="2" fill="#f1bc6e"/>
        <rect x="-3" y="2" width="106" height="34" rx="8" fill="#157c73"/>
        <path d="M1 9q1-3 6-3h87" stroke="#66b6a0" stroke-width="2" fill="none"/>
        <g transform="translate(11 20)">
          <circle r="10" fill="#f8bb68"/>
          <circle r="7" fill="#884329"/>
          <path class="knob" d="M0-3v-7" stroke="#fff3ba" stroke-width="3"/>
        </g>
        <circle cx="43" cy="19" r="12" fill="#fffcdf"/>
        <path d="M36 18a7 7 0 0 1 14 0" stroke="#ee633e" stroke-width="2" fill="none"/>
        <path class="dial" d="M43 21l-5-6"/>
        <circle cx="43" cy="21" r="1.5"/>
        <path d="M65 16h27m-27 5h27m-27 5h27" stroke="#103e3c" stroke-width="2"/>
        <path d="M29 36h28l-3 11h-6v5H37v-5h-5z" fill="#e2e6ce"/>
        <path d="M34 42L0 49" stroke="#f9d080" stroke-width="5"/>
        <path d="M6 48l-15 3" stroke-width="8"/>
        <path d="M71 36v14l10 11v7" stroke="#eee5ce" stroke-width="4" fill="none"/>
        <rect x="-2" y="80" width="105" height="8" rx="3" fill="#247d73"/>
        <path d="M9 84h81" stroke="#81bca8" stroke-dasharray="3 4"/>
        <g data-for="brew">
          <path class="pour" d="M43 52v14" stroke="#582519" stroke-width="4"/>
          <path d="M44 52v13" stroke="#ec9a54"/>
        </g>
        <g data-for="idle write cut encode file search match send brew adjust clear error" transform="translate(43 79)">${cup}</g>
      </g>
      <path d="M393 92h28v28h-28zM421 98q16-4 10 11l-10 4" fill="#e26537"/>
      <path d="M391 93l-4-5h34v5z" fill="#ffbe79"/>
      <path d="M400 100v13" stroke="#ffa460" stroke-width="3"/>
      <g data-for="adjust brew" class="vapor" stroke="#fff8ce" stroke-width="2.5" fill="none">
        <path d="M399 84q5-4 0-9t2-9M408 85q6-3 0-8t1-11M416 83q5-4 0-10"/>
      </g>
      <g transform="translate(80 114)">
        <ellipse cy="6" rx="33" ry="5" fill="#82432c" stroke="none"/>
        <path d="M-29 0q0-28 29-28T29 0Z" fill="#d7f2ea" fill-opacity=".8"/>
        <circle cy="-29" r="3" fill="#ffbd48"/>
        <path d="M-23-12q3-8 13-10" stroke="white" fill="none" stroke-width="3"/>
        <path d="M-20-1q0-12 12-11 7-7 15-1 10 0 13 12z" fill="#df8545"/>
        <path d="M-9-11l-3 7m7-10-2 8m13-6 3 9" stroke="#ffce70" stroke-width="3"/>
        <rect x="-32" width="64" height="6" rx="3" fill="#65a997"/>
      </g>
      ${arm('left')}${arm('right')}
      <g data-for="write" class="pad" transform="translate(144 117)">
        <path d="M-21-14h39l8 22h-47z" fill="#fff9e7"/>
        <path d="M-15-8h15m-15 5h11m-11 5h21" stroke="#aa633f"/>
      </g>
      <g data-for="cut encode" class="pieces">
        <path d="M117 98h16v21h-16z" fill="#ffedac"/>
        <path d="M137 99h17v21h-17z" fill="#fffdf1"/>
        <path d="M158 97h17v21h-17z" fill="#a0e3cf"/>
        <path d="M121 104h8m-8 6h5m15-5h9m-9 6h5m16-8h8m-8 6h5" stroke="#735444"/>
      </g>
      <g data-for="send" class="incoming">${card}</g>
      <g data-for="serve" class="customer">
        <path d="M0 124l46-9 14-5 18 3 7 8q-3 11-27 8L0 140" fill="#c8774e"/>
        <path d="M0 116l45-6 4 24-49 10" fill="#356da0"/>
        <path d="M34 112l3 23" stroke="#c4e4ef" stroke-width="4"/>
      </g>
      <g data-for="serve" class="outgoing">
        <ellipse cy="2" rx="22" ry="3" fill="#fff3d6"/>
        ${cup}
        <path d="M-5-22q-6-5 0-10t0-8M5-22q-5-4 1-9" stroke="#fffdf1" stroke-width="3" fill="none"/>
      </g>
      <g class="handA">
        <g data-for="file match" transform="translate(-13 -9)">
          ${card}
          <path d="M3 2l5 6L20-7" stroke="#138064" stroke-width="4" fill="none" data-for="match"/>
        </g>
        <g data-for="search">
          <path d="M1 2l-14-17" stroke-width="6"/>
          <circle cx="-17" cy="-21" r="16" fill="#cfeff5" fill-opacity=".7" stroke-width="4"/>
          <path d="M-28-22q2-9 10-10" stroke="white" fill="none" stroke-width="3"/>
        </g>
        <g data-for="cut">
          <path d="M4-2l-16 24-1-6zM2 1l-15-2-4 3z" fill="#f0f3e4"/>
          <path d="M0 0q0-13 8-10t-1 11q13 1 9 8T0 0" fill="#e95829"/>
        </g>
        <path data-for="write" d="M-10 15l2-8L9-15l5 4L-3 12Z" fill="#ffbc2d"/>
        <path data-for="encode" d="M-7 2q-5-12 7-11t5 12v6h6v5h-22V9h6Z" fill="#e46137"/>
        <path data-for="clear" d="M-22 0h39l4 11h-49Z" fill="#fdfadd"/>
        <ellipse rx="6.8" ry="6.1" fill="#ffb986"/>
        <path d="M-5-3q-4-4-6 0L-8 2" fill="#ffb986"/>
      </g>
      <g class="handB">
        <ellipse rx="6.8" ry="6.1" fill="#ffb986"/>
        <path d="M4-3q4-4 6 0L8 2" fill="#ffb986"/>
        <g data-for="score" transform="translate(-15 6) rotate(-12)">${cup}</g>
      </g>
      <g data-for="adjust" stroke="#f3852d" stroke-width="3">
        <path d="M267 45l-6-5m9-2-3-8m-2 24-11 1"/>
      </g>
      <g data-for="error" fill="#bd3d21" stroke="none">
        <path d="M241 22l8-4 5 6-10 15-3-1z"/><circle cx="240" cy="44" r="3"/>
      </g>
    </svg>`

  window.mountCafeArt = host => {
    host.innerHTML = artwork
    const svg = host.querySelector('.cafe-art')
    const get = cls => svg.querySelector('.' + cls)
    const move = (node,x,y,angle=0) => node.setAttribute('transform',`translate(${x} ${y}) rotate(${angle})`)
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const parts = [...svg.querySelectorAll('[data-for]')].map(el=>[el,el.dataset.for.split(' ')])
    const left = get('left'), right = get('right')
    const handA = get('handA'), handB = get('handB')
    const portrait = get('portrait'), features = get('features')
    let frame = null, pending, start, elapsed, pose = poses.idle

    function reach(arm,hand,side,x,y,angle) {
      const sx = side < 0 ? 186 : 226, sy = 84
      const dx = x-sx, dy = y-sy, length = Math.hypot(dx,dy) || 1
      const bend = Math.sqrt(Math.max(0,31**2-(length/2)**2))
      const ex = sx + dx/2 + side*dy*bend/length
      const ey = sy + dy/2 - side*dx*bend/length
      const elbowY = Math.min(111,Math.max(ey,sy+12))
      const elbowX = sx+side*Math.max(12,Math.min(29,side*(ex-sx)))
      const shoulder = `M${sx} ${sy}L${elbowX} ${elbowY}`
      const sleeve = `M${sx} ${sy}l${(elbowX-sx)*.68} ${(elbowY-sy)*.68}`
      const paths = arm.children
      paths[0].setAttribute('d',shoulder + `L${x} ${y}`)
      paths[1].setAttribute('d',paths[0].getAttribute('d'))
      paths[2].setAttribute('d',sleeve)
      paths[3].setAttribute('d',sleeve)
      const cuff = Math.atan2(elbowY-sy,elbowX-sx)
      paths[4].setAttribute('d',`${sleeve}m${4*Math.sin(cuff)} ${-4*Math.cos(cuff)}l${-8*Math.sin(cuff)} ${8*Math.cos(cuff)}`)
      move(hand,x,y,angle)
    }

    function render({scene='idle'}={}) {
      if (!Object.hasOwn(poses,scene)) scene='idle'
      if (frame !== null) cancelAnimationFrame(frame)
      svg.dataset.scene = scene
      for (const [el,states] of parts) el.style.display = states.includes(scene) ? '' : 'none'
      const from = pose, to = poses[scene]
      start = performance.now()
      const quick = ['brew','serve','encode','cut','search'].includes(scene)
      const duration = quick ? 295 : 460
      get('mouth').setAttribute('d',scene==='error' ? 'M198 61q5-6 10 0' : 'M198 59q5 5 10 0')
      function paint(now) {
        elapsed = Math.max(0,now-start)
        const t = reduced.matches ? 1 : Math.min(1,elapsed/duration)
        const mix = 1-Math.pow(1-Math.min(1,t*1.9),3)
        pose = to.map((v,i)=>from[i]+mix*(v-from[i]))
        let [lx,ly,rx,ry,tilt] = pose
        const arc = Math.sin(t*Math.PI), wave = Math.sin(t*2*Math.PI)
        if (scene==='write') {lx += 8*wave; ly -= 2*arc}
        if (scene==='search') {lx += 12*wave; ly -= 8*arc}
        if (scene==='file'||scene==='match') ly -= 9*arc
        if (scene==='clear') lx += 21*wave
        if (scene==='encode'||scene==='cut') ly -= 10*arc
        if (scene==='adjust') {rx -= 5*arc; ry -= 5*wave}
        if (scene==='score') ry -= 7*arc
        if (scene==='brew') ry += 5*arc
        if (scene==='serve') lx += 22*(1-t)
        reach(left,handA,-1,lx,ly,scene==='cut' ? 35*arc : 0)
        reach(right,handB,1,rx,ry,scene==='adjust' ? 52*wave : 0)
        portrait.setAttribute('transform',`rotate(${tilt + 2*wave} 206 70)`)
        move(features,tilt*.34,scene==='idle'||scene==='error' ? 0 : 1)
        get('knob').setAttribute('transform',`rotate(${scene==='adjust' ? 70+80*wave : 0})`)
        get('dial').setAttribute('transform',`rotate(${scene==='brew' ? 90+30*arc : 0} 43 21)`)
        if (scene==='brew'||scene==='adjust') move(get('vapor'),2*wave,-7*arc)
        if (scene==='send') move(get('incoming'),70+53*mix,88-16*arc,10-16*mix)
        if (scene==='serve') {
          move(get('outgoing'),159-77*t,116-16*arc)
          move(get('customer'),-73*(1-mix),0)
        }
        if (scene==='cut'||scene==='encode') move(get('pieces'),-18*(1-mix),-7*arc)
        pending = t<1 ? paint : null
        frame = pending ? requestAnimationFrame(pending) : null
      }
      paint(start)
    }
    render.pause = () => {
      if (frame === null) return
      cancelAnimationFrame(frame)
      frame = null
    }
    render.resume = () => {
      if (frame !== null || !pending) return
      start = performance.now()-elapsed
      frame = requestAnimationFrame(pending)
    }
    render()
    return render
  }
})()
