import {report} from '../insights.js'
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
 if(!path&&r.method==='GET')return new Response(`<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><link rel="manifest" href="/inbox.webmanifest">
<link rel="icon" href="/inbox-icon.svg"><title>Dashboard · Velvet &amp; Vivid</title>
<link rel="stylesheet" href="/consult.css?v=launch1">
<link rel="stylesheet" href="/dashboard.css?v=audience1"></head>
<body class="desk"><main>
<header><span>Velvet &amp; Vivid Creations</span><a href="/cdn-cgi/access/logout">Sign out</a></header>
<h1>Studio dashboard</h1>
<nav role="tablist" aria-label="Studio dashboard">
<button role="tab" id="homeTab" aria-controls="overview" aria-selected="true">Overview</button>
<button role="tab" id="inboxTab" aria-controls="consultations" aria-selected="false" tabindex="-1">Consultations</button>
<button role="tab" id="statsTab" aria-controls="analytics" aria-selected="false" tabindex="-1">Analytics</button>
</nav>
<div id="consultations" role="tabpanel" aria-labelledby="inboxTab" hidden>
<form id="lookup"><label>Search requests<input type="search" maxlength="120" placeholder="Name, phone or email" autocomplete="off"></label><button>Search</button><button type="reset">Clear</button></form>
<div id="filters" role="group" aria-label="Filter by status"></div><p id="requestsNotice" role="status"></p>
<section id="requests"></section><button id="more" hidden>Load older requests</button></div>
<div id="reportTools"><label>Period <select id="period"><option value="1">Today</option><option value="7" selected>Last 7 days</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option><option value="270">Last 270 days</option></select></label>
<button id="refresh">Refresh</button></div>
<div class="panel" id="studioTraffic" hidden>
<h2>Your visits</h2><p id="excludeState" role="status"></p>
<button id="excludeBrowser">Exclude this browser</button>
<p>Open this dashboard once in each browser you use for testing. Exclusion applies to future studio reports. Cloudflare’s separate traffic totals and actual consultation records are unaffected.</p></div>
<p id="reportNotice" role="status"></p>
<div role="tabpanel" id="overview" aria-labelledby="homeTab" tabindex="0"></div>
<div role="tabpanel" id="analytics" aria-labelledby="statsTab" tabindex="0" hidden></div>
</main><script src="/inbox.js?v=returns270"></script></body></html>
`,{headers:{...headers,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'self'; frame-ancestors 'none'; base-uri 'none'; object-src 'none'"}})
 if(path==='analytics'&&r.method==='GET'){
  const days=Number(url.searchParams.get('days')||7)
  if(![1,7,30,90,270].includes(days))return fail('Invalid period')
  try{
   await init(env.DB)
   return json(await report(env.DB,days))
  }catch{return fail('Reports unavailable',503)}
 }
 const write=r.method==='POST'&&r.headers.get('origin')===url.origin&&r.headers.get('content-type')==='application/json'
 if(r.method==='POST'&&!write)return fail('Invalid request',403)
 if(Number(r.headers.get('content-length'))>40000)return fail('Request too large',413)
 const body=write?await r.json().catch(()=>null):{}
 if(!body||typeof body!=='object')return fail('Invalid input')
 if(path==='requests'&&(r.method==='GET'||write)){
  await init(env.DB)
  const status=url.searchParams.get('status')||''
  const offset=Math.max(0,parseInt(url.searchParams.get('offset'))||0)
  const query=String(body.search||'').trim().slice(0,120)
  const digits=query.replace(/\D/g,'')
  const {results}=await env.DB.prepare(`SELECT * FROM consultations WHERE (?='' OR status=?)
    AND (?='' OR instr(lower(json_extract(details,'$.name')),lower(?))>0
     OR instr(lower(json_extract(details,'$.email')),lower(?))>0
     OR (?<>'' AND instr(replace(replace(replace(replace(replace(replace(json_extract(details,'$.phone'),' ',''),'-',''),'(',''),')',''),'+',''),'.',''),?)>0))
    ORDER BY created DESC,id LIMIT 21 OFFSET ?`).bind(status,status,query,query,query,digits,digits,offset).all()
  return json({rows:results.slice(0,20),more:results.length>20})
 }
 const match=/^([0-9a-f-]{36})\/(current|inspiration|status|notes|delete)$/.exec(path)
 if(!match)return fail('Not found',404)
 const [,id,action]=match
 if(['current','inspiration'].includes(action)&&r.method==='GET'){
  const file=await env.CLIENT_PHOTOS.get('consultations/'+id+'/'+action)
  return file?new Response(file.body,{headers:{...headers,'Content-Type':'image/jpeg','Content-Security-Policy':"default-src 'none'; sandbox"}}):fail('Not found',404)
 }
 if(!write)return fail('Invalid request',403)
 if(action==='notes'){
  if(typeof body.notes!=='string'||body.notes.length>3000||typeof body.previous!=='string')return fail('Invalid notes')
  const saved=await env.DB.prepare("UPDATE consultations SET details=json_set(details,'$.notes',?) WHERE id=? AND coalesce(json_extract(details,'$.notes'),'')=? RETURNING id").bind(body.notes,id,body.previous).all()
  if(!saved.results.length)return fail('Notes changed. Copy your draft and refresh.',409)
 }else if(action==='status'){
  const {status}=body
  if(!['New','Reviewed','Contacted','Closed'].includes(status))return fail('Invalid status')
  await env.DB.prepare('UPDATE consultations SET status=? WHERE id=?').bind(status,id).run()
 }else if(action==='delete'){
  await env.CLIENT_PHOTOS.delete(['current','inspiration'].map(k=>'consultations/'+id+'/'+k))
  await env.DB.prepare('DELETE FROM consultations WHERE id=?').bind(id).run()
 }else return fail('Invalid action')
 return json({ok:true})
}
