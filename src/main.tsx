import {useEffect,useState,type FormEvent,type ReactNode} from 'react'
import {createRoot} from 'react-dom/client'
import {
 Activity, ArrowDownToLine, ArrowLeft, ArrowRight, ArrowUpRight, Bell, BookOpen, CalendarDays, ChartNoAxesColumnIncreasing,
 Check, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, ClipboardCheck, Clock3, FlaskConical, GraduationCap,
 LayoutDashboard, Leaf, LibraryBig, ListTodo, Menu, Moon, NotebookPen, PanelLeftClose, Pause, Play, Plus, RotateCcw,
 Settings, Sparkles, Square, Sun, Target, Timer, X, Atom, Calculator, Award
} from 'lucide-react'
import type {Session} from '@supabase/supabase-js'
import {
 activities, category, clock, collections, colours, day, dateAt, duration, monday, percent, phases as refresherPhases, pretty, recommended, safeLink, score,
 shift, statuses, subjects as refresherSubjects, sumTime, time, timerTime, topicName, topics as refresherTopics, wall, zone, type Active, type Data, type Kind, type Row
} from './data'
import {cloud,useRecords} from './store'
import {defaults,labels,RecordForm,type Editor} from './forms'
import {Diagnostic} from './diagnostic'
import {Certificates} from './Certificates'
import {LearningProfiles, SchoolSources} from './LearningProfiles'
import {forProgramme, isSchoolProfile, programmeChanges, profileSubjects, profileTitle, schoolBlocks, type SchoolProfile} from './school'
import {schoolTopics} from './school-topics'
import {SchoolCurriculum} from './SchoolCurriculum'
import {blockUnlocked, checkpointQuestions} from './school-checkpoints'
import {SchoolCheckpoint} from './SchoolCheckpoint'
import {TopicResources} from './TopicResources'
import './style.css'

