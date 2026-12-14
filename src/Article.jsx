import {useEffect,useState} from 'react'
import {Link,useParams} from 'react-router-dom'
import {supabase,fmt,waLink,shareUrl,track,seo,live,visitor} from './lib'
import {Card} from './Public'
const COLS='id,title,slug,excerpt,featured_image,published_at,views,categories(name,slug)'

export default function Article(){
 const {slug}=useParams(),[a,setA]=useState(null),[rel,setRel]=useState([]),[cm,setCm]=useState([]),[likes,setLikes]=useState(0),[liked,setLiked]=useState(false),[f,setF]=useState({name:'',body:'',hp:''}),[msg,setMsg]=useState(''),[copied,setCopied]=useState(false)
 useEffect(()=>{setA(null);(async()=>{const {data}=await live(supabase.from('articles').select('*,categories(name,slug)').eq('slug',slug)).maybeSingle();setA(data||false);if(!data)return
  seo(data.seo_title||data.title,data.seo_description||(data.excerpt||'').slice(0,160),data.featured_image)
  let c=document.querySelector('link[rel=canonical]');if(!c){c=document.createElement('link');c.rel='canonical';document.head.appendChild(c)};c.href=`${location.origin}/article/${data.slug}`
  supabase.rpc('increment_view',{aid:data.id});track(`/article/${slug}`,data.id)
  supabase.from('comments').select('*').eq('article_id',data.id).eq('status','approved').order('created_at').then(({data})=>setCm(data||[]))
  supabase.rpc('like_count',{aid:data.id}).then(({data})=>setLikes(Number(data)||0))
  supabase.from('likes').select('article_id').eq('article_id',data.id).eq('visitor_id',visitor()).then(({data})=>setLiked(!!data?.length))
  if(data.category_id)live(supabase.from('articles').select(COLS).eq('category_id',data.category_id).neq('id',data.id)).limit(3).then(({data})=>setRel(data||[]))})()},[slug])
 if(a===false)return <div className="max-w-xl mx-auto px-4 py-20 text-center"><h1 className="text-3xl font-bold">Article not found</h1><p className="mt-2 text-black/60">It may have been removed or is not published yet.</p><Link to="/" className="btn mt-6">Back to home</Link></div>
 if(!a)return <p className="p-10">Loading…</p>
  const hasBody=/<(img|video|iframe)/i.test(a.content||'')||(a.content||'').replace(/<[^>]*>|&nbsp;/g,' ').trim().length>0
 const paras=(a.excerpt||'').split(/\n+/).map(s=>s.trim()).filter(Boolean)
 const words=(hasBody?a.content.replace(/<[^>]*>/g,' '):a.excerpt||'').split(/\s+/).filter(Boolean).length
 const like=async()=>{if(liked){await supabase.from('likes').delete().eq('article_id',a.id).eq('visitor_id',visitor());setLikes(x=>x-1)}else{await supabase.from('likes').insert({article_id:a.id,visitor_id:visitor()});setLikes(x=>x+1)};setLiked(!liked)}
 const copy=async()=>{await navigator.clipboard.writeText(shareUrl(a.slug));setCopied(true);setTimeout(()=>setCopied(false),2000)}
 const send=async e=>{e.preventDefault();if(f.hp)return;const last=+localStorage.getItem('lc')||0;if(Date.now()-last<30000)return setMsg('Please wait 30 seconds between comments.')
  const {error}=await supabase.from('comments').insert({article_id:a.id,name:f.name.trim(),body:f.body.trim()});if(!error){localStorage.setItem('lc',Date.now());setF({name:'',body:'',hp:''})};setMsg(error?'Could not send your comment.':'Thanks. Your comment will appear after review.')}
 return(<article className="max-w-3xl mx-auto px-4 py-10">
  {a.categories&&<Link to={`/category/${a.categories.slug}`} className="text-sm font-semibold text-pine">{a.categories.name}</Link>}
  <h1 className="text-4xl md:text-5xl font-bold leading-tight mt-2">{a.title}</h1>
  {hasBody&&a.excerpt&&a.excerpt.length<=300&&<p className="font-serif text-xl md:text-2xl text-black/70 mt-4 leading-snug">{a.excerpt}</p>}
  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-black/60 mt-5 border-y py-3"><b className="text-ink">Chris Boa Consult</b><span>{fmt(a.published_at)}</span><span>{Math.max(1,Math.round(words/200))} min read</span><span>{a.views} reads</span></div>
  {a.featured_image&&<img src={a.featured_image} alt={a.title} className="w-full mt-6 rounded"/>}  {a.excerpt&&(!hasBody||a.excerpt.length>300)&&<div className="prose-art mt-8">{paras.map((p,i)=><p key={i}>{p}</p>)}</div>}
  {hasBody&&<div className="prose-art mt-8" dangerouslySetInnerHTML={{__html:a.content}}/>}
  <div className="flex flex-wrap gap-2 mt-8 pt-6 border-t"><button onClick={like} className={`btn ${liked?'':'btn-ghost'}`}>{liked?'Liked':'Like'} ({likes})</button>
   <a className="btn btn-gold" href={waLink(a)} target="_blank" rel="noreferrer">Share on WhatsApp</a>
   <a className="btn btn-ghost" href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl(a.slug))}`} target="_blank" rel="noreferrer">Share on Facebook</a>
   <button className="btn btn-ghost" onClick={copy}>{copied?'Link copied':'Copy link'}</button></div>
  <section className="mt-12"><h2 className="text-2xl font-bold mb-4">Comments ({cm.length})</h2>
   {cm.map(c=><div key={c.id} className="border-b py-3"><b>{c.name}</b> <span className="text-xs text-black/50">{fmt(c.created_at)}</span><p className="text-sm whitespace-pre-wrap">{c.body}</p></div>)}
   <form onSubmit={send} className="grid gap-2 mt-4"><input required maxLength={80} className="input" placeholder="Your name" value={f.name} onChange={e=>setF({...f,name:e.target.value})}/>
    <input tabIndex={-1} autoComplete="off" className="hidden" value={f.hp} onChange={e=>setF({...f,hp:e.target.value})}/>
    <textarea required maxLength={1500} rows={4} className="input" placeholder="Write a comment" value={f.body} onChange={e=>setF({...f,body:e.target.value})}/><button className="btn w-fit">Post comment</button>{msg&&<p className="text-sm text-pine">{msg}</p>}</form></section>
  {rel.length>0&&<section className="mt-12"><h2 className="text-2xl font-bold mb-4">Related articles</h2><div className="grid sm:grid-cols-3 gap-4">{rel.map(r=><Card key={r.id} a={r}/>)}</div></section>}
 </article>)}
