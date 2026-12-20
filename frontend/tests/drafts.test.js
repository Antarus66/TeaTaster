import {test,afterEach,expect,vi} from 'vitest'
import {key,load,write,fresh} from '../models/drafts'
const wheel={id:1,revision:1,root:{children:[{id:'a',kind:'leaf',en:'Tea',ua:'Чай'}]}}
const draft=fresh('guest',wheel,new Date().toISOString())
afterEach(()=>{vi.restoreAllMocks();localStorage.clear()})
test('plain snapshot round trip and quota failure',()=>{
 const store=load()
 store.slots.guest=[draft]
 write(store)
 expect(load().slots.guest[0]).toEqual(draft)
 vi.spyOn(Storage.prototype,'setItem').mockImplementation(()=>{throw Error('quota')})
 expect(()=>write({...store,slots:{}})).toThrow()
 expect(load()).toEqual(store)
})
test('preserves unreadable or newer records',()=>{
 for(const bad of ['{','{"schema":999}','{"schema":1,"slots":{"guest":[{}]}}']){
  localStorage.setItem(key,bad)
  expect(load).toThrow()
  expect(localStorage.getItem(key)).toBe(bad)
 }
 vi.spyOn(Storage.prototype,'getItem').mockImplementation(()=>{throw Error('denied')})
 expect(load).toThrow()
})
import {compareAndSwap,Stale} from '../models/drafts'
test('stale tab cannot edit or replace newer work',()=>{
 const edit={...draft,revision:2,picks:['a']}
 compareAndSwap(load(),'guest',[],[draft])
 const other=load().slots.guest
 compareAndSwap(load(),'guest',[draft],[edit])
 expect(()=>compareAndSwap(load(),'guest',other,[])).toThrow(Stale)
 expect(()=>compareAndSwap(load(),'guest',other,[draft])).toThrow(Stale)
 expect(load().slots.guest).toEqual([edit])
})
