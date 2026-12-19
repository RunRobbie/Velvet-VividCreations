const $=s=>document.querySelector(s)
const main=$('main'), menu=$('#menu'), toggle=$('#toggle')
main.dataset.location=salon.location
const paths={
 home:'M2 11L12 3L22 11M5 9V21H10V14H14V21H19V9',
 services:'M4 4L20 20M20 4L4 20M4 10V16M1 13H7M18 11V15M16 13H20',
 gallery:'M2 4H22V20H2ZM2 17L8 11L12 15L17 10L22 15M8 8h.1',
 book:'M3 5H21V21H3ZM3 10H21M7 3V7M17 3V7',
 gifts:'M2 8H22V12H2ZM4 12V21H20V12M12 8V21M12 8C-2 8 7-5 12 8C26 8 17-5 12 8',
 about:'M16 7A4 4 0 1 1 8 7A4 4 0 1 1 16 7M4 21A8 7 0 0 1 20 21',
 contact:'M2 5H22V19H2ZM2 6L12 13L22 6',
 concierge:'M10 4Q10 13 1 13Q10 13 10 22Q10 13 19 13Q10 13 10 4ZM19 2V8M16 5H22',
 studio:'M12 2L22 10L12 22L2 10ZM2 10H22M12 2L8 10L12 22Z',
 care:'M12 21Q2 21 1 8Q6 8 8 11M12 21Q22 21 23 8Q18 8 16 11M12 21Q3 12 12 2Q21 12 12 21Z',
 style:'M3 3L16 16M21 3L8 16M8 18A3 3 0 1 1 2 18A3 3 0 1 1 8 18M22 18A3 3 0 1 1 16 18A3 3 0 1 1 22 18'
}
const icon=id=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[id]+'"/></svg>'
const link=(id,label,cls='btn')=>'<a class="'+cls+'" href="'+(Object.hasOwn(window.siteURLs||{},id)?window.siteURLs[id]:("#/"+id))+'">'+label+'</a>'
const nav=items=>items.map(([id,label,symbol])=>link(id,icon(symbol||id)+'<span>'+label+'</span>','nav')).join('')

const primary=[['','Home','home'],['services','Services'],['gallery','Portfolio'],['book','Book'],['about','About'],['contact','Contact'],['new','New Guests','concierge']]
if(square(salon.gifts)) primary.push(['gifts','Gift Cards'])
menu.innerHTML=nav(primary)+
 '<button type="button" class="nav" id="more-toggle" aria-expanded="false" aria-controls="menu-extra"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 5H21M3 12H21M3 19H21"/></svg>More</button>'+
 '<div id="menu-extra">'+nav([['care','Care Guides'],['concierge','Find my color']])+'</div>'
const moreToggle=$('#more-toggle')
const shortcuts=[['concierge','Find my color'],['gallery','Portfolio'],['care','Care guides'],['book','Book a visit']]
const compact=[['concierge','Color'],['services','Services'],['gallery','Portfolio'],['care','Care'],['book','Book']]
$('#dock').innerHTML='<div class="wide">'+nav(shortcuts)+'</div><div class="compact">'+nav(compact)+'</div>'

function closeMenu(){
 toggle.setAttribute('aria-expanded','false')
 moreToggle.setAttribute('aria-expanded','false')
}
function menuOpener(){return toggle.offsetWidth?toggle:moreToggle}
moreToggle.onclick=()=>moreToggle.setAttribute('aria-expanded',String(moreToggle.getAttribute('aria-expanded')!=='true'))
toggle.onclick=()=>toggle.setAttribute('aria-expanded',String(toggle.getAttribute('aria-expanded')!=='true'))
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('dialog[open]')){closeMenu();menuOpener().focus()}})
document.addEventListener('click',e=>{if(!toggle.contains(e.target)&&!moreToggle.contains(e.target))closeMenu()})
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))closeMenu()})
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
function square(value){
 try{
  const url=new URL(value)
  const hosts=['squareup.com','book.squareup.com','app.squareup.com','square.link','square.site']
  if(url.protocol==='https:' && !url.username && !url.password && !url.port && hosts.includes(url.hostname))return url.href
 }catch{}
 return ''
}
const contact=()=>/^[\w.+-]+@[\w.-]+\.[a-z]+$/i.test(salon.email)?'<a class="btn" href="mailto:'+salon.email+'">Email Kaylee</a>':''

const names={velvet:'Velvet',vivid:'Vivid',style:'Tailored Hair Design',consultation:'Consultation'}
const services={
 velvet:'Dimensional blondes and brunettes, from soft ribbons of honey to deep espresso with a chestnut glow.',
 vivid:'Fantasy color in raspberry, violet and ruby. Choose a hidden flash of color or a full transformation.',
 style:'A new shape for everyday wear or styling for a special occasion. Bring a photo of the finish you love.',
 consultation:'Box dye, uneven color or a major change? Start with a conversation about your color history and what’s realistic.'
}

