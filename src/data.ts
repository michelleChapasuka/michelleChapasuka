export const subjects = ['Mathematics', 'Physics', 'Chemistry', 'Biology'] as const
export const colours = ['#418568', '#6177bf', '#bf7844', '#935e9e']
export const phases = ['Rebuilding the foundations', 'Developing core subject knowledge', 'Intermediate knowledge', 'Advanced high-school knowledge', 'University preparation', 'Consolidation and independent application']
const programme = [
'Number systems, fractions, decimals and percentages|Scientific notation, SI units and measurement|Matter, elements, compounds and mixtures|Characteristics of living organisms and biological organisation',
'Indices, exponents, roots and scientific notation|Distance, displacement, speed and velocity|Atomic structure and isotopes|Cell theory and prokaryotic versus eukaryotic cells',
'Algebraic expressions, factorisation and equations|Acceleration and motion graphs|Periodic table and electron arrangement|Cell organelles and their functions',
'Linear equations, inequalities and simultaneous equations|Newton’s laws and resultant forces|Chemical bonding|Cell membranes, diffusion and osmosis',
'Functions, input/output, domain and range|Weight, mass, friction and normal force|Chemical formulae and naming compounds|Biological molecules',
'Linear functions and graphs|Work, energy and power|Balancing chemical equations|Enzymes',
'Quadratic functions and graphs|Conservation of mechanical energy|Mole concept and molar mass|Photosynthesis',
'Trigonometry and solving triangles|Momentum and impulse|Stoichiometry|Cellular respiration',
'Trigonometric functions and identities|Electrostatics and electric charge|Chemical reactions|DNA, genes and chromosomes',
'Coordinate geometry|Electric circuits and Ohm’s law|Acids, bases and pH|Mitosis and meiosis',
'Sequences and series|Waves, frequency and wavelength|Reaction rates and collision theory|Mendelian genetics',
'Statistics and probability|Sound and light|Chemical equilibrium|Evolution and natural selection',
'Introduction to limits and rates of change|Electric fields and potential difference|Oxidation and reduction|Human digestive system',
'Introduction to differentiation|Electromagnetic induction|Organic chemistry and hydrocarbons|Human circulatory system',
'Introduction to integration|Electromagnetic waves|Organic functional groups and reactions|Human respiratory system',
'Advanced functions and mathematical modelling|Atomic and nuclear physics|Organic chemistry applications|Nervous and endocrine systems',
'Differentiation applications|Vectors and two-dimensional motion|Thermochemistry|Molecular biology',
'Integration applications|Projectile motion|Chemical kinetics|Genetics and gene expression',
'Exponential and logarithmic functions|Rotational motion and equilibrium|Advanced chemical equilibrium|Microbiology',
'Introduction to differential equations|Introduction to modern physics|Introduction to biochemistry|Homeostasis and immunity',
'Calculus problem-solving|Mechanics problem-solving|Organic chemistry applications|Cell biology applications',
'Probability and introductory statistics|Electricity and magnetism applications|Quantitative chemical calculations|Genetics and molecular biology applications',
'Mathematics examination preparation|Physics examination preparation|Chemistry examination preparation|Biology examination preparation',
'Final mathematics assessment|Final physics assessment|Final chemistry assessment|Final biology assessment'
]
export const statuses = ['Not started', 'Planned', 'In progress', 'Completed', 'Requires revision']
export const activities = ['Learning a new concept', 'Watching educational lessons', 'Reading textbooks', 'Solving exercises', 'Revising previous material', 'Completing assessments', 'Reviewing mistakes', 'Independent research']
export const recommended = [
  ['Khan Academy','Structured lessons and practice','https://www.khanacademy.org/'],
  ['Siyavula','South African CAPS resources','https://www.siyavula.com/'],
  ['PhET Interactive Simulations','Interactive maths and science simulations','https://phet.colorado.edu/'],
  ['OpenStax','Free university-level textbooks','https://openstax.org/'],
  ['Amoeba Sisters','Biology learning videos','https://www.amoebasisters.com/']
]
export type Row = {id: string; [field: string]: string}
export const topics: Row[] = programme.flatMap((line, index) => line.split('|').map((title, subject) => ({
  id: `w${index + 1}s${subject}`, title, subject: subjects[subject], week: String(index + 1), status: statuses[0], order: String(subject),
  objectives: `Explain the main ideas in ${title.toLowerCase()} and apply them independently.`,
  practice: 'Recall key ideas first, work through an example, then solve fresh problems without notes.',
  assessment: 'Complete a short closed-book check and record mistakes for revision.',
  resource: ['Khan Academy', 'PhET Interactive Simulations', 'OpenStax', 'Amoeba Sisters'][subject]
})))
export const collections = ['topics','plans','sessions','journal','assessments','errors','reviews','resources','goals','tasks','settings','credentials'] as const
export type Kind = typeof collections[number]
export type Data = Record<Kind, Row[]>
export const empty = (): Data => ({topics:[],plans:[],sessions:[],journal:[],assessments:[],errors:[],reviews:[],resources:[],goals:[],tasks:[],settings:[],credentials:[]})
export const zone = 'Africa/Johannesburg'
export function day(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: zone, year:'numeric',month:'2-digit',day:'2-digit' }).format(date)
}
export const dateAt = (date: string) => new Date(date + 'T12:00:00+02:00')
export function shift(date: string, count: number) {
  return day(new Date(dateAt(date).getTime() + count * 86400000))
}
export const monday = (date: string) => shift(date, -((dateAt(date).getUTCDay() + 6) % 7))
export const pretty = (date: string, opts: Intl.DateTimeFormatOptions) => dateAt(date).toLocaleDateString('en-ZA', {...opts,timeZone:zone})
export const time = (stamp: number) => new Date(stamp).toLocaleTimeString('en-ZA',{hour:'2-digit',minute:'2-digit',timeZone:zone})
export const duration = (ms: number) => {
  const minutes = Math.floor(ms / 60000)
  if (ms > 0 && ms < 60000) return Math.max(1, Math.floor(ms / 1000)) + 's'
  return minutes >= 60 ? `${Math.floor(minutes / 60)}h ${minutes % 60}m` : `${minutes}m`
}
export const percent = (rows: Row[]) => rows.length ? Math.round(rows.filter(r => r.status === 'Completed').length * 100 / rows.length) : 0
export const score = (row: Row) => row.mark !== '' && row.mark != null && Number(row.max) > 0 ? Number(row.mark)*100/Number(row.max) : null
export const category = (n: number) => n >= 80 ? 'Strong understanding' : n >= 65 ? 'Developing understanding' : n >= 50 ? 'Incomplete understanding' : 'Significant knowledge gaps'
export const sumTime = (rows: Row[]) => rows.reduce((n,r) => n + Number(r.elapsed || 0), 0)
export const topicName = (id: string, rows: Row[]) => rows.find(r => r.id === id)?.title || id || 'General study'
export function safeLink(value: string) {
  try { const url = new URL(value); return ['http:', 'https:'].includes(url.protocol) ? url.href : undefined } catch { return undefined }
}
export type Active = {id:string; subject:string; topic:string; type:string; notes:string; mode:string; work:number; rest:number; start:number; running:number | null; accumulated:number; plan:string}
export const wall = (active: Active, now: number) => active.accumulated + (active.running === null ? 0 : Math.max(0,now - active.running))
export function timerTime(active: Active, now: number) {
  const elapsed = wall(active,now)
  if (active.mode !== 'Pomodoro') return {study:elapsed, display:elapsed, resting:false}
  const work = active.work * 60000
  const rest = active.rest * 60000
  const cycle = work + rest
  const position = elapsed % cycle
  const resting = position >= work
  return {study:Math.floor(elapsed / cycle) * work + Math.min(work,position), display:(resting ? cycle : work) - position, resting}
}
export function clock(ms: number) {
  const total = Math.floor(ms / 1000)
  return [Math.floor(total/3600),Math.floor(total/60)%60,total%60].map(n=>String(n).padStart(2,'0')).join(':')
}
