// This page does not start a studio analytics session.
;(async()=>{
 const button=document.getElementById('opt'),status=document.getElementById('choice')
 const read=key=>{try{return localStorage.getItem(key)}catch{return null}}
 const cookie=name=>document.cookie.split(';').map(v=>v.trim()).find(v=>v.startsWith(name+'='))?.split('=')[1]
 const off=()=>cookie('vv_optout')==='1'||/"mode"\s*:\s*"off"/.test(read('vv:visits'))
 if(navigator.globalPrivacyControl||navigator.doNotTrack==='1'||(cookie('vv_exclude')??read('vv:exclude'))==='1'||off()){
  status.textContent='Studio analytics are off in this browser.'
  return
 }
 const config=await fetch('/api/consult',{referrerPolicy:'no-referrer',credentials:'omit',cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null)
 // Only confirmed US traffic gets the shorter, notice-only view.
 if(config?.returns===true)return
 button.onclick=()=>{
  const domain=/^(www\.)?velvetandvividcreations\.com$/.test(location.hostname)?'; Domain=velvetandvividcreations.com':''
  try{document.cookie='vv_optout=1; Max-Age=31536000; Path=/; Secure; SameSite=Lax'+domain}catch{}
  try{localStorage.setItem('vv:visits',JSON.stringify({mode:'off'}))}catch{}
  try{sessionStorage.removeItem('vv:activity')}catch{}
  button.hidden=off()
  status.textContent=button.hidden?'Studio analytics are off in this browser.':'This browser could not save your choice. Check site storage settings.'
 }
 button.hidden=false
})().catch(()=>{})
