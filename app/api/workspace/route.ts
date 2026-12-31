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
