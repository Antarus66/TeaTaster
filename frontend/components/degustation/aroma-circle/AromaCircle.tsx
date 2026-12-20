import React,{useMemo} from 'react'
import {arc} from 'd3'
import {useTranslation} from 'react-i18next'
import {Aroma,AromaTree} from '../../../models/aroma/AromaTree'
import {layout} from '../../../models/aroma/layout'
import styles from './AromaCircle.module.css'

const rad=Math.PI/180
function band(start:number,end:number,innerRadius:number,outerRadius:number){
 return arc()({startAngle:start*rad,endAngle:end*rad,innerRadius,outerRadius})||''
}
function Emblem(){
 return <g stroke="currentColor" strokeWidth="4" fill="none">
  <rect x="-68" y="-68" width="136" height="136" rx="13"/>
  <path d="M-39 -14 Q-52 -40 -65 -28 Q-49 -14 -45 1 L-35 9 M37 -28 C70 -42 72 7 42 5"/>
  <ellipse cy="-5" rx="44" ry="31"/>
  <path d="M-36 -26 Q0 -53 36 -26 Q0 -19 -36 -26 M-9 10 L0 -5 L10 10 M-13 3 H13 M0 -5 V15"/>
  <circle cy="-44" r="5"/>
  <text stroke="none" fill="currentColor" y="52" fontSize="19" fontWeight="900" textAnchor="middle" textLength="110" lengthAdjust="spacingAndGlyphs">TEA ROOM</text>
 </g>
}
type Props={width:number,aromaTree:AromaTree,onPick?:(a:Aroma)=>void,selected?:string[]}
export default function AromaCircle({width,aromaTree,onPick,selected=[]}:Props){
 const {i18n}=useTranslation()
 const {outer,taste,character,spans,levels}=useMemo(()=>layout(aromaTree),[aromaTree])
 function choices(nodes:Aroma[],ring:'outer'|'taste'|'character'){
  const spacing=360/nodes.length
  const [inside,outside,offset]=ring==='outer'?[665,980,spacing/2]:ring==='taste'?[360,447,0]:[115,333,spacing/2]
  return nodes.map((n,i)=>{
   const angle=i*spacing+offset
   const label=n.label(i18n.language)
   const active=selected.includes(n.id)
   const tangent=ring==='taste'
   const flip=!tangent&&angle>180
   const size=Math.min(22,spacing*rad*inside*.81)
   const length=Math.min(label.length*size*(ring==='character'?.85:.59),tangent?spacing*rad*385-20:ring==='outer'?247:177)
   return <g key={n.id} data-id={n.id} data-ring={ring} transform={`rotate(${angle})`}
     role="button" aria-label={label} tabIndex={0} aria-pressed={active}
     onKeyDown={event=>{if(["Enter"," "].includes(event.key)){event.preventDefault();onPick?.(n)}}}
     onClick={()=>onPick?.(n)}>
    <path d={band(-spacing/2,spacing/2,inside,outside)} fill={ring==='outer'?n.getColor():'transparent'} fillOpacity=".86"/>
    {ring==='outer'&&<path d="M0 -663 V-930" transform={`rotate(${-spacing/2})`} stroke="currentColor" strokeWidth="1.45"/>}
    {tangent&&[370,430].map(r=><path key={r} d={band(1,spacing-1,r,r+2)} fill="currentColor"/>)}
    <text transform={tangent?'translate(0 -400)':`rotate(-90) translate(${inside+12} 0) rotate(${flip?180:0})`}
     textAnchor={tangent?'middle':flip?'end':'start'} dominantBaseline="central"
     fontSize={size} fontWeight={active?800:500} textLength={length} lengthAdjust="spacingAndGlyphs">{label}</text>
   </g>
  })
 }
 return <div className={styles.chartAnchor} style={{width,height:width}}>
 <svg width={width} height={width} viewBox="-1060 -1060 2120 2120" aria-label="Aroma wheel">
 <g>
 {character.length>0&&<path fill="#d6a8ad" opacity=".58" d={band(180,360,122,326)}/>}
 {[...spans].sort((a,b)=>a.depth-b.depth).map(({node,start,end,depth})=>{
  const angle=(start+end)/2
  const inner=depth?530+(depth-1)*135/levels:450
  const outerRadius=depth?inner+135/levels:530
  const label=node.label(i18n.language)
  const size=Math.min(depth?18:22,(outerRadius-inner)*.6)
  return <g key={node.id} data-category={node.id}>
   <path d={band(start,end,inner,665)} fill={node.getColor()} fillOpacity={depth&&!node.color?0:.86}/>
   <path d={band(start,end,inner,inner+2)} fill="currentColor"/>
   <path transform={`rotate(${start})`} d={`M0 -${inner} V-${depth?665:1055}`} stroke="currentColor" strokeWidth={depth?1:2}/>
   <text transform={`rotate(${angle}) translate(0 -${(inner+outerRadius)/2})`} textAnchor="middle" dominantBaseline="central"
     fontSize={size} fontWeight="650" lengthAdjust="spacingAndGlyphs"
     textLength={Math.min(label.length*size*(depth?.95:.61),(end-start)*rad*inner*.88)}>{label}</text>
  </g>
 })}
 {choices(outer,'outer')}
 {choices(taste,'taste')}
 {choices(character,'character')}
 <circle r="965" fill="none" stroke="currentColor" strokeWidth="1.6" strokeDasharray="5 2" pointerEvents="none"/>
 <Emblem/>
 </g>
 </svg>
 </div>
}
