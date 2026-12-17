// Keep the approved poster as the permanent background. All clips are local.
window.vvMotion = (() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const files = {hair:'hair.mp4',velvet:'velvet.mp4',vivid:'vivid.mp4'}
  let paused=false,stopIdle,flight,selected
  try {paused=localStorage.getItem('vv-pause')==='yes'} catch {}
  const disabled=()=>reduce.matches || paused
  const make=(tag,cls)=>{
    const e=document.createElement(tag)
    e.className=cls
    e.setAttribute('aria-hidden','true')
    return e
  }
  const assets=new Map()
  function clip(key){
    if(assets.has(key))return assets.get(key)
    const v=make('video',key==='hair'?'strands':'entry')
    v.muted=true
    v.defaultMuted=true
    v.playsInline=true
    v.loop=key==='hair'
    v.preload='auto'
    v.disablePictureInPicture=true
    v.src=files[key]
    assets.set(key,v)
    return v
  }
  function home(room){
    const control=document.createElement('button')
    control.className='motion-switch'
    const scene=make('div','lights')
    room.prepend(scene)
    room.append(control)
    const align=()=>{scene.style.width=getComputedStyle(room).backgroundSize.split(' ')[0]}
    align()
    for(const name of ['velvet','vivid'])scene.append(make('div','rail '+name),make('div','floor '+name))
    let visible=true,alive=true,loop
    function label(){
      control.title=paused?'Play decorative motion':'Pause decorative motion'
      control.setAttribute('aria-label',control.title)
      control.innerHTML=paused?'&#9654;':'<i></i><i></i>'
      room.classList.toggle('still',disabled())
    }
    function refresh(){
      if(!alive)return
      label()
      const rest=disabled()||document.hidden||!visible
      scene.classList.toggle('rest',rest)
      if(rest){loop?.pause();return}
      if(!loop){
        loop=clip('hair')
        scene.prepend(loop)
        loop.onplaying=()=>loop.classList.add('ready')
        loop.onerror=()=>loop.classList.remove('ready')
        if(!navigator.connection?.saveData){
          clip('velvet');clip('vivid')
        }
      }
      loop.play().catch(()=>loop.classList.remove('ready'))
    }
    control.onclick=()=>{
      paused=!paused
      try{localStorage.setItem('vv-pause',paused?'yes':'no')}catch{}
      refresh()
    }
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()})
    const size=new ResizeObserver(align)
    observer.observe(room);size.observe(room)
    document.addEventListener('visibilitychange',refresh)
    reduce.addEventListener('change',refresh)
    stopIdle=()=>{
      alive=false;observer.disconnect();size.disconnect()
      if(loop){loop.pause();loop.onplaying=loop.onerror=null}
      document.removeEventListener('visibilitychange',refresh)
      reduce.removeEventListener('change',refresh)
    }
    refresh()
  }

  function enter(room,key){
    if(disabled()||!room.animate)return
    const video=clip(key)
    if(video.error)return
    const rect=room.getBoundingClientRect()
    const width=room.querySelector('.lights').getBoundingClientRect().width
    if(!width||rect.top < -10 || rect.bottom>innerHeight+5)return
    const layer=make('div','journey')
    Object.assign(layer.style,{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px',maskImage:getComputedStyle(room).maskImage})
    const film=make('div','passage')
    film.style.backgroundImage=getComputedStyle(room).backgroundImage
    film.style.backgroundSize=width+'px 100%'
    const labels=room.cloneNode(false)
    for(const link of room.querySelectorAll('a'))labels.append(link.cloneNode(true))
    labels.inert=true
    const size=width*1160/1199
    Object.assign(video.style,{width:size+'px',height:rect.height+'px',left:(rect.width-size)/2+'px'})
    film.append(video)
    layer.append(film,labels)
    let guard
    function finish(){
      clearTimeout(guard)
      layer.remove()
      document.body.classList.remove('travel')
      window.removeEventListener('resize',finish)
      document.removeEventListener('visibilitychange',finish)
      reduce.removeEventListener('change',finish)
      video.onended=video.onerror=null
      video.pause()
      video.getAnimations().forEach(a=>a.cancel())
      flight=null
    }
    flight=finish
    window.addEventListener('resize',finish)
    document.addEventListener('visibilitychange',finish)
    reduce.addEventListener('change',finish)
    document.body.append(layer)
    document.body.classList.add('travel')
    guard=setTimeout(finish,1650)
    video.currentTime=0
    video.onerror=finish
    video.onended=finish
    const duration=1450
    video.play().catch(()=>{if(flight===finish)finish()})
    labels.animate([{opacity:1},{opacity:0}],{duration:240,fill:'both'})
    const ratio=size/rect.height
    video.animate([
      {opacity:0,transform:'scale(1,1)'},
      {opacity:1,transform:'scale(1,1)',offset:.11},
      {opacity:1,transform:'scale('+Math.max(1,1/ratio)+','+Math.max(1,ratio)+')'}
    ],{duration,fill:'both'})
    layer.animate([{opacity:1,offset:.7},{opacity:0}],{duration,fill:'both'}).onfinish=finish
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
