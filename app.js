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
$('#dock').innerHTML='<div class="wide">'+nav([['concierge','Color Experience'],['studio','Try Your Look'],['gallery','Transformation Gallery'],['care','Maintenance Guides'],['gifts','Gift Cards'],['book','Book Your Appointment']])+'</div><div class="compact">'+nav([['concierge','Color'],['style','Cut & Style'],['gallery','Gallery'],['care','Care'],['book','Book']])+'</div>'
function closeMenu(){toggle.setAttribute('aria-expanded','false')}
toggle.onclick=()=>toggle.setAttribute('aria-expanded',String(toggle.getAttribute('aria-expanded')!=='true'))
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeMenu();toggle.focus()}})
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
const names={velvet:'Velvet',vivid:'Vivid',style:'Cut & Style',consultation:'Consultation'}
const services={
 velvet:'Dimensional blondes and brunettes, from soft ribbons of honey to deep espresso with a chestnut glow.',
 vivid:'Fantasy color in raspberry, violet and ruby. Choose a hidden flash of color or a full transformation.',
 style:'A new shape for everyday wear or styling for a special occasion. Bring a photo of the finish you love.',
 consultation:'Box dye, uneven color or a major change? Start with a conversation about your color history and what’s realistic.'
}
const art=id=>'<div aria-hidden="true" class="art '+id+'"></div>'
const cards=ids=>'<div class="grid">'+ids.map(id=>link(id,art(id)+'<h2>'+names[id]+' ›</h2>','card')).join('')+'</div>'
const consult=link('consultation','Plan a consultation')
const sample='Illustrative color studies · No client photos'
const studies=[
 ['Chestnut ribbons','velvet','Warm highlights against a deep brunette base.','none'],
 ['Honey blonde','velvet','Soft golden dimension with brighter ends.','sepia(.85) brightness(1.65)'],
 ['Raspberry silk','vivid','A deep berry base with bright pink accents.','none'],
 ['Black orchid','vivid','Violet over dark roots for a cooler finish.','hue-rotate(-62deg)']
]
function gallery(filter){
 return '<p>'+sample+'</p>'+['all','velvet','vivid'].map(k=>link('gallery/'+k,names[k]||'All','btn '+(filter===k?'active':''))).join('')+
 '<div class="grid">'+studies.map(([title,id,,tone],i)=>filter==='all'||filter===id?link('look/'+i,'<div style="filter:'+tone+'">'+art(id)+'</div><h2>'+title+' ›</h2>','card'):'').join('')+'</div>'
}
function detail(i){
 const [title,id,desc,tone]=studies[i]
 return [title,'<p>Illustrative before &amp; after · Drag or use arrow keys</p><div class="compare '+id+'"><div class="after '+id+'" style="filter:'+tone+'"></div><span>Before</span><span>After</span><input aria-label="Before image percentage" type="range" value="50"></div><p>'+desc+'</p>'+link(id,'Explore '+names[id])+link('gallery','All studies')]
}
const questions=[['What’s your goal?','Natural dimension','Fantasy color','Color correction'],['Your color history?','Untreated','Salon color','Box dye or unsure'],['Preferred upkeep?','Easy grow-out','Regular refreshes']]
function quiz(){
 return '<form autocomplete="off">'+questions.map(([title,...options],i)=>'<fieldset><legend>'+title+'</legend>'+options.map((o,j)=>'<label><input type="radio" name="q'+i+'" value="'+j+'" required>'+o+'</label>').join('')+'</fieldset>').join('')+'<button class="btn">Find my collection</button></form>'
}
function result(e){
 e.preventDefault()
 const [goal,history,care]=[...new FormData(e.target).values()]
 const id=goal==='2'||history==='2'?'consultation':goal==='1'?'vivid':'velvet'
 const advice=id==='consultation'?services.consultation:care==='1'?'Discuss a refresh schedule to keep the tone you love.':id==='vivid'?'Try a hidden panel of color for a softer grow-out.':'Ask for a blended root to soften the grow-out.'
 main.innerHTML='<article><small>Your starting point</small><h1>'+names[id]+'</h1><p>'+advice+' Your final plan depends on a consultation.</p>'+link(id,'Explore '+names[id])+'<button class="btn" id="again">Start over</button></article>'
 $('#again').onclick=render
 main.focus();scrollTo(0,0)
}
function page(id,arg){
 if(Object.hasOwn(names,id))return [names[id]+(['velvet','vivid'].includes(id)?' Collection':''),art(id)+'<p>'+services[id]+'</p>'+link('book/'+id,'Book '+names[id])+(id==='consultation'?link('new','New guest guide'):consult)]
 switch(id){
 case 'services':return ['Services',cards(Object.keys(names))+link('concierge','Find my color')]
 case 'gallery':return ['Transformation Gallery',gallery(['velvet','vivid'].includes(arg)?arg:'all')]
 case 'look':return detail(/^[0-3]$/.test(arg)?arg:0)
 case 'concierge':return ['Beauty Concierge',quiz()]
 case 'care':return ['Maintenance Guides','<p>Sample routines · Confirm your care plan with Kaylee.</p>'+Object.entries(salon.guides).map(([k,v])=>'<details><summary>'+esc(k)+'</summary><p>'+esc(v)+'</p></details>').join('')+consult]
 case 'new':case 'policies':return ['New Guests','<p>Bring a photo of your goal and a list of past color treatments, including box dye. Tell Kaylee how much time you like to spend styling at home.</p><p>Confirm pricing, timing and cancellation terms before booking.</p>'+consult+link('concierge','Find my color')]
 case 'gifts':return ['Gift Cards','<div class="gift"><img src="brand.webp" alt="Velvet and Vivid Creations"></div><p>Give them a color day of their own.</p>'+checkout(true)]
 case 'book':return ['Book Your Appointment','<p>'+(Object.hasOwn(names,arg)?names[arg]+' · ':'')+'Check availability and confirm your selection on Square.</p>'+checkout(false,arg)+link('new','First visit?')]
 case 'about':return ['Meet Kaylee','<p>I started training in New York and have spent 11 of my 13 years in hair here on the Space Coast. I love a soft brunette as much as a full head of fantasy color.</p><p>I’m dual licensed in Florida. Beyond the chair, you’ll find me styling for special occasions and working backstage at fashion shows.</p>'+link('services','My services')+link('contact','Contact')]
 case 'contact':return ['Contact Kaylee','<p>Independent stylist · '+esc(salon.location)+'</p>'+(contact()||'<p>Direct contact details and salon directions are pending.</p>')+link('book','Appointments')]
 case 'studio':return ['Virtual Color Studio','<p>Experimental preview · Virtual try-on is still in development. Explore illustrated shades without uploading a photo.</p>'+link('gallery','Compare shades')]
 default:return ['Home','']
 }
}
function render(){
 let [id,arg]=location.hash.replace(/^#\/?/,'').split('?')[0].split('/')
 if(id==='portfolio')id='gallery'
 const [title,body]=page(id,arg)
 window.vvMotion?.before(id)
 document.body.classList.toggle('home',!body)
 document.title=title+' | '+salon.name
 $('meta[name=description]').content=title+' · Hair color and styling by Kaylee in '+salon.location+'.'
 main.innerHTML=body?'<article><small>'+esc(salon.name)+'</small><h1>'+title+'</h1>'+body+'</article>':
 '<div class="room"><h1 class="sr">'+esc(salon.name)+'</h1>'+['velvet','vivid'].map(k=>link(k,'<span>The</span><em>'+names[k]+'</em><span>Collection</span><b>Explore  ›</b>','arch '+k)).join('')+'</div>'
 document.querySelectorAll('nav a').forEach(a=>a.setAttribute('aria-current',a.hash==='#/'+id?'page':'false'))
 if($('form'))$('form').onsubmit=result
 if($('.compare input'))$('.compare input').oninput=e=>$('.compare').style.setProperty('--split',e.target.value+'%')
 closeMenu();main.focus({preventScroll:true});scrollTo(0,0)
 window.vvMotion?.after()
}
window.onhashchange=render
render()
