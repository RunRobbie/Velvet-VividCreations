import {notify} from '../notifications.js'
import {ready,allowedHosts,fail,json,init} from '../shared.js'

const maxPhoto=4*1024*1024
async function photo(file){
 if(!(file instanceof File)||file.type!=='image/jpeg'||file.size>maxPhoto||file.size<100)return null
 const bytes=new Uint8Array(await file.arrayBuffer())
 if(bytes[0]!==255||bytes[1]!==216||bytes[2]!==255||bytes.at(-2)!==255||bytes.at(-1)!==217)return null
 // The web form re-encodes both images at a maximum edge of 1920.
 // Reject malformed marker lengths and oversized frames before storage.
 let frame=false
 for(let i=2;i<bytes.length-2;){
  if(bytes[i++]!==255)return null
  while(bytes[i]===255)i++
  const marker=bytes[i++],size=bytes[i]*256+bytes[i+1]
  if(!size||size<2||i+size>bytes.length-2)return null
  if([192,193,194].includes(marker)){
   const h=bytes[i+3]*256+bytes[i+4],w=bytes[i+5]*256+bytes[i+6]
   if(frame||size<11||size!==8+3*bytes[i+7]||!h||!w||Math.max(w,h)>1920)return null
   frame=true
  }
  if(marker===218)return frame&&size>=8&&size===6+2*bytes[i+2]&&i+size<bytes.length-2?bytes:null
  i+=size
 }
 return null
}
export async function onRequest({request:r,env,waitUntil}){
 const host=new URL(r.url).hostname
 if(!ready(env)||!allowedHosts.has(host))return fail('Online requests are temporarily unavailable.',503)
 if(r.method==='GET')return json({key:env.TURNSTILE_SITE_KEY,
  returns:r.cf?.country==='US'&&r.headers.get('Sec-GPC')!=='1'&&r.headers.get('DNT')!=='1'&&env.ANALYTICS_DISABLED!=='true'})
 if(r.method!=='POST')return fail('Method unavailable',405)
 if(r.headers.get('origin')!=='https://'+host)return fail('Invalid origin',403)
 const length=Number(r.headers.get('content-length'))
 if(!length||length>2*maxPhoto+32768)return fail('Check image sizes.',413)
 let data
 try{ data=await r.formData() }catch{return fail('Invalid form.')}
 const details={}
 for(const [key,max] of Object.entries({name:90,email:200,phone:30,service:120,history:1200,goals:1200,quiz:1000,look:160})){
  const value=data.get(key)??''
  if(typeof value!=='string'||value.length>max)return fail('Check '+key+'.')
  details[key]=value.trim()
 }
 if(!details.name||!details.service||!details.history||!details.goals||!/^\S+@[^@\s]+\.\S+$/.test(details.email)||
 !/^[0-9 ().+-]+$/.test(details.phone)||!/^\d{7,15}$/.test(details.phone.replace(/\D/g,''))||data.get('consent')!=='yes')return fail('Check all required fields.')
 const token=data.get('cf-turnstile-response')
 if(typeof token!=='string'||!token||token.length>2048)return fail('Please complete verification.',403)
 const check=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:new URLSearchParams({secret:env.TURNSTILE_SECRET_KEY,response:token})}).then(x=>x.json()).catch(()=>null)
 if(!check?.success||check.hostname!==host||check.action!=='consult')return fail('Please retry verification.',403)
 const current=await photo(data.get('current')), extra=data.has('inspiration')?await photo(data.get('inspiration')):null
 if(!current||(data.has('inspiration')&&!extra))return fail('Choose a valid current photo and check your inspiration photo.')
 const id=crypto.randomUUID(),keys=[]
 try{
  await init(env.DB)
  for(const [kind,bytes] of Object.entries({current,inspiration:extra})){
   if(!bytes)continue
   const key='consultations/'+id+'/'+kind
   await env.CLIENT_PHOTOS.put(key,bytes,{httpMetadata:{contentType:'image/jpeg'}})
   keys.push(key)
  }
  await env.DB.prepare('INSERT INTO consultations(id,created,details,inspiration) VALUES(?,?,?,?)').bind(id,new Date().toISOString(),JSON.stringify(details),Number(!!extra)).run()
 }catch{
  if(keys.length)await env.CLIENT_PHOTOS.delete(keys).catch(()=>{})
  return fail('Unable to save your request. Please try again.',503)
 }
 // Once D1 has committed, notification failure must never roll back stored photos.
 try{
  if(waitUntil)waitUntil(notify(env,details.email).catch(()=>console.warn("Notification processing failed")))
 }catch{console.warn("Notification scheduling failed")}
 return json({ok:true},201)
}
