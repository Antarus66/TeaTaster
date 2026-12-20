import React from 'react'
import {test,expect} from 'vitest'
import {adapt} from '../components/ReviewWheel'
const leaf={kind:'leaf',id:'a',en:'Rose',ua:'Троянда'}
test('earlier schema retains both names and unpicked leaves after reorganization',()=>{
 const old={revision:1,id:1,root:{children:[leaf,{...leaf,id:'b',en:'Tea',ua:'Чай'}]}}
 const next={revision:2,id:2,root:{children:[{id:'c',kind:'category',en:'Group',ua:'Група',children:[{...leaf,en:'Changed'}]}]}}
 expect(adapt(next).leaves()[0].parent.id).toBe('c')
 expect(adapt(old).leaves().map(n=>n.label('ua'))).toEqual(['Троянда','Чай'])
 expect(adapt(old).leaves().map(n=>n.name)).toEqual(['Rose','Tea'])
 expect(adapt(null)).toBeNull()
})
