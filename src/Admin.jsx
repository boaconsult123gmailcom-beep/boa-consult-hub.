import {useEffect,useRef,useState} from 'react'
import {Link} from 'react-router-dom'
import {supabase,slugify,fmt,waLink,shareUrl,upload} from './lib'
const TABS=['Overview','Articles','Breaking news','Hero slider','Media','Comments','Subscribers']
const fb=async(method,body)=>{const {data:{session}}=await supabase.auth.getSession();const r=await fetch('/.netlify/functions/facebook',{method,headers:{authorization:`Bearer ${session.access_token}`},body:body&&JSON.stringify(body)});return r.json()}

export default function Admin(){
 const [s,setS]=useState(undefined),[ok,setOk]=useState(false),[tab,setTab]=useState('Overview'),[menu,setMenu]=useState(false)
 useEffect(()=>{document.title='Admin | Chris Boa Consult';supabase.auth.getSession().then(({data})=>setS(data.session));const {data:l}=supabase.auth.onAuthStateChange((_,x)=>setS(x));return()=>l.subscription.unsubscribe()},[])
 useEffect(()=>{if(!s){setOk(false);return}supabase.from('profiles').select('role').eq('id',s.user.id).single().then(({data})=>setOk(data?.role==='admin'))},[s])
 if(s===undefined)return <p className="p-10">Loading…</p>
 if(!s)return <Login/>
 if(!ok)return <div className="p-10 max-w-md mx-auto"><h1 className="text-2xl font-bold">Access denied</h1><p className="mt-2">This account is not an administrator.</p><button className="btn mt-4" onClick={()=>supabase.auth.signOut()}>Sign out</button></div>
 const View={Overview,Articles,'Breaking news':Breaking,'Hero slider':Sliders,Media,Comments,Subscribers}[tab]
 return(<div className="min-h-screen md:flex bg-gray-50">
  <aside className={`bg-ink text-white md:w-56 md:block ${menu?'block':'hidden'} md:sticky md:top-0 md:h-screen p-4`}>
   <div className="font-serif text-xl mb-4">Chris Boa <span className="text-gold">Admin</span></div>
   {TABS.map(t=><button key={t} onClick={()=>{setTab(t);setMenu(false)}} className={`block w-full text-left px-3 py-2 rounded text-sm ${t===tab?'bg-gold text-ink font-semibold':'hover:bg-white/10'}`}>{t}</button>)}
   <Link to="/" className="block px-3 py-2 text-sm text-white/70 mt-4">View website</Link><button className="px-3 py-2 text-sm text-white/70" onClick={()=>supabase.auth.signOut()}>Sign out</button></aside>
  <div className="flex-1 min-w-0"><div className="md:hidden bg-ink text-white p-3 flex justify-between"><b>{tab}</b><button onClick={()=>setMenu(!menu)}>☰ Menu</button></div>
   <div className="p-4 md:p-8"><h1 className="hidden md:block text-3xl font-bold mb-6">{tab}</h1><View/></div></div></div>)}

function Login(){
 const [e,setE]=useState(''),[p,setP]=useState(''),[m,setM]=useState('')
 const go=async ev=>{ev.preventDefault();const {error}=await supabase.auth.signInWithPassword({email:e,password:p});if(error)setM('Check your email and password.')}
 const reset=async()=>{if(!e)return setM('Enter your email first.');await supabase.auth.resetPasswordForEmail(e,{redirectTo:location.origin+'/admin'});setM('Password reset link sent. Check your email.')}
 return(<div className="min-h-screen grid place-items-center bg-deep p-4"><form onSubmit={go} className="bg-white p-8 rounded w-full max-w-sm grid gap-3"><h1 className="text-2xl font-bold">Administrator sign in</h1>
  <input className="input" type="email" required placeholder="Email" value={e} onChange={x=>setE(x.target.value)}/><input className="input" type="password" required placeholder="Password" value={p} onChange={x=>setP(x.target.value)}/>
  <button className="btn">Sign in</button><button type="button" className="text-sm text-pine underline" onClick={reset}>Forgot password</button>{m&&<p className="text-sm text-red-700">{m}</p>}</form></div>)}