const studies=[
 ['Chestnut ribbons','velvet','Warm highlights against a deep brunette base.','none'],
 ['Honey blonde','velvet','Soft golden dimension with brighter ends.','sepia(.85) brightness(1.65)'],
 ['Raspberry silk','vivid','A deep berry base with bright pink accents.','none'],
 ['Black orchid','vivid','Violet over dark roots for a cooler finish.','hue-rotate(-62deg)']
]
const looks=[
 [2,'Mocha Dimension','velvet','Soft brunette waves with fine, cool highlights'],
 [17,'Golden Balayage','velvet','Golden ribbons through a deep brunette base'],
 [6,'Raspberry Ombré','vivid','Straight brunette hair melting into raspberry ends'],
 [16,'Midnight Violet','vivid','Indigo and violet curls with dark roots'],
 [4,'Sunset Melt','vivid','Berry waves blending into bright orange tips'],
 [3,'Vanilla Blonde','velvet','Pale blonde curls with a soft shadow root'],
 [14,'Scarlet Waves','vivid','Scarlet waves with pink reflections'],
 [8,'Dimensional Blonde','velvet','Face-framing layers with fine blonde highlights'],
 [5,'Copper & Platinum','vivid','Copper hair with a contrasting platinum face frame'],
 [7,'Espresso Waves','velvet','Deep brunette curls with subtle warm highlights'],
 [9,'Smoky Rose','vivid','Cool blonde layers with pastel pink accents'],
 [11,'Champagne Silk','velvet','Long golden blonde hair in a loose twist'],
 [12,'Ruby Red','vivid','Rich ruby red on long straight hair'],
 [1,'Champagne Highlights','velvet','Fine champagne highlights on a shoulder-length cut'],
 [10,'Platinum Dimension','velvet','Dark roots blended into straight platinum blonde lengths'],
[18,"Peach & Bordeaux","vivid","Straight peach and burgundy split color with a pale accent strand"],
[19,"Violet & Honey","vivid","Half violet and half honey blonde waves"],
[20,"Golden Half-Up","style","Loose blonde waves gathered into a soft half-up bun"],
[21,"Honey Melt","velvet","Dark roots melting into honey blonde waves"],
[22,"Pearl Balayage","velvet","Cool blonde curls with deep shadow roots"],
[23,"Braided Crown","style","Black and white portrait of a braided half-up style with curls"],
[24,"Ash Blonde Twist","velvet","Fine ash blonde highlights gathered into a loose twist"],
[25,"Coral Braid","vivid","Pink to coral color with a central braid"],
[26,"Orchid Waves","vivid","Magenta curls topped with a small bun"],
[27,"Luminous Blonde","velvet","Long straight blonde hair with softly shaded roots"],
[28,"Lavender Ribbons","vivid","Pale blonde with violet ribbons through the ends"],
]
const photoImage=(n,alt='',lazy=false)=>'<img class="salon-photo" src="photos/'+String(n).padStart(2,'0')+'.webp?v='+(n===26?'orchid1':'studio3')+'" alt="'+esc(alt)+'" '+(lazy?'loading="lazy"':'')+'>'
function photo(n,...args){const img=photoImage(n,...args);return [1,8,12].includes(n)?'<span class="adjusted p'+n+'">'+img+'</span>':img}

const groups=['velvet','vivid','style','consultation']
const filters=['all','velvet','vivid','style']
const styles=[1,3,8,10,11,14,16,20,23,24,25,26]
const matches=(look,f)=>f==='all'||look[2]===f||(f==='style'&&styles.includes(look[0]))
const slides=f=>looks.filter(l=>matches(l,f)).map(([num,title,id,desc])=>({num,title,id,desc}))
const byNumber=n=>looks.find(l=>l[0]===n)
const indexOfPhoto=n=>looks.findIndex(l=>l[0]===n)
const titleBlock=(k,t)=>`<small>${k}</small><h1>${t}</h1>`
const choices=(id,g)=>`<div class="choices" role="group" aria-label="Service category">${groups.map(k=>link(id+'/'+k,k==='style'?'Cut & style':names[k],g===k?'btn active':'btn')).join('')}</div>`
const pageImage=(n,full=false)=>photo(n,byNumber(n)[3]).replace('photos/',full?'photos/full/':'photos/')
const actions=(...items)=>'<div class="action-row">'+items.join('')+'</div>'
const gold=(route,label)=>link(route,label,'btn primary')
const external=(url,label,primary=false)=>`<a href="${esc(url)}" class="btn${primary?' primary':''}" rel="noreferrer">${label} ↗</a>`
function card(n,f){
 const [num,title,,desc]=byNumber(n)
 return link('look/'+indexOfPhoto(n)+'/'+f,photo(num,desc,true)+'<span class="look-name">'+esc(title)+'</span><b aria-hidden="true">⤢</b>','look-card')
}
function featured(numbers,heading='From the portfolio',f='all'){
 return `<section class="featured"><h2>${heading}</h2><div class="triptych">${numbers.map(n=>card(n,f)).join('')}</div></section>`
}
function gallery(filter){
 const buttons=filters.map(k=>link('gallery/'+k,k==='style'?'Styling':names[k]||'All','btn'+(k===filter?' active':''))).join('')
 return titleBlock('Velvet &amp; Vivid Creations','Portfolio')+
 `<div class="photo-filters" role="group" aria-label="Filter portfolio">${buttons}</div><div class="lookbook">${slides(filter).map(s=>card(s.num,filter)).join('')}</div>`+
 actions(gold('book/'+(filter==='all'?'':filter),'Book a visit'),link('concierge','Find my color'))
}
// Gallery numbers stay stable even when a look appears in several categories.
function suggested(n,f){
 if(f==='style'||byNumber(n)[2]==='style')return [1,8,10].includes(n)?5:6
 if([2,7].includes(n))return 0
 if([5,9,28].includes(n))return 3
 return byNumber(n)[2]==='vivid'?4:1
}
function lookActions(n,f){
 const i=suggested(n,f)
 return actions(gold('visit/'+i+'/'+n,'Book this look'),`<button class="btn" data-share="${indexOfPhoto(n)}/${f}">Share look</button>`)+
 '<span class="share-state" role="status"></span>'
}
document.addEventListener('click',async e=>{
 const button=e.target.closest('[data-share]')
 if(!button)return
 const url=new URL('#/look/'+button.dataset.share,location.href).href
 const status=button.parentElement.nextElementSibling
 try{
  if(navigator.share){await navigator.share({title:salon.name,url});return}
  await navigator.clipboard.writeText(url)
  status.textContent='Link copied'
 }catch(error){
  if(error.name==='AbortError')return
  const field=document.createElement('input')
  field.readOnly=true;field.value=url;field.setAttribute('aria-label','Copy this link')
  status.replaceChildren(field);field.select()
 }
})
function detail(i){
 const [n,title,,desc]=looks[i]
 const requested=location.hash.split('/')[3]
 const f=filters.includes(requested)&&matches(looks[i],requested)?requested:'all'
 return [title,titleBlock('Portfolio',esc(title))+'<div class="look-view">'+pageImage(n,true)+'</div><p>'+esc(desc)+' · '+list3[suggested(n,f)][1]+'</p>'+lookActions(n,f)+link('gallery/'+f,'Back to portfolio')]
}

