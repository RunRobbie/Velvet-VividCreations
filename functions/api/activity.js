import {allowedHosts,fail,headers} from '../shared.js'
import {increment} from '../insights.js'

const metrics=new Set([
 'optin',
 'source:instagram','source:facebook','source:qr','source:nfc','source:search','source:direct','source:other',
 'velvet','vivid','gallery','concierge','book','square','share','started','submitted','squareVisit',
 ...Array.from({length:9},(_,i)=>'service:'+i),
 ...Array.from({length:28},(_,i)=>'look:'+(i+1)).filter(k=>k!=='look:13'&&k!=='look:15')
])
// Derive broad groups at the edge. Never persist the address, city or browser string.
function region(cf={}){
 const {country,regionCode,city}=cf
 if(!country||['XX','T1'].includes(country))return 'unknown'
 if(country!=='US')return 'world'
 if(!regionCode)return 'unknown'
 if(regionCode!=='FL')return 'us'
 if(!city)return 'unknown'
 return /^(cape canaveral|cocoa( beach| west)?|rockledge|viera( east| west)?|merritt island|melbourne( beach| village)?|west melbourne|palm bay|titusville|satellite beach|indialantic|indian harbour beach|patrick (space force|air force) base|port st\.? john|mims|grant(-valkaria)?|malabar|barefoot bay|micco|patrick afb|suntree|brevard|sharpes|scottsmoor|palm shores|south patrick shores)$/i.test(city)?'local':'fl'
}
function device(h){
 const ua=h.get('user-agent')||''
 if(/iPad|Tablet|Kindle|Silk\/|Android(?!.*Mobile)/i.test(ua))return 'tablet'
 if(h.get('sec-ch-ua-mobile')==='?1'||/Mobile|iPhone|iPod|Windows Phone/i.test(ua))return 'mobile'
 return /Windows NT|Macintosh|X11|CrOS|Linux/i.test(ua)?'desktop':'unknown'
}
function dimensions(request,events){
 const h=request.headers,start=events.some(e=>e.startsWith('source:'))
 const history=h.get('X-VV-History'),kind=h.get('X-VV-Kind')
 const opt=events.includes('optin')
 if(opt&&(events.length!==1||history!=='new'))return null
 if(kind!==null&&!['new','return'].includes(kind))return null
 const dims=[],key='device:'+device(h)
 if(start)dims.push(key,'area:'+region(request.cf))
 if(history!==null){
  if(!(start||opt)||!kind||history.length>23)return null
  if(history==='new'){
   if(kind!=='new')return null
  }else{
   if(kind!=='return'||!/^\d{1,3}(,\d{1,3}){0,5}$/.test(history))return null
   const days=history.split(',').map(Number)
   if(days.some((d,i)=>d>270||d<days[i-1]))return null
   days.forEach((age,i)=>dims.push('back:'+(i+1)+':'+age))
   if(days.length===1)dims.push('back:second:'+days[0])
   dims.push('gap:'+[0,1,7,30,90,180,270].find(n=>n>=days[0]))
  }
  dims.push('cohort:'+kind)
 }
 for(const [event,action] of [['squareVisit','square'],['submitted','submitted']]){
  if(events.includes(event)){
   dims.push(key+':'+action)
   if(kind)dims.push('cohort:'+kind+':'+action)
  }
 }
 return dims
}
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
 const extra=dimensions(request,events)
 if(!extra)return fail('Invalid dimensions')
 if(h.get('Sec-GPC')==='1'||h.get('DNT')==='1')return new Response(null,{status:204,headers})
 if(!env.DB||env.ANALYTICS_DISABLED==='true')return fail('Unavailable',503)
 // Enforce the location rule here as well as in the browser.
 const allowed=request.cf?.country==='US'?extra:extra.filter(k=>k.startsWith('device:')||k.startsWith('area:'))
 try{await increment(env.DB,[...events,...allowed])}catch{return fail('Unavailable',503)}
 return new Response(null,{status:204,headers})
}
