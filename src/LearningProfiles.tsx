import { useState, type FormEvent } from 'react'
import { ArrowUpRight, BookOpen, GraduationCap, Plus, X } from 'lucide-react'
import { safeLink } from './data'
import {
  countries,
  countryName,
  curricula,
  defaultSubjects,
  isSchoolProfile,
  prioritySources,
  profileTitle,
  type SchoolProfile
} from './school'
import { hasStarterOutline } from './school-topics'

export function LearningProfiles({
  profiles,
  current,
  onClose,
  onSelect,
  onCreate
}: {
  profiles: SchoolProfile[]
  current: string
  onClose: () => void
  onSelect: (id: string) => boolean
  onCreate: (profile: SchoolProfile) => boolean
}) {
  const [creating, setCreating] = useState(false)
  const [values, setValues] = useState<Record<string, string>>({
    country: 'ZA',
    curriculum: 'caps',
    level: 'Grade 8',
    region: '',
    board: '',
    authorityUrl: '',
    subjects: 'Mathematics\nNatural Sciences',
    blocks: '4',
    weeklyMin: '5',
    weeklyMax: '8',
    outline: 'starter',
    customName: ''
  })
  const [error, setError] = useState('')
  const available = curricula.filter(
    (item) => !item.countries.length || item.countries.includes(values.country)
  )
  const selected = curricula.find((item) => item.id === values.curriculum)!
  function change(key: string, value: string) {
    setValues((previous) => {
      const next = { ...previous, [key]: value }
      if (key === 'country') {
        const curriculum =
          curricula.find((item) => item.countries.includes(value)) ||
          curricula.find((item) => item.id === 'custom')!
        next.curriculum = curriculum.id
        next.level = curriculum.levels[0] || ''
        next.region = ''
        next.board = ''
        next.authorityUrl = ''
      }
      if (key === 'curriculum') {
        const curriculum = curricula.find((item) => item.id === value)!
        next.level = curriculum.levels[0] || ''
        next.board = ''
        next.authorityUrl = ''
      }
      if (['country', 'curriculum', 'level'].includes(key))
        next.subjects = defaultSubjects(next.curriculum, next.level).join('\n')
      return next
    })
    setError('')
  }
  function submit(event: FormEvent) {
    event.preventDefault()
    const subjects = [
      ...new Set(
        values.subjects
          .split('\n')
          .map((subject) => subject.trim())
          .filter(Boolean)
      )
    ]
    if (!subjects.length) {
      setError('Add at least one school subject.')
      return
    }
    if (['us', 'canada', 'australia'].includes(values.curriculum) && !values.region.trim()) {
      setError('Add your state, province or territory so the school system is identified.')
      return
    }
    if (values.authorityUrl && !safeLink(values.authorityUrl)) {
      setError('Use an HTTP or HTTPS school or curriculum link.')
      return
    }
    if (Number(values.weeklyMin) <= 0 || Number(values.weeklyMax) < Number(values.weeklyMin)) {
      setError('Enter a positive weekly study range.')
      return
    }
    const profile: SchoolProfile = {
      id: 'school-' + crypto.randomUUID(),
      tier: 'school',
      country: values.country,
      curriculum: values.curriculum,
      curriculumName: selected.id === 'custom' ? values.customName.trim() : selected.name,
      level: values.level.trim(),
      region: values.region.trim(),
      board: values.board.trim(),
      authorityUrl: values.authorityUrl.trim(),
      subjects: subjects.join('\n'),
      blocks: values.blocks,
      weeklyMin: values.weeklyMin,
      weeklyMax: values.weeklyMax,
      outline: hasStarterOutline(values.curriculum) ? values.outline : 'empty'
    }
    if (!isSchoolProfile(profile)) {
      setError('Check the curriculum name, grade or stage and weekly study targets.')
      return
    }
    if (onCreate(profile)) onClose()
    else setError('Could not save your school programme. Check the storage status and try again.')
  }
  return (
    <div className="overlay">
      <section
        className="modal profile-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-heading"
        onKeyDown={(event) => {
          if (event.key === 'Escape') onClose()
        }}
      >
        <header>
          <h2 id="profile-heading">
            {creating ? 'Set up a school programme' : 'Choose your learning programme'}
          </h2>
          <button className="icon" aria-label="Close programmes" onClick={onClose}>
            <X size={20} />
          </button>
        </header>
        {!creating ? (
          <div className="profile-choices">
            <article>
              <BookOpen size={23} />
              <div>
                <h3>Refresher</h3>
                <p>Independent learning after school. The 24-week mathematics and science programme.</p>
              </div>
              <button
                className="button secondary"
                onClick={() => {
                  if (onSelect('')) onClose()
                  else setError('Could not switch programme. Check the storage status and try again.')
                }}
              >
                {current === '' ? 'Current programme' : 'Open refresher'}
              </button>
            </article>
            <article>
              <GraduationCap size={23} />
              <div>
                <h3>School learner</h3>
                <p>Choose a country, school system, grade or stage and your subjects.</p>
              </div>
              <button className="button primary" onClick={() => setCreating(true)}>
                <Plus size={15} />
                Add school programme
              </button>
            </article>
            {profiles.map((profile) => (
              <article key={profile.id}>
                <div>
                  <h3>
                    {profile.level} · {countryName(profile.country)}
                  </h3>
                  <p>
                    {profile.curriculumName}
                    {profile.region ? ' · ' + profile.region : ''}
                    {profile.board ? ' · ' + profile.board : ''}
                  </p>
                </div>
                <button
                  className="button secondary"
                  onClick={() => {
                    if (onSelect(profile.id)) onClose()
                    else setError('Could not switch programme. Check the storage status and try again.')
                  }}
                >
                  {current === profile.id ? 'Current programme' : 'Open programme'}
                </button>
              </article>
            ))}
            <p className="detail-line">
              Each programme keeps its own study records. A running timer pauses when you switch programmes.
              Add a new school programme when changing grade or curriculum.
            </p>
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
          </div>
        ) : (
          <form onSubmit={submit}>
            <div className="form-grid">
              <label>
                Country or territory
                <select value={values.country} onChange={(event) => change('country', event.target.value)}>
                  {countries.map((country) => (
                    <option key={country.code} value={country.code}>
                      {country.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Curriculum or school system
                <select
                  value={values.curriculum}
                  onChange={(event) => change('curriculum', event.target.value)}
                >
                  {available.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>
              {selected.id === 'custom' && (
                <label>
                  Curriculum name
                  <input
                    required
                    value={values.customName}
                    onChange={(event) => change('customName', event.target.value)}
                    placeholder="Name shown on your school syllabus"
                  />
                </label>
              )}
              <label>
                Grade, year or stage
                {selected.levels.length ? (
                  <select value={values.level} onChange={(event) => change('level', event.target.value)}>
                    {selected.levels.map((level) => (
                      <option key={level}>{level}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    required
                    value={values.level}
                    onChange={(event) => change('level', event.target.value)}
                    placeholder="For example Grade 9, Form 2 or Year 10"
                  />
                )}
              </label>
              <label>
                State, province or region
                <input
                  required={['us', 'canada', 'australia'].includes(values.curriculum)}
                  value={values.region}
                  onChange={(event) => change('region', event.target.value)}
                />
              </label>
              <label>
                Exam board / syllabus code
                <input
                  list="exam-boards"
                  value={values.board}
                  onChange={(event) => change('board', event.target.value)}
                  placeholder="If your school uses one"
                />
                <datalist id="exam-boards">
                  <option>AQA</option>
                  <option>OCR</option>
                  <option>Pearson Edexcel</option>
                </datalist>
              </label>
              <label className="wide">
                School or local curriculum URL (optional)
                <input
                  type="url"
                  value={values.authorityUrl}
                  onChange={(event) => change('authorityUrl', event.target.value)}
                  placeholder="https://…"
                />
              </label>
              <label className="wide">
                School subjects (one per line)
                <textarea
                  rows={5}
                  required
                  value={values.subjects}
                  onChange={(event) => change('subjects', event.target.value)}
                />
              </label>
              <label>
                Study blocks this school year
                <select value={values.blocks} onChange={(event) => change('blocks', event.target.value)}>
                  {[2, 3, 4].map((count) => (
                    <option key={count}>{count}</option>
                  ))}
                </select>
              </label>
              <label>
                Initial topic outline
                <select
                  value={hasStarterOutline(values.curriculum) ? values.outline : 'empty'}
                  onChange={(event) => change('outline', event.target.value)}
                >
                  <option value="empty">Add topics from my school syllabus</option>
                  {hasStarterOutline(values.curriculum) && (
                    <option value="starter">Use an editable maths and science starter outline</option>
                  )}
                </select>
              </label>
              <label>
                Weekly independent study minimum (hours)
                <input
                  required
                  type="number"
                  min="0.5"
                  step="0.5"
                  value={values.weeklyMin}
                  onChange={(event) => change('weeklyMin', event.target.value)}
                />
              </label>
              <label>
                Weekly independent study upper target (hours)
                <input
                  required
                  type="number"
                  min="0.5"
                  step="0.5"
                  value={values.weeklyMax}
                  onChange={(event) => change('weeklyMax', event.target.value)}
                />
              </label>
            </div>
            <p className="detail-line">
              Use your school’s current syllabus to confirm topics and exam requirements. Starter outlines
              support planning and need a syllabus check. You can add languages, humanities and other subjects
              to the list.
            </p>
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            <footer>
              <button type="button" className="button secondary" onClick={() => setCreating(false)}>
                Back
              </button>
              <button className="button primary">Create school programme</button>
            </footer>
          </form>
        )}
      </section>
    </div>
  )
}

export function SchoolSources({ profile }: { profile: SchoolProfile }) {
  return (
    <section className="panel">
      <header className="panel-header">
        <div>
          <h2>Priority sources for your school programme</h2>
          <p>
            {profileTitle(profile)}
            {profile.region ? ' · ' + profile.region : ''}
            {profile.board ? ' · ' + profile.board : ''}
          </p>
        </div>
      </header>
      <div className="school-sources">
        {prioritySources(profile).map((source) => (
          <a className="school-source" key={source.title} href={source.url} target="_blank" rel="noreferrer">
            <small>{source.priority}</small>
            <strong>
              {source.title}
              <ArrowUpRight size={15} />
            </strong>
            <p>{source.reason}</p>
          </a>
        ))}
      </div>
      {profile.curriculum === 'custom' && !profile.authorityUrl && (
        <p className="detail-line">
          Add your school’s syllabus as a saved resource and use it to build the topic list for this
          programme.
        </p>
      )}
      <p className="detail-line">
        Priorities reflect the school system you selected. Confirm the current grade, syllabus edition and
        exam requirements on each provider’s site. These external links have not been independently verified
        here.
      </p>
    </section>
  )
}
