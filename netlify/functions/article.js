import {createClient} from '@supabase/supabase-js'
const esc=s=>String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
const plain=s=>String(s||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim()
export const handler=async(e)=>{
  const {SUPABASE_URL,VITE_SUPABASE_URL,VITE_SUPABASE_ANON_KEY,SUPABASE_SERVICE_ROLE_KEY,SITE_URL}=process.env
  const site=SITE_URL||'https://boaconsult.netlify.app'
  const slug=(e.queryStringParameters?.slug||'').replace(/[^a-z0-9-]/gi,'')
  let html=''
  try{html=await (await fetch(site+'/index.html')).text()}catch{}
  if(!html)return {statusCode:302,headers:{location:site}}
  try{
    const sb=createClient(SUPABASE_URL||VITE_SUPABASE_URL,VITE_SUPABASE_ANON_KEY||SUPABASE_SERVICE_ROLE_KEY)
    const {data:a}=await sb.from('articles').select('title,excerpt,content,featured_image,seo_title,seo_description,slug,status,published_at').eq('slug',slug).maybeSingle()
    const ok=a&&(a.status==='published'||(a.status==='scheduled'&&new Date(a.published_at)<=new Date()))
    if(ok){
      const url=`${site}/article/${a.slug}`,t=esc(plain(a.seo_title||a.title)),d=esc(plain(a.seo_description||a.excerpt||a.content).slice(0,200))
      const tags=`<link rel="canonical" href="${url}"><meta name="description" content="${d}"><meta property="og:type" content="article"><meta property="og:site_name" content="Chris Boa Consult"><meta property="og:title" content="${t}"><meta property="og:description" content="${d}"><meta property="og:url" content="${url}">${a.featured_image?`<meta property="og:image" content="${esc(a.featured_image)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${esc(a.featured_image)}">`:''}`
      html=html.replace(/<meta name="description"[^>]*>/,'').replace(/<title>.*?<\/title>/,`<title>${t} | Chris Boa Consult</title>`).replace('</head>',tags+'</head>')
    }
  }catch{}
  return {statusCode:200,headers:{'content-type':'text/html; charset=utf-8','cache-control':'public, max-age=60'},body:html}
}
