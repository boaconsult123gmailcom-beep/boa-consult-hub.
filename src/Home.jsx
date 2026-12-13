import {useEffect,useState} from 'react'
import {Link} from 'react-router-dom'
import {supabase,fmt,track,seo,live} from './lib'
const COLS='id,title,slug,excerpt,featured_image,published_at,views,category_id,categories(name,slug)'

function Banner({slides}){
 const [i,setI]=useState(0)
 useEffect(()=>{setI(0)},[slides.length])
 useEffect(()=>{if(slides.length<2)return;const t=setTimeout(()=>setI(x=>(x+1)%slides.length),6500);return()=>clearTimeout(t)},[slides.length,i])
 const go=d=>setI(x=>(x+d+slides.length)%slides.length),s=slides[i]
 return(<section className="relative h-[58vh] min-h-[380px] max-h-[640px] bg-deep text-white overflow-hidden">
  {slides.map((x,n)=><div key={n} className={`absolute inset-0 transition-opacity duration-1000 ${n===i?'opacity-100':'opacity-0'}`}>
   {x.type==='video'?<video src={x.media_url} autoPlay muted loop playsInline className="w-full h-full object-cover"/>:<img src={x.media_url} alt="" className="w-full h-full object-cover" loading={n?'lazy':'eager'}/>}</div>)}
  <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-transparent"/>
  <div className="absolute bottom-0 inset-x-0 max-w-7xl mx-auto px-4 pb-10">
   <span className="bg-gold text-ink text-xs font-bold px-2.5 py-1 uppercase tracking-wide">Top story</span>
   {s?(s.to?<Link to={s.to}><h1 className="text-3xl md:text-5xl font-bold leading-tight max-w-3xl mt-3 hover:text-gold transition-colors">{s.headline}</h1></Link>:<h1 className="text-3xl md:text-5xl font-bold leading-tight max-w-3xl mt-3">{s.headline}</h1>)
    :<h1 className="text-3xl md:text-5xl font-bold leading-tight max-w-3xl mt-3">Stories that move our communities forward</h1>}</div>
  {slides.length>1&&<><button aria-label="Previous" onClick={()=>go(-1)} className="absolute left-3 top-1/3 bg-black/40 w-10 h-10 rounded-full">‹</button><button aria-label="Next" onClick={()=>go(1)} className="absolute right-3 top-1/3 bg-black/40 w-10 h-10 rounded-full">›</button>
   <div className="absolute bottom-4 right-4 flex gap-1.5">{slides.map((_,n)=><button key={n} aria-label={`Slide ${n+1}`} onClick={()=>setI(n)} className={`h-1.5 rounded ${n===i?'w-8 bg-gold':'w-4 bg-white/50'}`}/>)}</div></>}
 </section>)}

const Row=({a})=><Link to={`/article/${a.slug}`} className="group flex bg-neutral-100 hover:bg-neutral-200 transition-colors">
 <div className="w-[34%] shrink-0 aspect-[4/3] bg-pine/15 overflow-hidden">{a.featured_image&&<img loading="lazy" src={a.featured_image} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"/>}</div>
 <div className="p-3 min-w-0"><h3 className="font-semibold text-[15px] leading-snug line-clamp-3 group-hover:text-pine">{a.title}</h3><p className="text-xs text-black/50 mt-1.5">{fmt(a.published_at)}</p></div></Link>

const Section=({title,to,items})=><section className="mt-10"><div className="flex border-b-2 border-gold"><Link to={to} className="bg-pine text-white text-xs font-bold uppercase tracking-wide px-4 py-2">{title}</Link></div>
 <div className="grid sm:grid-cols-2 gap-3 mt-4">{items.map(a=><Row key={a.id} a={a}/>)}</div></section>

export default function Home(){
 const [slides,setSlides]=useState([]),[all,setAll]=useState([]),[cats,setCats]=useState([]),[media,setMedia]=useState([]),[ready,setReady]=useState(false)
 useEffect(()=>{seo('','News, Technology, Education, Community Development and Digital Innovation.');track('/');(async()=>{
  const [{data:sl},{data:ar},{data:ct},{data:md}]=await Promise.all([
   supabase.from('sliders').select('*,articles(slug,title)').eq('active',true).order('position'),
   live(supabase.from('articles').select(COLS)).order('published_at',{ascending:false}).limit(60),
   supabase.from('categories').select('id,name,slug').order('id'),
   supabase.from('media').select('id,url,name').eq('type','image').order('created_at',{ascending:false}).limit(12)])
  const a=ar||[]
  setSlides(sl&&sl.length?sl.map(x=>({media_url:x.media_url,type:x.type,headline:x.headline||x.articles?.title||'',to:x.articles?.slug?`/article/${x.articles.slug}`:null})):a.filter(x=>x.featured_image).slice(0,4).map(x=>({media_url:x.featured_image,type:'image',headline:x.title,to:`/article/${x.slug}`})))
  setAll(a);setCats(ct||[]);setMedia(md||[]);setReady(true)})()},[])
 const trending=[...all].sort((x,y)=>y.views-x.views).slice(0,5)
 const secs=cats.map(c=>({c,items:all.filter(x=>x.category_id===c.id).slice(0,6)})).filter(s=>s.items.length)
 return(<><Banner slides={slides}/><div className="max-w-7xl mx-auto px-4">
  {ready&&!all.length&&<p className="mt-10 text-black/60">No publications yet. Published articles appear here.</p>}
  <div className="grid lg:grid-cols-[1fr_320px] gap-10"><div>
   {all.length>0&&<Section title="Latest news" to="/category/latest-news" items={all.slice(0,8)}/>}
   {secs.map(s=><Section key={s.c.id} title={s.c.name} to={`/category/${s.c.slug}`} items={s.items}/>)}</div>
   <aside className="mt-10">{trending.length>0&&<><div className="flex border-b-2 border-gold"><span className="bg-pine text-white text-xs font-bold uppercase tracking-wide px-4 py-2">Trending</span></div>
    <div className="grid gap-3 mt-4">{trending.map(a=><Row key={a.id} a={a}/>)}</div></>}</aside></div>
  {media.length>0&&<section className="mt-12"><div className="flex border-b-2 border-gold"><Link to="/gallery" className="bg-pine text-white text-xs font-bold uppercase tracking-wide px-4 py-2">Gallery</Link></div>
   <div className="flex gap-3 overflow-x-auto mt-4 pb-2">{media.map(m=><Link to="/gallery" key={m.id} className="w-44 shrink-0 aspect-[3/4] bg-pine/15 overflow-hidden"><img loading="lazy" src={m.url} alt={m.name||''} className="w-full h-full object-cover"/></Link>)}</div></section>}
 </div></>)}
