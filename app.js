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
const link=(id,label,cls='btn')=>'<a class="'+cls+'" href="#/'+id+'">'+label+'</a>'
const nav=items=>items.map(([id,label,symbol])=>link(id,icon(symbol||id)+'<span>'+label+'</span>','nav')).join('')
menu.innerHTML=nav([['','Home','home'],['services','Services'],['gallery','Portfolio'],['book','Book'],['gifts','Gift Cards'],['about','About'],['contact','Contact'],['new','New Guests','concierge'],['care','Care Guides'],['studio','Try Your Look']])
$('#dock').innerHTML='<div class="wide">'+nav([['concierge','Color Experience'],['studio','Try Your Look'],['gallery','Portfolio'],['care','Maintenance Guides'],['gifts','Gift Cards'],['book','Book Your Appointment']])+'</div><div class="compact">'+nav([['concierge','Color'],['style','Tailored<br>Hair Design'],['gallery','Gallery'],['care','Care'],['book','Book']])+'</div>'
function closeMenu(){toggle.setAttribute('aria-expanded','false')}
toggle.onclick=()=>toggle.setAttribute('aria-expanded',String(toggle.getAttribute('aria-expanded')!=='true'))
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('dialog[open]')){closeMenu();toggle.focus()}})
document.addEventListener('click',e=>{if(!toggle.contains(e.target))closeMenu()})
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
function checkout(gift,service){
 const specific=Object.hasOwn(salon.services,service)?square(salon.services[service]):''
 const url=gift?square(salon.gifts):specific||square(salon.booking)
 return url?'<a class="btn" rel="noreferrer" href="'+esc(url)+'">'+(gift?'Buy a gift card':specific?'Book this service':'View appointments')+' on Square ↗</a>':
 '<p>Square '+(gift?'gift card purchases':'appointments')+' aren’t connected yet.</p>'+(contact()||link('services','Explore services'))
}
const names={velvet:'Velvet',vivid:'Vivid',style:'Tailored Hair Design',consultation:'Consultation'}
const services={
 velvet:'Dimensional blondes and brunettes, from soft ribbons of honey to deep espresso with a chestnut glow.',
 vivid:'Fantasy color in raspberry, violet and ruby. Choose a hidden flash of color or a full transformation.',
 style:'A new shape for everyday wear or styling for a special occasion. Bring a photo of the finish you love.',
 consultation:'Box dye, uneven color or a major change? Start with a conversation about your color history and what’s realistic.'
}
const art=id=>'<div aria-hidden="true" class="art '+id+'"></div>'
const cards=ids=>'<div class="grid">'+ids.map(id=>link(id,art(id)+'<h2>'+names[id]+' ›</h2>','card')).join('')+'</div>'
const consult=link('consultation','Plan a consultation')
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
[29,'Honey Ribbons','velvet','Fine honey blonde highlights through a deeper base'],
[30,'Pearl Blonde','velvet','Straight pale blonde hair with a soft shadow root'],
[31,'Flaxen Lengths','velvet','Long light blonde hair swept back from the face'],
[32,'Sandy Blonde','velvet','Long straight sandy blonde hair in profile']
]
const photoImage=(n,alt='',lazy=false)=>'<img class="salon-photo" src="photos/'+String(n).padStart(2,'0')+'.webp?v='+(n===26?'orchid1':'studio3')+'" alt="'+esc(alt)+'" '+(lazy?'loading="lazy"':'')+'>'
function photo(n,...args){const img=photoImage(n,...args);return [1,8,12].includes(n)?'<span class="adjusted p'+n+'">'+img+'</span>':img}
const filters=['all','velvet','vivid','style']
const styles=[1,3,8,10,11,14,16,24,25,26]
const matches=(look,f)=>f==='all'||look[2]===f||(f==='style'&&styles.includes(look[0]))
const slides=f=>looks.filter(l=>matches(l,f)).flatMap(([n,title,id,desc,extra])=>
 [n,extra].filter(Boolean).map(num=>({num,title,id,desc:desc+(num===extra?' — alternate view':'')})))
