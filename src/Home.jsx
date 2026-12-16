import {useEffect,useState} from 'react'
import {Link} from 'react-router-dom'
import {supabase,fmt,track,seo,live,WA} from './lib'
const COLS='id,title,slug,excerpt,featured_image,published_at,views,featured,category_id,categories(name,slug)'

function AdBanner({slides}){
 const [i,setI]=useState(0)
 useEffect(()=>{setI(0)},[slides.length])
 useEffect(()=>{if(slides.length<2)return;const t=setTimeout(()=>setI(x=>(x+1)%slides.length),7000);return()=>clearTimeout(t)},[slides.length,i])
 const go=d=>setI(x=>(x+d+slides.length)%slides.length)
 const msg=encodeURIComponent('Hello Chris Boa Consult, I would like to advertise on your website.')
 return(<div className="max-w-7xl mx-auto px-4 pt-4"><p className="text-[11px] uppercase tracking-widest text-black/40 mb-1">Sponsored</p>
  <div className="relative aspect-[16/7] md:aspect-[4/1] bg-deep text-white overflow-hidden">
   {slides.length===0&&<a href={`https://wa.me/${WA}?text=${msg}`} target="_blank" rel="noreferrer" className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 bg-gradient-to-r from-deep to-pine"><span className="font-serif text-xl md:text-3xl font-bold">Your advert here</span><span className="text-sm md:text-base text-white/80 mt-1">Reach readers across Tatale-Sanguli. Tap to message us on WhatsApp.</span></a>}
   {slides.map((s,n)=>{
    const inner=<>{s.type==='video'?<video src={s.media_url} autoPlay muted loop playsInline className="w-full h-full object-cover"/>:<img src={s.media_url} alt="" className="w-full h-full object-cover" loading={n?'lazy':'eager'}/>}
     {s.headline&&<div className="absolute inset-0 bg-gradient-to-r from-ink/80 via-ink/30 to-transparent flex items-center"><p className="font-serif font-bold text-lg md:text-3xl max-w-[70%] px-4 md:px-8 leading-tight">{s.headline}</p></div>}</>
    const cls=`absolute inset-0 transition-opacity duration-700 ${n===i?'opacity-100':'opacity-0 pointer-events-none'}`
    return s.to?<Link key={n} to={s.to} className={cls}>{inner}</Link>:<div key={n} className={cls}>{inner}</div>})}
   {slides.length>1&&<><button aria-label="Previous" onClick={()=>go(-1)} className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/40 w-8 h-8 rounded-full z-10">‹</button><button aria-label="Next" onClick={()=>go(1)} className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/40 w-8 h-8 rounded-full z-10">›</button>
    <div className="absolute bottom-2 right-3 flex gap-1.5 z-10">{slides.map((_,n)=><button key={n} aria-label={`Advert ${n+1}`} onClick={()=>setI(n)} className={`h-1.5 rounded ${n===i?'w-6 bg-gold':'w-3 bg-white/60'}`}/>)}</div></>}
  </div></div>)}

const Top=({a})=><Link to={`/article/${a.slug}`} className="group relative block aspect-[16/10] md:aspect-[16/9] bg-pine/20 overflow-hidden">
 {a.featured_image&&<img src={a.featured_image} alt="" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"/>}
 <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent"/>
 <span className="absolute top-0 left-0 bg-gold text-ink text-xs font-bold uppercase tracking-wide px-3 py-1.5">Top story</span>
 <h1 className="absolute bottom-0 p-4 md:p-6 text-white font-bold text-2xl md:text-4xl leading-tight">{a.title}</h1></Link>

const Trend=({items})=><aside><div className="flex border-b-2 border-gold"><span className="bg-pine text-white text-xs font-bold uppercase tracking-wide px-4 py-2">Trending</span></div>
 <div className="mt-2">{items.map(a=><Link key={a.id} to={`/article/${a.slug}`} className="block py-3 border-b border-black/10 hover:text-pine"><h3 className="font-semibold text-[15px] leading-snug line-clamp-2">{a.title}</h3><p className="text-xs text-black/50 mt-1">{fmt(a.published_at)}{a.views>0&&` · ${a.views} reads`}</p></Link>)}</div></aside>

const Row=({a})=><Link to={`/article/${a.slug}`} className="group flex bg-neutral-100 hover:bg-neutral-200 transition-colors">
 <div className="w-[34%] shrink-0 aspect-[4/3] bg-pine/15 overflow-hidden">{a.featured_image&&<img loading="lazy" src={a.featured_image} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"/>}</div>
 <div className="p-3 min-w-0"><h3 className="font-semibold text-[15px] leading-snug line-clamp-3 group-hover:text-pine">{a.title}</h3><p className="text-xs text-black/50 mt-1.5">{fmt(a.published_at)}</p></div></Link>

const Section=({title,to,items})=><section className="mt-10"><div className="flex border-b-2 border-gold"><Link to={to} className="bg-pine text-white text-xs font-bold uppercase tracking-wide px-4 py-2">{title}</Link></div>
 <div className="grid sm:grid-cols-2 gap-3 mt-4">{items.map(a=><Row key={a.id} a={a}/>)}</div></section>

export default function Home(){
 const [ads,setAds]=useState([]),[all,setAll]=useState([]),[cats,setCats]=useState([]),[media,setMedia]=useState([]),[ready,setReady]=useState(false)
 useEffect(()=>{seo('','News, Technology, Education, Community Development and Digital Innovation.');track('/');(async()=>{
  const [{data:sl},{data:ar},{data:ct},{data:md}]=await Promise.all([
   supabase.from('sliders').select('*,articles(slug,title)').eq('active',true).order('position'),
   live(supabase.from('articles').select(COLS)).order('published_at',{ascending:false}).limit(60),
   supabase.from('categories').select('id,name,slug').order('id'),
   supabase.from('media').select('id,url,name').eq('type','image').not('folder','in','(articles,featured)').order('created_at',{ascending:false}).limit(12)])
  setAds((sl||[]).map(x=>({media_url:x.media_url,type:x.type,headline:x.headline||'',to:x.articles?.slug?`/article/${x.articles.slug}`:null})))
  setAll(ar||[]);setCats(ct||[]);setMedia(md||[]);setReady(true)})()},[])
 const top=all.find(x=>x.featured&&x.featured_image)||all.find(x=>x.featured_image)||all[0]
 const rest=all.filter(x=>x!==top)
 const trending=[...rest].sort((x,y)=>y.views-x.views).slice(0,5)
 const secs=cats.map(c=>({c,items:rest.filter(x=>x.category_id===c.id).slice(0,6)})).filter(s=>s.items.length)
 return(<><AdBanner slides={ads}/><div className="max-w-7xl mx-auto px-4">
  {ready&&!all.length&&<p className="mt-10 text-black/60">No publications yet. Published articles appear here.</p>}
  {top&&<div className="grid lg:grid-cols-[2fr_1fr] gap-6 mt-4"><Top a={top}/>{trending.length>0&&<Trend items={trending}/>}</div>}
  {rest.length>0&&<Section title="News" to="/category/latest-news" items={rest.slice(0,8)}/>}
  {secs.map(s=><Section key={s.c.id} title={s.c.name} to={`/category/${s.c.slug}`} items={s.items}/>)}
  {media.length>0&&<section className="mt-12"><div className="flex border-b-2 border-gold"><Link to="/gallery" className="bg-pine text-white text-xs font-bold uppercase tracking-wide px-4 py-2">Gallery</Link></div>
   <div className="flex gap-3 overflow-x-auto mt-4 pb-2">{media.map(m=><Link to="/gallery" key={m.id} className="w-44 shrink-0 aspect-[3/4] bg-pine/15 overflow-hidden"><img loading="lazy" src={m.url} alt={m.name||''} className="w-full h-full object-cover"/></Link>)}</div></section>}
 </div></>)}
