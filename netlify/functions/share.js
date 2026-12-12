import {createClient} from '@supabase/supabase-js'
const esc=s=>String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
export const handler=async(e)=>{
  const {SUPABASE_URL,SUPABASE_SERVICE_ROLE_KEY,SITE_URL}=process.env
  const sb=createClient(SUPABASE_URL,SUPABASE_SERVICE_ROLE_KEY)
  const slug=(e.queryStringParameters?.slug||'').replace(/[^a-z0-9-]/gi,'')
  const {data:a}=await sb.from('articles').select('title,excerpt,featured_image,seo_title,seo_description,slug,status,published_at').eq('slug',slug).single()
  const ok=a&&(a.status==='published'||(a.status==='scheduled'&&new Date(a.published_at)<=new Date()))
  if(!ok) return {statusCode:302,headers:{location:SITE_URL}}
  const url=`${SITE_URL}/article/${a.slug}`, t=esc(a.seo_title||a.title), d=esc(a.seo_description||a.excerpt)
  const html=`<!doctype html><html><head><meta charset="utf-8"><title>${t}</title><link rel="canonical" href="${url}"><meta name="description" content="${d}">
<meta property="og:type" content="article"><meta property="og:site_name" content="Chris Boa Consult"><meta property="og:title" content="${t}"><meta property="og:description" content="${d}"><meta property="og:url" content="${url}">
${a.featured_image?`<meta property="og:image" content="${esc(a.featured_image)}"><meta name="twitter:card" content="summary_large_image">`:''}
<meta http-equiv="refresh" content="0;url=${url}"></head><body><a href="${url}">${t}</a></body></html>`
  return {statusCode:200,headers:{'content-type':'text/html; charset=utf-8'},body:html}
}
