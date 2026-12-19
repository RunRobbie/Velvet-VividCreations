// Disabled unless the owner configures a sender, a narrowly scoped secret and individual delivery flags.
export async function notify(env,email){
 if(!env.EMAIL_SEND_TOKEN||!env.MAIL_FROM||!/^[a-f0-9]{32}$/.test(env.MAIL_ACCOUNT_ID||''))return
 async function send(to,subject,text){
  if(!/^[^\s,;<>@]+@[^\s,;<>@]+\.[^\s,;<>@]+$/.test(to))return
  const result=await fetch('https://api.cloudflare.com/client/v4/accounts/'+env.MAIL_ACCOUNT_ID+'/email/sending/send',{
   method:'POST',headers:{Authorization:'Bearer '+env.EMAIL_SEND_TOKEN,'Content-Type':'application/json'},
   body:JSON.stringify({from:env.MAIL_FROM,to:[to],subject,text})
  })
  if(!result.ok||!(await result.json()).success)throw Error('Email not accepted')
 }
 const jobs=[]
 if(env.STAFF_ALERTS==='true'){
  for(const address of new Set([env.INBOX_EMAIL,env.INBOX_EMAIL_2].filter(Boolean))){
   jobs.push(send(address,'New consultation request','Open the private inbox to review a new request.\nhttps://velvetandvividcreations.com/inbox'))
  }
 }
 if(env.CLIENT_RECEIPTS==='true')jobs.push(send(email,'Velvet & Vivid Creations | Request received',
  'Thank you for your request. Your details are saved for review. This does not reserve an appointment. For questions or if you did not submit a request, visit https://velvetandvividcreations.com/contact.'))
 for(const result of await Promise.allSettled(jobs))if(result.status==='rejected')console.warn('Consultation email delivery failed')
}
