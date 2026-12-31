import {current,reply,sameOrigin} from '@/lib/server'
import {InputError,required,uuid} from '@/lib/validate'
type Auth=NonNullable<Awaited<ReturnType<typeof current>>>
async function snapshot({db,user,login}:Auth){
 const result=await db.rpc('workspace')
 if(result.error)throw result.error
 const name=String(user.user_metadata.name||user.user_metadata.full_name||login.split('@')[0]||'Member').slice(0,60)
 return reply({lists:result.data,user:{id:user.id,name,login}})
}
const denied=()=>reply({error:'Please sign in again.'},401)
export async function GET(){
 try{const auth=await current()
 if(!auth)return denied()
 return await snapshot(auth)
 }catch{return reply({error:'Could not load your lists. Try again.'},503)}
}
export async function POST(req:Request){
 if(!sameOrigin(req))return reply({error:'Invalid request.'},403)
 try{
 const auth=await current()
 if(!auth)return denied()
 const {db}=auth
 const input=await req.json()
 const action=input.action
 let result
 if(action==='create')result=await db.from('lists').insert({name:required(input.name,'a list name',100)}).select('id').single()
 else if(action==='rename')result=await db.from('lists').update({name:required(input.name,'a list name',100)}).eq('id',uuid(input.list)).select('id').single()
 else if(action==='remove')result=await db.from('lists').delete().eq('id',uuid(input.list)).select('id').single()
 else return reply({error:'Unknown action.'},400)
 if(result.error)return reply({error:'That list or task is no longer available. Refresh and try again.'},409)
 return reply({id:result.data?.id})
 }catch(e){return e instanceof InputError?reply({error:e.message},400):reply({error:'Could not save. Please try again.'},503)}
}
