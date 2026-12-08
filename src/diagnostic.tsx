import {useState,type FormEvent} from 'react'
import {X} from 'lucide-react'
import {day,subjects,type Row} from './data'

const questions = {
 Mathematics:[
  ['w1s0','What is 15% of 240?',['24','36','48'],1,'Multiply 240 by 0.15.'],
  ['w2s0','What is the value of 2³ × 2²?',['32','64','16'],0,'Add the exponents when multiplying powers with the same base.'],
  ['w3s0','Which expression is equivalent to x² − 9?',['(x − 3)²','(x − 9)(x + 1)','(x − 3)(x + 3)'],2,'Use the difference of two squares.'],
  ['w4s0','Solve 3x − 4 = 11.',['x = 3','x = 5','x = 7'],1,'Add 4 to both sides and divide the result by 3.']
 ],
 Physics:[
  ['w1s1','Which is the SI base unit of mass?',['Gram','Kilogram','Newton'],1,'The kilogram is the SI base unit of mass.'],
  ['w2s1','Someone walks 3 m east and then 3 m west. What is their displacement?',['0 m','3 m east','6 m'],0,'Displacement is the change in position. They finish where they started.'],
  ['w3s1','Velocity increases from 4 m/s to 10 m/s in 3 s. What is the average acceleration?',['3 m/s²','6 m/s²','2 m/s²'],2,'Divide the velocity change of 6 m/s by 3 s.'],
  ['w4s1','What resultant force accelerates a 2 kg object at 3 m/s²?',['1.5 N','6 N','5 N'],1,'Newton’s second law gives F = ma = 2 × 3 N.']
 ],
 Chemistry:[
  ['w1s2','Which is a compound?',['Oxygen gas','Tap water','Pure sodium chloride'],2,'Sodium chloride has sodium and chlorine combined in a fixed ratio.'],
  ['w2s2','What differs between isotopes of the same element?',['Number of neutrons','Number of protons','Atomic number'],0,'Isotopes share the same proton number and differ in neutron number.'],
  ['w3s2','Which period contains sodium?',['Period 1','Period 2','Period 3'],2,'Sodium has electrons in three occupied shells.'],
  ['w4s2','Which type of bond holds the atoms together inside a water molecule?',['Ionic','Covalent','Metallic'],1,'Oxygen and hydrogen share electron pairs.']
 ],
 Biology:[
  ['w1s3','Which structure is an example of a tissue?',['Heart','Skeletal muscle tissue','Human body'],1,'A tissue is a group of cells working together.'],
  ['w2s3','Which feature distinguishes a eukaryotic cell from a prokaryotic cell?',['A cell membrane','DNA','A membrane-bound nucleus'],2,'Eukaryotes house their chromosomes inside a membrane-bound nucleus.'],
  ['w3s3','Which organelle produces most ATP during aerobic respiration in eukaryotic cells?',['Mitochondrion','Ribosome','Golgi apparatus'],0,'Mitochondria produce most of the ATP from aerobic respiration.'],
  ['w4s3','What substance moves across the membrane during osmosis?',['Protein','Water','Starch'],1,'Osmosis describes movement of water across a selectively permeable membrane.']
 ]
} as const

export function Diagnostic({subject,onClose,onSave}:{subject:typeof subjects[number];onClose:()=>void;onSave:(assessment:Row,errors:Row[])=>boolean}){
 const [answers,setAnswers]=useState<Record<string,number>>({})
 const [submitted,setSubmitted]=useState(false)
 const [error,setError]=useState('')
 const items=questions[subject]
 const correct=items.filter(([id,,,answer])=>answers[id]===answer).length
 function submit(event:FormEvent){
  event.preventDefault()
  const id=crypto.randomUUID()
  const incorrect=items.filter(([key,,,answer])=>answers[key]!==answer)
  const assessment:Row={id,title:subject+' diagnostic',subject,scope:'Diagnostic',date:day(),max:String(items.length),mark:String(correct),difficulty:'Moderate',topic:incorrect[0]?.[0]||'',topicsAssessed:'Foundations, weeks 1–4',notes:'Built-in diagnostic',recordedAt:new Date().toISOString()}
  const errors=incorrect.map(([key,question,options,answer,explanation]):Row=>({id:crypto.randomUUID(),assessmentId:id,topic:key,title:question,incorrect:options[answers[key]],correct:options[answer],explanation,gap:'Week '+key.slice(1,2)+' foundations',date:day()}))
  if(onSave(assessment,errors))setSubmitted(true)
  else setError('Could not save the result. Try again.')
 }
 return <div className="overlay"><section className="modal" role="dialog" aria-modal="true" aria-labelledby="diagnostic-heading"><header><h2 id="diagnostic-heading">{subject} diagnostic</h2><button className="icon" aria-label="Close diagnostic" onClick={onClose}><X size={20}/></button></header><form onSubmit={submit}><p className="detail-line">{submitted?`${correct} / ${items.length} correct. Your result and mistakes are saved.`:'Answer all four questions. You can repeat this diagnostic any time.'}</p>{items.map(([key,question,options,answer,explanation])=><fieldset className="question" key={key} disabled={submitted}><legend>{question}</legend>{options.map((option,index)=><label key={option}><input required name={key} type="radio" checked={answers[key]===index} onChange={()=>setAnswers({...answers,[key]:index})}/>{option}</label>)}{submitted&&<p>{answers[key]===answer?'Correct. ': 'Correct answer: '+options[answer]+'. '}{explanation}</p>}</fieldset>)}{error&&<p className="error" role="alert">{error}</p>}<footer>{submitted?<button type="button" className="button primary" onClick={onClose}>Done</button>:<button className="button primary">Score and save</button>}</footer></form></section></div>
}