function gallery(filter){
 return '<div class="photo-filters" role="group" aria-label="Filter portfolio">'+filters.map(k=>link('gallery/'+k,names[k]||'All','btn '+(filter===k?'active':''))).join('')+'</div>'+
 '<div class="lookbook">'+looks.map((look,i)=>{
 const [n,title,id,desc]=look
 return matches(look,filter)?link('look/'+i+'/'+filter,photo(n,desc,true)+'<span>'+esc(title)+'</span>','look-card'):''
 }).join('')+'</div>'+link('concierge','Start a color consultation')+link('book/'+(filter==='all'?'':filter),'Book a visit')
}
function detail(i){
 const look=looks[i], [n,title,id,desc,extra]=look
 const f=location.hash.split('/')[3],filter=matches(look,f)?f:'all'
 return [title,'<div class="look-view">'+photo(n,desc)+(extra?photo(extra,desc+' — alternate view'):'')+'</div><p>'+desc+'.</p>'+link('gallery/'+filter,'Back to gallery')+link('book/'+(filter==='style'?filter:id),'Book a visit','btn primary')+link('concierge','Color consultation')]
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
  const {num,title,id,desc}=items[index]
  dialog.querySelector('.frame').innerHTML=photo(num,desc).replace('photos/','photos/full/')
  dialog.querySelector('.caption').textContent=title+' · '+(index+1)+' / '+items.length
  const service=f==='style'?f:id
  dialog.querySelector('.actions').innerHTML=link('book/'+service,'Book '+(service==='style'?'a style':names[id]))+link('concierge','Color consultation')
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
function page(id,arg){
 if(Object.hasOwn(names,id))return [names[id]+(['velvet','vivid'].includes(id)?' Collection':''),art(id)+'<p>'+services[id]+'</p>'+link('book/'+id,'Book '+names[id])+(id==='consultation'?link('new','New guest guide'):consult)]
 switch(id){
 case 'services':return ['Services',cards(Object.keys(names))+link('concierge','Find my color')]
 case 'gallery':return ['Portfolio',gallery(filters.includes(arg)?arg:'all')]
 case 'look':return detail(Object.hasOwn(looks,arg)&&arg!=="length"?arg:0)
 case 'concierge':return ['Color Consultation','']

 case 'new':case 'policies':return ['New Guests','<p>Bring a photo of your goal and a list of past color treatments, including box dye. Tell Kaylee how much time you like to spend styling at home.</p><p>Confirm pricing, timing and cancellation terms before booking.</p>'+consult+link('concierge','Find my color')]
 case 'gifts':return ['Gift Cards','<div class="gift"><img src="brand.webp" alt="Velvet and Vivid Creations"></div><p>Give them a color day of their own.</p>'+checkout(true)]
 case 'book':return ['Book Your Appointment','<p>'+(Object.hasOwn(names,arg)?names[arg]+' · ':'')+'Check availability and confirm your selection on Square.</p>'+checkout(false,arg)+link('new','First visit?')]
 case 'about':return ['Meet Kaylee','<p>I started training in New York and have spent 11 of my 13 years in hair here on the Space Coast. I love a soft brunette as much as a full head of fantasy color.</p><p>I’m dual licensed in Florida. Beyond the chair, you’ll find me styling for special occasions and working backstage at fashion shows.</p>'+link('services','My services')+link('contact','Contact')]
 case 'contact':return ['Contact Kaylee','<p>Independent stylist · '+esc(salon.location)+'</p>'+(contact()||'<p>Direct contact details and salon directions are pending.</p>')+link('book','Appointments')]
 case 'studio':return ['Virtual Color Studio','<p>Experimental preview · Virtual try-on is still in development. Explore illustrated shades without uploading a photo.</p>'+link('gallery','Compare shades')]
 default:return ['Home','']
 }
}
function compose(id,arg,title,body){
 const row=(k,s)=>link(k,s,'line')
 const rows=(...items)=>'<div class="rows">'+items.join('')+'</div>'
 const lead=(label,head,copy)=>'<small>'+label+'</small><h1>'+head+'</h1>'+copy
 const spread=(art,content)=>'<div class="spread"><div class="window">'+art+'</div><div>'+content+'</div></div>'
 const gold=(k,s)=>link(k,s,'btn primary')
 const brand='Velvet &amp; Vivid Creations'
 if(Object.hasOwn(names,id)){
 const name=names[id],film=id==='velvet'||id==='vivid'
 const options={
 velvet:['Honey blonde','Chestnut brunette','Soft root blends'],
 vivid:['Raspberry ribbons','Orchid violet','Hidden panels'],
 style:['Cut & shape','Event styling','Finishing touches'],
 consultation:['Color history','Inspiration photos','Upkeep & timing']
 }[id]
 return spread(film?'<video playsinline muted loop preload="none" poster="'+name+'Still.webp'+'" src="'+name+'-10s.mp4'+'"></video><button aria-label="Play animation">▶</button>':photo(id==='style'?1:9),lead(film?'The color collections':brand,'<em>'+name+'</em>'+(film?' Collection':''),'<p>'+services[id]+'</p><small>'+options.join(' &nbsp;·&nbsp; ')+'</small><br>'+gold('book/'+id,id==='consultation'?'Book a consultation':'Book '+name)+(film?link('gallery/'+id,'View portfolio'):link('new','First visit'))+rows(film?row(id==='velvet'?'vivid':'velvet','Explore '+(id==='velvet'?'Vivid':'Velvet')):row('services','All services'),row('concierge','Find my color'))))
 }
 if(id==='book')return lead('Appointments',arg&&Object.hasOwn(names,arg)?'Book <em>'+names[arg]+'</em>':'Choose a <em>service</em>',arg&&Object.hasOwn(names,arg)?'<p>'+services[arg]+'</p>'+checkout(false,arg)+link('book','Change service'):rows(...Object.keys(names).map(k=>row('book/'+k,names[k])))+link('new','First visit')+link('concierge','Help me choose'))
 if(id==='new'||id==='policies')return spread('',lead('New guests','Your <em>first visit</em>', '<p>Bring a photo of a look you love and one you’d like to avoid.</p>'+['Before you book','Your color history','Timing & upkeep','What should I bring?','Deposits & cancellations','What happens at my visit?'].map((s,i)=>'<details '+(!i?'open':'')+'><summary>'+s+'</summary><p>'+['Confirm pricing, timing and cancellation terms with Kaylee. For a major color change, start with a consultation.','Include past lightening, box dye and chemical treatments, even if the color has faded.','Tell Kaylee how you style your hair and how often you’d like to come back for a refresh.','Bring a goal photo and details of your usual styling routine. For an updo, bring any hair accessories.','Check the current terms in Square before confirming. Ask Kaylee about deposits, late arrivals and changes if anything is unclear.','Start by agreeing on the look, timing and price. Ask which steps may need another appointment and how to care for the result.'][i]+'</p></details>').join('')+gold('consultation','Plan a consultation')))
 if(id==='contact')return spread('',lead('Space Coast · Florida','Contact <em>Kaylee</em>',body+rows(row('new','Your first visit'),row('services','Browse services'))))
 if(id==='about')return spread('',lead('Independent stylist · Florida','Meet <em>Kaylee</em>',body))
 if(id==='studio')return lead('Color studio','Try a <em>shade</em>','<p>Preview a shade on sample hair. Personal photo try-on is still in development.</p><div class="art velvet" id="swatch"></div><br>'+studies.map(([n],i)=>'<button class="btn" onclick="shade('+i+')">'+n+'</button>').join('')+'<p>'+link('concierge','Find my color')+'</p>')
 return lead(brand,title,body)
}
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

const groups=['velvet','vivid','style','consultation']
const switcher=(id,g)=>'<div class="choices">'+groups.map(k=>link(id+'/'+k,id==='care'&&k==='style'?'Style':names[k],'btn '+(g===k?'active':''))).join('')+'</div>'
const top3=(s,t)=>'<small>'+s+'</small><h1>'+t+'</h1>'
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
const careRows=items=>items.map(([heading,copy])=>'<section class="care-entry"><h3>'+esc(heading)+'</h3><p>'+esc(copy)+'</p></section>').join('')
const quiz3=[['What would you love?','Brunette dimension','Lighter blonde','Fantasy color','Correct my color'],['What’s on your hair now?','No previous color','Salon color','Box dye or unsure'],['How much upkeep suits you?','Easy grow-out','Regular refreshes']]
let answers=[]
function flow(id,arg){
 let g=groups.includes(arg)?arg:'velvet'
 if(id==='services'||id==='book'){
 return top3('Velvet &amp; Vivid Creations',id==='book'?'Choose a <em>service</em>':'The service <em>menu</em>')+switcher(id,g)+'<div class="board '+g+'"><div class="portrait '+g+'">'+photo((id==='care'?{velvet:10,vivid:6,style:1,consultation:9}:{velvet:17,vivid:4,style:20,consultation:2})[g])+'</div><div class="offer"><small>Explore your options</small>'+list3.map((a,i)=>a[0]===g?link('visit/'+i,'<strong>'+esc(a[1])+'</strong><b aria-hidden="true"></b><span>'+esc(a[2])+'</span>','item'):'').join('')+'</div></div>'+link('concierge','Find my color','btn primary')+link('new','First visit?')+link('care/'+g,'Care guide')
 }
 if(id==='visit'){
 let i=list3.findIndex((_,j)=>String(j)===arg);if(i<0)i=7
 const a=list3[i],url=square(a[5])||square(salon.booking)
 return top3('Your selection',esc(a[1]))+'<p>'+esc(a[2])+'</p>'+(a[5]?'<p>See Square for current pricing and timing.</p>':'<p>Ask Kaylee about availability, pricing and timing for this look.</p>')+'<a class="btn primary" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+(a[5]?'Continue to Square':'Browse Square')+' ↗</a>'+(!a[5]?link('visit/7','Consultation'):'')+'<p>Appointments are confirmed through Square.</p>'+link('services/'+a[0],'Change service')+link('care/'+a[0],'Care guide')
 }
 if(id==='care'){
  const heading=g==='style'?'Style':names[g]+' <em>care guide</em>'
  return top3('Maintenance guides',heading)+switcher(id,g)+'<div class="board care-board '+g+'"><div class="portrait '+g+'">'+photo((id==='care'?{velvet:10,vivid:6,style:1,consultation:9}:{velvet:17,vivid:4,style:20,consultation:2})[g])+'</div><div class="offer care-copy">'+careRows(careSections[g])+(g==='style'?'<section class="texture-care"><h2>Texture &amp; Treat</h2>'+careRows(textureCare)+'</section>':'')+link('book/'+g,'Plan a visit','btn primary')+'</div></div>'
 }
 if(id==='concierge'){
 const k=answers.length
 if(k<quiz3.length)return top3('Color consultation · '+(k+1)+' of '+quiz3.length,quiz3[k][0])+'<progress max="'+quiz3.length+'" value="'+(k+1)+'" aria-label="Consultation progress"></progress><div class="pick">'+quiz3[k].slice(1).map((v,i)=>'<button onclick="answers.push('+i+');render()">'+v+' <span>→</span></button>').join('')+'</div>'+(k?'<button class="btn" onclick="answers.pop();render()">Back</button>':'')
 const [idx,reason]=recommend(answers),a=list3[idx]
 return top3('Your starting point',esc(a[1]))+'<p>'+reason+'</p><p>Final pricing, timing and suitability will be confirmed during your consultation.</p>'+link('visit/'+idx,'Review service','btn primary')+link('visit/7','Book a consultation')+link('care/'+a[0],'Care guide')+'<br><button class="btn" onclick="answers=[];render()">Start over</button>'
 }
}
let lastPage=''
function recommend([goal,h,u]){
 if(goal===3||h===2)return [7,'Review your previous color during a consultation before planning a change. Bring your color history and inspiration photos.']
 const idx=goal===2?(u?4:3):goal
 const detail=goal===2?(idx===3?'A hidden panel can be a manageable way to introduce fantasy color. ':'Explore a full fantasy color plan with regular refreshes. '):(u?'Discuss a refresh schedule. ':'Ask about keeping your natural root for an easier grow-out. ')
 return [idx,detail+(h===1?'Bring details of your salon color. ':'')+'Discuss your desired look and a personalized maintenance plan during your consultation.']
}
function render(){
 let [id,arg]=location.hash.replace(/^#\/?/,'').split('?')[0].split('/')
 if(id==='portfolio')id='gallery'
 if(id==='edit')id='services'
 if(id==='concierge'&&lastPage!==id)answers=[]
 lastPage=id
 const custom=flow(id,arg)
 const [title,body]=custom?[({services:'Services',book:'Book Your Appointment',visit:'Service Details',care:'Maintenance Guides',concierge:'Color Consultation'}[id]||id),custom]:page(id,arg)
 window.vvMotion?.before(id)
 document.body.classList.toggle('home',!body)
 document.title=title+' | '+salon.name
 $('meta[name=description]').content=title+' · Hair color and styling by Kaylee in '+salon.location+'.'
 main.innerHTML=body?'<article>'+(custom||compose(id,arg,title,body))+'</article>':
 '<div class="room"><h1 class="sr">'+esc(salon.name)+'</h1>'+['velvet','vivid'].map(k=>link(k,'<span>The</span><em>'+names[k]+'</em><span>Collection</span><b>Explore  ›</b>','arch '+k)).join('')+'</div>'
 document.querySelectorAll('nav a').forEach(a=>a.setAttribute('aria-current',a.hash==='#/'+id?'page':'false'))
 if($('.compare input'))$('.compare input').oninput=e=>$('.compare').style.setProperty('--split',e.target.value+'%')
 closeMenu();main.focus({preventScroll:true});scrollTo(0,0)
 window.vvMotion?.after();filmControl();if(id==='studio')shade(0)
}
window.onhashchange=render
render()
