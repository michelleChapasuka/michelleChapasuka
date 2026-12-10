import { useState } from 'react'
import { ArrowUpRight, Plus } from 'lucide-react'
import { percent, safeLink, statuses, type Data, type Row } from './data'
import { profileSubjects, schoolBlocks, type SchoolProfile } from './school'
import { SchoolSources } from './LearningProfiles'
import { blockUnlocked } from './school-checkpoints'

export function SchoolCurriculum({
  profile,
  topics,
  data,
  onCheckpoint,
  onGuide,
  block,
  onBlock,
  onEdit,
  onDelete,
  onStatus,
  onPlan,
  onImport
}: {
  profile: SchoolProfile
  topics: Row[]
  data: Data
  onCheckpoint: (subject: string, block: number) => void
  onGuide: (topic: Row) => void
  block: string
  onBlock: (block: string) => void
  onEdit: (row: Row) => void
  onDelete: (row: Row) => void
  onStatus: (row: Row, status: string) => void
  onPlan: (row: Row) => void
  onImport: (rows: Row[]) => boolean
}) {
  const [bulk, setBulk] = useState('')
  const [error, setError] = useState('')
  const subjects = profileSubjects(profile)
  function importTopics() {
    const rows: Row[] = []
    for (const [index, line] of bulk
      .split('\n')
      .filter((line) => line.trim())
      .entries()) {
      const [subject, period, title, ...extra] = line.split('|').map((value) => value.trim())
      if (
        !subjects.includes(subject) ||
        !Number.isInteger(Number(period)) ||
        Number(period) < 1 ||
        Number(period) > Number(profile.blocks) ||
        !title ||
        extra.length
      ) {
        setError(
          'Check line ' +
            (index + 1) +
            '. Use a listed subject, a study block number, and a topic separated by |.'
        )
        return
      }
      rows.push({
        id: crypto.randomUUID(),
        subject,
        title,
        week: period,
        order: String(topics.length + index),
        status: 'Not started',
        alignment: 'Checked against school syllabus',
        sourceUrl: profile.authorityUrl,
        objectives: '',
        practice: '',
        assessment: ''
      })
    }
    if (!rows.length) {
      setError('Paste at least one topic from your syllabus.')
      return
    }
    if (onImport(rows)) {
      setBulk('')
      setError('')
    } else setError('Could not save the topics. Check the storage status and try again.')
  }
  return (
    <>
      <section className="panel">
        <header className="panel-header">
          <div>
            <h2>Unlock your next study block</h2>
            <p>
              Answer all three checkpoint questions correctly. Review feedback and retry whenever you need to.
            </p>
          </div>
        </header>
        <div className="button-row">
          {subjects.map((subject) => {
            const next =
              schoolBlocks(profile)
                .map((_, index) => index + 1)
                .find((block) => !blockUnlocked(profile, data, topics, subject, block)) ||
              Number(profile.blocks)
            return (
              <button className="button primary" key={subject} onClick={() => onCheckpoint(subject, next)}>
                {subject} · Block {next} checkpoint
              </button>
            )
          })}
        </div>
      </section>
      <SchoolSources profile={profile} />
      <section className="panel">
        <header className="panel-header">
          <div>
            <h2>{profile.level} curriculum</h2>
            <p>
              {profile.curriculumName} · {percent(topics)}% complete
            </p>
          </div>
          <label>
            Current study block
            <select value={block} onChange={(event) => onBlock(event.target.value)}>
              {schoolBlocks(profile).map((name, index) => (
                <option key={name} value={index + 1}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        </header>
        <p className="detail-line">
          Starter outlines are editable topic suggestions. Check the content and sequence against your
          school’s current syllabus and exam board. Use Edit to record the syllabus reference and your
          alignment check.
        </p>
        {subjects.map((subject) => (
          <details className="school-subject" key={subject} open>
            <summary>
              {subject} · {percent(topics.filter((topic) => topic.subject === subject))}% complete
            </summary>
            {!topics.some((topic) => topic.subject === subject) && (
              <p className="detail-line">
                Add {subject.toLowerCase()} topics using Add topic or paste a syllabus list below.
              </p>
            )}
            {schoolBlocks(profile).map((name, index) => {
              const list = topics.filter(
                (topic) => topic.subject === subject && Number(topic.week) === index + 1
              )
              const unlocked = blockUnlocked(profile, data, topics, subject, index + 1)
              const canAttempt = index === 0 || blockUnlocked(profile, data, topics, subject, index)
              return (
                <section className={'school-block ' + (unlocked ? '' : 'locked-block')} key={name}>
                  <header className="school-block-header">
                    <h3>
                      {name} · {unlocked ? 'Unlocked' : 'Locked'}
                    </h3>
                    <button
                      className="button secondary"
                      disabled={!canAttempt}
                      onClick={() => onCheckpoint(subject, index + 1)}
                    >
                      {unlocked
                        ? 'Review checkpoint'
                        : canAttempt
                          ? 'Take checkpoint'
                          : 'Pass earlier checkpoints'}
                    </button>
                  </header>
                  <div className="records">
                    {list.map((topic) => (
                      <div className="record topic-record" key={topic.id}>
                        <div>
                          <button className="topic-name" disabled={!unlocked} onClick={() => onGuide(topic)}>
                            {topic.title}
                          </button>
                          {unlocked && (
                            <button className="text-btn" onClick={() => onGuide(topic)}>
                              Resources and provider topic names
                            </button>
                          )}
                          <small>
                            {topic.alignment || 'Alignment needs review'}
                            {topic.syllabusRef ? ' · ' + topic.syllabusRef : ''}
                          </small>
                          <details hidden={!unlocked}>
                            <summary>Learning plan</summary>
                            <p>{topic.objectives}</p>
                            <p>{topic.practice}</p>
                            <p>{topic.assessment}</p>
                            {safeLink(topic.sourceUrl) && (
                              <a
                                className="text-btn"
                                href={safeLink(topic.sourceUrl)}
                                target="_blank"
                                rel="noreferrer"
                              >
                                Syllabus source <ArrowUpRight size={12} />
                              </a>
                            )}
                          </details>
                        </div>
                        <div className="record-controls">
                          <select
                            disabled={!unlocked}
                            aria-label={'Status for ' + topic.title}
                            value={topic.status}
                            onChange={(event) => onStatus(topic, event.target.value)}
                          >
                            {statuses.map((status) => (
                              <option key={status}>{status}</option>
                            ))}
                          </select>
                          <span className="row-actions">
                            <button disabled={!unlocked} className="text-btn" onClick={() => onPlan(topic)}>
                              Plan study
                            </button>
                            <button className="text-btn" onClick={() => onEdit(topic)}>
                              Edit
                            </button>
                            <button className="text-btn danger" onClick={() => onDelete(topic)}>
                              Delete
                            </button>
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )
            })}
          </details>
        ))}
      </section>
      <section className="panel">
        <header className="panel-header">
          <div>
            <h2>Add your school’s topic list</h2>
            <p>Paste one topic per line using Subject | Study block number | Topic.</p>
          </div>
        </header>
        <label>
          School syllabus topics
          <textarea
            rows={5}
            value={bulk}
            onChange={(event) => setBulk(event.target.value)}
            placeholder={subjects[0] + ' | 1 | First topic from the syllabus'}
          />
        </label>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button className="button secondary" onClick={importTopics}>
          <Plus size={15} />
          Add syllabus topics
        </button>
      </section>
    </>
  )
}
