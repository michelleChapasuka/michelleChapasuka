import { useState, type ReactNode } from 'react'
import { ArrowDownToLine, ArrowUpRight, Award, BookOpen, ClipboardCheck, Plus } from 'lucide-react'
import {
  duration,
  percent,
  phases,
  pretty,
  safeLink,
  score,
  subjects as refresherSubjects,
  sumTime,
  type Data,
  type Row
} from './data'
import {
  certificateCourses,
  courseAssessment,
  papersUrl,
  practiceUrl,
  saylorHelpUrl,
  type Course
} from './pathways'
import type { Editor } from './forms'

type Props = {
  data: Data
  topics: Row[]
  currentWeek: number
  subjects?: readonly string[]
  school?: boolean
  onEdit: (editor: Editor) => void
  onDelete: (row: Row) => void
  onExport: (rows: Row[]) => void
}

function ProviderLink({ url, children }: { url: string; children: ReactNode }) {
  const href = safeLink(url)
  return href ? (
    <a className="button secondary" href={href} target="_blank" rel="noreferrer">
      {children}
      <ArrowUpRight size={14} />
    </a>
  ) : null
}

export function Certificates({ data, topics, currentWeek, subjects=refresherSubjects, school=false, onEdit, onDelete, onExport }: Props) {
  const [subject, setSubject] = useState<string>(subjects[0])
  const [phase, setPhase] = useState(Math.floor((currentWeek - 1) / 4))
  const [view, setView] = useState(school?'My certificates':'Milestone pathways')
  const [query, setQuery] = useState('')
  const endWeek = (phase + 1) * 4
  const phaseTopics = topics.filter(
    (topic) => topic.subject === subject && Number(topic.week) > phase * 4 && Number(topic.week) <= endWeek
  )
  const phaseTopicIds = new Set(phaseTopics.map((topic) => topic.id))
  const practice = data.sessions.filter(
    (session) =>
      session.subject === subject &&
      phaseTopicIds.has(session.topic) &&
      ['Solving exercises', 'Revising previous material'].includes(session.type)
  )
  const milestoneResults = data.assessments.filter(
    (result) =>
      result.subject === subject &&
      Number(result.week) === endWeek &&
      result.scope === 'Phase' &&
      score(result) !== null
  )
  const credentials = data.credentials
    .filter(
      (row) =>
        row.subject === subject &&
        [row.title, row.issuer, row.type].join(' ').toLowerCase().includes(query.toLowerCase())
    )
    .sort((a, b) => b.date.localeCompare(a.date))
  const subjectCourses = certificateCourses.filter((course) => course.subject === subject)

  function recordCredential(course?: Course) {
    onEdit({
      kind: 'credentials',
      preset: {
        subject,
        ...(course
          ? {
              courseId: course.id,
              title: course.title,
              issuer: course.issuer,
              courseUrl: course.url,
              type: course.award
            }
          : {})
      }
    })
  }

  function courseCard(course: Course) {
    const attempts = data.assessments.filter((row) => row.courseId === course.id && score(row) !== null)
    const upcoming = data.assessments.find((row) => row.courseId === course.id && score(row) === null)
    const earned = data.credentials.filter((row) => row.courseId === course.id)
    const best = attempts.length ? Math.max(...attempts.map((row) => score(row) as number)) : null
    return (
      <article className="course-card" key={course.id}>
        <div className="split">
          <span className="badge">{course.award}</span>
          <small>Suggested from week {course.week}</small>
        </div>
        <h3>{course.title}</h3>
        <small>{course.issuer}</small>
        <p>{course.focus}</p>
        <p className="course-results">
          Recorded attempts · {attempts.length}
          {best !== null ? ' · Best ' + best.toFixed(1) + '%' : ''} · Awards saved · {earned.length}
        </p>
        <div className="button-row">
          <ProviderLink url={course.url}>
            {course.issuer === 'Saylor University' && ['Mathematics', 'Physics'].includes(course.subject)
              ? 'Find course in catalogue'
              : 'Open course / syllabus'}
          </ProviderLink>
          <button
            className="button secondary"
            onClick={() =>
              onEdit(
                upcoming
                  ? { kind: 'assessments', row: upcoming }
                  : {
                      kind: 'assessments',
                      preset: { ...courseAssessment(course), week: String(endWeek), mark: '' }
                    }
              )
            }
          >
            {upcoming
              ? 'Edit planned activity'
              : course.award === 'Digital badge'
                ? 'Plan badge activities'
                : 'Plan certificate exam'}
          </button>
          <button
            className="text-btn"
            onClick={() =>
              onEdit(
                upcoming
                  ? { kind: 'assessments', row: upcoming }
                  : {
                      kind: 'assessments',
                      preset: { ...courseAssessment(course), week: String(endWeek), mark: '' }
                    }
              )
            }
          >
            {course.award === 'Digital badge' ? 'Record activity result' : 'Record exam result'}
          </button>
          <button className="text-btn" onClick={() => recordCredential(course)}>
            Save earned award
          </button>
        </div>
      </article>
    )
  }

  return (
    <>
      {!school&&<div className="tabs" aria-label="Certificate sections">
        {['Milestone pathways', 'My certificates'].map((name) => (
          <button
            key={name}
            aria-pressed={view === name}
            className={view === name ? 'selected' : ''}
            onClick={() => setView(name)}
          >
            {name}
          </button>
        ))}
      </div>}
      <div className="filter-bar">
        <label>
          Pathway subject
          <select value={subject} onChange={(event) => setSubject(event.target.value)}>
            {subjects.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        {view === 'Milestone pathways' ? (
          <label>
            Programme milestone
            <select value={phase} onChange={(event) => setPhase(Number(event.target.value))}>
              {phases.map((name, index) => (
                <option key={name} value={index}>
                  Week {(index + 1) * 4} · {name}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <label>
            Find a certificate
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Course, issuer or award"
            />
          </label>
        )}
      </div>
      {view === 'Milestone pathways' ? (
        <>
          <section className="panel">
            <header className="panel-header">
              <div>
                <h2>
                  {subject} · Week {endWeek} milestone
                </h2>
                <p>
                  {phases[phase]} · {percent(phaseTopics)}% of this phase’s topics complete
                </p>
              </div>
            </header>
            <div className="checkpoints">
              <article>
                <BookOpen size={22} />
                <h3>Topic practice</h3>
                <p>
                  Practice sessions · {practice.length} · {duration(sumTime(practice))} recorded on this
                  phase’s topics
                </p>
                {subject === 'Biology' ? (
                  <p>Use the biology materials in your Resources library.</p>
                ) : (
                  <ProviderLink url={practiceUrl}>Practise on Siyavula</ProviderLink>
                )}
                <button
                  className="text-btn"
                  onClick={() =>
                    onEdit({
                      kind: 'sessions',
                      preset: { subject, topic: phaseTopics[0]?.id || '', type: 'Solving exercises' }
                    })
                  }
                >
                  Log topic practice
                </button>
                <button
                  className="text-btn"
                  onClick={() =>
                    onEdit({ kind: 'reviews', preset: { subject, topic: phaseTopics[0]?.id || '' } })
                  }
                >
                  Flag a topic to revisit
                </button>
              </article>
              <article>
                <ClipboardCheck size={22} />
                <h3>Timed assessment</h3>
                <p>Results recorded for this milestone · {milestoneResults.length}</p>
                <ProviderLink url={papersUrl}>Find DBE past papers</ProviderLink>
                <small>
                  {subject === 'Physics' || subject === 'Chemistry'
                    ? 'Choose Physical Sciences papers and record the relevant section.'
                    : subject === 'Biology'
                      ? 'Choose Life Sciences papers.'
                      : 'Choose Mathematics papers.'}
                </small>
                <button
                  className="text-btn"
                  onClick={() =>
                    onEdit({
                      kind: 'assessments',
                      preset: {
                        title: subject + ' · Week ' + endWeek + ' milestone',
                        subject,
                        scope: 'Phase',
                        week: String(endWeek),
                        provider: 'DBE / personal milestone check',
                        sourceUrl: papersUrl,
                        topicsAssessed: phaseTopics.map((topic) => topic.title).join('; ')
                      }
                    })
                  }
                >
                  Record milestone result
                </button>
              </article>
              <article>
                <Award size={22} />
                <h3>Portfolio evidence</h3>
                <p>
                  Earned awards saved for {subject.toLowerCase()} ·{' '}
                  {data.credentials.filter((row) => row.subject === subject).length}
                </p>
                <p>
                  Choose a course below, complete its required activities and final exam, then save the award
                  issued by the provider.
                </p>
                <button className="text-btn" onClick={() => recordCredential()}>
                  Save an earned award
                </button>
              </article>
            </div>
            <p className="detail-line">
              Programme weeks suggest when to explore each course. Work through its complete syllabus before
              attempting its final exam.
            </p>
            {milestoneResults.length > 0 && (
              <div className="records">
                {milestoneResults.map((result) => (
                  <div className="record" key={result.id}>
                    <div>
                      <strong>{result.title}</strong>
                      <small>
                        {result.date} · {result.minutes || '—'} minutes · {(score(result) || 0).toFixed(1)}%
                      </small>
                      {result.notes && <p>{result.notes}</p>}
                    </div>
                    <button className="text-btn" onClick={() => onEdit({ kind: 'assessments', row: result })}>
                      Edit result
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
          <section className="panel">
            <header className="panel-header">
              <div>
                <h2>Suggested free certificate routes</h2>
                <p>
                  Check the current certificate cost, pass mark, account requirements and resit rules on the
                  provider’s site.
                </p>
              </div>
            </header>
            <div className="course-grid">
              {subjectCourses.filter((course) => course.week <= endWeek).map(courseCard)}
            </div>
            {!subjectCourses.some((course) => course.week <= endWeek) && (
              <p className="detail-line">
                Keep practising towards this subject’s first suggested certificate route in week{' '}
                {subjectCourses[0].week}.
              </p>
            )}
            {subjectCourses.some((course) => course.week > endWeek) && (
              <details className="later-courses">
                <summary>Later certificate routes</summary>
                <div className="course-grid">
                  {subjectCourses.filter((course) => course.week > endWeek).map(courseCard)}
                </div>
              </details>
            )}
            <p className="detail-line">
              Suggested links are unverified. Exams and badge activities take place on the providers’
              websites.
            </p>
            <a className="text-btn" href={saylorHelpUrl} target="_blank" rel="noreferrer">
              Saylor certificate guidance <ArrowUpRight size={14} />
            </a>
          </section>
        </>
      ) : (
        <section className="panel portfolio-panel">
          <header className="panel-header">
            <div>
              <h2>Earned certificates and badges</h2>
              <p>Use the title and issuer shown on each award in your Independent Learning CV section.</p>
            </div>
            <button className="button primary" onClick={() => recordCredential()}>
              <Plus size={15} />
              Add credential
            </button>
          </header>
          <div className="button-row portfolio-exports">
            <button
              className="button secondary"
              disabled={!credentials.length}
              onClick={() => onExport(credentials)}
            >
              <ArrowDownToLine size={15} />
              Export portfolio CSV
            </button>
            <button className="button secondary" onClick={() => window.print()}>
              Print / Save PDF
            </button>
          </div>
          {credentials.length ? (
            <div className="records">
              {credentials.map((row) => (
                <div className="record" key={row.id}>
                  <span className="subject-icon s0">
                    <Award size={18} />
                  </span>
                  <div>
                    <strong>{row.title}</strong>
                    <small>
                      {row.issuer} · {row.type} ·{' '}
                      {pretty(row.date, { day: 'numeric', month: 'long', year: 'numeric' })}
                    </small>
                    {row.notes && <p>{row.notes}</p>}
                    <div className="row-actions">
                      {safeLink(row.url) && (
                        <a href={safeLink(row.url)} target="_blank" rel="noreferrer">
                          Open credential <ArrowUpRight size={12} />
                        </a>
                      )}
                      {safeLink(row.courseUrl) && (
                        <a href={safeLink(row.courseUrl)} target="_blank" rel="noreferrer">
                          Course
                        </a>
                      )}
                      {row.attachment?.startsWith('data:application/pdf;base64,') && (
                        <a href={row.attachment} download={row.filename}>
                          Download certificate PDF
                        </a>
                      )}
                    </div>
                    {row.assessmentId &&
                      data.assessments.some((result) => result.id === row.assessmentId) && (
                        <p>
                          Related result:{' '}
                          {data.assessments.find((result) => result.id === row.assessmentId)?.title}
                        </p>
                      )}
                  </div>
                  <span className="row-actions">
                    <button className="text-btn" onClick={() => onEdit({ kind: 'credentials', row })}>
                      Edit
                    </button>
                    <button className="text-btn danger" onClick={() => onDelete(row)}>
                      Delete
                    </button>
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty">
              <Award size={25} />
              <strong>No earned awards saved for this subject</strong>
              <p>Add the certificate link or PDF when you receive it.</p>
            </div>
          )}
        </section>
      )}
    </>
  )
}
