import {useRouter} from 'next/router'
import {useEffect,useState} from 'react'
import {api,useSession} from '../../components/session'
import {Result,Saved} from '../../components/Result'

export default function Detail(){
 const {query}=useRouter()
 const {user}=useSession()
 return user&&query.id?<Private key={String(query.id)+user.id} id={Number(query.id)}/>:<main>Sign in to review a tasting.</main>
}

function Private({id}:{id:number}){
 const [result,set]=useState<Saved>()
 const [error,warn]=useState('')
 useEffect(()=>{api<Saved>('tastings/'+id+'/').then(set).catch(e=>warn(e.message))},[id])
 if(!result)return <main>{error||'Loading…'}</main>
 return <main><Result result={result}/></main>
}