function openPhoto(i,f){
 const dialog=document.createElement('dialog')
 dialog.className='viewer'
 dialog.setAttribute('aria-label','Portfolio viewer')
 const items=slides(f)
 let index=items.findIndex(item=>item.num===looks[i][0])
 dialog.innerHTML='<button autofocus aria-label="Close photo" class="dismiss">×</button><button aria-label="Previous photo" class="prev">‹</button><button aria-label="Next photo" class="next">›</button><div class="frame"></div><div class="caption" aria-live="polite"></div><div class="actions"></div>'
 function show(delta){
  index=(index+delta+items.length)%items.length
  const {num,title}=items[index]
  activity.hit('look:'+num)
  const service=list3[suggested(num,f)][1]
  dialog.querySelector('.frame').innerHTML=pageImage(num,true)
  dialog.querySelector('.caption').textContent=title+' · '+service+' · '+(index+1)+' / '+items.length
  dialog.querySelector('.actions').innerHTML=lookActions(num,f)
 }
 dialog.querySelector('.prev').onclick=()=>show(-1)
 dialog.querySelector('.next').onclick=()=>show(1)
 dialog.querySelector('.dismiss').onclick=()=>dialog.close()
 dialog.querySelector('.actions').onclick=e=>{if(e.target.closest('a'))dialog.close()}
 dialog.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();show(e.key==='ArrowRight'?1:-1)}}
 let start
 dialog.ontouchstart=e=>{start=e.touches.length===1?e.touches[0]:null}
 dialog.ontouchcancel=()=>{start=null}
 dialog.ontouchend=e=>{
  if(!start)return
  const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY
  start=null
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5){e.preventDefault();show(dx<0?1:-1)}
 }
 const close=()=>dialog.close()
 window.addEventListener('hashchange',close)
 dialog.onclose=()=>{window.removeEventListener('hashchange',close);dialog.remove()}
 document.body.append(dialog)
 show(0)
 dialog.showModal()
}
document.addEventListener('click',e=>{
 const card=e.target.closest('.look-card')
 if(!card||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!window.HTMLDialogElement)return
 const [,,i,f]=card.hash.split('/')
 e.preventDefault()
 openPhoto(Number(i),f)
})

function shade(i){
 const sample=document.querySelector('#swatch')
 sample.className='art '+studies[i][1];sample.style.filter=studies[i][3]
 document.querySelectorAll('article button').forEach((b,j)=>b.classList.toggle('active',i===j))
}
function filmControl(){
 const video=$('.window video')
 if(!video)return
 const button=$('.window button')
 function refresh(){button.textContent=video.paused?'▶':'Ⅱ';button.setAttribute('aria-label',video.paused?'Play animation':'Pause animation')}
 video.onplay=video.onpause=refresh
 button.onclick=()=>video.paused?video.play():video.pause()
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches)video.play().catch(refresh)
}


const careSections={
 velvet:[
  ['Root Retouch','Recommended every 6–8 weeks to maintain consistent color and coverage.'],
  ['Full Color Refresh','May be performed between root retouch appointments to restore tone, richness and shine.'],
  ['Color Maintenance','Color-safe shampoos, conditioners and maintenance products will be discussed during your visit based on your individual hair needs.']
 ],
 vivid:[
  ['Color Refresh','Recommended every 4–6 weeks to maintain vibrancy and richness.'],
  ['Shampooing','Minimize shampoo frequency as your hair and scalp comfortably allow to help preserve your color. Professional shampoo and product recommendations will be personalized during your visit.'],
  ['Heat Styling','Limit heat styling whenever possible and use an appropriate heat protectant to help maintain color vibrancy and hair integrity.']
 ],
 style:[
  ['Everyday Styling','Whether you’re exploring a new style or looking to elevate your everyday look, personalized recommendations for styling products, techniques and tools can be discussed during your visit. Recommendations will be tailored to your hair type, natural texture, lifestyle and desired level of maintenance, helping you recreate your salon look with confidence.']
 ],
 consultation:[
  ['Color History','Bring a list of past lightening, box dyes and chemical treatments.'],
  ['Planning Ahead','Recommended products, styling techniques and timing for your next color step will be discussed during your consultation.']
 ]
}
const textureCare=[
 ['Scalp — Clarifying Treatments','Clarifying treatments may be recommended for clients experiencing product or mineral buildup, including those who frequently use styling products or swim regularly. Removing excess buildup can help prepare the hair for color services. Your scalp condition and individual needs will be evaluated during your consultation. Please disclose eczema, psoriasis or scalp sensitivities before treatment so appropriate options can be discussed.'],
 ['Texture — Keratin Treatments','Keratin treatments can help reduce frizz and drying time, soften curl patterns and improve manageability. Results may last approximately three months with proper maintenance. Treatment suitability, expected results and recommended care products will be discussed during your consultation.'],
 ['Length & Density — Hair Extensions','Whether you’re looking to enhance length, fullness or both, extension recommendations will be personalized to your natural hair density, texture, integrity and lifestyle. During your consultation, your hair will be evaluated to determine which installation method, extension type and maintenance routine would best suit your individual goals.']
]

