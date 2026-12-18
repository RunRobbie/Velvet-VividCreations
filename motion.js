window.vvMotion=(()=>{
 const reduce=matchMedia('(prefers-reduced-motion:reduce)')
 let pause=reduce.matches,clean=()=>{},cancel=()=>{},pair=[]
 let savedPause=false
 try {savedPause=localStorage.getItem('vv-pause')==='yes'} catch {}
 pause=pause||savedPause
 const make=(tag,cls)=>Object.assign(document.createElement(tag),{className:cls})
 function home(room){
  const lights=make('div','lights'),btn=make('button','motion-switch')
  lights.setAttribute('aria-hidden','true')
  room.prepend(lights);room.append(btn)
  if(!pair.length)pair=['Velvet','Vivid'].map(name=>{
   const panel=make('div','hair-panel '+name.toLowerCase()),poster=new Image(),v=make('video','')
   poster.src=name+'Still.webp';poster.alt=''
   v.loop=true;v.playsInline=true;v.muted=true;v.defaultMuted=true;v.disablePictureInPicture=true
   v.preload='metadata';v.src=name+'-10s.mp4'
   v.onplaying=()=>v.classList.add('played')
   panel.append(poster,v)
   return {panel,v}
  })
  for(const {panel} of pair)lights.append(panel)
  for(const name of ['velvet','vivid'])lights.append(make('div','rail '+name),make('div','floor '+name))
  let on=true,inView=true
  function refresh(){
   if(!on)return
   const stop=pause||document.hidden||!inView
   lights.classList.toggle('rest',stop)
   btn.title=pause?'Play hair animations':'Pause hair animations'
   btn.setAttribute('aria-label',btn.title)
   btn.innerHTML=pause?'▶':'<i></i><i></i>'
   for(const {v} of pair){
    if(stop)v.pause()
    else v.play().catch(e=>{if(on&&e.name==='NotAllowedError'&&!pause){pause=true;refresh()}})
   }
  }
  function align(){lights.style.width=getComputedStyle(room).backgroundSize.split(' ')[0]}
  function pref(){pause=reduce.matches||savedPause;refresh()}
  btn.onclick=()=>{
   savedPause=pause=!pause
   try {localStorage.setItem('vv-pause',pause?'yes':'no')} catch {}
   refresh()
  }
  const io=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting; refresh()})
  const ro=new ResizeObserver(align)
  io.observe(room);ro.observe(room);align()
  document.addEventListener('visibilitychange',refresh)
  reduce.addEventListener('change',pref)
  clean=()=>{on=false;io.disconnect();ro.disconnect();document.removeEventListener('visibilitychange',refresh);reduce.removeEventListener('change',pref);pair.forEach(({v})=>v.pause())}
  refresh()
 }
 function before(id){
  cancel();clean();clean=()=>{}
  const room=document.querySelector('main .room')
  if(room && !reduce.matches&&!pause&&['velvet','vivid'].includes(id)){
   const rect=room.getBoundingClientRect()
   if(rect.top>=-1&&rect.bottom<=innerHeight+1){
    const layer=room
    layer.style.cssText='position:fixed;z-index:6;pointer-events:none;min-height:0;max-width:none;left:'+rect.left+'px;top:'+rect.top+'px;width:'+rect.width+'px;height:'+rect.height+'px;transform-origin:'+(id==='velvet'?'30%':'70%')+' 34%;'
    document.body.append(layer)
    layer.querySelectorAll('.arch,button').forEach(el=>el.animate({opacity:[1,0]},{duration:210,fill:'forwards'}))
    layer.inert=true
    const anim=layer.animate([{transform:'scale(1)',opacity:1},{transform:'scale(1.55)',opacity:1,offset:.58},{transform:'scale(2.2)',opacity:0}],{duration:850,easing:'cubic-bezier(.38,.08,.3,1)',fill:'both'})
    cancel=()=>{layer.remove();cancel=()=>{}}
    anim.onfinish=cancel
   }
  }
  document.body.dataset.page=id
 }
 function after(){const r=document.querySelector('main .room');if(r&&window.ResizeObserver&&window.IntersectionObserver)home(r)}
 return {before,after}
})()
