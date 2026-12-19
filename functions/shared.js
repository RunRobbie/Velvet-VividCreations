export const host = 'velvet-vividcreations.pages.dev'
export const allowedHosts = new Set([host, 'velvetandvividcreations.com', 'www.velvetandvividcreations.com'])
export const headers = {'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Cross-Origin-Resource-Policy':'same-origin'}
export const json = (data,status=200)=>Response.json(data,{status,headers})
export const fail = (message,status=400)=>json({message},status)
export const ready = env=>Boolean(env.DB && env.CLIENT_PHOTOS && env.TURNSTILE_SECRET_KEY && env.TURNSTILE_SITE_KEY &&
 env.INTAKE_ENABLED==='true' && /^[a-z0-9-]+$/.test(env.ACCESS_TEAM||'') && /^[a-f0-9]{64}$/.test(env.ACCESS_AUD||'') && env.INBOX_EMAIL)
export async function init(db){
 await db.prepare(`CREATE TABLE IF NOT EXISTS consultations (
 id TEXT PRIMARY KEY, created TEXT NOT NULL, details TEXT NOT NULL,
 inspiration INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'New')`).run()
}
