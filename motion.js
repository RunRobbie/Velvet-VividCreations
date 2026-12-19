window.vvMotion=(()=>{
 const reduce=matchMedia('(prefers-reduced-motion:reduce)')
 let clean=()=>{},cancel=()=>{},pair=[]
 const make=(tag,cls)=>Object.assign(document.createElement(tag),{className:cls})
 function home(room){
  const lights=make('div','lights')
  lights.setAttribute('aria-hidden','true')
  room.prepend(lights)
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
   const stop=reduce.matches||document.hidden||!inView
   lights.classList.toggle('rest',stop)
   for(const {v} of pair){
    if(stop)v.pause()
    else if(v.paused)v.play().catch(()=>{})
   }
  }
  function align(){lights.style.width=getComputedStyle(room).backgroundSize.split(' ')[0]}
  const io=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting; refresh()})
  const ro=new ResizeObserver(align)
  io.observe(room);ro.observe(room);align()
  document.addEventListener('visibilitychange',refresh)
  reduce.addEventListener('change',refresh)
  document.addEventListener('pointerdown',refresh)
  clean=()=>{on=false;document.removeEventListener('pointerdown',refresh);io.disconnect();ro.disconnect();document.removeEventListener('visibilitychange',refresh);reduce.removeEventListener('change',refresh);pair.forEach(({v})=>v.pause())}
  refresh()
 }
 // Keep the original room playing over the incoming page. A separate fade
 // lets the camera follow one continuous curve without a mid-zoom speed jump.
 function enter(room,id){
  const main=room.parentElement
  const rect=room.getBoundingClientRect()
  const arch=room.querySelector('.arch.'+id)
  if(!arch||!rect.width||!rect.height||rect.bottom<=0||rect.top>=innerHeight)return false
  const target=arch.getBoundingClientRect()
  const left=main.getBoundingClientRect().left
  const style=getComputedStyle(main)
  const bottom=parseFloat(style.paddingBottom)||0
  const stage=make('div','collection-entry')
  stage.setAttribute('aria-hidden','true')
  Object.assign(stage.style,{
   position:'fixed',zIndex:'6',overflow:'hidden',pointerEvents:'auto',
   top:'0',right:'0',left:left+'px',bottom:bottom+'px',background:style.background
  })
  const x=target.left+target.width/2-rect.left
  const y=target.top+target.height/2-rect.top
  const dx=(rect.width/2-x)*.72
  const dy=(rect.height/2-y)*.55
  const finishHome=clean
  clean=()=>{}
  let done=false
  function finish(){
   if(done)return
   done=true
   reduce.removeEventListener('change',finish)
   document.removeEventListener('visibilitychange',finish)
   window.removeEventListener('orientationchange',finish)
   finishHome()
   stage.remove()
   cancel=()=>{}
  }
  cancel=finish
  try{
   document.body.append(stage)
   room.inert=true
   Object.assign(room.style,{
    position:'absolute',left:(rect.left-left)+'px',top:rect.top+'px',
    width:rect.width+'px',height:rect.height+'px',minHeight:'0',maxWidth:'none',
    transformOrigin:x+'px '+y+'px',pointerEvents:'none'
   })
   if(stage.moveBefore)stage.moveBefore(room,null)
   else stage.append(room)
   const duration=2200
   const ease='cubic-bezier(.4,0,.26,1)'
   room.querySelectorAll('.arch').forEach(el=>el.animate(
    [{opacity:1},{opacity:0}],{duration:600,easing:'ease-in-out',fill:'forwards'}
   ))
   room.animate([
    {transform:'translate3d(0,0,0) scale(1)'},
    {transform:'translate3d('+dx+'px,'+dy+'px,0) scale(1.85)'}
   ],{duration,easing:ease,fill:'both'})
   const fade=stage.animate([{opacity:1},{opacity:0}],
    {delay:950,duration:duration-950,easing:'ease-in-out',fill:'both'})
   fade.onfinish=fade.oncancel=finish
   reduce.addEventListener('change',finish)
   document.addEventListener('visibilitychange',finish)
   window.addEventListener('orientationchange',finish)
  }catch{finish()}
  return true
 }
 function before(id){
  cancel()
  const room=document.querySelector('main .room')
  const entering=room&&!reduce.matches&&room.animate&&['velvet','vivid'].includes(id)&&enter(room,id)
  if(!entering){clean();clean=()=>{}}
  document.body.dataset.page=id
 }
 function after(){const r=document.querySelector('main .room');if(r&&window.ResizeObserver&&window.IntersectionObserver)home(r)}
 return {before,after}
})()
