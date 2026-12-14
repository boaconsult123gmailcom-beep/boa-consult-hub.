import {createClient} from '@supabase/supabase-js'
export const supabase=createClient(import.meta.env.VITE_SUPABASE_URL||'http://localhost',import.meta.env.VITE_SUPABASE_ANON_KEY||'missing')
export const WA=import.meta.env.VITE_WHATSAPP_NUMBER||'233557349478'
export const slugify=s=>s.toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'')
export const fmt=d=>d?new Date(d).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):''
export const shareUrl=slug=>`${location.origin}/share/${slug}`
export const waLink=a=>`https://wa.me/?text=${encodeURIComponent(`*${a.title}*\n${a.excerpt||''}\n${shareUrl(a.slug)}`)}`
export const visitor=()=>{let v=localStorage.getItem('vid');if(!v){v=crypto.randomUUID();localStorage.setItem('vid',v)}return v}
export const visit=async(path,article_id=null)=>{
 const {data}=await supabase.auth.getSession();if(data.session)return
 const k='pv:'+path;if(Date.now()-(+localStorage.getItem(k)||0)<18e5)return
 localStorage.setItem(k,Date.now())
 const first=!sessionStorage.getItem('s');sessionStorage.setItem('s','1')
 let r=first?document.referrer:'';try{if(new URL(r).host===location.host)r=''}catch{r=''}
 await supabase.from('page_views').insert({path,article_id,referrer:r||null,visitor_id:visitor()})
 if(article_id)await supabase.rpc('increment_view',{aid:article_id})}
export const track=visit
export const seo=(title,desc,img)=>{document.title=title?`${title} | Chris Boa Consult`:'Chris Boa Consult';const set=(n,c,p)=>{if(!c)return;let m=document.querySelector(`meta[${p?'property':'name'}="${n}"]`);if(!m){m=document.createElement('meta');m.setAttribute(p?'property':'name',n);document.head.appendChild(m)}m.content=c};set('description',desc);set('og:title',title,1);set('og:description',desc,1);set('og:image',img,1)}
export const live=q=>q.or(`status.eq.published,and(status.eq.scheduled,published_at.lte.${new Date().toISOString()})`)
export const upload=async(file,folder='general')=>{const path=`${folder}/${Date.now()}-${file.name.replace(/[^\w.-]/g,'_')}`
 const {error}=await supabase.storage.from('media').upload(path,file);if(error)throw error
 const url=supabase.storage.from('media').getPublicUrl(path).data.publicUrl
 await supabase.from('media').insert({url,path,type:file.type.startsWith('video')?'video':'image',folder,name:file.name});return url}