const navigation = [
 ['Overview',LayoutDashboard],['Curriculum',BookOpen],['Study Planner',CalendarDays],['Study Timer',Timer],['Journal',NotebookPen],
 ['Assessments',ClipboardCheck],['Certificates',Award],['Revision',RotateCcw],['Resources',LibraryBig],['Analytics',ChartNoAxesColumnIncreasing],['Goals',Target]
] as const
type Page = typeof navigation[number][0]
const subjectIcons = [Calculator,Atom,FlaskConical,Leaf]
const slug = (name:string)=>name.toLowerCase().replaceAll(' ','-')
const getPage = ():Page => navigation.find(([name])=>slug(name)===location.hash.slice(1))?.[0] || 'Overview'
const descriptions: Record<Page,string> = {
 Overview:'', Curriculum:'Your 24-week mathematics and science learning programme.', 'Study Planner':'Schedule study time and compare it with what you actually studied.',
 'Study Timer':'Track active study time and keep a record of every session.', Journal:'Keep your notes, questions and reflections in one place.',
 Assessments:'Record results, compare attempts and learn from mistakes.', Revision:'Revisit difficult topics and record what you can recall and apply.',
 Resources:'Organise learning materials by subject and curriculum topic.', Analytics:'Explore and export progress from your recorded activities.',
 Goals:'Set targets and track your programme milestones.', Certificates:'Plan milestone assessments and keep a portfolio of certificates and badges.'
}
function Subject({name}:{name:string}) {
 const ix=refresherSubjects.findIndex(s=>s===name)
 const Icon=subjectIcons[ix]||BookOpen
 return <span className={'subject-icon s'+Math.max(0,ix)}><Icon size={17}/></span>
}
function Badge({children}:{children:ReactNode}) {return <span className="badge">{children}</span>}
function Empty({icon:Icon=CalendarDays,title,children}:{icon?:typeof CalendarDays;title:string;children?:ReactNode}){
 return <div className="empty"><span className="empty-icon"><Icon size={22}/></span><strong>{title}</strong>{children}</div>
}
function Bar({value,colour}:{value:number;colour?:string}){return <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(100,value)} aria-label="Progress"><span style={{width:Math.min(100,value)+'%',background:colour}}/></div>}
function Panel({title,sub,action,children,className=''}:{title:string;sub?:string;action?:ReactNode;children:ReactNode;className?:string}){
 return <section className={'panel '+className}><header className="panel-header"><div><h2>{title}</h2>{sub&&<p>{sub}</p>}</div>{action}</header>{children}</section>
}
function Chart({values,labels,unit='h',max:fixed}:{values:number[];labels:string[];unit?:string;max?:number}){
 const maximum=fixed??Math.max(4,Math.ceil(Math.max(...values,0)/4)*4)
 return <div className="chart" role="img" aria-label={labels.map((label,i)=>label+' '+values[i].toFixed(1)+unit).join(', ')}>
   <div className="chart-scale">{[1,.75,.5,.25,0].map(n=><span key={n}>{Number((maximum*n).toFixed(1))}{unit}</span>)}</div>
   <div className="chart-main"><div className="grid-lines">{[0,1,2,3,4].map(n=><span key={n}/>)}</div><div className="chart-bars">{values.map((value,index)=><div className="chart-column" key={index}><span title={labels[index]+': '+value.toFixed(2)+unit} className={'chart-bar '+(value?'filled':'')} style={{height:value?Math.min(100,100*value/maximum)+'%':'4px'}}/><small>{labels[index]}</small></div>)}</div></div>
 </div>
}
function Rich({value}:{value:string}){
 return <div className="rich-text">{value.split(/(\*\*[^*]+\*\*|_[^_]+_)/g).map((part,i)=>part.startsWith('**')&&part.endsWith('**')?<strong key={i}>{part.slice(2,-2)}</strong>:part.startsWith('_')&&part.endsWith('_')?<em key={i}>{part.slice(1,-1)}</em>:part)}</div>
}
function download(name:string,value:string,type:string){
 const url=URL.createObjectURL(new Blob([value],{type}))
 const link=document.createElement('a');link.href=url;link.download=name;link.click()
 setTimeout(()=>URL.revokeObjectURL(url),1000)
}
const csv = (rows:Record<string,string>[]) => {
 const keys = Array.from(new Set(rows.flatMap(row=>Object.keys(row))))
 const cell = (value:string) => '"'+(/^[=+\-@\t\r]/.test(value)?"'"+value:value).replaceAll('"','""')+'"'
 return [keys.map(cell).join(','),...rows.map(row=>keys.map(key=>cell(row[key]||'')).join(','))].join('\r\n')
}
function Login(){
 const [message,setMessage]=useState('')
 const [pending,setPending]=useState(false)
 const [signup,setSignup]=useState(false)
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();if(!cloud)return
  const form=new FormData(event.currentTarget);setPending(true)
  const credentials={email:String(form.get('email')),password:String(form.get('password'))}
  try {
   const {error}=await (signup?cloud.auth.signUp(credentials):cloud.auth.signInWithPassword(credentials))
   setMessage(error?.message || (signup?'Check your email to confirm your account.':'Signed in.'))
  } catch {setMessage('Could not reach the sign-in service. Try again.')} finally {setPending(false)}
 }
 return <main className="auth"><section className="panel"><div className="brand"><span><GraduationCap size={23}/></span><b>StudySpace</b></div><h1>{signup?'Create your account':'Welcome to StudySpace'}</h1><p>Sign in to sync your personal learning records.</p><form onSubmit={submit}><label>Email<input type="email" name="email" autoComplete="email" required/></label><label>Password<input type="password" name="password" autoComplete={signup?'new-password':'current-password'} minLength={8} required/></label><button className="button primary" disabled={pending}>{pending?'Please wait…':signup?'Create account':'Sign in'}</button></form><p role="status">{message}</p><button className="text-btn" onClick={()=>{setSignup(!signup);setMessage('')}}>{signup?'Already have an account? Sign in':'Create an account'}</button></section></main>
}
function Root(){
 const [session,setSession]=useState<Session|null>(null)
 const [loading,setLoading]=useState(Boolean(cloud))
 useEffect(()=>{
  if(!cloud)return
  const {data:{subscription}}=cloud.auth.onAuthStateChange((_event,current)=>{setSession(current);setLoading(false)})
  return ()=>subscription.unsubscribe()
 },[])
 if(loading)return <main className="auth">Loading StudySpace…</main>
 if(cloud&&!session)return <Login/>
 const account=session?.user.id||'local'
 return <LearningWorkspace key={account} account={account} email={session?.user.email}/>
}
type SaveRecords=(changes:{kind:Kind;id:string;row:Row|null}[])=>boolean
function LearningWorkspace({account,email}:{account:string;email?:string}){
 const records=useRecords(account)
 const [choosing,setChoosing]=useState(false)
 const profiles=records.data.settings.filter(isSchoolProfile)
 const selected=records.data.settings.find(row=>row.id==='learning-context')?.active||''
 const profile=profiles.find(row=>row.id===selected)||null
 const workspace=profile?.id||''
 function pauseCurrentTimer(){
  const key='studyspace.timer.'+account+(workspace?'.'+workspace:'')
  const timer:Active|null=JSON.parse(localStorage.getItem(key)||'null')
  if(timer&&timer.running!==null){
   localStorage.setItem(key,JSON.stringify({...timer,accumulated:wall(timer,Date.now()),running:null}))
  }
 }
 function select(id:string){
  if(id!==workspace)pauseCurrentTimer()
  return records.save([{kind:'settings',id:'learning-context',row:{id:'learning-context',active:id}}])
 }
 function create(profile:SchoolProfile){
  pauseCurrentTimer()
  const allocation=Object.fromEntries(profileSubjects(profile).map(subject=>[subject,String(Number((Number(profile.weeklyMin)/profileSubjects(profile).length).toFixed(2)))]))
  return records.save([
   {kind:'settings',id:profile.id,row:profile},
   {kind:'settings',id:profile.id+'-preferences',row:{...defaults.settings,...allocation,id:profile.id+'-preferences',key:'preferences',workspace:profile.id,weeklyMin:profile.weeklyMin,weeklyMax:profile.weeklyMax,revision:'0',block:'1'}},
   ...schoolTopics(profile).map(row=>({kind:'topics' as const,id:row.id,row})),
   {kind:'settings',id:'learning-context',row:{id:'learning-context',active:profile.id}}
  ])
 }
 return <>
  <App key={account+workspace} account={account} email={email} profile={profile} data={forProgramme(records.data,workspace)} allData={records.data} save={changes=>records.save(programmeChanges(changes,workspace))} restore={records.save} message={records.message} onChoose={()=>setChoosing(true)}/>
  {choosing&&<LearningProfiles profiles={profiles} current={workspace} onClose={()=>setChoosing(false)} onSelect={select} onCreate={create}/>}
 </>
}
function App({account,email,profile,data,allData,save,restore,message,onChoose}:{account:string;email?:string;profile:SchoolProfile|null;data:Data;allData:Data;save:SaveRecords;restore:SaveRecords;message:string;onChoose:()=>void}){
 const subjects=profile?profileSubjects(profile):[...refresherSubjects]
 const topics=profile?[]:refresherTopics
 const phases=profile?schoolBlocks(profile):refresherPhases
 const [page,setPage]=useState<Page>(getPage)
 const [collapsed,setCollapsed]=useState(false)
 const [drawer,setDrawer]=useState(false)
 const [dark,setDark]=useState(()=>localStorage.getItem('studyspace.dark')==='true')
 const [diagnostic,setDiagnostic]=useState<typeof refresherSubjects[number]|null>(null)
 const [editor,setEditor]=useState<Editor|null>(null)
 const [guideTopic,setGuideTopic]=useState<Row|null>(null)
 const [checkpoint,setCheckpoint]=useState<{subject:string;block:number}|null>(null)
 const [notice,setNotice]=useState('')
 const [showAlerts,setShowAlerts]=useState(false)
 const [confirm,setConfirm]=useState<{label:string;run:()=>void}|null>(null)
 const [now,setNow]=useState(Date.now())
 const [range,setRange]=useState('This week')
 const [calendarDate,setCalendarDate]=useState(day)
 const [calendarMode,setCalendarMode]=useState('Week')
 const [filter,setFilter]=useState({subject:'',topic:'',query:'',from:'',to:'',phase:''})
 const [openWeek,setOpenWeek]=useState<string[]>([])
 const activeKey='studyspace.timer.'+account+(profile?'.'+profile.id:'')
 const [active,setActive]=useState<Active|null>(()=>JSON.parse(localStorage.getItem(activeKey)||'null'))
 const [timer,setTimer]=useState({subject:subjects[0] as string,topic:'',type:activities[0],notes:'',mode:'Stopwatch',work:25,rest:5,plan:''})
 useEffect(()=>{const handle=()=>{setPage(getPage());setFilter({subject:'',topic:'',query:'',from:'',to:'',phase:''})};window.addEventListener('hashchange',handle);return ()=>window.removeEventListener('hashchange',handle)},[])
 useEffect(()=>{document.documentElement.dataset.theme=dark?'dark':'light';localStorage.setItem('studyspace.dark',String(dark))},[dark])
 useEffect(()=>{const id=setInterval(()=>setNow(Date.now()),active?250:30000);return ()=>clearInterval(id)},[active])
 useEffect(()=>{const handle=(e:StorageEvent)=>{if(e.key===activeKey)setActive(JSON.parse(e.newValue||'null'))};window.addEventListener('storage',handle);return ()=>window.removeEventListener('storage',handle)},[activeKey])
 useEffect(()=>{if(!notice)return;const id=setTimeout(()=>setNotice(''),4500);return ()=>clearTimeout(id)},[notice])
 const today=day(new Date(now)), startWeek=monday(today), endWeek=shift(startWeek,6)
 const settings:Record<string,string>={...defaults.settings,...(profile?{weeklyMin:profile.weeklyMin,weeklyMax:profile.weeklyMax}:{}),...data.settings.find(r=>r.id==='preferences'||r.key==='preferences')}
 const weeklyMin=Number(settings.weeklyMin),weeklyMax=Number(settings.weeklyMax)
 const modified=new Map(data.topics.map(r=>[r.id,r]))
 const allTopics=[...topics.map(r=>modified.get(r.id)||r),...data.topics.filter(r=>!topics.some(t=>t.id===r.id))].filter(r=>r.hidden!=='true').sort((a,b)=>Number(a.week)-Number(b.week)||Number(a.order)-Number(b.order))
 const topicUnlocked=(topic:Row)=>!profile||blockUnlocked(profile,data,allTopics,topic.subject,Number(topic.week))
 const studyTopics=allTopics.filter(topicUnlocked)
 const week=profile?Number(settings.block||1):settings.start?Math.min(24,Math.max(1,Math.floor((dateAt(today).getTime()-dateAt(settings.start).getTime())/604800000)+1)):1
 const phase=profile?week-1:Math.floor((week-1)/4)
 const thisWeek=data.sessions.filter(r=>r.date>=startWeek&&r.date<=endWeek)
 const daily=data.sessions.filter(r=>r.date===today)
 const todaysPlans=data.plans.filter(r=>r.date===today&&r.status!=='Cancelled').sort((a,b)=>a.start.localeCompare(b.start))
 const upcoming=data.plans.filter(r=>r.status==='Scheduled'&&(r.date>today||(r.date===today&&r.start>=time(now)))).sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start))
 const todayTasks=data.tasks.filter(r=>r.date<=today&&r.status!=='Completed')
 const upcomingAssessments=data.assessments.filter(r=>score(r)===null&&r.date>=today).sort((a,b)=>a.date.localeCompare(b.date))
 const due=data.reviews.filter(r=>r.status==='Due'&&r.date<=today)
 const revisionTopics=allTopics.filter(t=>t.status==='Requires revision')
 const weak=data.assessments.filter(r=>(score(r)??100)<65).sort((a,b)=>b.date.localeCompare(a.date))
 const openEditor=(kind:Kind,row?:Row,preset?:Record<string,string>)=>setEditor({kind,row,preset})
 const notify=(text:string)=>setNotice(text)
 function go(name:Page){location.hash=slug(name);setDrawer(false);window.scrollTo(0,0)}
 function update(kind:Kind,row:Row){return save([{kind,id:row.id,row}])}
 function remove(kind:Kind,row:Row){
  setConfirm({label:'Delete this '+labels[kind]+'?',run:()=>{
   const record=kind==='topics'&&topics.some(t=>t.id===row.id)?{...row,hidden:'true'}:null
   const changes:{kind:Kind;id:string;row:Row|null}[]=[{kind,id:row.id,row:record}]
   if(kind==='assessments')for(const error of data.errors.filter(item=>item.assessmentId===row.id))changes.push({kind:'errors',id:error.id,row:null})
   if(save(changes))notify('Record deleted.')
  }})
 }
 function saveEditor(row:Row){
  if(!editor)return false
  const kind=editor.kind
  const linkedTopic=allTopics.find(topic=>topic.id===row.topic)
  const targetTopic=kind==='topics'?row:linkedTopic
  if(profile&&targetTopic&&!topicUnlocked(targetTopic)&&(kind!=='topics'||['In progress','Completed'].includes(row.status))){
   notify('Pass the subject’s checkpoint before studying or completing this topic.');return false
  }
  const changes:{kind:Kind;id:string;row:Row}[]=[]
  if(kind==='settings')row.id='preferences'
  if(kind==='resources')row.checkedAt=row.titleCheck==='Checked by me'?(row.checkedAt||day()):''
  if(kind==='assessments'&&!row.recordedAt)row.recordedAt=new Date().toISOString()
  if(kind==='topics'&&row.status==='Completed'&&!row.completedAt)row.completedAt=new Date().toISOString()
  if(kind==='plans'){
   if(editor.row&&(row.date!==editor.row.date||row.start!==editor.row.start))row.rescheduled=String(Number(row.rescheduled||0)+1)
   for(let index=1;index<=Number(row.repeat||0);index++){
    const id=crypto.randomUUID()
    changes.push({kind,id,row:{...row,id,date:shift(row.date,index*7),repeat:'0'}})
   }
   row.repeat='0'
  }
  if(kind==='sessions'){
   row.elapsed=editor.row&&Number(row.minutes)===Math.max(1,Math.ceil(Number(editor.row.elapsed)/60000))?editor.row.elapsed:String(Number(row.minutes)*60000)
   row.started=String(new Date(row.date+'T'+row.start+':00+02:00').getTime())
   row.ended=String(Number(row.started)+Number(row.elapsed))
   if(!editor.row&&data.sessions.some(r=>r.date===row.date&&r.start===row.start&&r.subject===row.subject&&r.topic===row.topic&&r.elapsed===row.elapsed)){
    notify('A matching study session already exists.');return false
   }
  }
  changes.unshift({kind,id:row.id,row})
  const ok=save(changes)
  if(ok){setEditor(null);notify('Saved '+labels[kind]+'.')}
  return ok
 }
 function storeActive(value:Active|null){
  if(value)localStorage.setItem(activeKey,JSON.stringify(value));else localStorage.removeItem(activeKey)
  setActive(value);setNow(Date.now())
 }
 function startTimer(event:FormEvent){
  event.preventDefault()
  if(!timer.topic||localStorage.getItem(activeKey)||!studyTopics.some(topic=>topic.id===timer.topic))return
  const stamp=Date.now()
  storeActive({...timer,id:crypto.randomUUID(),start:stamp,running:stamp,accumulated:0})
 }
 function stopTimer(completed:boolean){
  const current:Active|null=JSON.parse(localStorage.getItem(activeKey)||'null')
  if(!current)return
  const end=Date.now(), elapsed=timerTime(current,end).study
  const row:Row={id:current.id,subject:current.subject,topic:current.topic,type:current.type,notes:current.notes,date:day(new Date(current.start)),start:time(current.start),started:String(current.start),ended:String(end),elapsed:String(elapsed),status:completed?'Completed':'Unfinished',plan:current.plan}
  const plan=data.plans.find(r=>r.id===current.plan)
  const changes:{kind:Kind;id:string;row:Row}[]=[{kind:'sessions',id:row.id,row}]
  if(plan&&completed)changes.push({kind:'plans',id:plan.id,row:{...plan,status:'Completed'}})
  if(save(changes)){storeActive(null);notify('Study session saved.')}
 }
 function fromPlan(plan:Row){
  const topic=allTopics.find(topic=>topic.id===plan.topic)
  if(profile&&topic&&!topicUnlocked(topic)){setCheckpoint({subject:topic.subject,block:Number(topic.week)});return}
  if(!active)setTimer(t=>({...t,subject:plan.subject,topic:plan.topic,type:plan.type,notes:plan.notes||'',plan:plan.id}))
  go('Study Timer')
 }
 function review(topic:Row){
  openEditor('reviews',undefined,{subject:topic.subject,topic:topic.id,date:shift(today,1)})
 }
 const addButton=(kind:Kind,label:string,preset?:Record<string,string>)=><button className="button primary" onClick={()=>openEditor(kind,undefined,preset)}><Plus size={16}/>{label}</button>
 const rowButtons=(kind:Kind,row:Row)=><span className="row-actions"><button className="text-btn" onClick={()=>openEditor(kind,kind==='sessions'?{...row,minutes:String(Math.max(1,Math.ceil(Number(row.elapsed)/60000)))}:row)}>Edit</button><button className="text-btn danger" onClick={()=>remove(kind,row)}>Delete</button></span>
 const minutes=(rows:Row[])=>rows.reduce((total,row)=>total+Number(row.minutes||0),0)
 const shownDate=(value:string)=>pretty(value,{day:'numeric',month:'short',year:'numeric'})
 const filters=(rows:Row[])=>rows.filter(r=>
  (!filter.query||Object.values(r).join(' ').toLowerCase().includes(filter.query.toLowerCase())||topicName(r.topic,allTopics).toLowerCase().includes(filter.query.toLowerCase()))&&
  (!filter.subject||r.subject===filter.subject)&&(!filter.topic||r.topic===filter.topic)&&(!filter.from||r.date>=filter.from)&&(!filter.to||r.date<=filter.to)&&
  (!filter.phase||(profile?Number(allTopics.find(t=>t.id===r.topic)?.week||r.week):Math.ceil(Number(allTopics.find(t=>t.id===r.topic)?.week||r.week)/4))===Number(filter.phase)))
 const setField=(key:keyof typeof filter,value:string)=>setFilter(f=>({...f,[key]:value,...(key==='subject'?{topic:''}:{})}))
 const filterBar=(search=true,phaseFilter=false)=><div className="filter-bar">
   {search&&<label>Search<input type="search" value={filter.query} onChange={e=>setField('query',e.target.value)} placeholder="Search records"/></label>}
   <label>Subject<select value={filter.subject} onChange={e=>setField('subject',e.target.value)}><option value="">All subjects</option>{subjects.map(s=><option key={s}>{s}</option>)}</select></label>
   {search&&<label>Topic<select value={filter.topic} onChange={e=>setField('topic',e.target.value)}><option value="">All topics</option>{allTopics.filter(t=>!filter.subject||t.subject===filter.subject).map(t=><option key={t.id} value={t.id}>W{t.week} · {t.title}</option>)}</select></label>}
   {phaseFilter&&<label>Phase<select value={filter.phase} onChange={e=>setField('phase',e.target.value)}><option value="">All phases</option>{phases.map((p,i)=><option key={p} value={i+1}>{p}</option>)}</select></label>}
   <label>From<input type="date" value={filter.from} onChange={e=>setField('from',e.target.value)}/></label><label>To<input type="date" value={filter.to} onChange={e=>setField('to',e.target.value)}/></label>
 </div>
 const alerts=[
  ['Study sessions',upcoming[0]&&('Next session: '+upcoming[0].subject+' · '+shownDate(upcoming[0].date)+' at '+upcoming[0].start)],
  ['Assessments',upcomingAssessments[0]&&('Upcoming: '+upcomingAssessments[0].title+' · '+shownDate(upcomingAssessments[0].date))],
  ['Unfinished activities',todayTasks.length>0&&todayTasks.length+' outstanding task(s).'],
  ['Weekly target',sumTime(thisWeek)<weeklyMin*3600000&&duration(weeklyMin*3600000-sumTime(thisWeek))+' remaining to reach your weekly minimum.'],
  ['Revision',due.length>0&&due.length+' review(s) due.'],
  ['Milestones',!profile&&week===24&&'Final assessments are due in programme week 24.']
 ].filter(([key,text])=>text&&settings.reminders?.split(',').includes(String(key)))
 const display=active?timerTime(active,now):null
 function renderDashboard(){
  const chartStart=range==='Last week'?shift(startWeek,-7):startWeek
  const days=Array.from({length:7},(_,i)=>shift(chartStart,i))
  const chartSessions=data.sessions.filter(r=>r.date>=days[0]&&r.date<=days[6])
  const study=sumTime(thisWeek)
  const subjectProgress=subjects.map(s=>percent(allTopics.filter(t=>t.subject===s)))
  const hours=Number(new Intl.DateTimeFormat('en-ZA',{timeZone:zone,hour:'numeric',hourCycle:'h23'}).format(now))
  const greeting=hours<12?'Good morning':hours<18?'Good afternoon':'Good evening'
  return <>
   {profile&&!studyTopics.length&&<Panel title="Start with a diagnostic checkpoint" action={<button className="button primary" onClick={()=>go('Curriculum')}>Open checkpoints</button>}><p className="detail-line">Pass the short checkpoint for a subject to unlock its first study block.</p></Panel>}
   <div className="hero">
    <div className="hero-copy"><span className="hero-label"><Sparkles size={14}/> YOUR LEARNING WORKSPACE</span><h1>{greeting}!</h1><p>Build knowledge one study session at a time.</p><button className="button hero-button" onClick={()=>go('Study Timer')}><Play size={15} fill="currentColor"/>{active?'Open study timer':'Start study session'}</button></div>
    <div className="hero-art" aria-hidden="true"><span/><span/><span/><span/><div className="art-spark">✦</div><div className="art-dot"/></div>
    <div className="hero-phase"><span><BookOpen size={15}/>{profile?'STUDY BLOCK '+week+' OF '+profile.blocks:'PROGRAMME WEEK '+week+' OF 24'}</span><strong>{profile?profile.level+' · '+profile.curriculumName:phases[phase]}</strong><Bar value={week/(profile?Number(profile.blocks):24)*100}/></div>
   </div>
   <div className="metrics">
    {([
      ['Study time',duration(study),'This week',Clock3,'green'],
      ['Weekly target',weeklyMin+'–'+weeklyMax+' h',study>=weeklyMin*3600000?'Minimum reached':duration(weeklyMin*3600000-study)+' to minimum',Target,'orange'],
      ['Curriculum complete',percent(allTopics)+'%',allTopics.filter(t=>t.status==='Completed').length+' of '+allTopics.length+' topics',BookOpen,'purple'],
      ['Sessions completed',String(thisWeek.filter(r=>r.status==='Completed').length),'This week',Check,'blue']
    ] as const).map(([label,value,caption,Icon,colour])=><article className="metric" key={label}><div><span>{label}</span><span className={'metric-icon '+colour}><Icon size={17}/></span></div><strong>{value}</strong><small>{caption}</small></article>)}
   </div>
   <div className="dashboard-grid">
    <Panel title="Study activity" sub="Actual study time by day" action={<select aria-label="Study activity period" value={range} onChange={e=>setRange(e.target.value)}><option>This week</option><option>Last week</option></select>}>
      <Chart values={days.map(d=>sumTime(chartSessions.filter(r=>r.date===d))/3600000)} labels={days.map(d=>pretty(d,{weekday:'short'}))}/>
      <div className="chart-foot"><span><i/> Study time</span><span>{new Set(chartSessions.filter(r=>Number(r.elapsed)>0).map(r=>r.date)).size} of 7 study days</span></div>
    </Panel>
    <Panel title="Subject progress" sub="Curriculum topics completed" action={<button aria-label="Open curriculum" className="icon outlined" onClick={()=>go('Curriculum')}><ArrowUpRight size={17}/></button>}>
      <div className="subject-list">{subjects.map((subject,index)=><div className="subject-stat" key={subject}><Subject name={subject}/><div><div><strong>{subject}</strong><small>{subjectProgress[index]}%</small></div><Bar value={subjectProgress[index]} colour={colours[index]}/></div></div>)}</div>
    </Panel>
    <Panel title="Today’s study plan" sub={pretty(today,{weekday:'long',day:'numeric',month:'long'})} action={<button className="text-btn" onClick={()=>go('Study Planner')}>Open planner <ArrowRight size={15}/></button>}>
      {todaysPlans.length?<div className="records">{todaysPlans.map(r=><div className="record compact" key={r.id}><Subject name={r.subject}/><div><strong>{r.subject}</strong><small>{r.start} · {topicName(r.topic,allTopics)} · {r.minutes}m</small></div><Badge>{r.status}</Badge></div>)}</div>:<Empty title="No sessions scheduled"><button className="text-btn" onClick={()=>openEditor('plans')}>Plan a study activity <Plus size={15}/></button></Empty>}
      <div className="chart-foot"><span>{minutes(todaysPlans)}m planned · {duration(sumTime(daily))} studied</span><span>{todayTasks.length} open · {data.tasks.filter(r=>r.date===today&&r.status==='Completed').length} done</span></div>
      {upcoming[0]&&<p className="detail-line">Next: {upcoming[0].subject} · {shownDate(upcoming[0].date)} at {upcoming[0].start}</p>}
    </Panel>
    <Panel title="Quick actions" sub="Keep your learning records up to date">
      <div className="quick-list">{([[CalendarDays,'Add a study activity','plans'],[NotebookPen,'Record study notes','journal'],[ListTodo,'Add a task','tasks'],[ClipboardCheck,'Record an assessment','assessments']] as const).map(([Icon,label,kind])=><button key={kind} onClick={()=>openEditor(kind)}><Icon size={17}/>{label}<ChevronRight size={16}/></button>)}</div>
    </Panel>
    <Panel title="Programme progress" sub={(profile?'Study block ':'Week ')+week+' · '+phases[phase]}><div className="report-stack"><span>{profile?'Current block':'Current week'} completion · {percent(allTopics.filter(r=>Number(r.week)===week))}%</span><Bar value={percent(allTopics.filter(r=>Number(r.week)===week))}/><strong>Recently completed</strong>{allTopics.filter(r=>r.completedAt&&r.status==='Completed').sort((a,b)=>b.completedAt.localeCompare(a.completedAt)).slice(0,3).map(r=><span key={r.id}>{r.title}</span>)}{!allTopics.some(r=>r.status==='Completed')&&<small>No completed topics yet.</small>}</div></Panel>
    <Panel title="Study time by subject" sub="This week"><div className="report-stack">{subjects.map((s,i)=>{const amount=sumTime(thisWeek.filter(r=>r.subject===s));return <div key={s}><div className="split"><span>{s}</span><strong>{duration(amount)}</strong></div><Bar value={study?amount/study*100:0} colour={colours[i]}/></div>})}</div></Panel>
    <Panel title="Learning follow-up"><div className="report-stack"><strong>Upcoming assessments</strong>{upcomingAssessments.slice(0,3).map(r=><span key={r.id}>{r.title} · {shownDate(r.date)}</span>)}{!upcomingAssessments.length&&<small>No upcoming assessments.</small>}<strong>Topics to revise</strong>{revisionTopics.slice(0,3).map(r=><span key={r.id}>{r.title}</span>)}{!revisionTopics.length&&<small>No topics flagged for revision.</small>}</div></Panel>
    <Panel title="Tasks" action={addButton('tasks','Add task')}><div className="records">{data.tasks.length?data.tasks.map(r=><div className="record" key={r.id}><input aria-label={'Complete '+r.title} type="checkbox" checked={r.status==='Completed'} onChange={e=>update('tasks',{...r,status:e.target.checked?'Completed':'Outstanding'})}/><div><strong>{r.title}</strong><small>{shownDate(r.date)}</small></div>{rowButtons('tasks',r)}</div>):<Empty icon={ListTodo} title="No tasks yet"/>}</div></Panel>
   </div>
  </>
 }
 function renderCurriculum(){
  if(profile)return <SchoolCurriculum profile={profile} topics={allTopics} data={data} onGuide={setGuideTopic} onCheckpoint={(subject,block)=>setCheckpoint({subject,block})} block={String(week)} onBlock={block=>update('settings',{...settings,id:'preferences',block})} onEdit={row=>openEditor('topics',row)} onDelete={row=>remove('topics',row)} onStatus={(row,status)=>update('topics',{...row,status,completedAt:status==='Completed'?new Date().toISOString():''})} onPlan={row=>openEditor('plans',undefined,{subject:row.subject,topic:row.id})} onImport={rows=>save(rows.map(row=>({kind:'topics',id:row.id,row})))}/>
  return <>
   <div className="subject-summary">{subjects.map((s,i)=><Panel key={s} title={s} action={<Subject name={s}/>}><Bar value={percent(allTopics.filter(r=>r.subject===s))} colour={colours[i]}/><small>{percent(allTopics.filter(r=>r.subject===s))}% complete</small></Panel>)}</div>
   {weak.length>0&&<Panel title="Recommended practice"><div className="records">{weak.slice(0,4).map(r=><div className="record" key={r.id}><Subject name={r.subject}/><div><strong>Revisit {r.topic?topicName(r.topic,allTopics):r.topicsAssessed||r.subject+' foundations'}</strong><small>{r.title} · {Math.round(score(r)||0)}%. Practise this material before moving on.</small></div>{addButton('plans','Plan practice',{subject:r.subject,topic:r.topic,type:'Revising previous material'})}</div>)}</div></Panel>}
   {phases.map((name,index)=><Panel title={name} sub={'Phase '+(index+1)+' · Weeks '+(index*4+1)+'–'+(index*4+4)} action={<Badge>{percent(allTopics.filter(r=>Math.ceil(Number(r.week)/4)===index+1))}% complete</Badge>} key={name}>
    {[1,2,3,4].map(offset=>{
     const number=String(index*4+offset), list=allTopics.filter(r=>r.week===number), expanded=openWeek.includes(number)
     return <div className="week-block" key={number}><button className="week-toggle" aria-expanded={expanded} onClick={()=>setOpenWeek(v=>expanded?v.filter(n=>n!==number):[...v,number])}><span><strong>Week {number}</strong><small>{list.filter(r=>r.status==='Completed').length} / {list.length} topics complete</small></span>{expanded?<ChevronDown size={18}/>:<ChevronRight size={18}/>}</button>
     {expanded&&<div className="records">{list.map(r=><div className="record topic-record" key={r.id}><Subject name={r.subject}/><div><small>{r.subject}</small><button className="topic-name" onClick={()=>setGuideTopic(r)}>{r.title}</button><button className="text-btn" onClick={()=>setGuideTopic(r)}>Resources and provider topic names</button><details><summary>Learning plan</summary><p><b>Objectives</b> {r.objectives}</p><p><b>Activities</b> {r.practice}</p><p><b>Assessment</b> {r.assessment}</p><p><b>Resource</b> {r.resource}</p></details></div><div className="record-controls"><select aria-label={'Status for '+r.title} value={r.status} onChange={e=>{const status=e.target.value;update('topics',{...r,status,completedAt:status==='Completed'?new Date().toISOString():''});if(status==='Requires revision')review(r)}}>{statuses.map(s=><option key={s}>{s}</option>)}</select><span className="row-actions"><button className="text-btn" onClick={()=>review(r)}>Schedule review</button>{rowButtons('topics',r)}</span></div></div>)}</div>}</div>
    })}
   </Panel>)}
  </>
 }
 function renderPlanner(){
  const date=dateAt(calendarDate)
  const first=calendarDate.slice(0,7)+'-01'
  const monthEnd=day(new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth()+1,0,12)))
  const base=calendarMode==='Month'?monday(first):calendarMode==='Week'?monday(calendarDate):calendarDate
  const cells=calendarMode==='Month'?Math.ceil(((dateAt(monthEnd).getTime()-dateAt(base).getTime())/86400000+1)/7)*7:7
  function navigate(step:number){
   if(calendarMode==='Month')setCalendarDate(day(new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth()+step,1,12))))
   else setCalendarDate(shift(calendarDate,step*(calendarMode==='Week'?7:1)))
  }
  const visible=data.plans.filter(r=>calendarMode==='List'?r.date>=today&&r.status!=='Cancelled':calendarMode==='Day'?r.date===calendarDate:r.date>=base&&r.date<=shift(base,cells-1)).sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start))
  const shownSessions=data.sessions.filter(r=>calendarMode==='List'?r.date>=today:calendarMode==='Day'?r.date===calendarDate:r.date>=base&&r.date<=shift(base,cells-1))
  return <Panel title={calendarMode==='List'?'Upcoming activities':pretty(calendarDate,{month:'long',year:'numeric',...(calendarMode==='Day'?{day:'numeric'}:{})})} sub={minutes(visible.filter(r=>r.status!=='Cancelled'))+'m planned · '+duration(sumTime(shownSessions))+' studied'} action={<div className="calendar-nav"><button className="icon outlined" aria-label="Previous period" disabled={calendarMode==='List'} onClick={()=>navigate(-1)}><ChevronLeft size={18}/></button><button className="button secondary" onClick={()=>setCalendarDate(today)}>Today</button><button className="icon outlined" aria-label="Next period" disabled={calendarMode==='List'} onClick={()=>navigate(1)}><ChevronRight size={18}/></button></div>}>
   <div className="tabs">{['Day','Week','Month','List'].map(m=><button className={calendarMode===m?'selected':''} key={m} onClick={()=>setCalendarMode(m)}>{m}</button>)}</div>
   {['Month','Week'].includes(calendarMode)&&<div className="calendar-scroll"><div className={'calendar '+calendarMode.toLowerCase()}>{Array.from({length:cells},(_,i)=>{
    const d=shift(base,i), items=visible.filter(r=>r.date===d)
    return <div className={'calendar-day '+(d===today?'today':'')+(calendarMode==='Month'&&!d.startsWith(first.slice(0,7))?' muted-cell':'')} key={d}><button className="calendar-date" onClick={()=>{setCalendarDate(d);setCalendarMode('Day')}}>{i<7&&<small>{pretty(d,{weekday:'short'})}</small>}{Number(d.slice(-2))}</button><button className="day-add icon" aria-label={'Add activity on '+d} onClick={()=>openEditor('plans',undefined,{date:d})}><Plus size={14}/></button>{items.map(r=><button className={'calendar-item s'+subjects.findIndex(s=>s===r.subject)} onClick={()=>openEditor('plans',r)} key={r.id}>{r.start} · {r.subject}</button>)}</div>
   })}</div></div>}
   {visible.length?<div className="records">{visible.map(r=><div className="record" key={r.id}><Subject name={r.subject}/><div><strong>{r.subject} · {topicName(r.topic,allTopics)}</strong><small>{shownDate(r.date)} · {r.start} · {r.minutes}m planned · {duration(sumTime(data.sessions.filter(s=>s.plan===r.id)))} studied · {r.priority} priority</small></div><Badge>{r.status}</Badge><span className="row-actions">{r.status==='Scheduled'&&<><button className="text-btn" onClick={()=>fromPlan(r)}>Study</button><button className="text-btn" onClick={()=>update('plans',{...r,status:'Cancelled'})}>Cancel</button></>}<button className="text-btn" onClick={()=>{const {id:_,...preset}=r;openEditor('plans',undefined,{...preset,status:'Scheduled',repeat:'0',rescheduled:'0'})}}>Duplicate</button>{rowButtons('plans',r)}</span></div>)}</div>:<Empty title="No activities in this view"><button className="text-btn" onClick={()=>openEditor('plans',undefined,{date:calendarDate})}>Schedule an activity <Plus size={15}/></button></Empty>}
  </Panel>
 }
 function renderTimer(){
  return <>
   <Panel title={active?'Study in progress':'Session timer'} sub={active?active.subject+' · '+topicName(active.topic,allTopics):'Choose a subject and topic before starting.'} className="timer-panel">
    {profile&&!studyTopics.some(topic=>topic.subject===timer.subject)&&<p className="detail-line">Pass a checkpoint in Curriculum to unlock topics for this subject. <button className="text-btn" onClick={()=>go('Curriculum')}>Open checkpoints</button></p>}
    <div className="timer-clock">{clock(display?.display??0)}</div>
    {active&&display?<div className="timer-controls">
     <Badge>{active.running===null?'Paused':display.resting?'Break':active.mode==='Pomodoro'?'Focus':'Studying'}</Badge>
     <p>{duration(display.study)} active study time</p>
     <label>Session notes<textarea value={active.notes} onChange={e=>storeActive({...active,notes:e.target.value})}/></label>
     <div className="button-row">
      <button className="button primary" onClick={()=>storeActive(active.running===null?{...active,running:Date.now()}:{...active,running:null,accumulated:wall(active,Date.now())})}>{active.running===null?<Play size={16}/>:<Pause size={16}/>} {active.running===null?'Resume':'Pause'}</button>
      <button className="button secondary" onClick={()=>stopTimer(true)}><Square size={15}/>Stop & save</button>
      <button className="button secondary" onClick={()=>stopTimer(false)}>Save unfinished</button>
      <button className="button secondary" onClick={()=>setConfirm({label:'Reset and discard this active timer?',run:()=>storeActive(null)})}><RotateCcw size={15}/>Reset</button>
     </div>
    </div>:<form className="timer-controls" onSubmit={startTimer}>
     <div className="form-grid">
      <label>Subject<select aria-label="Subject" value={timer.subject} onChange={e=>setTimer({...timer,subject:e.target.value,topic:'',plan:''})}>{subjects.map(s=><option key={s}>{s}</option>)}</select></label>
      <label>Topic<select aria-label="Topic" required value={timer.topic} onChange={e=>setTimer({...timer,topic:e.target.value,plan:''})}><option value="">Select a topic</option>{studyTopics.filter(t=>t.subject===timer.subject).map(t=><option key={t.id} value={t.id}>{profile?'Block ':'W'}{t.week} · {t.title}</option>)}</select></label>
      <label>Activity<select value={timer.type} onChange={e=>setTimer({...timer,type:e.target.value})}><option value="">No activity type</option>{activities.map(t=><option key={t}>{t}</option>)}</select></label>
      <label>Timer mode<select aria-label="Timer mode" value={timer.mode} onChange={e=>setTimer({...timer,mode:e.target.value})}><option>Stopwatch</option><option>Pomodoro</option></select></label>
      {timer.mode==='Pomodoro'&&<><label>Focus minutes<input required type="number" min={1} max={120} value={timer.work} onChange={e=>setTimer({...timer,work:Number(e.target.value)})}/></label><label>Break minutes<input required type="number" min={1} max={120} value={timer.rest} onChange={e=>setTimer({...timer,rest:Number(e.target.value)})}/></label></>}
      <label className="wide">Session notes<textarea value={timer.notes} onChange={e=>setTimer({...timer,notes:e.target.value})}/></label>
     </div><button className="button primary"><Play size={16}/>Start study session</button>
    </form>}
   </Panel>
   <Panel title="Study history" action={addButton('sessions','Log manually')}>
    {data.sessions.length?<div className="records">{[...data.sessions].sort((a,b)=>(b.date+b.start).localeCompare(a.date+a.start)).map(r=><div className="record" key={r.id}><Subject name={r.subject}/><div><strong>{topicName(r.topic,allTopics)}</strong><small>{shownDate(r.date)} · {r.start}{r.ended?'–'+time(Number(r.ended)):''} · {r.type||r.subject} · {duration(Number(r.elapsed))}</small>{r.notes&&<p>{r.notes}</p>}</div><Badge>{r.status}</Badge>{rowButtons('sessions',r)}</div>)}</div>:<Empty icon={Timer} title="No study sessions recorded"/>}
   </Panel>
  </>
 }
 function renderJournal(){
  const list=filters(data.journal).sort((a,b)=>b.date.localeCompare(a.date))
  return <>{filterBar()}<Panel title="Journal entries" sub={list.length+' entries'}>{list.length?<div className="records">{list.map(r=><div className="record" key={r.id}><Subject name={r.subject}/><div><strong>{r.title}</strong><small>{shownDate(r.date)} · {r.subject} · {topicName(r.topic,allTopics)}</small><details><summary>Read entry</summary>{[['concepts','Concepts studied'],['definitions','Definitions'],['formulas','Formulae'],['discoveries','Discoveries'],['questions','Questions'],['mistakes','Mistakes'],['attention','Further attention'],['notes','Reflections']].map(([key,label])=>r[key]&&<div key={key}><b>{label}</b><Rich value={r[key]}/></div>)}{r.attachment&&r.attachment.startsWith('data:')&&<button className="text-btn" onClick={()=>{const link=document.createElement('a');link.href=r.attachment;link.download=r.filename;link.click()}}><ArrowDownToLine size={15}/>{r.filename}</button>}</details></div>{rowButtons('journal',r)}</div>)}</div>:<Empty icon={NotebookPen} title="No matching journal entries"/>}</Panel></>
 }
 function renderAssessments(){
  const list=filters(data.assessments).sort((a,b)=>b.date.localeCompare(a.date))
  return <>
   {profile?<><SchoolSources profile={profile}/><Panel title={profile.level+' assessments'} sub="Record results against the current school syllabus and exam specification."><div className="diagnostics">{subjects.map(subject=><div key={subject}><strong>{subject}</strong>{addButton('assessments','Record school result',{subject,title:subject+' · '+profile.level+' assessment',scope:'Phase',week:String(week),provider:profile.curriculumName,sourceUrl:profile.authorityUrl})}<button className="text-btn" onClick={()=>openEditor('assessments',undefined,{subject,title:subject+' · '+profile.level+' diagnostic',scope:'Diagnostic'})}>Record diagnostic result</button></div>)}</div></Panel></>:<>
    <Panel title="Milestone assessments and certificates" sub="Explore suggested free certificate routes for each subject and save your earned awards." action={<button className="button secondary" onClick={()=>go('Certificates')}><Award size={16}/>Explore pathways</button>}><p className="detail-line">Choose a four-week milestone to log practice, record a timed assessment and prepare for a provider’s final exam.</p></Panel>
    <Panel title="Diagnostic assessments" sub="Use topic-level results to decide where to start revising.">
     <div className="diagnostics">{refresherSubjects.map(s=>{const list=data.assessments.filter(a=>a.subject===s&&a.scope==='Diagnostic'&&score(a)!==null).sort((a,b)=>a.date.localeCompare(b.date));return <div key={s}><Subject name={s}/><strong>{s}</strong><small>{list.length?list.map(r=>Math.round(score(r)||0)+'%').join(' → '):'No result recorded'}</small><button className="text-btn" onClick={()=>openEditor('assessments',undefined,{title:s+' diagnostic',subject:s,scope:'Diagnostic'})}>Record external result <ArrowRight size={14}/></button><button className="button secondary" onClick={()=>setDiagnostic(s)}>{list.length?'Retake diagnostic':'Take diagnostic'}</button></div>})}</div>
    </Panel>
   </>}
   {filterBar()}
   <Panel title="Assessment history">
    {list.length?<div className="records">{list.map(r=>{
     const mark=score(r)
     const errors=data.errors.filter(e=>e.assessmentId===r.id)
     const previous=data.assessments.filter(a=>a.id!==r.id&&a.title===r.title&&a.subject===r.subject&&(a.date+(a.recordedAt||'')).localeCompare(r.date+(r.recordedAt||''))<0&&score(a)!==null).sort((a,b)=>(b.date+(b.recordedAt||'')).localeCompare(a.date+(a.recordedAt||'')))[0]
     return <div className="record" key={r.id}><Subject name={r.subject}/><div><strong>{r.title}</strong><small>{r.subject} · {shownDate(r.date)} · {r.scope}{r.topic?' · '+topicName(r.topic,allTopics):''}{r.topicsAssessed?' · '+r.topicsAssessed:''}</small>{mark!==null&&<p>{category(mark)}{previous&&' · '+(mark-(score(previous)||0)).toFixed(1)+' pp vs another attempt'}</p>}{r.notes&&<p>{r.notes}</p>}
      {r.provider&&<p>{r.provider}{r.minutes?' · '+r.minutes+' minutes':''}</p>}{safeLink(r.sourceUrl)&&<a className="text-btn" href={safeLink(r.sourceUrl)} target="_blank" rel="noreferrer">Open assessment source <ArrowUpRight size={13}/></a>}
      <details><summary>Error log ({errors.length})</summary>{errors.map(e=><div key={e.id} className="error-entry"><strong>{e.title}</strong><p>Your answer: {e.incorrect} · Correct answer: {e.correct}</p><p>{e.explanation} · Gap: {e.gap} · Revisit {shownDate(e.date)}</p>{rowButtons('errors',e)}</div>)}<button className="text-btn" onClick={()=>openEditor('errors',undefined,{assessmentId:r.id,date:shift(today,1)})}><Plus size={14}/>Add a mistake</button></details></div>
      <Badge>{mark===null?'Upcoming':mark.toFixed(1)+'%'}</Badge><span className="row-actions">{r.scope==='School checkpoint'?<button className="text-btn danger" onClick={()=>remove('assessments',r)}>Delete</button>:<><button className="text-btn" onClick={()=>{const {id:_,...preset}=r;openEditor('assessments',undefined,{...preset,mark:'',date:today,recordedAt:''})}}>Repeat</button>{rowButtons('assessments',r)}</>}</span>
     </div>
    })}</div>:<Empty icon={ClipboardCheck} title="No matching assessments"/>}
   </Panel>
   <div className="dashboard-grid">{subjects.filter(s=>!filter.subject||s===filter.subject).map(s=>{const results=list.filter(r=>r.subject===s&&score(r)!==null).reverse();return <Panel key={s} title={s} sub="Assessment scores over time">{results.length?<Chart values={results.map(r=>score(r)||0)} labels={results.map(r=>pretty(r.date,{month:'short',day:'numeric'}))} unit="%" max={100}/>:<Empty icon={Activity} title="No scores yet"/>}</Panel>})}</div>
  </>
 }
 function renderRevision(){
  const reviews=[...data.reviews].sort((a,b)=>a.date.localeCompare(b.date))
  function completeReview(r:Row,status:string){
   const intervals=r.intervals?.split(',').filter(Boolean).map(Number)||[]
   const step=Number(r.step||0)+1
   const changes:{kind:Kind;id:string;row:Row}[]=[{kind:'reviews',id:r.id,row:{...r,status,reviewed:today}}]
   if(intervals[step]){
    const id=crypto.randomUUID()
    changes.push({kind:'reviews',id,row:{...r,id,status:'Due',notes:'',step:String(step),date:shift(today,intervals[step])}})
   }
   if(save(changes))notify('Review recorded.')
  }
  return <><Panel title="Review queue" sub={due.length+' due now'}>
   {reviews.length?<div className="records">{reviews.map(r=><div className="record" key={r.id}><Subject name={r.subject}/><div><strong>{topicName(r.topic,allTopics)}</strong><small>{shownDate(r.date)} · {r.subject}{r.reviewed?' · Reviewed '+shownDate(r.reviewed):''}</small>{r.notes&&<p>{r.notes}</p>}</div>{r.status==='Due'?<select aria-label={'Record review for '+topicName(r.topic,allTopics)} value="" onChange={e=>e.target.value&&completeReview(r,e.target.value)}><option value="">Record outcome</option><option>Needs practice</option><option>Recalled</option><option>Explained and applied</option></select>:<Badge>{r.status}</Badge>}{rowButtons('reviews',r)}</div>)}</div>:<Empty icon={RotateCcw} title="No reviews scheduled"/>}
  </Panel><Panel title="Topics needing practice"><div className="records">{revisionTopics.map(r=><div className="record" key={r.id}><Subject name={r.subject}/><div><strong>{r.title}</strong><small>Week {r.week} · {r.subject}</small></div><button className="text-btn" onClick={()=>review(r)}>Schedule review</button></div>)}{weak.filter(r=>r.topic).map(r=><div className="record" key={r.id}><Subject name={r.subject}/><div><strong>{topicName(r.topic,allTopics)}</strong><small>{r.title} · {Math.round(score(r)||0)}%</small></div><button className="text-btn" onClick={()=>openEditor('reviews',undefined,{subject:r.subject,topic:r.topic,date:shift(today,1)})}>Schedule review</button></div>)}{!revisionTopics.length&&!weak.some(r=>r.topic)&&<Empty icon={BookOpen} title="No topics flagged"/>}</div></Panel></>
 }
 function renderResources(){
  const resources=filters(data.resources)
  return <>{profile?<SchoolSources profile={profile}/>:<Panel title="Recommended platforms"><div className="resources-grid">{recommended.map(([name,description,url])=><a className="resource-link" key={name} href={url} target="_blank" rel="noreferrer"><LibraryBig size={20}/><strong>{name}</strong><small>{description}</small><ArrowUpRight size={16}/></a>)}</div></Panel>}
   {filterBar()}<Panel title="Saved resources">{resources.length?<div className="records">{resources.map(r=><div className="record" key={r.id}><Subject name={r.subject}/><div><strong>{safeLink(r.url)?<a href={safeLink(r.url)} target="_blank" rel="noreferrer">{r.title} <ArrowUpRight size={13}/></a>:r.title}</strong><small>{r.subject} · {topicName(r.topic,allTopics)} · {r.type}</small>{r.providerTopic&&<p>{r.provider} · {r.providerTopic}</p>}{r.providerPath&&<p>{r.providerPath}</p>}{r.titleCheck==='Checked by me'&&<small>Provider title checked by you</small>}{r.notes&&<p>{r.notes}</p>}</div><Badge>{r.status}</Badge>{rowButtons('resources',r)}</div>)}</div>:<Empty icon={LibraryBig} title="No matching resources"/>}</Panel></>
 }
 async function restoreBackup(file:File){
  try{
   const backup:unknown=JSON.parse(await file.text())
   if(typeof backup!=='object'||backup===null||Array.isArray(backup))throw new Error()
   const records=backup as Partial<Data>
   const knownProfiles=[...allData.settings.filter(isSchoolProfile),...(records.settings||[]).filter(isSchoolProfile)]
   const changes:{kind:Kind;id:string;row:Row}[]=[]
   for(const kind of collections){
    const list=kind==='credentials'&&!('credentials' in records)?[]:records[kind]
    if(!Array.isArray(list))throw new Error()
    const ids=new Set<string>()
    for(const row of list){
     if(!row||typeof row!=='object'||Array.isArray(row)||typeof row.id!=='string'||!row.id||row.id.length>100||ids.has(row.id)||Object.values(row).some(value=>typeof value!=='string'))throw new Error()
     if('date' in row&&(!/^\d{4}-\d{2}-\d{2}$/.test(row.date)||!Number.isFinite(dateAt(row.date).getTime())))throw new Error()
     if(kind==='sessions'&&(!Number.isFinite(Number(row.elapsed))||Number(row.elapsed)<0))throw new Error()
     if(kind==='settings'&&row.tier==='school'&&!isSchoolProfile(row))throw new Error()
     if(kind==='settings'&&row.id==='learning-context')continue
     if(row.workspace&&!knownProfiles.some(profile=>profile.id===row.workspace))throw new Error()
     if(kind==='credentials'){
      const evidence=safeLink(row.url)||row.attachment?.startsWith('data:application/pdf;base64,')
      if(!row.title||!row.issuer||!row.date||!row.subject||row.date>today||!evidence)throw new Error()
     }
     ids.add(row.id)
     changes.push({kind,id:row.id,row})
    }
   }
   setConfirm({label:'Restore '+changes.length+' records across all learning programmes? Matching records will be replaced.',run:()=>{if(restore(changes))notify('Backup restored.')}})
  }catch{notify('This file is not a valid StudySpace backup.')}
 }
 function renderCertificates(){
  return <Certificates
   data={data}
   topics={allTopics}
   currentWeek={week}
   subjects={subjects}
   school={Boolean(profile)}
   onEdit={setEditor}
   onDelete={row=>remove('credentials',row)}
   onExport={rows=>{
    const portfolio=rows.map(row=>({
     title:row.title,issuer:row.issuer,subject:row.subject,type:row.type,date:row.date,
     url:row.url||'',courseUrl:row.courseUrl||'',notes:row.notes||''
    }))
    download('studyspace-portfolio.csv',csv(portfolio),'text/csv;charset=utf-8')
   }}
  />
 }
 function renderAnalytics(){
  const sessions=filters(data.sessions), plans=filters(data.plans), results=filters(data.assessments).filter(r=>score(r)!==null)
  const total=sumTime(sessions), studyDays=[...new Set(sessions.filter(r=>Number(r.elapsed)>0).map(r=>r.date))].sort()
  let longest=0,consecutive=0,last=''
  for(const date of studyDays){consecutive=last&&shift(last,1)===date?consecutive+1:1;longest=Math.max(longest,consecutive);last=date}
  const scheduled=plans.filter(r=>r.status!=='Cancelled')
  const missed=scheduled.filter(r=>r.status==='Scheduled'&&new Date(r.date+'T'+r.start+':00+02:00').getTime()+Number(r.minutes)*60000<now)
  const scores=results.map(r=>score(r) as number)
  const weekly=sessions.filter(r=>r.date>=startWeek&&r.date<=endWeek)
  const monthly=sessions.filter(r=>r.date.startsWith(today.slice(0,7)))
  const spanStart=filter.from||studyDays[0],spanEnd=filter.to||studyDays.at(-1)
  const span=spanStart&&spanEnd?Math.max(1,(dateAt(spanEnd).getTime()-dateAt(spanStart).getTime())/86400000+1):1
  const statistics=[
   ['Total study time',duration(total)],['This week',duration(sumTime(weekly))],['This month',duration(sumTime(monthly))],['Average per day',duration(total/span)],
   ['Average session',duration(sessions.length?total/sessions.length:0)],['Planned vs studied',duration(minutes(scheduled)*60000)+' / '+duration(total)],
   ['Study days',String(studyDays.length)],['Weekly minimum',Math.round(sumTime(weekly)/(weeklyMin*3600000)*100)+'%'],['Longest streak',longest+' days'],
   ['Plan completion',scheduled.length?Math.round(scheduled.filter(r=>r.status==='Completed').length/scheduled.length*100)+'%':'—'],['Missed activities',String(missed.length)],['Rescheduled activities',String(plans.filter(r=>Number(r.rescheduled)>0).length)],
   ['Highest score',scores.length?Math.max(...scores).toFixed(1)+'%':'—'],['Lowest score',scores.length?Math.min(...scores).toFixed(1)+'%':'—']
  ]
  const exportRows=[...sessions.map(row=>({...row,record:'Study session',topic:topicName(row.topic,allTopics)})),...plans.map(row=>({...row,record:'Study plan',topic:topicName(row.topic,allTopics)})),...results.map(row=>({...row,record:'Assessment result',percentage:String(score(row)),topic:topicName(row.topic,allTopics)}))]
  return <>{filterBar(false,true)}
   <div className="button-row report-buttons"><button className="button secondary" onClick={()=>download('studyspace-report.csv',csv([...statistics.map(([metric,value])=>({record:'Summary',metric,value})),...exportRows]),'text/csv;charset=utf-8')}><ArrowDownToLine size={16}/>Export CSV</button><button className="button secondary" onClick={()=>window.print()}><ArrowDownToLine size={16}/>Print / Save PDF</button><button className="button secondary" onClick={()=>download('studyspace-backup.json',JSON.stringify(allData,null,2),'application/json')}><ArrowDownToLine size={16}/>Export full backup</button><label className="button secondary restore-button">Restore backup<input type="file" accept=".json,application/json" onChange={e=>{const file=e.target.files?.[0];e.target.value='';if(file)void restoreBackup(file)}}/></label></div>
   <div className="subject-summary">{statistics.map(([label,value])=><article className="metric" key={label}><div><span>{label}</span></div><strong>{value}</strong></article>)}</div>
   <div className="dashboard-grid">{subjects.filter(s=>!filter.subject||s===filter.subject).map((s)=>{
    const rows=results.filter(r=>r.subject===s).sort((a,b)=>a.date.localeCompare(b.date))
    const average=rows.length?rows.reduce((sum,r)=>sum+(score(r)||0),0)/rows.length:null
    const change=rows.length>1?(score(rows[rows.length-1])||0)-(score(rows[0])||0):null
    const strongest=[...rows].sort((a,b)=>(score(b)||0)-(score(a)||0)).find(r=>r.topic)
    const attention=[...rows].sort((a,b)=>(score(a)||0)-(score(b)||0)).find(r=>r.topic&&(score(r)||0)<65)
    return <Panel key={s} title={s} sub={duration(sumTime(sessions.filter(r=>r.subject===s)))+' studied · '+(average===null?'No scores':average.toFixed(1)+'% average')}>
     {rows.length?<><Chart values={rows.map(r=>score(r)||0)} labels={rows.map(r=>pretty(r.date,{month:'short',day:'numeric'}))} unit="%" max={100}/><div className="report-stack">{change!==null&&<span>{change.toFixed(1)} pp from first to latest result</span>}{strongest&&<span>Strongest result: {topicName(strongest.topic,allTopics)}</span>}{attention&&<span>Further attention: {topicName(attention.topic,allTopics)}</span>}</div></>:<Empty icon={Activity} title="No results in this range"/>}
    </Panel>
   })}</div>
  </>
 }
 function renderGoals(){
  const allocation=[...subjects,'revision'] as const
  const latest=(subject:string)=>data.assessments.filter(r=>r.subject===subject&&score(r)!==null).sort((a,b)=>b.date.localeCompare(a.date))[0]
  const completeThrough=(number:number)=>{const rows=allTopics.filter(t=>Number(t.week)<=number);return rows.length>0&&percent(rows)===100&&rows.every(r=>r.status==='Completed')}
  const milestones:[string,boolean][]=profile?phases.map((name,index)=>{const list=allTopics.filter(topic=>Number(topic.week)===index+1);return [name+' topics completed',list.length>0&&list.every(topic=>topic.status==='Completed')]}):[
   ['Complete the initial diagnostic assessments',subjects.every(s=>data.assessments.some(r=>r.subject===s&&r.scope==='Diagnostic'&&score(r)!==null))],
   ['Complete the first four weeks',completeThrough(4)],['Complete the first 12 weeks',completeThrough(12)],
   ...([['Complete the advanced high-school phase',4],['Complete the university preparation phase',5]] as const).map(([label,n]):[string,boolean]=>{const rows=allTopics.filter(t=>Math.ceil(Number(t.week)/4)===n);return [label,rows.length>0&&rows.every(t=>t.status==='Completed')]}),
   ['Complete the final 24-week assessments',subjects.every(s=>data.assessments.some(r=>r.subject===s&&r.scope==='Final'&&score(r)!==null))]
  ]
  const goalValue=(r:Row)=>{
   switch(r.type){
    case 'Daily study hours': return sumTime(daily)/3600000
    case 'Monthly study hours': return sumTime(data.sessions.filter(s=>s.date.startsWith(today.slice(0,7))))/3600000
    case 'Subject study hours this week': return sumTime(thisWeek.filter(s=>s.subject===r.subject))/3600000
    case 'Topics completed':return allTopics.filter(t=>t.subject===r.subject&&t.status==='Completed').length
    case 'Assessment percentage':{const result=latest(r.subject);return result?(score(result)||0):0}
    default:return sumTime(thisWeek)/3600000
   }
  }
  return <>
   <Panel title="Weekly study allocation" sub={'Suggested total: '+Number(allocation.reduce((sum,s)=>sum+Number(settings[s]||0),0).toFixed(2))+' hours'} action={<button className="button secondary" onClick={()=>openEditor('settings',{...settings,id:'preferences'})}><Settings size={15}/>Edit preferences</button>}>
    <div className="report-stack">{allocation.map(s=><div className="split" key={s}><span>{s==='revision'?'General revision and assessment':s}</span><strong>{settings[s]||'0'} h</strong></div>)}</div>
   </Panel>
   <Panel title="Study targets">
    <div className="report-stack"><div className="split"><strong>Weekly study target</strong><span>{duration(sumTime(thisWeek))} / {weeklyMin}–{weeklyMax} h</span></div><Bar value={sumTime(thisWeek)/(weeklyMin*3600000)*100}/></div>
    {data.goals.length>0&&<div className="records">{data.goals.map(r=><div className="record" key={r.id}><Subject name={r.subject}/><div><strong>{r.title}</strong><small>{r.type} · Target date {shownDate(r.date)} · {Number(goalValue(r).toFixed(2))} / {r.target}</small><Bar value={Number(r.target)>0?goalValue(r)/Number(r.target)*100:0}/></div>{rowButtons('goals',r)}</div>)}</div>}
   </Panel>
   <Panel title="Programme milestones"><div className="records">{milestones.map(([label,done])=><div className="record" key={label}><span className="subject-icon s0"><Target size={16}/></span><div><strong>{label}</strong></div><Badge>{done?'Complete':'Upcoming'}</Badge></div>)}</div></Panel>
  </>
 }
 const pageContent:Record<Page,()=>ReactNode>={Overview:renderDashboard,Curriculum:renderCurriculum,'Study Planner':renderPlanner,'Study Timer':renderTimer,Journal:renderJournal,Assessments:renderAssessments,Certificates:renderCertificates,Revision:renderRevision,Resources:renderResources,Analytics:renderAnalytics,Goals:renderGoals}
 const actions:Partial<Record<Page,[Kind,string]>>={Curriculum:['topics','Add topic'],'Study Planner':['plans','Add activity'],Journal:['journal','New entry'],Assessments:['assessments','Add assessment'],Revision:['reviews','Schedule a review'],Resources:['resources','Save resource'],Goals:['goals','Add goal']}
 const action=actions[page]
 return <div className={'shell '+(collapsed?'collapsed ':'')+(drawer?'drawer-open':'')}>
  {drawer&&<button className="scrim" aria-label="Close navigation" onClick={()=>setDrawer(false)}/>}
  <aside className="sidebar">
   <div className="side-top"><button className="brand" onClick={()=>go('Overview')} aria-label="StudySpace overview"><span><GraduationCap size={23}/></span><b>StudySpace<small>PERSONAL LEARNING</small></b></button><button className="icon collapse-btn" aria-label={collapsed?'Expand navigation':'Collapse navigation'} onClick={()=>setCollapsed(!collapsed)}><PanelLeftClose size={16}/></button><button className="icon drawer-close" aria-label="Close navigation" onClick={()=>setDrawer(false)}><X size={18}/></button></div>
   <nav aria-label="Main navigation"><p>WORKSPACE</p>{navigation.slice(0,6).map(([name,Icon])=><button key={name} title={name} aria-current={page===name?'page':undefined} onClick={()=>go(name)}><Icon size={18}/><span>{name}</span>{name==='Study Timer'&&active&&<i/>}</button>)}<p>LEARNING TOOLS</p>{navigation.slice(6).map(([name,Icon])=><button key={name} title={name} aria-current={page===name?'page':undefined} onClick={()=>go(name)}><Icon size={18}/><span>{name}</span></button>)}</nav>
   <div className="side-bottom"><button className="side-settings" title="Preferences" onClick={()=>openEditor('settings',{...settings,id:'preferences'})}><Settings size={17}/> <span>Preferences</span></button><div className="account"><span className="avatar">{email?email.slice(0,2).toUpperCase():'S'}</span><div><b>{email||'My workspace'}</b><small>{account==='local'?'Local workspace':'Personal account'}</small></div>{email&&<button className="text-btn" onClick={()=>void cloud?.auth.signOut()}>Sign out</button>}</div></div>
  </aside>
  <div className="main-shell">
   <header className="topbar">
    <div className="crumb"><button className="icon mobile-menu" aria-label="Open navigation" onClick={()=>setDrawer(true)}><Menu size={21}/></button><span>Workspace</span><ChevronRight size={14}/><strong>{page}</strong></div>
    <div className="top-tools"><span className="top-date"><CalendarDays size={16}/>{pretty(today,{weekday:'short',day:'numeric',month:'short',year:'numeric'})}</span><button className="icon outlined" aria-label={dark?'Light theme':'Dark theme'} onClick={()=>setDark(!dark)}>{dark?<Sun size={17}/>:<Moon size={17}/>}</button><div className="alerts-wrap"><button className="icon outlined alert-button" aria-label="Reminders" aria-expanded={showAlerts} onClick={()=>setShowAlerts(!showAlerts)}><Bell size={17}/></button>{showAlerts&&<div className="alerts panel"><strong>Reminders</strong>{alerts.length?alerts.map(([key,text])=><p key={String(key)}>{text}</p>):<p>You’re all caught up.</p>}<button className="text-btn" onClick={()=>{setShowAlerts(false);openEditor('settings',{...settings,id:'preferences'})}}>Reminder preferences</button></div>}</div></div>
   </header>
   <main id="main" className="content">
    <div className="programme-bar"><div><GraduationCap size={19}/><span><strong>{profile?'School learner':'Refresher'}</strong><small>{profile?profileTitle(profile):'24-week independent learning programme'}</small></span></div><span className="button-row">{profile&&<button className="text-btn" onClick={()=>go('Resources')}>Priority sources</button>}<button className="button secondary" onClick={onChoose}>Change programme</button></span></div>
    {page!=='Overview'&&<header className="page-heading"><div><button className="text-btn back" onClick={()=>go('Overview')}><ArrowLeft size={15}/>Overview</button><h1>{page}</h1><p>{profile&&['Curriculum','Certificates'].includes(page)?profile.level+' · '+profile.curriculumName:descriptions[page]}</p></div>{action&&addButton(...action)}</header>}
    <div className="page-stack">{pageContent[page]()}</div>
    <footer className="main-footer"><span><CircleHelp size={15}/>{message}</span><span>Africa/Johannesburg · SAST</span></footer>
   </main>
  </div>
  {notice&&<div className="toast" role="status">{notice}<button className="icon" aria-label="Dismiss" onClick={()=>setNotice('')}><X size={16}/></button></div>}
  {diagnostic&&<Diagnostic subject={diagnostic} onClose={()=>setDiagnostic(null)} onSave={(row,errors)=>save([{kind:'assessments',id:row.id,row},...errors.map(item=>({kind:'errors' as const,id:item.id,row:item}))])}/>}
  {editor&&<RecordForm key={editor.kind+editor.row?.id} editor={editor} allTopics={studyTopics} assessments={data.assessments} subjects={subjects} schoolBlocks={profile?Number(profile.blocks):0} onClose={()=>setEditor(null)} onSave={saveEditor}/>}
  {guideTopic&&<TopicResources topic={guideTopic} profile={profile} resources={data.resources} onClose={()=>setGuideTopic(null)} onMessage={notify} onSave={preset=>{setGuideTopic(null);openEditor('resources',undefined,preset)}} onEdit={row=>{setGuideTopic(null);openEditor('resources',row)}}/>}
  {checkpoint&&profile&&<SchoolCheckpoint key={checkpoint.subject+checkpoint.block} profile={profile} subject={checkpoint.subject} block={checkpoint.block} questions={checkpointQuestions(profile,data,allTopics,checkpoint.subject,checkpoint.block)} canAttempt={checkpoint.block===1||blockUnlocked(profile,data,allTopics,checkpoint.subject,checkpoint.block-1)} onClose={()=>setCheckpoint(null)} onSave={row=>update('assessments',row)} onQuestions={row=>update('settings',row)}/>}
  {confirm&&<div className="overlay"><section className="modal confirm" role="alertdialog" aria-label={confirm.label}><h2>{confirm.label}</h2><div className="button-row"><button autoFocus className="button secondary" onClick={()=>setConfirm(null)}>Cancel</button><button className="button primary" onClick={()=>{confirm.run();setConfirm(null)}}>Confirm</button></div></section></div>}
 </div>
}
createRoot(document.getElementById('root')!).render(<Root/>)
