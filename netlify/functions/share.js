import {createClient} from '@supabase/supabase-js'
const esc=s=>String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
const plain=s=>String(s||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim()
export const handler=async(e)=>{
  const {SUPABASE_URL,VITE_SUPABASE_URL,VITE_SUPABASE_ANON_KEY,SUPABASE_SERVICE_ROLE_KEY,SITE_URL}=process.env
  const site=SITE_URL||'https://boaconsult.netlify.app'
  const sb=createClient(SUPABASE_URL||VITE_SUPABASE_URL,VITE_SUPABASE_ANON_KEY||SUPABASE_SERVICE_ROLE_KEY)
  const slug=(e.queryStringParameters?.slug||'').replace(/[^a-z0-9-]/gi,'')
  const {data:a,error}=await sb.from('articles').select('title,excerpt,content,featured_image,seo_title,seo_description,slug,status,published_at').eq('slug',slug).maybeSingle()
  const ok=a&&(a.status==='published'||(a.status==='scheduled'&&new Date(a.published_at)<=new Date()))
  if(e.queryStringParameters?.debug)return {statusCode:200,body:JSON.stringify({slug,found:!!a,ok:!!ok,error:error?.message||null,image:a?.featured_image||null})}
  if(!ok)return {statusCode:302,headers:{location:site}}
  const url=`${site}/article/${a.slug}`,t=esc(plain(a.seo_title||a.title)),d=esc(plain(a.seo_description||a.excerpt||a.content).slice(0,200))
  const img=a.featured_image?`<meta property="og:image" content="${esc(a.featured_image)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${esc(a.featured_image)}">`:''
  const html=`<!doctype html><html><head><meta charset="utf-8"><title>${t}</title><link rel="canonical" href="${url}"><meta name="description" content="${d}"><meta property="og:type" content="article"><meta property="og:site_name" content="Chris Boa Consult"><meta property="og:title" content="${t}"><meta property="og:description" content="${d}"><meta property="og:url" content="${url}">${img}<meta http-equiv="refresh" content="0;url=${url}"></head><body><a href="${url}">${t}</a></body></html>`
  return {statusCode:200,headers:{'content-type':'text/html; charset=utf-8','cache-control':'public, max-age=60'},body:html}
}
