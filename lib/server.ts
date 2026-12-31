import {createClient,type Session} from '@supabase/supabase-js'
import {cookies} from 'next/headers'
import {createHash} from 'node:crypto'
export function client(token?:string){
 return createClient(process.env.SUPABASE_URL!,process.env.SUPABASE_PUBLISHABLE_KEY!,{
  global:{headers:token?{Authorization:'Bearer '+token}:{}},
  auth:{autoRefreshToken:false,persistSession:false,detectSessionInUrl:false}
 })
}
export const digest=(v:string)=>createHash('sha256').update(v).digest('hex')
export const alias=(login:string)=>digest(login.trim().toLowerCase()).slice(0,60)+'@petal.invalid'
export const options={httpOnly:true,secure:!!process.env.VERCEL||process.env.APP_URL?.startsWith('https://'),sameSite:'lax' as const,path:'/'}
export async function saveSession(s:Session,login:string){
 const jar=await cookies()
 jar.set('petal-access',s.access_token,{...options,maxAge:s.expires_in})
 jar.set('petal-session',s.refresh_token,{...options,maxAge:60*60*24*14})
 jar.set('petal-login',encodeURIComponent(login),{...options,maxAge:60*60*24*14})
}
export async function clearSession(){
 const jar=await cookies()
 for(const key of ['petal-access','petal-session','petal-login','petal-proof'])jar.delete(key)
}
