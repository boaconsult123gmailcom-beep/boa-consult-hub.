import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {Link,NavLink,Outlet,useNavigate,useLocation} from 'react-router-dom'
import {supabase,WA} from './lib'
const NAV=[['Home','/'],['Latest News','/category/latest-news'],['Education','/category/education'],['Technology','/category/technology'],['Community Development','/category/community-development'],['Politics and Governance','/category/politics-governance'],['Opinion','/category/opinion'],['Media Gallery','/gallery'],['About Us','/about'],['Contact','/contact']]

function Ticker({items}){
 const box=useRef(),grp=useRef(),[n,setN]=useState(2),[d,setD]=useState(60)
 useLayoutEffect(()=>{const g=grp.current?.offsetWidth,w=box.current?.offsetWidth;if(!g||!w)return;setN(Math.max(2,Math.ceil(w/g)+1));setD(Math.max(15,g/40))},[items])
 return(<div ref={box} className="flex-1 overflow-hidden"><div className="ticker flex w-max" style={{'--n':n,animationDuration:d+'s'}}>
  {Array.from({length:n},(_,k)=><div key={k} ref={k?null:grp} className="flex shrink-0 py-2" aria-hidden={k>0}>{items.map((x,i)=><span key={i} className="whitespace-nowrap">{x.text}<span className="text-gold px-6">◆</span></span>)}</div>)}</div></div>)}

export default function Layout(){
 const [open,setOpen]=useState(false),[b,setB]=useState([]),[q,setQ]=useState(''),nav=useNavigate(),loc=useLocation()
 useEffect(()=>{supabase.from('breaking_news').select('text').eq('active',true).order('created_at',{ascending:false}).then(({data})=>setB(data||[]))},[])
 useEffect(()=>{setOpen(false);window.scrollTo(0,0)},[loc.pathname])
 const search=e=>{e.preventDefault();q.trim()&&nav('/search?q='+encodeURIComponent(q.trim()))}
 return(<div className="min-h-screen flex flex-col">
 <header className="bg-ink text-white sticky top-0 z-40 border-b-2 border-gold">
  <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-4">
   <Link to="/" className="font-serif text-xl font-bold tracking-tight">Chris Boa <span className="text-gold">Consult</span></Link>
   <nav className="hidden xl:flex gap-4 ml-6 text-[13px]">{NAV.map(([n,p])=><NavLink key={p} to={p} end={p==='/'} className={({isActive})=>isActive?'text-gold':'text-white/80 hover:text-white'}>{n}</NavLink>)}</nav>
   <form className="ml-auto hidden sm:block" onSubmit={search}><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search publications" className="input !bg-white/10 !border-white/20 !text-white placeholder:text-white/50 w-52"/></form>
   <button aria-label="Menu" className="xl:hidden ml-auto sm:ml-2 p-2" onClick={()=>setOpen(!open)}>{open?'✕':'☰'}</button>
  </div>
  {open&&<nav className="xl:hidden bg-deep px-4 pb-4 grid gap-1">{NAV.map(([n,p])=><Link key={p} to={p} className="py-2 border-b border-white/10">{n}</Link>)}
   <form className="pt-3" onSubmit={search}><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search publications" className="input"/></form></nav>}
  {b.length>0&&<div className="bg-deep border-t border-white/10 flex text-sm"><span className="bg-gold text-ink font-bold px-3 flex items-center shrink-0">Breaking</span><Ticker items={b}/></div>}
 </header>
 <main className="flex-1"><Outlet/></main><Footer/></div>)}

function Footer(){
 const [em,setEm]=useState(''),[msg,setMsg]=useState(''),[fb,setFb]=useState('')
 useEffect(()=>{supabase.from('site_settings').select('value').eq('key','facebook_url').single().then(({data})=>setFb(data?.value||''))},[])
 const sub=async e=>{e.preventDefault();const {error}=await supabase.from('subscribers').insert({email:em});setMsg(error?(error.code==='23505'?'You are already subscribed.':'Enter a valid email address.'):'Subscribed. Thank you.');if(!error)setEm('')}
 return(<footer className="bg-ink text-white/80 mt-16"><div className="max-w-7xl mx-auto px-4 py-12 grid md:grid-cols-3 gap-10">
  <div><div className="font-serif text-2xl text-white">Chris Boa <span className="text-gold">Consult</span></div><p className="mt-3 text-sm">News, technology, education, community development and digital innovation.</p></div>
  <div className="text-sm grid gap-1 content-start">{NAV.slice(1,7).map(([n,p])=><Link key={p} to={p} className="hover:text-gold">{n}</Link>)}
   {fb&&<a href={fb} target="_blank" rel="noreferrer" className="hover:text-gold">Facebook</a>}<a href={`https://wa.me/${WA}`} target="_blank" rel="noreferrer" className="hover:text-gold">WhatsApp us</a></div>
  <form onSubmit={sub}><div className="text-white font-semibold mb-2">Get new publications by email</div><div className="flex gap-2"><input required type="email" value={em} onChange={e=>setEm(e.target.value)} placeholder="Email address" className="input"/><button className="btn btn-gold">Subscribe</button></div>{msg&&<p className="text-sm mt-2 text-gold">{msg}</p>}</form>
 </div><div className="border-t border-white/10 text-center text-xs py-4">© {new Date().getFullYear()} Chris Boa Consult. All rights reserved.</div></footer>)}
