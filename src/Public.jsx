import {useEffect,useState} from 'react'
import {Link,NavLink,Outlet,useParams,useSearchParams,useNavigate,useLocation} from 'react-router-dom'
import {supabase,fmt,waLink,shareUrl,track,WA,seo,live,visitor} from './lib'
const NAV=[['Home','/'],['Latest News','/category/latest-news'],['Education','/category/education'],['Technology','/category/technology'],['Community Development','/category/community-development'],['Politics and Governance','/category/politics-governance'],['Opinion','/category/opinion'],['Media Gallery','/gallery'],['About Us','/about'],['Contact','/contact']]
const COLS='id,title,slug,excerpt,featured_image,published_at,views,categories(name,slug)'

export function Layout(){
 const [open,setOpen]=useState(false),[b,setB]=useState([]),[q,setQ]=useState(''),nav=useNavigate(),loc=useLocation()
 useEffect(()=>{supabase.from('breaking_news').select('text').eq('active',true).then(({data})=>setB(data||[]))},[])
 useEffect(()=>{setOpen(false);window.scrollTo(0,0)},[loc.pathname])
 return(<div className="min-h-screen flex flex-col">
 <header className="bg-ink text-white sticky top-0 z-40 border-b-2 border-gold">
  <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-4">
   <Link to="/" className="font-serif text-xl font-bold tracking-tight">Chris Boa <span className="text-gold">Consult</span></Link>
   <nav className="hidden xl:flex gap-4 ml-6 text-[13px]">{NAV.map(([n,p])=><NavLink key={p} to={p} end={p==='/'} className={({isActive})=>isActive?'text-gold':'text-white/80 hover:text-white'}>{n}</NavLink>)}</nav>
   <form className="ml-auto hidden sm:block" onSubmit={e=>{e.preventDefault();q&&nav('/search?q='+encodeURIComponent(q))}}><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search publications" className="input !bg-white/10 !border-white/20 !text-white placeholder:text-white/50 w-52"/></form>
   <button aria-label="Menu" className="xl:hidden ml-auto sm:ml-2 p-2" onClick={()=>setOpen(!open)}>{open?'✕':'☰'}</button>
  </div>
  {open&&<nav className="xl:hidden bg-deep px-4 pb-4 grid gap-1">{NAV.map(([n,p])=><Link key={p} to={p} className="py-2 border-b border-white/10">{n}</Link>)}
   <form className="pt-3" onSubmit={e=>{e.preventDefault();q&&nav('/search?q='+encodeURIComponent(q))}}><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search publications" className="input"/></form></nav>}
  {b.length>0&&<div className="bg-gold text-ink overflow-hidden whitespace-nowrap text-sm font-medium"><div className="ticker inline-block py-1.5">{[...b,...b].map((x,i)=><span key={i} className="mx-10">{x.text}</span>)}</div></div>}
 </header>
 <main className="flex-1"><Outlet/></main><Footer/></div>)}

function Footer(){
 const [em,setEm]=useState(''),[msg,setMsg]=useState(''),[fb,setFb]=useState('')
 useEffect(()=>{supabase.from('site_settings').select('value').eq('key','facebook_url').single().then(({data})=>setFb(data?.value||''))},[])
 const sub=async e=>{e.preventDefault();const {error}=await supabase.from('subscribers').insert({email:em});setMsg(error?(error.code==='23505'?'You are already subscribed.':'Enter a valid email address.'):'Subscribed. Thank you.');if(!error)setEm('')}
 return(<footer className="bg-ink text-white/80 mt-16"><div className="max-w-7xl mx-auto px-4 py-12 grid md:grid-cols-3 gap-10">
  <div><div className="font-serif text-2xl text-white">Chris Boa <span className="text-gold">Consult</span></div><p className="mt-3 text-sm">News, technology, education, community development and digital innovation.</p></div>
  <div className="text-sm grid gap-1">{NAV.slice(1,7).map(([n,p])=><Link key={p} to={p} className="hover:text-gold">{n}</Link>)}
   {fb&&<a href={fb} target="_blank" rel="noreferrer" className="hover:text-gold">Facebook</a>}<a href={`https://wa.me/${WA}`} target="_blank" rel="noreferrer" className="hover:text-gold">WhatsApp us</a></div>
  <form onSubmit={sub}><div className="text-white font-semibold mb-2">Get new publications by email</div><div className="flex gap-2"><input required type="email" value={em} onChange={e=>setEm(e.target.value)} placeholder="Email address" className="input"/><button className="btn btn-gold">Subscribe</button></div>{msg&&<p className="text-sm mt-2 text-gold">{msg}</p>}</form>
 </div><div className="border-t border-white/10 text-center text-xs py-4">© {new Date().getFullYear()} Chris Boa Consult. All rights reserved.</div></footer>)}

export function Card({a,big}){return(<Link to={`/article/${a.slug}`} className="group block">
 <div className={`overflow-hidden bg-pine/10 ${big?'aspect-[16/10]':'aspect-[16/10]'}`}>{a.featured_image&&<img loading="lazy" src={a.featured_image} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"/>}</div>
 <div className="pt-3"><div className="text-xs text-pine font-semibold">{a.categories?.name} <span className="text-black/50 font-normal ml-1">{fmt(a.published_at)}</span></div>
 <h3 className={`font-bold leading-snug group-hover:text-pine ${big?'text-2xl':'text-lg'}`}>{a.title}</h3><p className="text-sm text-black/65 mt-1 line-clamp-2">{a.excerpt}</p>
 <span className="text-sm font-semibold text-pine mt-2 inline-block">Read more</span></div></Link>)}

function Hero(){
 const [s,setS]=useState([]),[i,setI]=useState(0)
 useEffect(()=>{supabase.from('sliders').select('*,articles(slug,title)').eq('active',true).order('position').then(({data})=>setS(data||[]))},[])
 useEffect(()=>{if(s.length<2)return;const t=setTimeout(()=>setI(x=>(x+1)%s.length),6500);return()=>clearTimeout(t)},[s,i])
 const cur=s[i]; const go=d=>setI(x=>(x+d+s.length)%s.length)
 return(<section className="relative h-[72vh] min-h-[420px] bg-deep text-white overflow-hidden">
  {s.map((x,n)=><div key={x.id} className={`absolute inset-0 transition-opacity duration-1000 ${n===i?'opacity-100':'opacity-0'}`}>
   {x.type==='video'?<video src={x.media_url} autoPlay muted loop playsInline className="w-full h-full object-cover"/>:<img src={x.media_url} alt="" className="w-full h-full object-cover" loading={n?'lazy':'eager'}/>}</div>)}
  <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent"/>
  <div className="absolute bottom-0 left-0 right-0 max-w-7xl mx-auto px-4 pb-12">
   <h1 className="text-4xl md:text-6xl font-bold max-w-3xl leading-[1.05]">{cur?.headline||cur?.articles?.title||'Stories that move our communities forward'}</h1>
   {cur?.articles?.slug&&<Link to={`/article/${cur.articles.slug}`} className="btn btn-gold mt-5">Read the story</Link>}</div>
  {s.length>1&&<><button aria-label="Previous" onClick={()=>go(-1)} className="absolute left-3 top-1/2 bg-black/40 w-10 h-10 rounded-full">‹</button><button aria-label="Next" onClick={()=>go(1)} className="absolute right-3 top-1/2 bg-black/40 w-10 h-10 rounded-full">›</button>
   <div className="absolute bottom-4 right-4 flex gap-1.5">{s.map((_,n)=><button key={n} aria-label={`Slide ${n+1}`} onClick={()=>setI(n)} className={`h-1.5 rounded ${n===i?'w-8 bg-gold':'w-4 bg-white/50'}`}/>)}</div></>}
 </section>)}

export function Home(){
 const [f,setF]=useState([]),[l,setL]=useState([]),[t,setT]=useState([]),[more,setMore]=useState(true),P=9
 useEffect(()=>{seo('',"News, Technology, Education, Community Development and Digital Innovation.");track('/')
  live(supabase.from('articles').select(COLS).eq('featured',true)).order('published_at',{ascending:false}).limit(3).then(({data})=>setF(data||[]))
  live(supabase.from('articles').select(COLS)).order('views',{ascending:false}).limit(5).then(({data})=>setT(data||[]));load(0)},[])
 const load=async n=>{const {data}=await live(supabase.from('articles').select(COLS)).order('published_at',{ascending:false}).range(n,n+P-1);setL(x=>n?[...x,...(data||[])]:data||[]);setMore((data||[]).length===P)}
 return(<><Hero/><div className="max-w-7xl mx-auto px-4">
  {f.length>0&&<section className="mt-12"><h2 className="text-3xl font-bold mb-5 border-l-4 border-gold pl-3">Featured</h2><div className="grid md:grid-cols-3 gap-6">{f.map(a=><Card key={a.id} a={a} big/>)}</div></section>}
  <div className="grid lg:grid-cols-[1fr_300px] gap-10 mt-12"><section><h2 className="text-3xl font-bold mb-5 border-l-4 border-gold pl-3">Latest publications</h2>
   {!l.length&&<p className="text-black/60">No publications yet. Published articles appear here.</p>}
   <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">{l.map(a=><Card key={a.id} a={a}/>)}</div>
   {more&&<button className="btn mt-8" onClick={()=>load(l.length)}>Load more</button>}</section>
  <aside><h2 className="text-2xl font-bold mb-4 border-l-4 border-gold pl-3">Trending</h2><ol className="grid gap-4">{t.map(a=><li key={a.id}><Link to={`/article/${a.slug}`} className="font-serif font-bold hover:text-pine block">{a.title}</Link><span className="text-xs text-black/50">{a.views} reads</span></li>)}</ol></aside></div></div></>)}

export function Category(){
 const {slug}=useParams(),[sp]=useSearchParams(),q=sp.get('q'),[a,setA]=useState([]),[name,setName]=useState('')
 useEffect(()=>{(async()=>{let qq=live(supabase.from('articles').select(COLS+',category_id'))
  if(q){qq=qq.or(`title.ilike.%${q.replace(/[%,]/g,'')}%,excerpt.ilike.%${q.replace(/[%,]/g,'')}%`);setName(`Search: ${q}`)}
  else{const {data:c}=await supabase.from('categories').select('id,name').eq('slug',slug).single();setName(c?.name||'');if(c)qq=qq.eq('category_id',c.id)}
  const {data}=await qq.order('published_at',{ascending:false});setA(data||[]);seo(q?`Search: ${q}`:name);track(location.pathname)})()},[slug,q])
 return(<div className="max-w-7xl mx-auto px-4 py-10"><h1 className="text-4xl font-bold mb-6 border-l-4 border-gold pl-3">{name}</h1>{!a.length&&<p className="text-black/60">Nothing published here yet.</p>}<div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">{a.map(x=><Card key={x.id} a={x}/>)}</div></div>)}

export function Article(){
 const {slug}=useParams(),[a,setA]=useState(null),[rel,setRel]=useState([]),[cm,setCm]=useState([]),[likes,setLikes]=useState(0),[liked,setLiked]=useState(false),[f,setF]=useState({name:'',body:'',hp:''}),[msg,setMsg]=useState('')
 useEffect(()=>{(async()=>{const {data}=await live(supabase.from('articles').select('*,categories(name,slug)').eq('slug',slug)).single();setA(data);if(!data)return
  seo(data.seo_title||data.title,data.seo_description||data.excerpt,data.featured_image)
  let c=document.querySelector('link[rel=canonical]');if(!c){c=document.createElement('link');c.rel='canonical';document.head.appendChild(c)};c.href=`${location.origin}/article/${data.slug}`
  supabase.rpc('increment_view',{aid:data.id});track(`/article/${slug}`,data.id)
  supabase.from('comments').select('*').eq('article_id',data.id).eq('status','approved').order('created_at').then(({data})=>setCm(data||[]))
  supabase.rpc('like_count',{aid:data.id}).then(({data})=>setLikes(Number(data)||0))
  supabase.from('likes').select('article_id').eq('article_id',data.id).eq('visitor_id',visitor()).then(({data})=>setLiked(!!data?.length))
  live(supabase.from('articles').select(COLS).eq('category_id',data.category_id).neq('id',data.id)).limit(3).then(({data})=>setRel(data||[]))})()},[slug])
 if(!a)return <p className="p-10">Loading…</p>
 const like=async()=>{if(liked){await supabase.from('likes').delete().eq('article_id',a.id).eq('visitor_id',visitor());setLikes(x=>x-1)}else{await supabase.from('likes').insert({article_id:a.id,visitor_id:visitor()});setLikes(x=>x+1)};setLiked(!liked)}
 const send=async e=>{e.preventDefault();if(f.hp)return;const last=+localStorage.getItem('lc')||0;if(Date.now()-last<30000)return setMsg('Please wait 30 seconds between comments.')
  const {error}=await supabase.from('comments').insert({article_id:a.id,name:f.name.trim(),body:f.body.trim()});if(!error){localStorage.setItem('lc',Date.now());setF({name:'',body:'',hp:''})};setMsg(error?'Could not send your comment.':'Thanks. Your comment will appear after review.')}
 return(<article className="max-w-3xl mx-auto px-4 py-10">
  <Link to={`/category/${a.categories?.slug}`} className="text-sm font-semibold text-pine">{a.categories?.name}</Link>
  <h1 className="text-4xl md:text-5xl font-bold leading-tight mt-2">{a.title}</h1><p className="text-sm text-black/55 mt-3">{fmt(a.published_at)} · {a.views} reads</p>
  {a.featured_image&&<img src={a.featured_image} alt="" className="w-full mt-6 rounded"/>}
  <div className="prose-art mt-8" dangerouslySetInnerHTML={{__html:a.content}}/>
  <div className="flex flex-wrap gap-2 mt-8"><button onClick={like} className={`btn ${liked?'':'btn-ghost'}`}>{liked?'Liked':'Like'} ({likes})</button>
   <a className="btn btn-gold" href={waLink(a)} target="_blank" rel="noreferrer">Share on WhatsApp</a>
   <a className="btn btn-ghost" href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl(a.slug))}`} target="_blank" rel="noreferrer">Share on Facebook</a></div>
  <section className="mt-12"><h2 className="text-2xl font-bold mb-4">Comments ({cm.length})</h2>
   {cm.map(c=><div key={c.id} className="border-b py-3"><b>{c.name}</b> <span className="text-xs text-black/50">{fmt(c.created_at)}</span><p className="text-sm whitespace-pre-wrap">{c.body}</p></div>)}
   <form onSubmit={send} className="grid gap-2 mt-4"><input required maxLength={80} className="input" placeholder="Your name" value={f.name} onChange={e=>setF({...f,name:e.target.value})}/>
    <input tabIndex={-1} autoComplete="off" className="hidden" value={f.hp} onChange={e=>setF({...f,hp:e.target.value})}/>
    <textarea required maxLength={1500} rows={4} className="input" placeholder="Write a comment" value={f.body} onChange={e=>setF({...f,body:e.target.value})}/><button className="btn w-fit">Post comment</button>{msg&&<p className="text-sm text-pine">{msg}</p>}</form></section>
  {rel.length>0&&<section className="mt-12"><h2 className="text-2xl font-bold mb-4">Related articles</h2><div className="grid sm:grid-cols-3 gap-4">{rel.map(r=><Card key={r.id} a={r}/>)}</div></section>}
 </article>)}

export function Gallery(){const [m,setM]=useState([]);useEffect(()=>{seo('Media Gallery');supabase.from('media').select('*').order('created_at',{ascending:false}).then(({data})=>setM(data||[]))},[])
 return(<div className="max-w-7xl mx-auto px-4 py-10"><h1 className="text-4xl font-bold mb-6 border-l-4 border-gold pl-3">Media Gallery</h1>{!m.length&&<p className="text-black/60">No media uploaded yet.</p>}
 <div className="columns-2 md:columns-3 lg:columns-4 gap-3">{m.map(x=><div key={x.id} className="mb-3 break-inside-avoid">{x.type==='video'?<video controls preload="none" src={x.url} className="w-full rounded"/>:<img loading="lazy" src={x.url} alt={x.name||''} className="w-full rounded"/>}</div>)}</div></div>)}

export function Page({title,text,contact}){useEffect(()=>seo(title),[])
 return(<div className="max-w-3xl mx-auto px-4 py-10"><h1 className="text-4xl font-bold mb-4 border-l-4 border-gold pl-3">{title}</h1>{text&&<p className="prose-art">{text}</p>}
 {contact&&<a className="btn btn-gold" href={`https://wa.me/${WA}`} target="_blank" rel="noreferrer">Chat with us on WhatsApp</a>}</div>)}
