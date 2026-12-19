import {audience} from './audience.js'
// Aggregate counters only. No event log, identifiers, raw referrers or form values.
const eastern = new Intl.DateTimeFormat('en-CA',{
 timeZone:'America/New_York', year:'numeric',month:'2-digit',day:'2-digit'
})
export const dayKey = date=>eastern.format(date)
export function calendar(days,now=new Date()){
 const end=Date.parse(dayKey(now)+'T00:00:00Z')
 return Array.from({length:days},(_,i)=>new Date(end-(days-i-1)*86400000).toISOString().slice(0,10))
}
const table=`CREATE TABLE IF NOT EXISTS web_daily (
 day TEXT NOT NULL, metric TEXT NOT NULL, hits INTEGER NOT NULL DEFAULT 0,
 PRIMARY KEY(day,metric)) WITHOUT ROWID`
async function ready(db){
 await db.prepare(table).run()
}
export async function increment(db,events){
 const day=dayKey(new Date())
 const values=events.map(()=>'(?,?,1)').join(',')
 const write=()=>db.prepare('INSERT INTO web_daily(day,metric,hits) VALUES '+values+
  ' ON CONFLICT(day,metric) DO UPDATE SET hits=hits+1').bind(...events.flatMap(e=>[day,e])).run()
 try{await write()}catch(err){
  if(!String(err).includes('no such table'))throw err
  await ready(db)
  await write()
 }
}
export async function report(db,days){
 const dates=calendar(days)
 await ready(db)
 // Only read timestamps and queue counts from intake, never details or images.
 const [{results:daily},{results:queue},{results:received}]=await Promise.all([
  db.prepare('SELECT day,metric,hits FROM web_daily WHERE day BETWEEN ? AND ? ORDER BY day').bind(dates[0],dates.at(-1)).all(),
  db.prepare('SELECT status,count(*) AS total FROM consultations GROUP BY status').all(),
  db.prepare("SELECT created FROM consultations WHERE created>=?").bind(dates[0]).all()
 ])
 const trend=dates.map(day=>({day,visits:0,requests:0}))
 const index=new Map(trend.map(row=>[row.day,row]))
 const totals={}
 for(const {day,metric,hits} of daily){
  if(metric.startsWith('back:'))continue
  totals[metric]=(totals[metric]||0)+hits
  if(metric.startsWith('source:'))index.get(day).visits+=hits
 }
 for(const row of received){
  const entry=index.get(dayKey(new Date(row.created)))
  if(entry)entry.requests++
 }
 return {trend,totals,audience:audience(daily,dates[0],dates.at(-1)),queue:Object.fromEntries(queue.map(r=>[r.status,r.total]))}
}
