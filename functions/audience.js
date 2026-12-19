// Compute period totals from daily histograms. No cross-visit key leaves the browser.
export function audience(rows,start,end){
 const n={},prior=Array(7).fill(0)
 let joinedAgain=0
 for(const {day,metric,hits} of rows){
  if(day<start||day>end)continue
  if(metric.startsWith('back:')){
   const [,k,age]=metric.split(':')
   if(+age<=(Date.parse(day)-Date.parse(start))/86400000){
    if(k==='second')joinedAgain+=hits
    else prior[+k]+=hits
   }
  }else n[metric]=(n[metric]||0)+hits
 }
 const total=k=>n[k]||0
 const group=(prefix,label)=>({label,visits:total(prefix),square:total(prefix+':square'),requests:total(prefix+':submitted')})
 const cohorts=[group('cohort:new','First visits'),group('cohort:return','Return visits')]
 const tracked=cohorts[0].visits+cohorts[1].visits
 // kth visit in the range = has k-1 previous visits inside the range but not k.
 const atLeast=[tracked-prior[1],prior[1]-prior[2],prior[3]-prior[4],prior[5]-prior[6]]
 const unique=Math.max(0,atLeast[0])
 const returning=Math.max(0,Math.min(unique,unique-cohorts[0].visits+joinedAgain))
 const series=(names,prefix)=>names.map(([key,label])=>[label,total(prefix+key)])
 return {tracked,unique,returning,cohorts,
  devices:['Mobile','Desktop','Tablet','Unknown'].map(name=>group('device:'+name.toLowerCase(),name)),
  frequency:['1 visit','2–3 visits','4–5 visits','6+ visits'].map((label,i)=>[label,Math.max(0,atLeast[i]-(atLeast[i+1]||0))]),
  gaps:series([['0','Same day'],['1','Next day'],['7','2–7 days'],['30','8–30 days'],['90','31–90 days'],['180','91–180 days'],['270','181–270 days']],'gap:'),
  areas:series([['local','Space Coast area'],['fl','Other Florida'],['us','Other US'],['world','Outside US'],['unknown','Unknown']],'area:')}
}
