const list=document.querySelector('section'),notice=document.querySelector('[role=status]'),more=document.querySelector('#more')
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
document.querySelector('#filters button').click()