function Overview(){
 const [d,setD]=useState(null),[f,setF]=useState(null)
 useEffect(()=>{(async()=>{const c=async(q)=>(await q).count||0
  const [tot,pub,dr,sub]=await Promise.all([c(supabase.from('articles').select('*',{count:'exact',head:true})),c(supabase.from('articles').select('*',{count:'exact',head:true}).eq('status','published')),c(supabase.from('articles').select('*',{count:'exact',head:true}).eq('status','draft')),c(supabase.from('subscribers').select('*',{count:'exact',head:true}))])
  const since=new Date(Date.now()-30*864e5).toISOString()
  const {data:pv}=await supabase.from('page_views').select('visitor_id,referrer,created_at').gte('created_at',since).limit(20000)
  const {data:top}=await supabase.from('articles').select('title,views,categories(name)').order('views',{ascending:false}).limit(5)
  const {data:act}=await supabase.from('social_posts').select('status,created_at,articles(title)').order('created_at',{ascending:false}).limit(5)
  const day=new Date().toISOString().slice(0,10),uniq=a=>new Set(a.map(x=>x.visitor_id)).size,P=pv||[]
  const src={};P.forEach(x=>{let h='Direct';try{if(x.referrer)h=new URL(x.referrer).hostname.replace('www.','')}catch{};src[h]=(src[h]||0)+1})
  const cat={};(top||[]).forEach(a=>{const n=a.categories?.name||'Uncategorised';cat[n]=(cat[n]||0)+a.views})
  setD({tot,pub,dr,sub,views:P.length,month:uniq(P),today:uniq(P.filter(x=>x.created_at.slice(0,10)===day)),top:top||[],act:act||[],src:Object.entries(src).sort((a,b)=>b[1]-a[1]).slice(0,6),fbRef:P.filter(x=>/facebook|fb\.com/.test(x.referrer||'')).length,cat:Object.entries(cat)})
  fb('GET').then(setF).catch(()=>setF({connected:false,message:'Facebook function unavailable (deploy to Netlify or run netlify dev).'}))})()},[])
 if(!d)return <p>Loading…</p>
 const K=({l,v})=><div className="bg-white rounded p-4 border"><div className="text-2xl font-bold">{v}</div><div className="text-xs text-black/60">{l}</div></div>
 return(<div className="grid gap-6"><div className="grid grid-cols-2 lg:grid-cols-4 gap-3"><K l="Total articles" v={d.tot}/><K l="Published" v={d.pub}/><K l="Drafts" v={d.dr}/><K l="Subscribers" v={d.sub}/><K l="Visitors today" v={d.today}/><K l="Visitors, last 30 days" v={d.month}/><K l="Page views, last 30 days" v={d.views}/><K l="Facebook referrals" v={d.fbRef}/></div>
 <div className="grid md:grid-cols-2 gap-4">
  <Box t="Most-read articles">{d.top.map(a=><div key={a.title} className="flex justify-between text-sm py-1"><span>{a.title}</span><b>{a.views}</b></div>)}{!d.top.length&&'No articles yet.'}</Box>
  <Box t="Traffic sources">{d.src.map(([h,n])=><div key={h} className="flex justify-between text-sm py-1"><span>{h}</span><b>{n}</b></div>)}{!d.src.length&&'No visits recorded yet.'}</Box>
  <Box t="Popular categories">{d.cat.map(([h,n])=><div key={h} className="flex justify-between text-sm py-1"><span>{h}</span><b>{n}</b></div>)}{!d.cat.length&&'No reads yet.'}</Box>
  <Box t="Facebook">{f?(f.connected?<p className="text-sm">Connected to <b>{f.page.name}</b> ({f.page.fan_count} followers).</p>:<p className="text-sm text-red-700">{f.message||'Not connected.'} See README for setup.</p>):'Checking…'}
   <div className="mt-3 text-sm">{d.act.map((a,i)=><div key={i}>{a.status==='success'?'Posted':'Failed'}: {a.articles?.title} ({fmt(a.created_at)})</div>)}</div></Box></div></div>)}
const Box=({t,children})=><div className="bg-white rounded p-4 border"><h2 className="font-bold mb-2">{t}</h2>{children}</div>

