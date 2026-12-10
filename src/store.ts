import {useEffect, useState} from 'react'
import {createClient} from '@supabase/supabase-js'
import {collections, empty, type Data, type Kind, type Row} from './data'

export const cloud = import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY
  ? createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY) : null

type Change = {kind:Kind; id:string; row:Row | null; token:string}
type Cache = {records:Data; pending:Change[]}
const cacheKey = (account:string) => 'studyspace.v1.' + account
function read(account:string): Cache {
  const raw = localStorage.getItem(cacheKey(account))
  if (!raw) return {records:empty(), pending:[]}
  const cache: Cache = JSON.parse(raw)
  return {...cache, records:{...empty(), ...cache.records}}
}
function apply(data: Data, change: Change): Data {
  const {kind,id,row} = change
  const previous = data[kind]
  return {...data,[kind]:row ? previous.some(r=>r.id===id) ? previous.map(r=>r.id===id?row:r) : [...previous,row] : previous.filter(r=>r.id!==id)}
}

export function useRecords(account: string) {
  const [data,setData] = useState(()=>read(account).records)
  const [message,setMessage] = useState(account === 'local' ? 'Saved on this device' : 'Syncing…')
  function save(changes: {kind:Kind;id:string;row:Row|null}[]) {
    try {
      const current = read(account)
      for (const change of changes) {
        const event = {...change,token:crypto.randomUUID()}
        current.records = apply(current.records,event)
        if (account !== 'local') current.pending = [...current.pending.filter(c=>c.kind!==change.kind || c.id!==change.id),event]
      }
      localStorage.setItem(cacheKey(account),JSON.stringify(current))
      setData(current.records)
      window.dispatchEvent(new Event('studyspace-record-change'))
      return true
    } catch (error) {
      setMessage(error instanceof DOMException && error.name === 'QuotaExceededError' ? 'Device storage is full. Export your records and remove large attachments.' : 'Could not save to device storage.')
      return false
    }
  }
  useEffect(()=>{
    const onStorage = (event:StorageEvent) => { if(event.key===cacheKey(account)) setData(read(account).records) }
    window.addEventListener('storage',onStorage)
    return ()=>window.removeEventListener('storage',onStorage)
  },[account])
  useEffect(()=>{
    if (!cloud || account === 'local') return
    const client = cloud
    let active = true
    let busy = false
    let queued = false
    const sync = async () => {
      if (!active) return
      if (busy) { queued = true; return }
      busy = true
      try {
        for (const change of read(account).pending) {
          const {error} = change.row
            ? await client.from('study_records').upsert({owner:account,kind:change.kind,id:change.id,body:change.row})
            : await client.from('study_records').delete().match({owner:account,kind:change.kind,id:change.id})
          if (error) throw error
          const current = read(account)
          current.pending = current.pending.filter(c=>c.token!==change.token)
          localStorage.setItem(cacheKey(account),JSON.stringify(current))
        }
        const remote = empty()
        for (let offset=0; ; offset+=500) {
          const {data: rows,error} = await client.from('study_records').select('kind, body').eq('owner',account).order('kind').order('id').range(offset,offset+499)
          if (error) throw error
          for (const row of rows) if (collections.includes(row.kind)) remote[row.kind as Kind].push(row.body)
          if (rows.length<500) break
        }
        if (!active) return
        const pending = read(account).pending
        const records = pending.reduce(apply,remote)
        localStorage.setItem(cacheKey(account), JSON.stringify({records,pending}))
        setData(records)
        setMessage(pending.length ? 'Changes waiting to sync' : 'Synced to your account')
      } catch {
        if (active) setMessage('Sync unavailable. Changes stay on this device and will retry.')
      } finally {
        busy=false
        if (queued) { queued=false; void sync() }
      }
    }
    void sync()
    window.addEventListener('online',sync)
    window.addEventListener('studyspace-record-change',sync)
    const timer = window.setInterval(sync,10000)
    return ()=>{active=false;window.removeEventListener('online',sync);window.removeEventListener('studyspace-record-change',sync);window.clearInterval(timer)}
  },[account])
  return {data,save,message}
}