// Service order matches config.js. Photo numbers refer to the portfolio.
const examples=[[2,7],[17,22,21],[11,7,10],[28,5,9],[26,16,4],[1,8,10],[20,23,24],[17,16,20],[2,22,7]]
const upkeep=[
 'For soft dimension, talk through how much of your natural root you want to keep.',
 'A blended root leaves room for a softer grow-out. Bring a photo of how light you want the ends.',
 'Bring a daylight photo of your current tone and a sample of the warmth you like.',
 'Choose where the color shows when your hair is up or down. Plan for a refresh in 4–6 weeks.',
 'Deep shades and light pastels fade differently. Plan for a refresh in 4–6 weeks.',
 'Tell Kaylee about your usual styling routine and discuss how much length to keep.',
 'Share your event date, outfit neckline and any veil or accessories before your visit.',
 'Bring your inspiration photos and a list of past color and chemical services.',
 'Discuss the result and possible stages with Kaylee before reserving a correction.'
]
const schedule=i=>square(list3[i][5])
const rate=i=>{
 const [,,,price,time]=list3[i]
 return [price?'From '+esc(price):time?'Price varies':'Personalized quote',time?esc(time):'Timing by consultation'].join(' · ')
}
const instagram=()=>external(salon.instagram,'Instagram')
function catalog(g,booking){
 const items=list3.map(([group,title,description],i)=>{
  if(group!==g)return ''
  const direct=booking&&(!intakeKey||i<7)&&schedule(i)
  const content=`<strong>${title}</strong><b>${direct?'Square ↗':booking?'Details':'Explore'}</b>${booking?'':'<span>'+description+'</span>'}<span class="rate">${rate(i)}</span>`
  return direct?`<a class="item" href="${esc(direct)}" rel="noreferrer">${content}</a>`:link('visit/'+i,content,'item')
 }).join('')
 const list=`<div class="offer">${items}</div>`
 const lead=booking?'Select a service to see availability or request a personalized quote.':services[g]
 return titleBlock(booking?'Appointments':'Velvet &amp; Vivid Creations',booking?'Book a <em>visit</em>':'The service <em>menu</em>')+
 choices(booking?'book':'services',g)+`<p class="intro">${lead}</p>`+
 (booking||g==='consultation'?'<div class="booking-list">'+list+'</div>':'<div class="board"><div class="portrait">'+pageImage({velvet:17,vivid:4,style:20}[g])+'</div>'+list+'</div>')+
 actions(booking?external(square(salon.booking),'All Square appointments'):gold('book/'+g,'Book a visit'),link('concierge','Find my color'),link('new','First visit'),link('care/'+g,'Care guide'),!booking&&g!=='consultation'?link(g,'Explore '+names[g]):'')
}
function visit(arg){
 const i=list3.findIndex((_,j)=>String(j)===arg)
 if(i<0)return catalog('velvet',true)
 const [g,title,description]=list3[i],url=schedule(i)
 const n=Number(location.hash.split('/')[3])
 const look=byNumber(n)
 const photoNum=look?n:examples[i][0]
 const book=url?external(url,'Book on Square',true):gold('visit/7','Book a consultation')
 const buttons=intakeKey?actions(requestLink(i,look?n:null),link('contact','Questions?')):actions(book,link('contact','Contact Kaylee'))
 return `<div class="spread selection${look?' chosen':''}"><div class="window">${pageImage(photoNum)}</div><div>
 ${titleBlock(look?'Inspired by '+esc(look[1]):names[g],esc(title))}
 <p class="metadata">${rate(i)}</p><p>${description} ${upkeep[i]}</p>
 ${buttons}<p class="note">${intakeKey?'Requests do not reserve an appointment.':url?'Confirm your time and price on Square.':'Choose a consultation to discuss pricing and timing.'}</p>
 ${actions(link('book/'+g,'Change service'),link('care/'+g,'Care guide'))}</div></div>`+
 featured(examples[i],g==='consultation'?'Inspiration for your visit':'Explore the finish',g==='style'?'style':'all')
}

