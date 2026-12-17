// Room coordinates are those of the approved 1199 × 1160 poster.
window.vvMotion = (() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const W = 1199, H = 1160, tau = 2 * Math.PI
  const hues = ['255,164,74','255,42,128']
  const light = (i,a) => "rgba("+hues[i]+","+a+")"
  const clamp = n => Math.max(0, Math.min(1,n))
  const step = (t,a,b) => {const s=clamp((t-a)/(b-a)); return s*s*(3-2*s)}
  const make = (tag,cls) => {
    const e=document.createElement(tag)
    e.className=cls
    e.setAttribute('aria-hidden','true')
    return e
  }
  const posters = {}
  let paused=false, stopIdle, flight, selected, visible=true
  try {paused=localStorage.getItem('vv-pause')==='yes'} catch {}
  const disabled=()=>reduce.matches || paused
  function preload(key,element){
    if(posters[key])return posters[key]
    const url=getComputedStyle(element).backgroundImage.match(/url\(["']?([^"')]+)/)?.[1]
    if(!url)return
    const img=new Image()
    img.decoding='async'
    img.src=url
    posters[key]=img
    return img
  }

  // Small independent locks. Each guide follows a highlight in the poster.
  // A root is pinned. Gravity pulls the free end down as lateral forces decay.
  const guides=[
    [[345,207,281,338,458,332,479,414],[388,210,361,291,548,292,528,425],
     [414,211,413,295,604,293,540,479],[288,218,220,346,295,376,367,407],
     [230,249,174,381,236,393,279,437],[174,330,99,490,302,489,145,622]],
    [[936,221,830,224,925,352,675,334],[916,219,815,237,904,306,703,344],
     [955,246,963,410,725,319,647,438],[976,271,990,406,812,393,778,428],
     [1003,317,1043,410,957,412,883,457],[1042,367,1082,500,967,450,953,556]]
  ]
  function aperture(i,inset=0){
    const x=i?829:365, r=224-inset
    const p=new Path2D()
    p.moveTo(x-r,945); p.lineTo(x-r,430)
    p.ellipse(x,430,r,224-inset,0,Math.PI,tau)
    p.lineTo(x+r,945); p.closePath()
    return p
  }
  function fibers(canvas,i){
    const c=canvas.getContext('2d',{willReadFrequently:true})
    if(!c)return
    const left=i?596:128
    canvas.width=474; canvas.height=450
    c.translate(-left,-197)
    const mask=aperture(i,5)
    let seed=234+i
    const random=()=> (seed=seed*16807%2147483647)/2147483647
    const locks=guides[i].map((curve,k)=>({
      curve,phase:k*1.39+i, strands:Array.from({length:18},()=>[
        (random()-.5)*30, random()*7
      ])
    }))
    return time=>{
      c.clearRect(left,197,474,450)
      const angle=time*tau/12000
      for(const {curve,phase,strands} of locks){
        const [x,y,a,b,d,e,f,g]=curve
        const wave=(lag)=>Math.sin(angle*2+phase-lag)*6+Math.sin(angle*3-lag*1.5+phase)*2
        const sheen=c.createLinearGradient(x,y,f,g)
        const glint=.47+.19*Math.sin(angle+phase)
        sheen.addColorStop(0,light(i,0))
        sheen.addColorStop(glint-.21,light(i,.32))
        sheen.addColorStop(glint,i?'#ffabc9':'#ffdfad')
        sheen.addColorStop(glint+.26,light(i,.4))
        sheen.addColorStop(1,light(i,0))
        // Batch curves by roughness to avoid a gradient draw for every fiber.
        for(let group=0;group<3;group++){
          c.beginPath()
          for(let j=group;j<strands.length;j+=3){
            const [offset,z]=strands[j]
            const twist=Math.cos(phase+angle+z*.06)
            const drift=wave(1+z*.04)
            const sag=4-drift*drift*.055
            c.moveTo(x+offset*.55,y)
            c.bezierCurveTo(a+offset+wave(.2)*.4,b+offset*.53,
              d+offset*twist+wave(.7),e+offset+drift*.65,
              f+offset+drift*1.3,g+offset+sag+wave(1.5))
          }
          const tone=[.16,.66,.96][group]
          c.lineWidth=[1.6,.95,.56][group]
          c.globalAlpha=(.07+.19*tone)*(.84+.16*Math.cos(angle+phase))
          c.strokeStyle=tone<.32?'#200509':sheen
          c.stroke()
        }
      }
      c.globalAlpha=1
      c.globalCompositeOperation='destination-in'
      c.fillStyle='#fff';c.fill(mask)
      c.globalCompositeOperation='source-over'
    }
  }

  function home(room){
    const control=document.createElement('button')
    control.className='motion-switch'
    function label(){
      control.setAttribute('aria-label',paused?'Play decorative motion':'Pause decorative motion')
      control.title=control.getAttribute('aria-label')
      control.innerHTML=paused?'&#9654;':'<i></i><i></i>'
      room.classList.toggle('still',disabled())
    }
    room.append(control)
    control.onclick=()=>{
      paused=!paused
      try {localStorage.setItem('vv-pause',paused?'yes':'no')}catch{}
      label(); refresh()
    }
    const scene=make('div','lights')
    scene.style.width=getComputedStyle(room).backgroundSize.split(' ')[0]
    room.prepend(scene)
    let paints=[],frame,clock=0,previous=0
    function setup(){
      preload('room',room)
      for(const [i,key] of ['velvet','vivid'].entries()){
        const sample=make('div','art '+key)
        sample.hidden=true;room.append(sample);preload(key,sample);sample.remove()
        const layer=make('canvas','lock '+key)
        const reflector=make('div','floor '+key)
        const rail=make('div','rail '+key)
        scene.append(layer,rail,reflector)
        const paint=fibers(layer,i)
        if(paint)paints.push(paint)
      }
    }
    function draw(now){
      if(now-previous>=40){
        clock+=now-previous;previous=now
        paints.forEach(fn=>fn(clock))
      }
      frame=requestAnimationFrame(draw)
    }
    function refresh(){
      cancelAnimationFrame(frame)
      const rest=disabled()||document.hidden||!visible
      scene.classList.toggle('rest',rest)
      if(!rest){
        if(!scene.childElementCount)setup()
        previous=performance.now()-50
        frame=requestAnimationFrame(draw)
      }
    }
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()})
    const size=new ResizeObserver(()=>{scene.style.width=getComputedStyle(room).backgroundSize.split(' ')[0]})
    observer.observe(room);size.observe(room)
    document.addEventListener('visibilitychange',refresh)
    reduce.addEventListener('change',label)
    reduce.addEventListener('change',refresh)
    stopIdle=()=>{
      observer.disconnect();size.disconnect();cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange',refresh)
      reduce.removeEventListener('change',label);reduce.removeEventListener('change',refresh)
      visible=true
    }
    label();refresh()
  }

  // Silhouette masks keep nearer objects on a faster plane than the wall.
  const chair='M212 1026 Q224 948 253 830 L249 811 Q250 795 264 794 L253 736 Q250 699 317 695 Q406 689 459 701 Q492 706 505 778 L620 773 Q657 773 659 816 L662 910 Q661 939 613 937 L358 961 L330 1104 L37 1119 L91 1055 Z'
  const table='M697 850 L716 848 L711 786 L727 774 L693 767 L679 755 L646 761 L653 743 L601 758 L622 728 L597 716 L653 723 L625 702 L679 720 L656 671 L628 642 L689 694 L715 683 L733 692 L757 680 L749 713 L783 696 L776 719 L810 742 L773 741 L790 774 L765 762 L765 800 L778 800 L778 777 L815 777 L815 763 L871 763 L871 847 L909 851 L909 1049 L697 1049 Z'
  function enter(room,key){
    const image=posters[key],roomImage=posters.room
    if(disabled()||!image?.naturalWidth||!roomImage?.naturalWidth)return
    const rect=room.getBoundingClientRect()
    const width=room.querySelector('.lights').getBoundingClientRect().width
    if(!width||rect.top < -10 || rect.bottom>innerHeight+5)return
    const i=Number(key==='vivid'), x=i?829:365
    if(!room.animate)return
    // The near silhouette occludes a dark backing in the same viewBox.
    const silhouette=chair+' '+table
    const back=make('div','back')
    back.style.backgroundImage=getComputedStyle(room).backgroundImage
    back.innerHTML='<svg viewBox="0 0 1199 1160" preserveAspectRatio="none"><ellipse cx="708" cy="746" rx="120" ry="99" fill="#16090c" stroke="none"/><path fill="#16090c" stroke="#16090c" stroke-width="10" d="'+silhouette+'"/></svg>'
    const foreground=make('div','front')
    foreground.innerHTML='<svg viewBox="0 0 1199 1160" preserveAspectRatio="none"><clipPath id="furniture"><path d="'+silhouette+'"/></clipPath><image width="1199" height="1160" clip-path="url(#furniture)"/></svg>'
    foreground.querySelector('image').setAttribute('href',roomImage.src)
    // Each raster is rendered once. Projection matrices are interpolated by
    // the compositor, including on frames where the main thread is busy.
    const film=make('div','passage')
    const wallLayer=make('div','wall')
    const beam=make('div','beam')
    const opening=make('div','opening')
    const texture=make('img','silk')
    texture.src=image.src
    const rim=make('div','rim')
    film.style.setProperty('--tint',hues[i])
    film.style.setProperty('--center',x/W*100+'%')
    for(const plane of [foreground,wallLayer]){
      plane.style.width=width+'px'
      plane.style.left=(rect.width-width)/2+'px'
    }
    const size=Math.max(width/W,rect.height/H)*520
    texture.style.height=size+'px'
    texture.style.width=size*image.naturalWidth/image.naturalHeight+'px'
    texture.style.marginLeft=-parseFloat(texture.style.width)/2+'px'
    texture.style.marginTop=-size/2+'px'
    opening.append(texture,rim)
    wallLayer.append(back,beam,opening)
    film.append(wallLayer,foreground)
    const layer=make('div','journey')
    Object.assign(layer.style,{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px',maskImage:getComputedStyle(room).maskImage})
    const labels=room.cloneNode(false)
    for(const link of room.querySelectorAll("a"))labels.append(link.cloneNode(true))
    labels.inert=true
    layer.append(film,labels)
    const duration=i?1360:1420
    let guard
    function finish(){
      clearTimeout(guard);layer.remove()
      document.body.classList.remove('travel')
      window.removeEventListener('resize',finish)
      document.removeEventListener('visibilitychange',finish)
      reduce.removeEventListener('change',finish)
      flight=null
    }
    flight=finish
    guard=setTimeout(finish,duration+140)
    window.addEventListener('resize',finish)
    document.addEventListener('visibilitychange',finish)
    reduce.addEventListener('change',finish)
    document.body.append(layer)
    document.body.classList.add('travel')
    const path=Array.from({length:61},(_,j)=>{
      const t=j/60,pan=step(t,.08,.62),z=step(t,.075,.78)*.846
      const y=410-54*Math.sin(pan*Math.PI)
      const dx=(W/2-x)*width/W*pan,dy=(H/2-y)*rect.height/H*pan
      const project=s=>'translate3d('+dx*s+'px,'+dy*s+'px,0) scale('+s+')'
      return {t,z,pan,project}
    })
    const move=(element,fn)=>element.animate(path.map(fn),{duration,fill:'both'})
    move(labels,({t})=>({opacity:1-step(t,.03,.21)}))
    move(beam,({t})=>({opacity:step(t,0,.18)}))
    move(wallLayer,({project,z})=>({transform:project(1/(1-z))}))
    move(foreground,({project,z})=>({
      transform:project(1/Math.max(.18,1-z*1.36)),opacity:1-step(z,.57,.65)
    }))
    move(opening,({t})=>({opacity:step(t,.13,.48)}))
    move(texture,({pan,z})=>({
      transform:'translateX('+((i?-1:1)*(1-pan)*width*.035)+'px) scale('+((1-z)/(1-z*.68))+')'
    }))
    move(layer,({t})=>({opacity:1-step(t,.68,1)})).onfinish=finish
  }

  document.addEventListener('click',event=>{
    const arch=event.target.closest('.arch')
    if(!arch||event.button||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
    if(selected||flight){event.preventDefault();return}
    selected=arch.hash
    setTimeout(()=>{selected=null},250)
  },true)
  function before(id){
    flight?.()
    stopIdle?.();stopIdle=null
    const room=$('.room')
    if(room && selected===location.hash && (id==='velvet'||id==='vivid')){
      try{enter(room,id)}catch(error){flight?.();console.warn('Static entry',error)}
    }
    selected=null
    document.body.dataset.page=id
  }
  function after(){
    const room=$('main .room')
    if(room && window.ResizeObserver && window.IntersectionObserver)home(room)
  }
  return {before,after}
})()
