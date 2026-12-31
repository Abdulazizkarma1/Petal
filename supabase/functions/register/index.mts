// This endpoint never confirms an external mailbox. The Next server derives
// an internal address from a login handle, which can itself look like an email.
import {createClient} from 'npm:@supabase/supabase-js@2'
Deno.serve(async req=>{
 const db=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,{auth:{persistSession:false}})
 const reply=(error:string,status:number)=>Response.json({error},{status})
 if(req.method!=='POST')return reply('Method not allowed',405)
 const credential=req.headers.get('x-registration-key')
 if(!credential)return reply('Unauthorised',401)
 const {email,password,name,bucket}=await req.json()
 if(!/^[a-f0-9]{60}@petal\.invalid$/.test(email)||typeof password!=='string'||password.length<8||typeof name!=='string'||!name.trim()||name.length>60||!/^[0-9a-f]{64}$/.test(bucket))return reply('Invalid signup details.',400)
 const {data:ok,error:err}=await db.rpc('petal_registration_check',{credential,bucket})
 if(err||!ok)return reply('Registration unavailable. Please try again later.',429)
 const {error}=await db.auth.admin.createUser({email,password,email_confirm:true,user_metadata:{name},app_metadata:{username_account:true}})
 if(error)return reply(error.code==='email_exists'||error.code==='user_already_exists'||error.message.includes('registered')?'This account already exists. Sign in instead.':'Could not create account. Check your password.',error.status===422?409:400)
 return Response.json({ok:true})
})