function Articles(){
 const [list,setList]=useState([]),[ed,setEd]=useState(null)
 const load=()=>supabase.from('articles').select('id,title,status,views,published_at,slug,excerpt').order('created_at',{ascending:false}).then(({data})=>setList(data||[]))
 useEffect(()=>{load()},[])
 if(ed!==null)return <Editor id={ed.id} onClose={()=>{setEd(null);load()}}/>
 const del=async a=>{if(confirm(`Delete "${a.title}"?`)){await supabase.from('articles').delete().eq('id',a.id);load()}}
 return(<div><button className="btn mb-4" onClick={()=>setEd({})}>New article</button><div className="bg-white border rounded divide-y">
  {list.map(a=><div key={a.id} className="p-3 flex flex-wrap gap-2 items-center"><div className="flex-1 min-w-[200px]"><b>{a.title}</b><div className="text-xs text-black/55">{a.status}{a.published_at&&` · ${fmt(a.published_at)}`} · {a.views} reads</div></div>
   <button className="btn btn-ghost" onClick={()=>setEd(a)}>Edit</button><a className="btn btn-ghost" href={waLink(a)} target="_blank" rel="noreferrer">WhatsApp</a>
   <button className="btn btn-ghost" onClick={()=>navigator.clipboard.writeText(shareUrl(a.slug))}>Copy link</button><button className="btn btn-ghost !text-red-700" onClick={()=>del(a)}>Delete</button></div>)}
  {!list.length&&<p className="p-4 text-black/60">No articles yet.</p>}</div></div>)}

