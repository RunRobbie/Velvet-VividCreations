const list=document.querySelector('#requests'),notice=document.querySelector('#requestsNotice'),more=document.querySelector('#more')
function add(parent,tag,label){
 const el=document.createElement(tag)
 el.textContent=label||''
 parent.append(el)
 return el
}
const states=['New','Reviewed','Contacted','Closed']
let filter='',generation=0,search=''
const lookup=document.querySelector('#lookup')
const dirty=new Set()
function canLeave(){
 if(dirty.size&&!confirm('Discard unsaved stylist notes?'))return false
 dirty.clear()
 return true
}
window.addEventListener('beforeunload',e=>{if(dirty.size){e.preventDefault();e.returnValue=true}})
lookup.onsubmit=e=>{e.preventDefault();if(canLeave()){search=lookup.querySelector('input').value.trim();load(false)}}
lookup.onreset=e=>{if(!canLeave()){e.preventDefault();return}search='';load(false)}
async function api(path,body){
 const response=await fetch('/inbox/'+path,{redirect:'error',...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})})
 if(!response.ok)throw Error()
 return response.json()
}
function card(row){
 const d=JSON.parse(row.details),el=add(list,'details'),line=add(el,'summary',d.name+' · '+d.service)
 add(line,'small',row.status+'  /  '+new Date(row.created).toLocaleString())
 add(el,'a',d.phone).href='tel:'+d.phone.replace(/[^+0-9]/g,'')
 add(el,'a',d.email).href='mailto:'+encodeURIComponent(d.email).replace('%40','@')
 for(const [key,title] of Object.entries({goals:'Goals',history:'Color history',quiz:'Find my color',look:'Portfolio inspiration'})){
  if(d[key]){add(el,'strong',title);add(el,'p',d[key])}
 }
 const photos=add(el,'div')
 photos.className='pair'
 for(const k of row.inspiration?['current','inspiration']:['current']){
  const link=add(photos,'a',k==='current'?'Current hair':'Inspiration')
  link.target='_blank';link.rel='noopener';link.href='/inbox/'+row.id+'/'+k
  const img=add(link,'img');img.alt=k;img.loading='lazy'
  el.addEventListener('toggle',()=>{if(el.open&&!img.src)img.src=link.href})
 }
 const noteLabel=add(el,'label','Private stylist notes')
 const notes=add(noteLabel,'textarea')
 notes.rows=4;notes.maxLength=3000;notes.value=d.notes||''
 const saveNotes=add(el,'button','Save notes'),feedback=add(el,'span')
 feedback.setAttribute('role','status')
 saveNotes.disabled=true
 notes.oninput=()=>{
  feedback.textContent=''
  saveNotes.disabled=notes.value===(d.notes||'')
  if(saveNotes.disabled)dirty.delete(row.id);else dirty.add(row.id)
 }
 saveNotes.onclick=async()=>{
  saveNotes.disabled=notes.disabled=true
  try{
   await api(row.id+'/notes',{notes:notes.value,previous:d.notes||''})
   d.notes=notes.value;dirty.delete(row.id);feedback.textContent='Saved'
  }catch{feedback.textContent='Save failed. Copy your draft and refresh before retrying.';saveNotes.disabled=false}
  finally{notes.disabled=false}
 }
 const label=add(el,'label','Request status '),select=add(label,'select')
 for(const s of states)add(select,'option',s)
 select.value=row.status
 async function save(action){
  if(dirty.size){select.value=row.status;notice.textContent="Save your notes before changing requests.";return}
  select.disabled=remove.disabled=true
  try{await api(row.id+'/'+action,{status:select.value});await load(false);if(!toolsBar.hidden)refreshReport()}
  catch{select.value=row.status;notice.textContent='Could not save. Refresh and try again.'}
  finally{select.disabled=remove.disabled=false}
 }
 select.onchange=()=>save('status')
 const remove=add(el,'button','Delete request')
 remove.onclick=()=>{if(confirm('Permanently delete this request and its photos?'))save('delete')}
}
async function load(append){
 const seq=++generation
 if(!append)list.replaceChildren()
 notice.textContent='Loading…';more.hidden=true
 try{
  const data=await api('requests?status='+filter+'&offset='+list.childElementCount,{search})
  if(seq!==generation)return
  data.rows.forEach(card)
  notice.textContent=list.children.length?'':'No requests here yet.'
  more.hidden=!data.more
 }catch{if(seq===generation)notice.textContent='Unable to load requests. Refresh to sign in again.'}
}
for(const state of ['',...states]){
 const button=add(document.querySelector('#filters'),'button',state||'All')
 button.onclick=()=>{
  if(!canLeave())return
  filter=state
  for(const b of button.parentElement.children)b.setAttribute('aria-pressed',String(b===button))
  load(false)
 }
}
more.onclick=()=>load(true)

