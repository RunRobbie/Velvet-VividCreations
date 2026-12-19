let intakeKey='',widget,challengeScript
function requestLink(i,n){
 return gold('request/'+i+(n?'/'+n:''),i===7?'Request a consultation':'Request a quote')
}
function requestPage(arg){
 const i=list3.findIndex((_,j)=>String(j)===arg)
 if(i<0)return link('services','Choose a service')
 if(!intakeKey)return '<p>Checking availability…</p>'+link('contact','Contact Kaylee')
 const service=list3[i][1],look=byNumber(Number(location.hash.split('/')[3]))?.[1]||''
 const quiz=answers.length===questions.length?questions.map(([q,options],j)=>q+' '+options[answers[j]]).join('\n'):''
 return titleBlock(i===7?'Consultation request':'Personalized quote',esc(service))+
 `<form id="intake">
 <input type="hidden" name="service" value="${esc(service)}">
 <input type="hidden" name="look" value="${esc(look)}">
 ${look?'<p>Inspired by '+esc(look)+'</p>':''}
 ${quiz?'<details><summary>Your color answers will be included</summary><p>'+esc(quiz)+'</p></details>':''}
 <textarea name="quiz" hidden>${esc(quiz)}</textarea>
 <label>Your name<input required autocomplete="name" name="name" maxlength="90"></label>
 <div class="pair"><label>Email<input required type="email" autocomplete="email" name="email" maxlength="200"></label>
 <label>Phone<input required type="tel" minlength="7" autocomplete="tel" name="phone" maxlength="30"></label></div>
 <label>What would you like to change?<textarea required name="goals" maxlength="1200" rows="3"></textarea></label>
 <label>Color history<textarea name="history" required maxlength="1200" rows="3" placeholder="Tell us about past color, bleach or treatments, or write ‘none’."></textarea></label>
 <h2>Your photos</h2>
 <p>Show your hair from roots to ends in natural light, without a filter. JPEG, PNG or WebP, up to 15 MB each.</p>
 <div class="pair">${['current','inspiration'].map((key,j)=>`<label>${j?'Inspiration · Optional, strongly recommended':'Your hair today · Required'}<input type="file" accept="image/jpeg,image/png,image/webp" name="${key}" ${j?'':'required'}><img alt="" hidden></label>`).join('')}</div>
 <label><input type="checkbox" required name="consent" value="yes"> I agree to private storage of these photos and details for consultation and follow-up. They won’t be posted to the gallery.</label>
 <p>This request does not reserve an appointment. <a class="form-privacy" href="/privacy" target="_blank" rel="noopener noreferrer">Privacy Notice</a></p>
 <div id="check"></div><p role="status">Preparing verification…</p>
 <button class="btn primary" disabled>Send request</button></form>`
}
async function compress(file){
 if(file.size>15000000||!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('Choose a JPEG, PNG or WebP under 15 MB.')
 const img=await createImageBitmap(file).catch(()=>null)
 if(!img)throw Error('Unable to read the photo. Try another image.')
 const canvas=document.createElement('canvas'),scale=Math.min(1,1920/Math.max(img.width,img.height))
 canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale))
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height)
 ctx.drawImage(img,0,0,canvas.width,canvas.height);img.close()
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',0.86))
 if(!blob||blob.size>4194304)throw Error('Please choose a smaller image.')
 return blob
}
async function mountIntake(){
 if(widget!==undefined){window.turnstile.remove(widget);widget=undefined}
 const form=document.querySelector('#intake')
 if(!form)return
 const note=form.querySelector('[role=status]'),send=form.querySelector('button')
 let busy=false
 for(const field of form.querySelectorAll('[type=file]')){
  const preview=field.nextElementSibling
  field.onchange=()=>{
   if(preview.src)URL.revokeObjectURL(preview.src)
   preview.hidden=true
   if(field.files[0]){preview.alt=field.name==='current'?'Current hair preview':'Inspiration preview';preview.src=URL.createObjectURL(field.files[0]);preview.hidden=false}
  }
 }
 form.onsubmit=async e=>{
  e.preventDefault()
  if(busy)return
  busy=true;send.disabled=true;form.setAttribute('aria-busy','true');note.textContent='Preparing photos…'
  try{
   const data=new FormData(form)
   for(const k of ['current','inspiration']){
    const file=data.get(k)
    if(!file.size&&k==='inspiration')data.delete(k)
    else data.set(k,await compress(file),k+'.jpg')
   }
   if(!form.isConnected)return
   note.textContent='Sending…'
   const response=await fetch('/api/consult',{method:'POST',body:data})
   const result=await response.json().catch(()=>({message:'The server could not confirm receipt. Contact Kaylee before resending.'}))
   if(!response.ok||!result.ok)throw Error(result.message||'Unable to save request.')
   if(!form.isConnected)return
   if(typeof activity!=='undefined')activity.hit('submitted')
   form.removeAttribute('aria-busy');answers=[]
   form.innerHTML='<h2 tabindex="-1">Request received</h2><p>Thank you. Your photos and details are saved for review. Your appointment is not booked yet.</p>'+link('services','Explore services')
   form.querySelector('h2').focus()
  }catch(error){
   if(!form.isConnected)return
   form.removeAttribute('aria-busy');busy=false;note.textContent=error instanceof TypeError?'Connection interrupted. Contact Kaylee to check receipt before resending.':error.message
   window.turnstile.reset(widget)
  }
 }
 challengeScript??=new Promise((resolve,reject)=>{
  const script=document.createElement('script')
  script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
  script.onload=resolve;script.onerror=reject;document.head.append(script)
 })
 try{
  await challengeScript
  if(!form.isConnected)return
  widget=window.turnstile.render('#check',{sitekey:intakeKey,action:'consult',theme:'dark',size:'flexible',
   callback:()=>{if(!busy)send.disabled=false;if(note.textContent==='Preparing verification…')note.textContent=''},
   'expired-callback':()=>{send.disabled=true;window.turnstile.reset(widget)},
   'error-callback':()=>{send.disabled=true;note.textContent='Verification failed. Please refresh.'}})
 }catch{note.textContent='Verification unavailable. Please refresh.'}
}