function Editor({id,onClose}){
 const ref=useRef(),[a,setA]=useState({title:'',excerpt:'',featured_image:'',category_id:'',tags:'',status:'draft',featured:false,seo_title:'',seo_description:'',published_at:''}),[cats,setCats]=useState([]),[msg,setMsg]=useState(''),[saved,setSaved]=useState(null),[cap,setCap]=useState(''),[fs,setFs]=useState(''),[prev,setPrev]=useState(false),[eid,setEid]=useState(id)
 useEffect(()=>{supabase.from('categories').select('*').then(({data})=>setCats(data||[]));if(id)supabase.from('articles').select('*').eq('id',id).single().then(({data})=>{setA({...data,tags:(data.tags||[]).join(', '),category_id:data.category_id||'',published_at:data.published_at?data.published_at.slice(0,16):''});ref.current.innerHTML=data.content||'';setSaved(data)})},[])
 const cmd=(c,v)=>{ref.current.focus();document.execCommand(c,false,v)}
 const img=async f=>{if(!f)return;try{const u=await upload(f,'articles');cmd('insertImage',u)}catch(e){setMsg('Image upload failed: '+e.message)}}
 const vid=()=>{const u=prompt('Video URL (YouTube link or direct .mp4)');if(!u)return;const y=u.match(/(?:v=|youtu\.be\/)([\w-]{11})/);cmd('insertHTML',y?`<iframe width="100%" height="380" src="https://www.youtube.com/embed/${y[1]}" allowfullscreen></iframe><p></p>`:`<video controls src="${u}"></video><p></p>`)}
 const feat=async f=>{if(f)try{setA({...a,featured_image:await upload(f,'featured')})}catch(e){setMsg('Upload failed: '+e.message)}}
 const save=async status=>{
  if(!a.title.trim())return setMsg('Add a headline first.')
  const row={title:a.title.trim(),slug:a.slug||slugify(a.title)+'-'+Math.random().toString(36).slice(2,6),excerpt:a.excerpt,content:ref.current.innerHTML,featured_image:a.featured_image,category_id:a.category_id||null,tags:a.tags.split(',').map(t=>t.trim()).filter(Boolean),status,featured:a.featured,seo_title:a.seo_title,seo_description:a.seo_description,updated_at:new Date().toISOString(),
   published_at:status==='draft'?null:(status==='scheduled'?new Date(a.published_at).toISOString():(saved?.published_at||new Date().toISOString()))}
  if(status==='scheduled'&&!a.published_at)return setMsg('Choose a publish date and time.')
  const q=eid?supabase.from('articles').update(row).eq('id',eid).select().single():supabase.from('articles').insert(row).select().single()
  const {data,error}=await q;if(error)return setMsg('Save failed: '+error.message)
  setSaved(data);setEid(data.id);setA({...a,slug:data.slug});setMsg(status==='draft'?'Draft saved.':status==='scheduled'?'Scheduled.':'Published on the website.')
  if(status==='published')setCap(`NEW PUBLICATION!\n\n${data.title}\n\n${data.excerpt||''}\n\nRead the complete story here:\n${shareUrl(data.slug)}\n\nFollow Chris Boa Consult for more updates.\n#ChrisBoaConsult`)}
 const post=async()=>{setFs('Posting…');const r=await fb('POST',{article_id:saved.id,caption:cap});setFs(r.ok?'Posted to Facebook.':'Failed: '+(r.error||r.message||'unknown error'))}
 const tb=[['B','bold'],['I','italic'],['H2','formatBlock','h2'],['H3','formatBlock','h3'],['P','formatBlock','p'],['• List','insertUnorderedList'],['1. List','insertOrderedList'],['Left','justifyLeft'],['Center','justifyCenter']]
 return(<div className="grid gap-3 max-w-4xl"><button className="text-sm text-pine underline w-fit" onClick={onClose}>Back to articles</button>
  <input className="input !text-xl font-serif" placeholder="Headline" value={a.title} onChange={e=>setA({...a,title:e.target.value})}/>
  <textarea className="input" rows={2} placeholder="Short description (used on cards and shares)" value={a.excerpt||''} onChange={e=>setA({...a,excerpt:e.target.value})}/>
  <div className="flex flex-wrap gap-2 items-center"><label className="btn btn-ghost cursor-pointer">Upload featured image<input type="file" accept="image/*" hidden onChange={e=>feat(e.target.files[0])}/></label>{a.featured_image&&<img src={a.featured_image} className="h-14 rounded" alt=""/>}</div>
  <div className="border rounded bg-white"><div className="flex flex-wrap gap-1 p-2 border-b bg-gray-50">{tb.map(([l,c,v])=><button key={l} type="button" className="px-2 py-1 text-sm border rounded bg-white" onMouseDown={e=>{e.preventDefault();cmd(c,v)}}>{l}</button>)}
   <button type="button" className="px-2 py-1 text-sm border rounded bg-white" onMouseDown={e=>{e.preventDefault();const u=prompt('Link URL');u&&cmd('createLink',u)}}>Link</button>
   <label className="px-2 py-1 text-sm border rounded bg-white cursor-pointer">Image<input type="file" accept="image/*" hidden onChange={e=>img(e.target.files[0])}/></label>
   <button type="button" className="px-2 py-1 text-sm border rounded bg-white" onMouseDown={e=>{e.preventDefault();vid()}}>Video</button></div>
   <div ref={ref} contentEditable suppressContentEditableWarning className="prose-art min-h-[320px] p-4 outline-none max-w-none"/></div>
  <div className="grid sm:grid-cols-2 gap-2"><select className="input" value={a.category_id} onChange={e=>setA({...a,category_id:e.target.value})}><option value="">Category</option>{cats.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>
   <input className="input" placeholder="Tags, comma separated" value={a.tags} onChange={e=>setA({...a,tags:e.target.value})}/><input className="input" placeholder="SEO title (optional)" value={a.seo_title||''} onChange={e=>setA({...a,seo_title:e.target.value})}/>
   <input className="input" placeholder="SEO description (optional)" value={a.seo_description||''} onChange={e=>setA({...a,seo_description:e.target.value})}/>
   <label className="text-sm flex items-center gap-2"><input type="checkbox" checked={a.featured} onChange={e=>setA({...a,featured:e.target.checked})}/>Show in Featured section</label>
   <input type="datetime-local" className="input" value={a.published_at} onChange={e=>setA({...a,published_at:e.target.value})}/></div>
  <div className="flex flex-wrap gap-2"><button className="btn btn-ghost" onClick={()=>save('draft')}>Save draft</button><button className="btn btn-ghost" onClick={()=>setPrev(!prev)}>Preview</button>
   <button className="btn btn-ghost" onClick={()=>save('scheduled')}>Schedule</button><button className="btn" onClick={()=>save('published')}>Publish</button></div>
  {msg&&<p className="text-sm text-pine font-medium">{msg}</p>}
  {prev&&<div className="bg-white border rounded p-6"><h1 className="text-3xl font-bold mb-3">{a.title}</h1>{a.featured_image&&<img src={a.featured_image} alt="" className="mb-4 rounded"/>}<div className="prose-art" dangerouslySetInnerHTML={{__html:ref.current?.innerHTML}}/></div>}
  {saved?.status==='published'&&<Box t="Share this article"><p className="text-sm break-all mb-2">Link: {shareUrl(saved.slug)}</p>
   <div className="flex gap-2 mb-3"><button className="btn btn-ghost" onClick={()=>navigator.clipboard.writeText(shareUrl(saved.slug))}>Copy link</button><a className="btn btn-gold" target="_blank" rel="noreferrer" href={waLink(saved)}>Open in WhatsApp</a></div>
   <div className="font-semibold text-sm mb-1">Facebook post (edit, then approve)</div><textarea className="input" rows={8} value={cap} onChange={e=>setCap(e.target.value)}/>
   <div className="flex items-center gap-3 mt-2"><button className="btn" onClick={post}>{fs.startsWith('Failed')?'Retry':'Approve and post to Facebook'}</button><span className="text-sm">{fs}</span></div></Box>}</div>)}

function Breaking(){const [l,setL]=useState([]),[t,setT]=useState('');const load=()=>supabase.from('breaking_news').select('*').order('created_at',{ascending:false}).then(({data})=>setL(data||[]));useEffect(()=>{load()},[])
 return(<div className="max-w-2xl"><form className="flex gap-2 mb-4" onSubmit={async e=>{e.preventDefault();if(!t.trim())return;await supabase.from('breaking_news').insert({text:t.trim()});setT('');load()}}><input className="input" placeholder="Breaking news text" value={t} onChange={e=>setT(e.target.value)}/><button className="btn">Add</button></form>
 {l.map(x=><div key={x.id} className="bg-white border rounded p-3 mb-2 flex gap-2 items-center"><input className="input" defaultValue={x.text} onBlur={async e=>{await supabase.from('breaking_news').update({text:e.target.value}).eq('id',x.id)}}/>
  <button className="btn btn-ghost" onClick={async()=>{await supabase.from('breaking_news').update({active:!x.active}).eq('id',x.id);load()}}>{x.active?'Deactivate':'Activate'}</button><button className="btn btn-ghost !text-red-700" onClick={async()=>{await supabase.from('breaking_news').delete().eq('id',x.id);load()}}>Delete</button></div>)}</div>)}

function Sliders(){const [l,setL]=useState([]),[m,setM]=useState([]),[arts,setArts]=useState([])
 const load=()=>supabase.from('sliders').select('*').order('position').then(({data})=>setL(data||[]))
 useEffect(()=>{load();supabase.from('media').select('*').order('created_at',{ascending:false}).then(({data})=>setM(data||[]));supabase.from('articles').select('id,title').eq('status','published').then(({data})=>setArts(data||[]))},[])
 const add=async x=>{await supabase.from('sliders').insert({media_url:x.url,type:x.type,position:l.length});load()}
 const mv=async(i,d)=>{const a=l[i],b=l[i+d];if(!b)return;await supabase.from('sliders').update({position:b.position}).eq('id',a.id);await supabase.from('sliders').update({position:a.position}).eq('id',b.id);load()}
 const up=(id,p)=>supabase.from('sliders').update(p).eq('id',id).then(load)
 return(<div className="grid gap-6"><Box t="Current slides (in display order)">{l.map((x,i)=><div key={x.id} className="flex flex-wrap gap-2 items-center py-2 border-b">{x.type==='video'?<video src={x.media_url} className="h-14" muted/>:<img src={x.media_url} className="h-14 rounded" alt=""/>}
  <input className="input flex-1 min-w-[160px]" placeholder="Headline" defaultValue={x.headline||''} onBlur={e=>up(x.id,{headline:e.target.value})}/>
  <select className="input w-48" value={x.article_id||''} onChange={e=>up(x.id,{article_id:e.target.value||null})}><option value="">No article link</option>{arts.map(a=><option key={a.id} value={a.id}>{a.title}</option>)}</select>
  <button className="btn btn-ghost" onClick={()=>mv(i,-1)}>Up</button><button className="btn btn-ghost" onClick={()=>mv(i,1)}>Down</button><button className="btn btn-ghost" onClick={()=>up(x.id,{active:!x.active})}>{x.active?'Hide':'Show'}</button><button className="btn btn-ghost !text-red-700" onClick={async()=>{await supabase.from('sliders').delete().eq('id',x.id);load()}}>Remove</button></div>)}{!l.length&&'No slides. Add media below.'}</Box>
  <Box t="Add from media library"><div className="grid grid-cols-3 sm:grid-cols-5 gap-2">{m.map(x=><button key={x.id} onClick={()=>add(x)} className="aspect-video bg-gray-100 overflow-hidden rounded">{x.type==='video'?<video src={x.url} className="w-full h-full object-cover" muted/>:<img src={x.url} className="w-full h-full object-cover" alt="" loading="lazy"/>}</button>)}</div>{!m.length&&'Upload media in the Media tab first.'}</Box></div>)}

function Media(){const [m,setM]=useState([]),[q,setQ]=useState(''),[folder,setFolder]=useState('general'),[busy,setBusy]=useState(false)
 const load=()=>supabase.from('media').select('*').order('created_at',{ascending:false}).then(({data})=>setM(data||[]));useEffect(()=>{load()},[])
 const up=async fl=>{setBusy(true);for(const f of fl){try{await upload(f,folder)}catch(e){alert(e.message)}};setBusy(false);load()}
 const del=async x=>{if(!confirm('Delete this file?'))return;await supabase.storage.from('media').remove([x.path]);await supabase.from('media').delete().eq('id',x.id);load()}
 const shown=m.filter(x=>(x.name||'').toLowerCase().includes(q.toLowerCase())||(x.folder||'').includes(q.toLowerCase()))
 return(<div><div className="flex flex-wrap gap-2 mb-4"><input className="input w-48" placeholder="Folder" value={folder} onChange={e=>setFolder(e.target.value)}/><label className="btn cursor-pointer">{busy?'Uploading…':'Upload images or videos'}<input type="file" multiple accept="image/*,video/mp4,video/webm" hidden onChange={e=>up([...e.target.files])}/></label><input className="input w-56" placeholder="Search files" value={q} onChange={e=>setQ(e.target.value)}/></div>
 <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">{shown.map(x=><div key={x.id} className="bg-white border rounded overflow-hidden text-xs"><div className="aspect-video bg-gray-100">{x.type==='video'?<video src={x.url} controls preload="none" className="w-full h-full"/>:<img src={x.url} className="w-full h-full object-cover" loading="lazy" alt=""/>}</div>
  <div className="p-2"><div className="truncate">{x.name}</div><div className="text-black/50">{x.folder}</div><button className="underline mr-2" onClick={()=>navigator.clipboard.writeText(x.url)}>Copy URL</button><button className="underline text-red-700" onClick={()=>del(x)}>Delete</button></div></div>)}</div></div>)}

