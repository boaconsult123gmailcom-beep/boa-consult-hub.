import {createClient} from '@supabase/supabase-js'
const G='https://graph.facebook.com/v21.0'
const json=(c,b)=>({statusCode:c,headers:{'content-type':'application/json'},body:JSON.stringify(b)})
export const handler=async(e)=>{
  const {SUPABASE_URL,SUPABASE_SERVICE_ROLE_KEY,SITE_URL,FB_PAGE_ID,FB_PAGE_ACCESS_TOKEN}=process.env
  const sb=createClient(SUPABASE_URL,SUPABASE_SERVICE_ROLE_KEY)
  const jwt=(e.headers.authorization||'').replace('Bearer ','')
  const {data:u}=await sb.auth.getUser(jwt); if(!u?.user) return json(401,{error:'Not signed in'})
  const {data:p}=await sb.from('profiles').select('role').eq('id',u.user.id).single()
  if(p?.role!=='admin') return json(403,{error:'Admins only'})
  if(!FB_PAGE_ID||!FB_PAGE_ACCESS_TOKEN) return json(200,{connected:false,message:'Facebook is not connected. Set FB_PAGE_ID and FB_PAGE_ACCESS_TOKEN in Netlify.'})
  if(e.httpMethod==='GET'){
    const r=await fetch(`${G}/${FB_PAGE_ID}?fields=name,fan_count,link&access_token=${FB_PAGE_ACCESS_TOKEN}`); const d=await r.json()
    return d.error?json(200,{connected:false,message:d.error.message}):json(200,{connected:true,page:d})
  }
  const {article_id,caption}=JSON.parse(e.body||'{}')
  const {data:a}=await sb.from('articles').select('slug,status').eq('id',article_id).single()
  if(!a||a.status!=='published') return json(400,{error:'Publish the article on the website first.'})
  const link=`${SITE_URL}/share/${a.slug}`
  const r=await fetch(`${G}/${FB_PAGE_ID}/feed`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({message:caption,link,access_token:FB_PAGE_ACCESS_TOKEN})})
  const d=await r.json(); const ok=!!d.id
  await sb.from('social_posts').insert({article_id,caption,status:ok?'success':'failed',fb_post_id:d.id||null,error:ok?null:(d.error?.message||'Unknown error')})
  return json(ok?200:502,ok?{ok:true,id:d.id}:{error:d.error?.message})
    }
