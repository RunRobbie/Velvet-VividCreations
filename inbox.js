const list=document.querySelector('section'),notice=document.querySelector('[role=status]'),more=document.querySelector('#more')
function add(parent,tag,label){
 const el=document.createElement(tag)
 el.textContent=label||''
 parent.append(el)
 return el
}
const states=['New','Reviewed','Contacted','Closed']
let filter='',generation=0
async function api(path,body){
 const response=await fetch('/inbox/'+path,{redirect:'error',...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})})
 if(!response.ok)throw Error()
 return response.json()
}
function card(row){
 const d=JSON.parse(row.details),el=add(list,'details'),line=add(el,'summary',d.name+' · '+d.service)
 add(line,'small',row.status+'  /  '+new Date(row.created).toLocaleString())
 add(el,'a',d.phone).href='tel:'+d.phone.replace(/[^+0-9]/g,'')
 add(el,'a',d.email).href='mailto:'+encodeURIComponent(d.email)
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
 const label=add(el,'label','Request status '),select=add(label,'select')
 for(const s of states)add(select,'option',s)
 select.value=row.status
 async function save(action){
  select.disabled=remove.disabled=true
  try{await api(row.id+'/'+action,{status:select.value});await load(false)}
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
  const data=await api('requests?status='+filter+'&offset='+list.childElementCount)
  if(seq!==generation)return
  data.rows.forEach(card)
  notice.textContent=list.children.length?'':'No requests here yet.'
  more.hidden=!data.more
 }catch{if(seq===generation)notice.textContent='Unable to load requests. Refresh to sign in again.'}
}
for(const state of ['',...states]){
 const button=add(document.querySelector('#filters'),'button',state||'All')
 button.onclick=()=>{
  filter=state
  for(const b of button.parentElement.children)b.setAttribute('aria-pressed',String(b===button))
  load(false)
 }
}
more.onclick=()=>load(true)
document.querySelector('#filters button').click()