function Comments(){const [l,setL]=useState([]);const load=()=>supabase.from('comments').select('*,articles(title)').order('created_at',{ascending:false}).then(({data})=>setL(data||[]));useEffect(()=>{load()},[])
 const set=async(id,status)=>{await supabase.from('comments').update({status}).eq('id',id);load()}
 return(<div className="grid gap-2 max-w-3xl">{l.map(c=><div key={c.id} className="bg-white border rounded p-3"><div className="text-xs text-black/55">{c.articles?.title} · {c.status}</div><b>{c.name}</b><p className="text-sm whitespace-pre-wrap">{c.body}</p>
 <div className="flex gap-2 mt-2"><button className="btn btn-ghost" onClick={()=>set(c.id,'approved')}>Approve</button><button className="btn btn-ghost" onClick={()=>set(c.id,'rejected')}>Reject</button><button className="btn btn-ghost !text-red-700" onClick={async()=>{await supabase.from('comments').delete().eq('id',c.id);load()}}>Delete</button></div></div>)}{!l.length&&<p>No comments yet.</p>}</div>)}

function Subscribers(){const [l,setL]=useState([]);const load=()=>supabase.from('subscribers').select('*').order('created_at',{ascending:false}).then(({data})=>setL(data||[]));useEffect(()=>{load()},[])
 const csv=()=>{const b=new Blob([l.map(x=>x.email).join('\n')],{type:'text/csv'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='subscribers.csv';a.click()}
 return(<div className="max-w-xl"><button className="btn mb-3" onClick={csv} disabled={!l.length}>Export emails</button><div className="bg-white border rounded divide-y">{l.map(x=><div key={x.id} className="p-2 flex justify-between text-sm"><span>{x.email} <span className="text-black/50">{fmt(x.created_at)}</span></span><button className="text-red-700 underline" onClick={async()=>{await supabase.from('subscribers').delete().eq('id',x.id);load()}}>Remove</button></div>)}{!l.length&&<p className="p-3">No subscribers yet.</p>}</div></div>)}
