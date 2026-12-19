import {allowedHosts,headers,init,fail,json} from '../shared.js'
const decode=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))
const parse=s=>JSON.parse(new TextDecoder().decode(decode(s)))
async function authorized(r,env){
 const jwt=r.headers.get('Cf-Access-Jwt-Assertion')
 if(!jwt||!env.INBOX_EMAIL||!env.ACCESS_AUD||!/^[a-z0-9-]+$/.test(env.ACCESS_TEAM||''))return false
 const parts=jwt.split('.')
 if(parts.length!==3)return false
 const [head,body,sig]=parts, {kid,alg}=parse(head),claims=parse(body)
 const issuer='https://'+env.ACCESS_TEAM+'.cloudflareaccess.com', now=Date.now()/1000
 if(alg!=='RS256'||claims.iss!==issuer||!Array.isArray(claims.aud)||!claims.aud.includes(env.ACCESS_AUD)||
 !(claims.exp>now)||claims.nbf>now||!claims.email||
 ![env.INBOX_EMAIL,env.INBOX_EMAIL_2].some(email=>email && email.trim().toLowerCase()===claims.email.toLowerCase()))return false
 const {keys}=await fetch(issuer+'/cdn-cgi/access/certs',{cf:{cacheTtl:300,cacheEverything:true}}).then(x=>x.json())
 const key=await crypto.subtle.importKey('jwk',keys.find(k=>k.kid===kid),{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify'])
 return crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,decode(sig),new TextEncoder().encode(head+'.'+body))
}
export async function onRequest({request:r,env}){
 const url=new URL(r.url)
 if(!allowedHosts.has(url.hostname)||!await authorized(r,env).catch(()=>false))return fail('Access denied',403)
 const path=url.pathname.replace(/^\/inbox\/?/,'')
 if(!path&&r.method==='GET')return new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Consultations · Velvet &amp; Vivid</title><link rel="stylesheet" href="/consult.css"><body class="desk"><main><header>Velvet &amp; Vivid Creations · Private <a href="/cdn-cgi/access/logout">Sign out</a></header><h1>Consultation inbox</h1><div id="filters"></div><p role="status"></p><section></section><button id="more" hidden>Load older requests</button></main><script src="/inbox.js"></script></body></html>`,{headers:{...headers,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'self'; frame-ancestors 'none'; base-uri 'none'; object-src 'none'"}})
 if(path==='requests'&&r.method==='GET'){
  await init(env.DB)
  const status=url.searchParams.get('status')||''
  const offset=Math.max(0,parseInt(url.searchParams.get('offset'))||0)
  const {results}=await env.DB.prepare("SELECT * FROM consultations WHERE (?='' OR status=?) ORDER BY created DESC,id LIMIT 21 OFFSET ?").bind(status,status,offset).all()
  return json({rows:results.slice(0,20),more:results.length>20})
 }
 const match=/^([0-9a-f-]{36})\/(current|inspiration|status|delete)$/.exec(path)
 if(!match)return fail('Not found',404)
 const [,id,action]=match
 if(['current','inspiration'].includes(action)&&r.method==='GET'){
  const file=await env.CLIENT_PHOTOS.get('consultations/'+id+'/'+action)
  return file?new Response(file.body,{headers:{...headers,'Content-Type':'image/jpeg','Content-Security-Policy':"default-src 'none'; sandbox"}}):fail('Not found',404)
 }
 if(r.method!=='POST'||r.headers.get('origin')!==url.origin||r.headers.get('content-type')!=='application/json')return fail('Invalid request',403)
 if(action==='status'){
  const {status}=await r.json()
  if(!['New','Reviewed','Contacted','Closed'].includes(status))return fail('Invalid status')
  await env.DB.prepare('UPDATE consultations SET status=? WHERE id=?').bind(status,id).run()
 }else if(action==='delete'){
  await env.CLIENT_PHOTOS.delete(['current','inspiration'].map(k=>'consultations/'+id+'/'+k))
  await env.DB.prepare('DELETE FROM consultations WHERE id=?').bind(id).run()
 }else return fail('Invalid action')
 return json({ok:true})
}
