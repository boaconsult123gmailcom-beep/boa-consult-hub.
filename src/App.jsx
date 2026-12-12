import {Routes,Route} from 'react-router-dom'
import {Home,Category,Gallery,Page} from './Public'
import Layout from './Layout'
import Article from './Article'
import Admin from './Admin'
export default function App(){return(<Routes>
 <Route path="/admin/*" element={<Admin/>}/>
 <Route element={<Layout/>}>
  <Route index element={<Home/>}/><Route path="article/:slug" element={<Article/>}/>
  <Route path="category/:slug" element={<Category/>}/><Route path="search" element={<Category/>}/>
  <Route path="gallery" element={<Gallery/>}/>
  <Route path="about" element={<Page title="About Us" text="Chris Boa Consult is an independent digital newsroom covering news, technology, education, community development and digital innovation from Tatale-Sanguli and beyond."/>}/>
  <Route path="contact" element={<Page title="Contact" contact/>}/>
 </Route></Routes>)}
