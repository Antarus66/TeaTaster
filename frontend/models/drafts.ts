import {Wheel,RawAroma} from './aroma/RawAromaTree'
export const key='tea.drafts'
export type Draft={id:string,owner:string,started:string,wheel:Wheel,picks:string[],revision:number}
export type Store={schema:number,slots:Record<string,Draft[]>}
export function fresh(owner:string,wheel:Wheel,started:string):Draft{
 return {id:crypto.randomUUID(),owner,started,wheel,picks:[],revision:1}
}
export function validateWheel(wheel:Wheel){
 const leaves=new Set<string>(),ids=new Set<string>()
 function check(items:RawAroma[]){
  if(!Array.isArray(items))throw Error('Missing tree')
  for(const n of items){
   if(!n.id||ids.has(n.id)||!n.en||!n.ua)throw Error('Invalid wheel')
   ids.add(n.id)
   if(n.kind==='category')check(n.children!)
   else if(n.kind==='leaf')leaves.add(n.id)
   else throw Error('Unknown node')
  }
 }
 if(!wheel.id||![1,2].includes(wheel.revision))throw Error('Unsupported wheel')
 check(wheel.root.children)
 return leaves
}
export function load():Store{
 const raw=localStorage.getItem(key)
 if(raw===null)return {schema:1,slots:{}}
 const store:Store=JSON.parse(raw)
 if(store.schema!==1||!store.slots||Array.isArray(store.slots)||typeof store.slots!=='object')throw Error('Unsupported drafts')
 for(const [owner,list] of Object.entries(store.slots)){
  if(!Array.isArray(list))throw Error('Invalid draft list')
  for(const d of list){
   const leaves=validateWheel(d.wheel)
   if(!d.id||!Number.isInteger(d.revision)||owner!==d.owner||!Number.isFinite(Date.parse(d.started))||
    !Array.isArray(d.picks)||d.picks.some(id=>!leaves.has(id)))throw Error('Invalid draft')
  }
 }
 return store
}
export function write(store:Store){
 localStorage.setItem(key,JSON.stringify(store))
}

export class Stale extends Error {}
export function locked<T>(operation:(store:Store)=>T){
 return navigator.locks.request(key,()=>operation(load()))
}
export function compareAndSwap(store:Store,owner:string,expected:Draft[],next:Draft[]){
 const records=store.slots[owner]||[]
 if(records.length!==expected.length||records.some((d,i)=>d.id!==expected[i].id||d.revision!==expected[i].revision)){
  throw new Stale('Draft changed in another tab')
 }
 store.slots[owner]=next
 write(store)
}
export function replace(owner:string,expected:Draft[],next:Draft[]){
 return locked(store=>compareAndSwap(store,owner,expected,next))
}

export function claim(store:Store,owner:string){
 const guest=store.slots.guest||[]
 const existing=store.slots[owner]||[]
 if(owner==='guest'||!guest.length)return existing
 const combined=[...existing,...guest.map(d=>({...d,owner,revision:d.revision+1}))]
 delete store.slots.guest
 store.slots[owner]=combined
 write(store)
 return combined
}