function collection(g){
 const film=['velvet','vivid'].includes(g)
 const title=film?'<em>'+names[g]+'</em> Collection':g==='style'?'Tailored <em>Hair Design</em>':'Color <em>consultation</em>'
 const visual=film?`<video aria-label="${names[g]} hair color" playsinline muted loop preload="none" poster="${names[g]}Still.webp" src="${names[g]}-10s.mp4"></video><button aria-label="Play animation">▶</button>`:pageImage(g==='style'?23:9)
 const samples={velvet:[2,17,22],vivid:[26,16,4],style:[1,25,20]}
 const next=g==='consultation'?actions(intakeKey?requestLink(7):external(schedule(7),'Book a consultation',true),link('new','Your first visit')):
 actions(gold('book/'+g,g==='style'?'Book styling':'Book '+names[g]),link('gallery/'+g,'View portfolio'))
 const other=g==='velvet'?'vivid':'velvet'
 return `<div class="spread collection"><div class="window">${visual}</div><div>
 ${titleBlock(film?'The color collections':g==='style'?'Cuts · Braids · Occasions':'30 minutes · Price varies',title)}
 <p>${services[g]}</p>${next}<div class="rows">
 ${film?link(other,'Explore '+names[other],'line'):link('services/'+g,'See services','line')}
 ${link('concierge','Find my color','line')}</div></div></div>`+
 (samples[g]?featured(samples[g],g==='style'?'From cuts to occasions':'From the '+names[g]+' portfolio',g):'')
}
function about(){
 return `<div class="spread bio"><div class="window"><img class="salon-photo" src="kaylee.webp" alt="Kaylee, stylist at Velvet &amp; Vivid Creations" width="1152" height="1536"></div>
 <div>${titleBlock('Rockledge · Florida','Meet <em>Kaylee</em>')}
 <p>I trained in New York and have spent 11 of my 13 years as a hairstylist here on Florida’s Space Coast.</p>
 <p>I love both sides of color, from soft, dimensional brunettes and lived-in blondes to vivid fantasy shades. When we meet, I want to know how you wear your hair on an ordinary morning and how often you want to come back.</p>
 <p>I also style hair for special occasions and work on the production team for fashion shows. I’m dual licensed in Florida, with a background in skin care and cosmetics.</p>
 <p>Outside the salon, you’ll find me at a music festival, in a hot yoga class, planning my next trip or spending time with my two pets.</p>
 ${actions(gold('book','Book with me'),link('gallery','See my work'),link('contact','Get in touch'))}</div></div>`
}
function contactPage(){
 return titleBlock('Space Coast · Florida','Contact <em>Kaylee</em>')+
 `<div class="contact-grid"><section><h2>Get in touch</h2>
 ${actions(intakeKey?requestLink(7):link('consultation','Consultation details'),instagram(),contact())}
 <p class="note">For color questions, include your recent color history and a photo in daylight.</p></section>
</div>`+
 actions(gold('book','Book a visit'),link('policies','Appointment policies'),link('new','First visit'))
}
const faq=(heading,copy,open=false)=>`<details${open?' open':''}><summary>${heading}</summary><p>${copy}</p></details>`
function guests(policies){
 const steps=[
 ['Discover','Pick a look you love and one you’d like to avoid.','gallery','Browse the portfolio'],
 ['Consult','Tell Kaylee about past color, box dye and lightening. Start here for a major change.','consultation','Plan a consultation'],
 ['Book','Choose your service and confirm the time, price and terms with Kaylee or in Square.','book','Choose a service'],
 ['Prepare','Bring your inspiration photos. For an event, bring any veil or hair accessories.','contact','Contact Kaylee']
 ]
 return titleBlock('New guests',policies?'Appointment <em>policies</em>':'Your <em>first visit</em>')+
 (policies?'':actions(intakeKey?requestLink(7):external(schedule(7),'Book a consultation',true),link('book','I know my service'))+
 '<ol class="steps">'+steps.map(([label,copy,route,action])=>`<li><h2>${label}</h2><p>${copy}</p>${link(route,action,'inline-link')}</li>`).join('')+'</ol>')+
 '<section class="guidance">'+(policies?'':'<h2>Before your visit</h2>')+
 faq('Deposits & pricing','Confirm the quote and any deposit required before booking. Review the amount and payment terms on Square or ask Kaylee directly.',policies)+
 faq('Cancellations & rescheduling','Please reschedule or cancel at least one day before your appointment. Use your Square confirmation to make changes before the cutoff, or contact Kaylee for help.')+
 faq('Running late?','Send Kaylee your estimated arrival time on Instagram so Kaylee can confirm what will fit into the remaining appointment.')+
 faq('What happens at my visit?','We’ll review your inspiration, routine and budget, then agree on the service, timing and price before we start. We’ll finish with home care and your next steps.')+
 '</section>'+actions(link('contact','Contact Kaylee'),policies?link('new','First visit'):link('policies','Appointment policies'))
}
function care(g){
 const guide={velvet:'Root retouch · 6–8 weeks',vivid:'Color refresh · 4–6 weeks',style:'Before an event',consultation:'Before your appointment'}[g]
 const items=careSections[g]
 return titleBlock('Maintenance guides',(g==='style'?'Styling':names[g])+' <em>guide</em>')+
 choices('care',g)+`<div class="board care-board"><div class="portrait">${pageImage({velvet:10,vivid:6,style:1,consultation:9}[g])}</div>
 <section class="guide"><h2>${guide}</h2>${items.map(([h,c],i)=>faq(h,c,i===0)).join('')}
 ${g==='style'?'<h2>Texture &amp; treatments</h2>'+textureCare.map(([h,c])=>faq(h,c)).join(''):''}
 ${actions(gold('book/'+g,'Plan a visit'),link('services/'+g,'Services'))}</section></div>`
}

