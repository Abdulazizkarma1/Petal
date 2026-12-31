export type Task={id:string;body:string;done:boolean;due?:string|null}
export type List={id:string;name:string;owner_id:string;tasks:Task[]}
export type Account={id:string;name:string;login:string}
export type Workspace={user:Account;lists:List[]}
export const initials=(name:string)=>name.split(/[ ._@-]+/).filter(Boolean).slice(0,2).map(p=>p[0]).join('').toUpperCase()
export const remaining=(list:List)=>list.tasks.filter(t=>!t.done).length
