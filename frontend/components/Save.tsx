import {MetadataForm,numbers} from './Metadata'
import {useEffect,useState} from 'react'
import {Dialog,DialogTitle,DialogContent,DialogActions} from '@mui/material'
import {useDraft} from './Drafts'
import {api,useSession} from './session'
import {empty,TeaForm,Tea,Kind} from './TeaForm'

export default function Save(){
 const {user,login}=useSession()
 const {draft,edit}=useDraft()
 const [open,show]=useState(false)
 const [error,warn]=useState('')
 const [teas,list]=useState<Tea[]>([])
 const [types,options]=useState<Kind[]>([])
 const id=draft?.id
 function start(){
  if(!navigator.onLine){warn('Saving requires a connection.');show(true);return}
  if(!user){sessionStorage.setItem('saveAfterLogin',id!);login();return}
  sessionStorage.removeItem('saveAfterLogin')
  show(true);warn('')
  api<Tea[]>('teas/').then(list).catch(e=>warn(e.message))
  api<Kind[]>('tea-types/').then(options).catch(e=>warn(e.message))
 }
 useEffect(()=>{
  if(user&&id&&sessionStorage.getItem('saveAfterLogin')===id)queueMicrotask(start)
  // eslint-disable-next-line react-hooks/exhaustive-deps
 },[id,user])
 if(!draft)return null
 const unavailable=draft.tea&&!teas.some(t=>t.id===draft.tea)
 return <>
 <button onClick={start} disabled={!Object.keys(draft.picks).length}>Save</button>
 <Dialog open={open} onClose={()=>show(false)} fullWidth>
 <DialogTitle>Save tasting</DialogTitle>
 <DialogContent>
 {user&&<>
 <div className="fields"><label>Personal tea<select value={draft.tea||''} onChange={e=>{
  const tea=Number(e.target.value)||undefined
  void edit(d=>({...d,tea}))
 }}>
 <option value="">Create tea</option>
 {teas.map(t=><option key={t.id} value={t.id}>{t.name} · {t.type_name} {t.producer} {t.year}</option>)}
 </select></label></div>
 {unavailable&&<p role="alert">Tea unavailable. Choose another tea.</p>}
 {!draft.tea&&<TeaForm types={types} value={draft.inline||empty} change={inline=>void edit(d=>({...d,inline}))}/>}
 <MetadataForm value={draft} keys={numbers(draft)} change={m=>void edit(d=>({...d,...m}))}/>
 </>}
 {error&&<p role="alert">{error}</p>}
 </DialogContent>
 <DialogActions><button onClick={()=>show(false)}>Cancel</button></DialogActions>
 </Dialog>
 </>
}
