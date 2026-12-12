import {createClient} from '@supabase/supabase-js'
export const handler=async()=>{
  const {SUPABASE_URL,SUPABASE_SERVICE_ROLE_KEY,SITE_URL}=process.env
  const sb=createClient(SUPABASE_URL,SUPABASE_SERVICE_ROLE_KEY)
  const {data}=await sb.from('articles').select('slug,updated_at').or(`status.eq.published,and(status.eq.scheduled,published_at.lte.${new Date().toISOString()})`)
  const {data:c}=await sb.from('categories').select('slug')
  const u=[SITE_URL+'/',...(c||[]).map(x=>`${SITE_URL}/category/${x.slug}`)].map(l=>`<url><loc>${l}</loc></url>`).concat((data||[]).map(a=>`<url><loc>${SITE_URL}/article/${a.slug}</loc><lastmod>${a.updated_at}</lastmod></url>`))
  return {statusCode:200,headers:{'content-type':'application/xml'},body:`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${u.join('')}</urlset>`}
}
