'use client'
import {useState,useEffect,useRef} from 'react'
import {Menu,List as ListIcon,ChevronRight,Ellipsis,Pencil,Trash2} from 'lucide-react'
import {Logo} from './Logo'
import {Sidebar,Avatar} from './Sidebar'
import {useBoard} from './useBoard'
import {Banner} from './Banner'
import {Changes,Change} from './Changes'
import {Composer} from './Composer'
import {Row} from './Row'
import {First} from './First'
import './board.css'
export default function Board(){
 const {data,list,select,act,error,busy,refresh,fail}=useBoard()
 const [collapsed,collapse]=useState(false),[change,show]=useState<Change>()
 const drawer=useRef<HTMLDialogElement>(null)
 useEffect(()=>{
 function close(e:Event){document.querySelectorAll<HTMLDetailsElement>('details[open]').forEach(el=>{
 if(e.type==='keydown'||!el.querySelector('summary')?.contains(e.target as Node))el.open=false
 })}
 function escape(e:KeyboardEvent){if(e.key==='Escape')close(e)}
 document.addEventListener('click',close);document.addEventListener('keydown',escape)
 return ()=>{document.removeEventListener('click',close);document.removeEventListener('keydown',escape)}
 },[])
 if(!data)return <main className="center"><Logo/>{error?<><p role="alert">{error}</p><button onClick={refresh}>Retry</button></>:<span role="status">Opening your lists…</span>}</main>
 const sidebar=<Sidebar data={data} selected={list?.id} select={id=>{drawer.current?.close();select(id)}} create={()=>{drawer.current?.close();show({action:'create'})}} collapse={()=>{if(drawer.current?.open)drawer.current.close();else collapse(true)}} act={act}/>
 const owner=list?.owner_id===data.user.id
 return <div className={'board '+(collapsed?'collapsed':'')}>
 <aside>{sidebar}</aside>
 <dialog className="drawer" ref={drawer} onClick={e=>{if(e.target===drawer.current)drawer.current.close()}} aria-label="List navigation">{sidebar}</dialog>
 <main className="main"><div className="top">
 <button className="icon reveal" aria-label="Open sidebar" onClick={()=>matchMedia('(max-width: 820px)').matches?drawer.current?.showModal():collapse(false)}><Menu/></button>
 <div className="crumb"><ListIcon size={19}/>{!list||owner?'My lists':'Shared with me'}{list&&<><ChevronRight size={16}/><b>{list.name}</b></>}</div><div className="small-logo"><Logo/></div>
 {list&&<div className="tools"><Avatar name={data.user.name}/>
 {owner&&<details><summary aria-label="List options"><Ellipsis/></summary><div className="pop">
 <button onClick={()=>show({action:'rename'})}><Pencil size={18}/>Rename list</button>
 <button onClick={()=>show({action:'remove'})}><Trash2 size={18}/>Delete list</button></div></details>}</div>}
 </div>
 {error&&!change&&<div className="error spread" role="alert">{error}<button onClick={refresh}>Refresh</button></div>}
 {list?<div className="content" key={list.id}>
 <Banner list={list}/><Composer list={list.id} act={act} busy={busy}/>
 <ul aria-label="Tasks">{list.tasks.map(task=><Row key={task.id} task={task} act={act} list={list.id} change={show} busy={busy}/>)}</ul>
 {!list.tasks.length&&<p className="empty">Add your first task to get started.</p>}</div>:<First act={act} busy={busy}/>}
 </main>
 {change&&<Changes act={act} list={list} busy={busy} change={change} error={error} close={()=>{show(undefined);fail('')}}/>}
 </div>
}