// Answers live only in memory.
const questions=[
 ['What’s your color goal?', ['Add dimension to brunette hair','Go lighter or blonde','Try a vivid color','Correct my color']],
 ['Where are you starting?', ['Dark brown or black','Light brown or blonde','Red or vivid','Gray or mixed']],
 ['What’s your color history?', ['No previous color','Salon color','Box dye, lightener or unsure']],
 ['How much change feels right?', ['Subtle accents','A full transformation']],
 ['How much upkeep suits you?', ['Easy grow-out','Regular refreshes']]
]
let answers=[]
function recommendation([goal,base,history,change,maintenance]){
 const major=goal===3||history===2||(base===0&&goal===1)||(base===2&&goal!==2)||(base===3&&change===1)
 const i=major?7:goal===2?(change&&maintenance?4:3):goal
 const explanation=major?'Your starting color or history could affect how much can change in one visit. Start by discussing a plan before reserving color.':
 i===3?'A smaller panel lets you choose how much color shows. Bright shades still need regular refreshes.':
 i===4?'An all-over vivid shade suits a dramatic change and regular upkeep.':
 (change?'Bring a photo of your ideal finish. ':'Ask about a few soft ribbons around your face. ')+(maintenance?'Discuss a regular tone refresh.':'Keep a softer root as the color grows out.')
 return {i,explanation}
}
function quiz(){
 const k=answers.length
 if(k<questions.length){
  const [prompt,options]=questions[k]
  const cards=options.map((label,j)=>`<button data-answer="${j}">${esc(label)}</button>`).join('')
  return titleBlock('Find my color · '+(k+1)+' of '+questions.length,prompt)+
  `<progress max="${questions.length}" value="${k+1}" aria-label="Quiz progress"></progress>
  <div class="question">${cards}</div>`+
  (k?'<button class="btn" data-back>Back</button>':'<p class="note">Choose the closest match. '+(intakeKey?'Your answers are included only if you send a request.':'Your answers stay on this page.')+'</p>')
 }
 const {i,explanation}=recommendation(answers)
 const group=list3[i][0]
 return titleBlock('Your starting point',list3[i][1])+`<p>${explanation}</p><p class="metadata">${rate(i)}</p>`+
 actions(intakeKey?requestLink(i):i===7?external(schedule(7),'Book a consultation',true):gold('visit/'+i,'Review service'),intakeKey?link('visit/'+i,'Service details'):i===7?link('contact','Contact Kaylee'):link('visit/7','Consultation'),link('care/'+group,'Care guide'))+
 `<p>${upkeep[i]}</p><button class="btn" data-back>Back</button><button class="btn" data-reset>Start over</button>`
}
main.addEventListener('click',e=>{
 const button=e.target.closest('[data-answer],[data-back],[data-reset]')
 if(!button)return
 if(button.hasAttribute('data-back'))answers.pop()
 else if(button.hasAttribute('data-reset'))answers=[]
 else answers.push(Number(button.dataset.answer))
 render()
})

