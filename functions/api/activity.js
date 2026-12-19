import {allowedHosts,fail,headers} from '../shared.js'
import {increment} from '../insights.js'

const metrics=new Set([
 'source:instagram','source:facebook','source:qr','source:nfc','source:search','source:direct','source:other',
 'velvet','vivid','gallery','concierge','book','square','share','started','submitted','squareVisit',
 ...Array.from({length:9},(_,i)=>'service:'+i),
 ...Array.from({length:28},(_,i)=>'look:'+(i+1)).filter(k=>k!=='look:13'&&k!=='look:15')
])
export async function onRequest({request,env}){
 const url=new URL(request.url),h=request.headers
 if(request.method!=='POST')return fail('Method unavailable',405)
 if(!allowedHosts.has(url.hostname)||url.protocol!=='https:'||h.get('Origin')!==url.origin||
    (h.has('Sec-Fetch-Site')&&h.get('Sec-Fetch-Site')!=='same-origin'))return fail('Forbidden',403)
 const size=Number(h.get('Content-Length'))
 if(!size||size>128||h.get('Content-Type')!=='application/json')return fail('Invalid request',400)
 const events=await request.json().catch(()=>null)
 if(!Array.isArray(events)||!events.length||events.length>3||new Set(events).size!==events.length||
    events.some(e=>!metrics.has(e))||events.filter(e=>e.startsWith('source:')).length>1)return fail('Invalid event')
 if(!env.DB||env.ANALYTICS_DISABLED==='true')return fail('Unavailable',503)
 try{await increment(env.DB,events)}catch{return fail('Unavailable',503)}
 return new Response(null,{status:204,headers})
}