const byId=id=>document.getElementById(id)
const tabs=[...document.querySelectorAll('[role=tab]')]
const toolsBar=byId('reportTools'),period=byId('period'),reportNotice=byId('reportNotice')
const overview=byId('overview'),analytics=byId('analytics')
// The private dashboard HTML is served only after Cloudflare Access verification.
function studioTraffic(){
 const button=byId('excludeBrowser'),status=byId('excludeState')
 if(!button||!status)return
 const key='vv:exclude'
 function read(){
  const saved=document.cookie.match(/(?:^|; *)vv_exclude=([01])(?:;|$)/)
  return saved?saved[1]:localStorage.getItem(key)
 }
 function set(value){
  const domain=/^(www\.)?velvetandvividcreations\.com$/.test(location.hostname)?'; Domain=velvetandvividcreations.com':''
  document.cookie='vv_exclude='+value+'; Max-Age=31536000; Path=/; Secure; SameSite=Lax'+domain
  try{
   localStorage.setItem(key,value)
   sessionStorage.removeItem('vv:activity')
   if(value==='1'){
    const saved=JSON.parse(localStorage.getItem('vv:visits'))
    if(saved?.visits)localStorage.removeItem('vv:visits')
   }
  }catch{}
  if(read()!==value)throw Error()
 }
 function show(){
  const excluded=read()==='1'
  button.setAttribute('aria-pressed',String(excluded))
  button.textContent=excluded?'Include this browser':'Exclude this browser'
  status.textContent=excluded?'This browser is excluded from studio analytics.':'This browser is included, subject to its privacy settings.'
 }
 function failed(){
  button.disabled=true
  status.textContent='Could not save the exclusion. Allow site storage, then reload the dashboard.'
 }
 try{
  if(!['0','1'].includes(read()))set('1')
  show()
  button.onclick=()=>{try{set(read()==='1'?'0':'1');show()}catch{failed()}}
  window.addEventListener('focus',show)
 }catch{failed()}
}
studioTraffic()
let requestSeq=0,initialized=false
function showTab(tab){
 const target=tab.getAttribute('aria-controls')
 byId('studioTraffic').hidden=target!=='analytics'
 for(const item of tabs){
  const active=item===tab
  item.setAttribute('aria-selected',String(active))
  item.tabIndex=active?0:-1
  byId(item.getAttribute('aria-controls')).hidden=!active
 }
 toolsBar.hidden=reportNotice.hidden=target==='consultations'
 if(toolsBar.hidden){
  requestSeq++
  if(!initialized){initialized=true;byId('filters').firstElementChild.click()}
 }else refreshReport()
}
tabs.forEach((tab,i)=>{
 tab.onclick=()=>showTab(tab)
 tab.onkeydown=e=>{
  const next={ArrowRight:(i+1)%3,ArrowLeft:(i+2)%3,Home:0,End:2}[e.key]
  if(typeof next==='number'){e.preventDefault();tabs[next].focus();showTab(tabs[next])}
 }
})
function panel(parent,title){
 const box=add(parent,'div')
 box.className='panel'
 add(box,'h2',title)
 return box
}
const count=n=>n.toLocaleString('en-US')
function number(parent,label,n){
 const box=add(parent,'div')
 add(box,'span',label)
 add(box,'b',typeof n==='number'?count(n):n)
}
const dateLabel=s=>new Date(s+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'})
function chart(parent,trend){
 const box=panel(parent,'Daily visits')
 const max=Math.max(...trend.map(row=>row.visits))
 if(!max)add(box,'p','No visits recorded yet for this period.')
 else{
  const svg=tag=>document.createElementNS('http://www.w3.org/2000/svg',tag)
  const graph=svg('svg')
  graph.setAttribute('class','chart')
  graph.setAttribute('role','img')
  graph.setAttribute('aria-label','Daily visits, peak '+count(max)+'. See daily totals below.')
  box.append(graph)
  const step=100/trend.length,width=Math.min(8,step*.72)
  trend.forEach(({day,visits},i)=>{
   const bar=svg('rect'),title=svg('title'),height=100*visits/max
   title.textContent=dateLabel(day)+' · '+count(visits)
   for(const [k,n] of Object.entries({x:step*(i+.5)-width/2,y:100-height,width,height}))bar.setAttribute(k,n+'%')
   bar.append(title);graph.append(bar)
  })
 }
 const labels=add(box,'div')
 labels.className='scale'
 for(const day of new Set([trend[0].day,trend.at(-1).day]))add(labels,'span',dateLabel(day))
 const details=add(box,'details')
 add(details,'summary','Daily totals')
 const table=add(details,'table'),head=add(table,'tr')
 for(const col of ['Date','Visits','Requests'])add(head,'th',col)
 for(const {day,visits,requests} of [...trend].reverse()){
  const row=add(table,'tr')
  for(const value of [dateLabel(day),count(visits),count(requests)])add(row,'td',value)
 }
}
function ranking(parent,title,items,limit=Infinity){
 const box=panel(parent,title)
 const rows=items.filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1])
 if(!rows.length){add(box,'p','No activity yet.');return}
 let target=box
 for(const [i,[name,value]] of rows.entries()){
  if(i===limit){
   target=add(box,'details')
   add(target,'summary','All other locations ('+(rows.length-limit)+')')
  }
  const row=add(target,'div')
  row.className='rank'
  add(row,'span',name)
  add(row,'b',count(value))
  const bar=add(row,'meter')
  bar.setAttribute('aria-label',name);bar.max=rows[0][1];bar.value=value
 }
}
// Display labels for public portfolio IDs and service indexes.
const labels={
 "look:2": "Mocha Dimension",
 "look:17": "Golden Balayage",
 "look:6": "Raspberry Ombré",
 "look:16": "Midnight Violet",
 "look:4": "Sunset Melt",
 "look:3": "Vanilla Blonde",
 "look:14": "Scarlet Waves",
 "look:8": "Dimensional Blonde",
 "look:5": "Copper & Platinum",
 "look:7": "Espresso Waves",
 "look:9": "Smoky Rose",
 "look:11": "Champagne Silk",
 "look:12": "Ruby Red",
 "look:1": "Champagne Highlights",
 "look:10": "Platinum Dimension",
 "look:18": "Peach & Bordeaux",
 "look:19": "Violet & Honey",
 "look:20": "Golden Half-Up",
 "look:21": "Honey Melt",
 "look:22": "Pearl Balayage",
 "look:23": "Braided Crown",
 "look:24": "Ash Blonde Twist",
 "look:25": "Coral Braid",
 "look:26": "Orchid Waves",
 "look:27": "Luminous Blonde",
 "look:28": "Lavender Ribbons",
 "service:0": "Dimensional brunette",
 "service:1": "Lived-in blonde",
 "service:2": "Gloss & tone",
 "service:3": "Hidden color",
 "service:4": "Full fantasy color",
 "service:5": "Signature cut",
 "service:6": "Occasion styling",
 "service:7": "Consultation",
 "service:8": "Color Correction"
}
function draw({totals,trend,queue,audience}){
 const val=k=>totals[k]||0
 const sum=k=>trend.reduce((n,row)=>n+row[k],0)
 const visits=sum('visits'),requests=sum('requests')
 const metrics=parent=>{const grid=add(parent,'div');grid.className='metrics';return grid}
 const grid=metrics(overview)
 number(grid,'New · all dates',queue.New||0)
 number(grid,'Visits',visits)
 number(grid,'Requests received',requests)
 number(grid,'Square clicks',val('square'))
 const work=panel(overview,'Consultations · all dates')
 for(const [i,state] of states.entries()){
  const btn=add(work,'button',state+'  ·  '+count(queue[state]||0))
  btn.onclick=()=>{
   if(!canLeave())return
   initialized=true;showTab(tabs[1]);tabs[1].focus()
   search='';lookup.querySelector('input').value=''
   byId('filters').children[i+1].click()
  }
 }
 chart(overview,trend)
 add(overview,'p','Visits are estimated per browser tab. Square clicks show interest, not confirmed appointments.')
 const rates=metrics(analytics)
 const rate=n=>visits?(100*n/visits).toFixed(1)+'%':'—'
 number(rates,'Visits',visits)
 number(rates,'Square clicks',val('square'))
 number(rates,'Visits to Square',rate(val('squareVisit')))
 number(rates,'Visits with a request',rate(val('submitted')))
 add(analytics,'p','Rates count the first Square click or successful submission per visit. Visits restart after 30 minutes of inactivity. Blocking and visits crossing midnight can affect rates.')
 chart(analytics,trend)
 if(audience){
  const {devices,areas,unique,returning,tracked,frequency,gaps,cohorts}=audience
  const percent=(n,d)=>d&&n<=d?(100*n/d).toFixed(1)+'%':'—'
  function compare(title,rows){
   const box=panel(analytics,title)
   const table=add(box,'table'),head=add(table,'tr')
   const total=rows.reduce((n,x)=>n+x.visits,0)
   for(const s of ['Group','Visits','Share','Square','Request'])add(head,'th',s)
   for(const item of rows){
    if(!item.visits&&item.label==='Unknown')continue
    const r=add(table,'tr')
    for(const s of [item.label,count(item.visits),percent(item.visits,total),percent(item.square,item.visits),percent(item.requests,item.visits)])add(r,'td',s)
   }
   add(box,'p','Share of measured visits and the percentage in each group that clicked through to Square or submitted a request.')
   box.className='panel compare-visits'
  }
  compare('Device performance',devices)
  const mapped=devices.reduce((n,d)=>n+d.visits,0)
  const area=add(analytics,'div')
  area.className='columns'
  ranking(area,'Visits by city and state',areas,8)
  const sample=panel(area,'Coverage')
  add(sample,'p',count(mapped)+' of '+count(visits)+' visits have device data.')
  add(sample,'p',count(audience.located||0)+' visits have a U.S. city estimate. Mobile networks and VPNs can show a different city.')
  add(sample,'p','Return insights cover '+count(tracked)+' eligible visits. The lookback is 270 days. Separate tabs, cleared storage and browser privacy settings can affect estimates.')
  const stats=metrics(analytics)
  number(stats,'Estimated browsers',unique)
  number(stats,'First-time browsers',cohorts[0].visits)
  number(stats,'Returning browsers',returning)
  number(stats,'Visits per browser',unique?(tracked/unique).toFixed(2):'—')
  add(analytics,'p','A browser can be both first-time and returning during this period. Only visits with return data count below.')
  compare('First and return visits',cohorts)
  const groups=add(analytics,'div')
  groups.className='columns'
  ranking(groups,'Visits per browser',frequency)
  ranking(groups,'Time since last visit',gaps)
 }
 const columns=add(analytics,'div')
 columns.className='columns'
 function rank(title,map){ranking(columns,title,Object.entries(map).map(([key,name])=>[name,val(key)]))}
 rank('Visit sources',{'source:instagram':'Instagram','source:facebook':'Facebook','source:qr':'QR link','source:nfc':'NFC link','source:search':'Search','source:other':'Other referrals','source:direct':'Direct or unknown'})
 rank('Page views',{velvet:'Velvet',vivid:'Vivid',gallery:'Portfolio',book:'Book',concierge:'Find my color'})
 for(const [prefix,title] of [['service:','Service detail views'],['look:','Portfolio photo views']]){
  rank(title,Object.fromEntries(Object.entries(labels).filter(([key])=>key.startsWith(prefix))))
 }
 const details=metrics(analytics)
 number(details,'Share Look clicks',val('share'))
 number(details,'Visits starting a form',val('started'))
 number(details,'Visits submitting',val('submitted'))
 number(details,'Requests received',requests)
 add(analytics,'p','Compare starts and submissions to estimate drop-off. Requests received include only records still in the inbox. Use /ig for Instagram, /fb for Facebook, /qr for printed QR codes and /nfc for tap cards. Each link tracks visits, not individual taps or scans.')
}
async function refreshReport(){
 const seq=++requestSeq
 overview.replaceChildren();analytics.replaceChildren()
 reportNotice.textContent='Loading activity…'
 try{
  const data=await api('analytics?days='+period.value)
  if(seq!==requestSeq)return
  draw(data)
  reportNotice.textContent=[...new Set([data.trend[0].day,data.trend.at(-1).day])].map(dateLabel).join(' – ')+' · Eastern time'
 }catch{
  if(seq===requestSeq)reportNotice.textContent='Reports unavailable. Try Refresh or sign in again. Consultations can still be opened separately.'
 }
}
period.onchange=byId('refresh').onclick=refreshReport
showTab(tabs[0])