function page(id,arg){
 const g=groups.includes(arg)?arg:'velvet'
 const look=looks.find((_,i)=>String(i)===arg)
 if(groups.includes(id))return [names[id],collection(id)]
 switch(id){
 case 'gallery':return ['Portfolio',gallery(filters.includes(arg)?arg:'all')]
 case 'look':return look?detail(arg):page('gallery',location.hash.split('/')[3])
 case 'services':return ['Services',catalog(g,false)]
 case 'book':return ['Book a visit',catalog(g,true)]
 case 'visit':return ['Service details',visit(arg)]
 case 'care':return ['Maintenance guides',care(g)]
 case 'request':return ['Consultation',requestPage(arg)]
 case 'concierge':return ['Find my color',quiz()]
 case 'about':return ['Meet Kaylee',about()]
 case 'contact':return ['Contact Kaylee',contactPage()]
 case 'new':case 'policies':return [id==='new'?'New guests':'Appointment policies',guests(id==='policies')]
 case 'gifts':return ['Gift cards',titleBlock('Velvet &amp; Vivid Creations','Gift cards')+
  (square(salon.gifts)?external(square(salon.gifts),'Buy a gift card',true):'<p>For gift inquiries, contact Kaylee before purchasing.</p>'+gold('contact','Contact Kaylee'))]
 case 'studio':return ['Color studio',titleBlock('Color studio','Try a <em>shade</em>')+
 '<p>Preview shades on sample hair.</p><div class="art velvet" id="swatch"></div><br>'+studies.map(([n],i)=>'<button class="btn" onclick="shade('+i+')">'+n+'</button>').join('')+'<p>'+link('concierge','Find my color')+'</p>']
 default:return ['Home','']
 }
}
// Only fixed categories and bounded day gaps. No visitor keys, URLs or client details.
const activity=(()=>{
 let previous='',session={}
 const key='vv:activity'
 try{session=JSON.parse(sessionStorage.getItem(key))||{}}catch{}
 // Keep the short link's attribution even when Instagram strips the referrer.
 // Replace this history entry so refreshes, shares and Back use the homepage.
 const channels=new Map([['/ig','instagram'],['/qr','qr'],['/nfc','nfc'],['/fb','facebook']])
 const channel=channels.get(location.pathname)
 if(channel){
  try{history.replaceState(history.state,'','/')}catch{}
 }
 function source(){
  if(channel)return channel
  const tag=new URL(location.href).searchParams.get('utm_source')?.toLowerCase()
  if(['instagram','qr','nfc','facebook'].includes(tag))return tag
  if(!document.referrer)return 'direct'
  const host=new URL(document.referrer).hostname
  if(/(^|\.)facebook\.com$/.test(host))return 'facebook'
  if(/(^|\.)instagram\.com$/.test(host))return 'instagram'
  if(/(^|\.)(google|bing|duckduckgo)\.com$/.test(host))return 'search'
  return host===location.hostname?'direct':'other'
 }
 const choiceKey='vv:visits',ignoreKey='vv:exclude'
 const signals=()=>navigator.globalPrivacyControl||navigator.doNotTrack==='1'
 let eligible=false,pending=null
 // Reuse the no-store site configuration. Without a positive response, use basic totals only.
 function configure(config){
  pending=[]
  const finish=allow=>{
   if(!pending)return
   eligible=allow
   const queued=pending
   pending=null
   for(const event of queued)hit(event)
  }
  const timer=setTimeout(()=>finish(false),2500)
  config.then(c=>{clearTimeout(timer);finish(c?.returns===true)},()=>finish(false))
 }
 function ignored(){
  try{
   const flag=document.cookie?.match(/(?:^|; *)vv_exclude=([01])(?:;|$)/)
   if(flag)return flag[1]==='1'
  }catch{}
  try{return localStorage.getItem(ignoreKey)==='1'}catch{return false}
 }
 function preference(){
  try{if(/(?:^|; *)vv_optout=1(?:;|$)/.test(document.cookie))return {mode:'off'}}catch{}
  try{
   const p=JSON.parse(localStorage.getItem(choiceKey))
   if(p?.mode==='off'||p?.mode==='basic')return {mode:p.mode}
   if(p?.mode==='auto'&&Array.isArray(p.visits))return p
   // The old consent covered at most 90 days. Do not extend those dates.
   if(p?.mode==='allow'&&p.until>Date.now()&&Array.isArray(p.visits))return p
   if(p)localStorage.removeItem(choiceKey)
  }catch{}
  return {mode:'auto',visits:[]}
 }
 function recordHistory(p,now,headers){
  try{
   const today=Date.parse(new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',month:'2-digit',year:'numeric',day:'2-digit'}).format(now))/86400000
   if(!Number.isInteger(today))return
   const prior=p.visits.filter(day=>Number.isInteger(day)&&day<=today&&today-day<=270).sort((a,b)=>b-a).slice(0,6)
   const ages=prior.map(day=>today-day)
   p.visits=[today,...prior.slice(0,5)]
   localStorage.setItem(choiceKey,JSON.stringify(p))
   headers['X-VV-History']=ages.length?ages.join(','):'new'
   session.kind=ages.length?'return':'new'
   session.until=p.until
  }catch{}
 }
 function options(){
  const owner=ignored(),blocked=signals(),p=preference()
  const dialog=document.createElement('dialog')
  dialog.className='visit-options'
  dialog.setAttribute('aria-labelledby','visit-title')
  dialog.innerHTML='<h2 id="visit-title">Privacy</h2><p>We track site performance and how visitors use the site to improve browsing and booking.</p>'+
   '<details><summary>How analytics work</summary><p>Studio reports count interactions, device types and approximate locations, including U.S. city and state. Eligible browsers use visit dates from the past 270 days to recognize returns. Opting out clears these dates and stops studio analytics in this browser. Cloudflare measures performance separately.</p></details><p role="status"></p>'+
   (owner||blocked?'':p.mode==='off'?'<button value="auto">Turn studio analytics back on</button>':'<button value="off">Opt out of studio analytics</button>')+
   '<button value="close">Close</button>'
  const status=dialog.querySelector('[role=status]')
  status.textContent=owner?'Excluded through the studio dashboard.':blocked?'Studio analytics are off because of your browser settings.':p.mode==='off'?'Studio analytics are off.':p.mode==='basic'||!eligible?'Basic counts only.':'Studio analytics are on.'
  dialog.onclick=e=>{
   const mode=e.target.value
   if(mode==='close'){dialog.close();return}
   if(!['off','auto'].includes(mode)||owner||blocked)return
   session={}
   try{sessionStorage.removeItem(key)}catch{}
   try{
    const domain=/^(www\\.)?velvetandvividcreations\\.com$/.test(location.hostname)?'; Domain=velvetandvividcreations.com':''
    document.cookie='vv_optout='+(mode==='off'?'1':'0')+'; Max-Age='+(mode==='off'?31536000:0)+'; Path=/; Secure; SameSite=Lax'+domain
   }catch{}
   try{
    if(mode==='off')localStorage.setItem(choiceKey,JSON.stringify({mode}))
    else localStorage.removeItem(choiceKey)
   }catch{}
   if(preference().mode!==mode){status.textContent='This browser could not save your choice. Check site storage settings.';return}
   status.textContent=mode==='off'?'Studio analytics are off.':'Studio analytics will resume on your next visit.'
   e.target.hidden=true
   dialog.querySelector('[value="close"]').focus()
  }
  dialog.onclose=()=>{dialog.remove();menuOpener().focus()}
  document.body.append(dialog)
  dialog.showModal()
 }
 function hit(event){
  try{
   if(!location.hostname||signals()||ignored())return
   if(pending){if(pending.length<32)pending.push(event);return}
   const p=preference()
   if(p.mode==='off')return
   const now=Date.now(),events=[],headers={'Content-Type':'application/json'}
   const fresh=!session.last||now-session.last>=1800000||(channel&&channel!==session.source)
   if(fresh){
    session={source:source()}
    events.push('source:'+session.source)
   }
   if(eligible&&p.mode!=='basic'){
    if(fresh)recordHistory(p,now,headers)
    if(session.kind&&session.until===p.until)headers['X-VV-Kind']=session.kind
   }
   session.last=now
   if(event==='square'&&!session.square){events.push('squareVisit');session.square=true}
   if(event==='started'||event==='submitted'){
    if(session[event])event=''
    else session[event]=true
   }
   if(event)events.push(event)
   try{sessionStorage.setItem(key,JSON.stringify(session))}catch{}
   if(events.length)fetch('/api/activity',{method:'POST',headers,
    body:JSON.stringify(events),credentials:'omit',referrerPolicy:'no-referrer',keepalive:true}).catch(()=>{})
  }catch{} // Analytics must never interrupt a visit or a form.
 }
 document.addEventListener('click',e=>{
  const link=e.target.closest('a')
  if(link&&square(link.href)&&link.href!==salon.gifts)hit('square')
  if(e.target.closest('[data-share]'))hit('share')
 },true)
 document.addEventListener('input',e=>{
  if(e.target.closest('#intake')&&!session.started)hit('started')
 },true)
 function page(id,arg){
  const route=activeRoute()
  if(route===previous)return
  previous=route
  let event=''
  if(['velvet','vivid','gallery','book','concierge'].includes(id))event=id
  if(id==='visit'&&/^\d$/.test(arg)&&list3[arg])event='service:'+arg
  if(id==='look'&&/^\d{1,2}$/.test(arg)&&looks[arg])event='look:'+looks[arg][0]
  hit(event)
 }
 return {hit,page,options,configure}
})()
if(typeof menu!=='undefined'&&menu.append){
 const preferences=document.createElement('button')
 preferences.className='visit-link'
 preferences.type='button'
 preferences.setAttribute('aria-haspopup','dialog')
 preferences.textContent='Privacy'
 preferences.onclick=activity.options
 $('#menu-extra').append(preferences)
}

function activeRoute(){
 return location.hash.startsWith('#/')?location.hash:'#/'+(window.pageID||'')
}
function changePage(id){
 window.pageID=id
 const [title,desc]=window.pageMeta[id]
 const url='https://velvetandvividcreations.com'+window.siteURLs[id]
 $('link[rel=canonical]').href=url
 $('meta[property="og:url"]').content=url
 $('meta[property="og:title"]').content=title+' | '+salon.name
 $('meta[property="og:description"]').content=desc
 $('meta[property="og:image"]').content='https://velvetandvividcreations.com/'+(id==='about'?'kaylee.webp':id==='vivid'?'VividStill.webp':id==='style'?'photos/20.webp':'VelvetStill.webp')
 render()
}
if(window.pageMeta){
 const routes=new Map(Object.entries(window.siteURLs).map(([id,url])=>[url,id]))
 routes.set('/services','services')
 document.addEventListener('click',e=>{
  const a=e.target.closest('a')
  if(!a||a.target||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!routes.has(a.getAttribute('href')))return
  e.preventDefault()
  $('dialog[open]')?.close()
  history.pushState(null,'',a.pathname)
  changePage(routes.get(a.pathname))
 })
 window.addEventListener('popstate',()=>{
  const id=routes.get(location.pathname)
  if(id!==undefined&&id!==window.pageID)changePage(id)
 })
}
function render(){
 let [id,arg]=activeRoute().replace(/^#\/?/,'').split('?')[0].split('/')
 if(id==='portfolio')id='gallery'
 if(id==='edit')id='services'
 if(!['concierge','request','visit'].includes(id))answers=[]
 const [title,body]=page(id,arg)
 activity.page(id,arg)
 const theme=groups.includes(id)?id:groups.includes(arg)?arg:
  id==='visit'&&list3.find((_,i)=>String(i)===arg)?.[0]||''
 document.body.dataset.theme=theme
 window.vvMotion?.before(id)
 document.body.classList.toggle('home',!body)
 if(!window.siteURLs||location.hash.startsWith('#/')){
 document.title=title+' | '+salon.name
 $('meta[name=description]').content=title+' · Hair color and styling by Kaylee in '+salon.location+'.'
 }else{
 document.title=$('meta[property="og:title"]').content
 $('meta[name=description]').content=$('meta[property="og:description"]').content
 }
 main.innerHTML=body?'<article>'+body+'</article>':

 '<div class="room"><h1 class="sr">'+esc(salon.name)+'</h1>'+['velvet','vivid'].map(k=>link(k,'<span>The</span><em>'+names[k]+'</em><span>Collection</span><b>Explore  ›</b>','arch '+k)).join('')+'</div>'

 const current=({visit:'book',look:'gallery',policies:'new'})[id]||id
 document.querySelectorAll('.choices .active,.photo-filters .active').forEach(a=>a.setAttribute('aria-current','page'))
 document.querySelectorAll('nav a').forEach(a=>a.setAttribute('aria-current',a.getAttribute('href')===(window.siteURLs?.[current]??'#/'+current)?'page':'false'))

 mountIntake();closeMenu();main.focus({preventScroll:true});scrollTo(0,0)
 window.vvMotion?.after();filmControl();if(id==='studio')shade(0)
}
function routeChange(){
 const legacy=location.hash.slice(2)
 if(location.hash.startsWith('#/') && Object.hasOwn(window.siteURLs||{},legacy)){
  location.replace(window.siteURLs[legacy]+location.search)
  return
 }
 render()
}
window.onhashchange=routeChange
const siteConfig=fetch('/api/consult',{referrerPolicy:'no-referrer',credentials:'omit'}).then(r=>r.ok?r.json():null).catch(()=>null)
activity.configure(siteConfig)
routeChange()

siteConfig.then(config=>{
 if(config?.key){
  intakeKey=config.key
  if(/^#\/(request|concierge|visit|book|new|contact|consultation)/.test(activeRoute()))render()
 }else if(location.hash.startsWith('#/request/'))location.replace('#/contact')
})
