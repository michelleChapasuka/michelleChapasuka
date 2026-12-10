import {useState, type FormEvent} from 'react'
import {X} from 'lucide-react'
import {activities, day, safeLink, statuses, subjects as refresherSubjects, type Kind, type Row} from './data'
import {certificateCourses, courseAssessment} from './pathways'

type Field = [key:string, label:string, type?:string, options?:readonly string[]]
const subject: Field = ['subject','Subject','select',refresherSubjects]
const topic: Field = ['topic','Curriculum topic','topic']
const title: Field = ['title','Name']
const date: Field = ['date','Date','date']
const notes: Field = ['notes','Notes','area']
const type: Field = ['type','Activity type','select',activities]
const order: Field = ['order','Display order','number']
export const labels: Record<Kind,string> = {topics:'topic',plans:'study activity',sessions:'study session',journal:'journal entry',assessments:'assessment',errors:'assessment mistake',reviews:'review',resources:'resource',goals:'goal',tasks:'task',settings:'preferences',credentials:'credential'}
const fields: Record<Kind,Field[]> = {
  topics:[title,subject,['week','Week (1–24)','number'],order,['status','Status','select',statuses],['objectives','Learning objectives','area'],['practice','Activities','area'],['resource','Resource'],['assessment','Assessment','area']],
  plans:[subject,topic,date,['start','Start time','time'],['minutes','Planned minutes','number'],type,['priority','Priority','select',['Normal','High','Low']],['status','Status','select',['Scheduled','Completed','Cancelled']],['repeat','Repeat weekly (additional occurrences)','number'],notes],
  sessions:[subject,topic,date,['start','Start time','time'],['minutes','Actual study minutes','number'],type,['status','Status','select',['Completed','Unfinished']],notes],
  journal:[title,subject,topic,date,['concepts','Concepts studied','rich'],['definitions','Important definitions','area'],['formulas','Formulae and equations','area'],['discoveries','Key discoveries','area'],['questions','Questions or uncertainties','area'],['mistakes','Mistakes made','area'],['attention','Areas requiring attention','area'],['notes','Personal reflections','rich']],
  assessments:[title,subject,topic,['topicsAssessed','Additional topics assessed'],date,['scope','Assessment scope','select',['Topic','Subject','Week','Phase','Diagnostic','Final','Certificate exam','Badge activity']],['week','Programme week (for week or phase assessments)','number'],['courseId','Certificate course (optional)','course'],['provider','Assessment provider (optional)'],['sourceUrl','Assessment source URL (optional)','url'],['max','Maximum mark','decimal'],['mark','Actual mark (blank if upcoming)','decimal'],['minutes','Time taken in minutes','number'],['difficulty','Difficulty','select',['Moderate','Easy','Challenging']],['notes','Performance notes','area']],
  errors:[['title','Question or concept'],['incorrect','Incorrect answer','area'],['correct','Correct answer','area'],['explanation','Explanation of the mistake','area'],['gap','Knowledge gap identified','area'],['date','Revisit on','date']],
  reviews:[subject,topic,['date','Review date','date'],['intervals','Spaced intervals in days (comma-separated)'],['status','Recall and application','select',['Due','Needs practice','Recalled','Explained and applied']],notes],
  resources:[title,subject,topic,['provider','Provider name'],['providerTopic','Lesson or unit name on the provider website'],['providerPath','Course and unit path on the provider website'],['url','Website or document URL','url'],['titleCheck','Provider title check','select',['Suggested search terms','Checked by me']],['type','Resource type','select',['Website','Video','Textbook','PDF','Personal notes','Other']],['status','Status','select',['Not started','In progress','Completed','Useful for revision']],notes],
  goals:[title,['type','Goal type','select',['Daily study hours','Weekly study hours','Monthly study hours','Subject study hours this week','Topics completed','Assessment percentage']],subject,['target','Target','decimal'],date,notes],
  tasks:[title,date,['status','Status','select',['Outstanding','Completed']],notes],
  credentials:[['title','Award title (as issued)'],subject,topic,['courseId','Certificate course (optional)','course'],['issuer','Issuer'],['type','Award type','select',['Course completion certificate','Digital badge','Statement of Participation','Other']],['date','Completion date','date'],['url','Credential link (optional)','url'],['courseUrl','Course URL (optional)','url'],['assessmentId','Related assessment (optional)','assessment'],notes],
  settings:[['start','Programme start date','date'],['weeklyMin','Weekly minimum hours','decimal'],['weeklyMax','Weekly upper target hours','decimal'],['Mathematics','Recommended maths hours','decimal'],['Physics','Recommended physics hours','decimal'],['Chemistry','Recommended chemistry hours','decimal'],['Biology','Recommended biology hours','decimal'],['revision','Recommended revision hours','decimal'],['reminders','In-app reminders','checks',['Study sessions','Assessments','Unfinished activities','Weekly target','Revision','Milestones']]]
}
export const defaults: Record<Kind,Record<string,string>> = {
  topics:{week:'1',order:'4',status:'Not started'},plans:{minutes:'60',start:'18:00',priority:'Normal',status:'Scheduled',repeat:'0'},sessions:{minutes:'30',start:'18:00',status:'Completed'},
  journal:{},assessments:{max:'100',scope:'Topic',difficulty:'Moderate'},errors:{},reviews:{intervals:'1,3,7,14,30',step:'0',status:'Due'},resources:{status:'Not started',type:'Website',titleCheck:'Suggested search terms'},goals:{type:'Weekly study hours',target:'8'},tasks:{status:'Outstanding'},credentials:{type:'Course completion certificate'},
  settings:{weeklyMin:'8',weeklyMax:'10',Mathematics:'2.5',Physics:'1.5',Chemistry:'1.5',Biology:'1.5',revision:'2',reminders:'Study sessions,Assessments,Unfinished activities,Weekly target,Revision,Milestones'}
}
export type Editor = {kind:Kind; row?:Row; preset?:Record<string,string>}
export function RecordForm({editor,allTopics,assessments,subjects=refresherSubjects,schoolBlocks=0,onClose,onSave}:{editor:Editor;allTopics:Row[];assessments:Row[];subjects?:readonly string[];schoolBlocks?:number;onClose:()=>void;onSave:(row:Row)=>boolean}) {
  const {kind,row,preset} = editor
  const [values,setValues] = useState<Row>(()=>({id:row?.id || crypto.randomUUID(),date:day(),subject:subjects[0],type:kind==='plans'||kind==='sessions'?activities[0]:'',...defaults[kind],...preset,...row,...(row && kind==='plans'?{repeat:'0'}:{})}))
  let visibleFields=fields[kind]
  if(schoolBlocks){
    visibleFields=visibleFields.filter(([key])=>key!=='courseId')
    if(kind==='topics')visibleFields=[...visibleFields,['alignment','Syllabus alignment','select',['Starter outline','Checked against school syllabus']],['syllabusRef','Syllabus reference / exam specification'],['sourceUrl','Syllabus source URL','url']]
    if(kind==='settings')visibleFields=visibleFields.filter(([key])=>key!=='start'&&!refresherSubjects.includes(key as typeof refresherSubjects[number]))
    if(kind==='settings')visibleFields=[...visibleFields,...subjects.map((name):Field=>[name,'Recommended '+name.toLowerCase()+' hours','decimal'])]
  }
  visibleFields=visibleFields.map(([key,label,input,options]):Field=>[key,key==='week'&&schoolBlocks?'Study block (1–'+schoolBlocks+')':label,input,key==='subject'?subjects:options])
  const [error,setError] = useState('')
  const [uploading,setUploading] = useState(false)
  function change(key:string,value:string) {
    setValues(previous=>{
      const next = {...previous,[key]:value}
      if(kind==='resources'&&['provider','providerTopic','providerPath','url','subject'].includes(key)){next.titleCheck='Suggested search terms';next.checkedAt=''}
      if (key==='subject') {
        next.topic=''
        next.courseId=''
        next.assessmentId=''
      }
      if (key==='courseId') {
        const course=certificateCourses.find(item=>item.id===value)
        if (course) {
          if (kind==='credentials') Object.assign(next,{title:course.title,issuer:course.issuer,courseUrl:course.url,type:course.award})
          if (kind==='assessments') Object.assign(next,courseAssessment(course))
        }
      }
      return next
    })
  }
  function submit(event:FormEvent) {
    event.preventDefault()
    const next = {...values}
    for (const [key, label, input] of visibleFields) {
      if (typeof next[key]==='string') next[key]=next[key].trim()
      if (['title','date','start','minutes','max','week','target'].includes(key) && !(kind==='assessments'&&['week','minutes'].includes(key)) && !(kind==='settings'&&key==='start') && !next[key]) {
        setError(label+' is required.');return
      }
      if ((input==='number'||input==='decimal') && next[key] && (!Number.isFinite(Number(next[key]))||Number(next[key])<0)) {setError('Enter a valid '+label.toLowerCase()+'.');return}
    }
    if ((kind==='topics'||(kind==='assessments'&&['Week','Phase'].includes(next.scope))) && !(Number(next.week)>=1&&Number(next.week)<=(schoolBlocks||24))) {setError('Enter a '+(schoolBlocks?'study block from 1 to '+schoolBlocks:'programme week from 1 to 24')+'.');return}
    if (['sessions','plans'].includes(kind) && (Number(next.minutes)<1||Number(next.minutes)>1440)) {setError('Use a duration from 1 to 1,440 minutes.');return}
    if (kind==='assessments' && (Number(next.max)<=0 || Number(next.mark)>Number(next.max))) {setError('The maximum must be positive and the result cannot exceed it.');return}
    if (kind==='settings' && (!(Number(next.weeklyMin)>0)||Number(next.weeklyMax)<Number(next.weeklyMin))) {setError('Enter a positive weekly range.');return}
    for (const [key,label,input] of visibleFields) {
      if (input==='url'&&next[key]&&!safeLink(next[key])) {setError('Enter an HTTP or HTTPS URL for '+label.toLowerCase()+'.');return}
    }
    if(kind==='resources'&&next.titleCheck==='Checked by me'&&(!next.providerTopic||!next.url)){setError('Enter the provider’s lesson name and link before marking it checked.');return}
    if (kind==='credentials') {
      if (!next.issuer) {setError('Enter the issuer shown on your award.');return}
      if (next.date>day()) {setError('Enter the date you received the award.');return}
      if (!next.url&&!next.attachment) {setError('Add a credential link or attach the certificate PDF.');return}
    }
    if (kind==='reviews' && (!next.topic || (next.intervals && !next.intervals.split(',').every(x=>/^\s*[1-9]\d{0,2}\s*$/.test(x))))) {setError('Select a topic and enter positive review intervals, or leave intervals blank.');return}
    if (!onSave(next)) setError('Could not save this record. Check the storage status and try again.')
  }
  return <div className="overlay" onMouseDown={event=>{if(event.target===event.currentTarget)onClose()}}>
    <section className="modal" role="dialog" aria-modal="true" aria-labelledby="editor-title" onKeyDown={event=>{if(event.key==='Escape')onClose()}}>
      <header><h2 id="editor-title">{kind==='settings'?'Study preferences':(row?'Edit ':'Add ')+labels[kind]}</h2><button className="icon" aria-label="Close" onClick={onClose}><X size={20}/></button></header>
      <form onSubmit={submit}>
        {kind==='credentials'&&<p className="detail-line">Record an award you have received. Use the issuer’s exact title for your CV.</p>}
        <div className="form-grid">{visibleFields.map(([key,label,input,options],index)=>{
          const value = values[key] || ''
          return <label key={key} className={['area','rich','checks'].includes(input||'')?'wide':''}>{label}
            {input==='select'?<select autoFocus={index===0} value={value} onChange={e=>change(key,e.target.value)}>{options?.map(o=><option key={o}>{o}</option>)}</select>:
            input==='topic'?<select value={value} onChange={e=>change(key,e.target.value)}><option value="">General / unlinked</option>{allTopics.filter(t=>t.subject===values.subject).map(t=><option key={t.id} value={t.id}>{schoolBlocks?'Block ':'Week '}{t.week} · {t.title}</option>)}</select>:
            input==='course'?<select value={value} onChange={e=>change(key,e.target.value)}><option value="">Other / unlinked</option>{certificateCourses.filter(course=>course.subject===values.subject).map(course=><option value={course.id} key={course.id}>{course.title}</option>)}</select>:
            input==='assessment'?<select value={value} onChange={e=>change(key,e.target.value)}><option value="">Unlinked</option>{assessments.filter(item=>item.subject===values.subject&&item.mark!==''&&item.mark!=null).map(item=><option value={item.id} key={item.id}>{item.title} · {item.date}</option>)}</select>:
            input==='checks'?<span className="check-grid">{options?.map(item=><span key={item}><input aria-label={item} type="checkbox" checked={value.split(',').includes(item)} onChange={e=>change(key,e.target.checked?[...value.split(',').filter(Boolean),item].join(','):value.split(',').filter(v=>v!==item).join(','))}/>{item}</span>)}</span>:
            ['rich','area'].includes(input||'')?<>{input==='rich'&&<span className="format"><button type="button" onClick={()=>change(key,value+' **bold**')}>Bold</button><button type="button" onClick={()=>change(key,value+' _italic_')}>Italic</button><button type="button" onClick={()=>change(key,value+'\n• ')}>List</button></span>}<textarea aria-label={label} rows={3} value={value} onChange={e=>change(key,e.target.value)}/></>:
            <input autoFocus={index===0} type={input==='decimal'?'number':input||'text'} step={input==='decimal'?'any':undefined} min={input==='decimal'||input==='number'?0:undefined} max={key==='repeat'?52:undefined} value={value} onChange={e=>change(key,e.target.value)}/>}
          </label>
        })}{['journal','credentials'].includes(kind)&&<label className="wide">{kind==='credentials'?'Certificate PDF (up to 1 MB)':'Attachment (up to 1 MB)'}<input type="file" accept={kind==='credentials'?'.pdf,application/pdf':undefined} onChange={event=>{
          const file=event.target.files?.[0]
          if(!file)return
          if(file.size>1000000){setError('Choose a file under 1 MB.');return}
          if(kind==='credentials'&&(!file.name.toLowerCase().endsWith('.pdf')||(file.type&&file.type!=='application/pdf'))){setError('Choose a PDF certificate, or use its online credential link.');return}
          const reader=new FileReader()
          setUploading(true)
          reader.onload=()=>{setValues(v=>({...v,attachment:String(reader.result),filename:file.name}));setUploading(false);setError('')}
          reader.onerror=()=>{setUploading(false);setError('Could not read the attachment.')}
          reader.readAsDataURL(file)
        }}/>{values.filename && <button type="button" className="text-btn" onClick={()=>setValues(v=>({...v,attachment:'',filename:''}))}>Remove {values.filename}</button>}</label>}</div>
        {error && <p className="error" role="alert">{error}</p>}
        <footer><button type="button" className="button secondary" onClick={onClose}>Cancel</button><button disabled={uploading} className="button primary">Save {labels[kind]}</button></footer>
      </form>
    </section>
  </div>
}
