import {useRef,useState} from 'react'
import {Plus} from 'lucide-react'
import {Act} from './useBoard'
export function Composer({list,act,busy}:{list:string;act:Act;busy:boolean}){
 const ref=useRef<HTMLInputElement>(null),[body,set]=useState('')
 return <form className="compose" onSubmit={async e=>{
 e.preventDefault()
 if(await act({action:'add',body,list})){set(s=>s===body?'':s);ref.current?.focus()}
 }}>
 <input ref={ref} placeholder="Add a task…" aria-label="Add a task" required maxLength={500} value={body} onChange={e=>set(e.target.value)}/>
 <button className="primary" disabled={busy}><Plus size={20}/>Add</button></form>
}
