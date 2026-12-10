import { useState, type FormEvent } from 'react'
import { X } from 'lucide-react'
import { day, type Row } from './data'
import { checkpointKey, type CheckpointQuestion } from './school-checkpoints'
import { profileSubjects, type SchoolProfile } from './school'

export function SchoolCheckpoint({
  profile,
  subject,
  block,
  questions,
  canAttempt,
  onClose,
  onSave,
  onQuestions
}: {
  profile: SchoolProfile
  subject: string
  block: number
  questions: CheckpointQuestion[]
  canAttempt: boolean
  onClose: () => void
  onSave: (row: Row) => boolean
  onQuestions: (row: Row) => boolean
}) {
  const [editing, setEditing] = useState(questions.length !== 3)
  const [draft, setDraft] = useState<CheckpointQuestion[]>(() =>
    questions.length === 3
      ? questions
      : Array.from({ length: 3 }, (_, index) => ({
          id: checkpointKey(subject, block) + '-q' + index,
          prompt: '',
          options: ['', '', ''],
          correct: 0,
          explanation: ''
        }))
  )
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  const correct = questions.filter((question) => answers[question.id] === question.correct).length
  function submit(event: FormEvent) {
    event.preventDefault()
    if (!canAttempt) return
    const id = crypto.randomUUID()
    const row: Row = {
      id,
      title: subject + ' · ' + profile.level + ' · Block ' + block + ' checkpoint',
      subject,
      date: day(),
      scope: 'School checkpoint',
      week: String(block),
      max: '3',
      mark: String(correct),
      questionSet: JSON.stringify(questions),
      answers: JSON.stringify(answers),
      provider: 'StudySpace · school checkpoint',
      recordedAt: new Date().toISOString(),
      notes: block === 1 ? 'Entry readiness checkpoint' : 'Review of study block ' + (block - 1)
    }
    if (onSave(row)) setSubmitted(true)
    else setError('Could not save your attempt. Try again before closing the checkpoint.')
  }
  function saveQuestions(event: FormEvent) {
    event.preventDefault()
    if (
      draft.some((question) => !question.prompt.trim() || question.options.some((option) => !option.trim()))
    ) {
      setError('Complete all three questions and their answer options.')
      return
    }
    const key = checkpointKey(subject, block)
    const row: Row = {
      id: profile.id + '-gate-' + profileSubjects(profile).indexOf(subject) + '-' + block,
      key,
      questions: JSON.stringify(
        draft.map((question) => ({
          ...question,
          prompt: question.prompt.trim(),
          options: question.options.map((option) => option.trim()),
          explanation: question.explanation.trim()
        }))
      )
    }
    if (onQuestions(row)) onClose()
    else setError('Could not save the checkpoint questions.')
  }
  function change(index: number, key: keyof CheckpointQuestion, value: string | number | string[]) {
    setDraft((rows) => rows.map((row, number) => (number === index ? { ...row, [key]: value } : row)))
  }
  return (
    <div className="overlay">
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="checkpoint-title">
        <header>
          <h2 id="checkpoint-title">
            {subject} · Block {block} checkpoint
          </h2>
          <button className="icon" aria-label="Close checkpoint" onClick={onClose}>
            <X size={20} />
          </button>
        </header>
        {!canAttempt ? (
          <p className="detail-line">Pass this subject’s earlier checkpoints first.</p>
        ) : editing ? (
          <form onSubmit={saveQuestions}>
            <p className="detail-line">
              Add three short multiple-choice questions from the school syllabus. For block 1, check
              prerequisite knowledge. For later blocks, review the preceding block. Changing questions
              requires a fresh passing attempt.
            </p>
            {draft.map((question, index) => (
              <fieldset className="question" key={question.id}>
                <legend>Question {index + 1}</legend>
                <label>
                  Question
                  <input
                    required
                    value={question.prompt}
                    onChange={(event) => change(index, 'prompt', event.target.value)}
                  />
                </label>
                {question.options.map((option, choice) => (
                  <label key={choice}>
                    Answer {choice + 1}
                    <input
                      required
                      value={option}
                      onChange={(event) =>
                        change(
                          index,
                          'options',
                          question.options.map((old, number) =>
                            number === choice ? event.target.value : old
                          )
                        )
                      }
                    />
                  </label>
                ))}
                <label>
                  Correct answer
                  <select
                    value={question.correct}
                    onChange={(event) => change(index, 'correct', Number(event.target.value))}
                  >
                    {[0, 1, 2].map((choice) => (
                      <option key={choice} value={choice}>
                        Answer {choice + 1}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Explanation
                  <textarea
                    value={question.explanation}
                    onChange={(event) => change(index, 'explanation', event.target.value)}
                  />
                </label>
              </fieldset>
            ))}
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            <footer>
              {questions.length === 3 && (
                <button type="button" className="button secondary" onClick={() => setEditing(false)}>
                  Back to questions
                </button>
              )}
              <button className="button primary">Save checkpoint questions</button>
            </footer>
          </form>
        ) : (
          <form onSubmit={submit}>
            <p className="detail-line">
              {submitted
                ? correct === 3
                  ? '3 / 3 correct. This study block is unlocked.'
                  : correct + ' / 3 correct. Review the explanations and try again.'
                : 'Answer all three questions correctly to unlock this subject’s study block. You can retry after reviewing your mistakes.'}
            </p>
            {questions.map((question) => (
              <fieldset className="question" disabled={submitted} key={question.id}>
                <legend>{question.prompt}</legend>
                {question.options.map((option, index) => (
                  <label key={index}>
                    <input
                      required
                      type="radio"
                      name={question.id}
                      checked={answers[question.id] === index}
                      onChange={() => setAnswers((previous) => ({ ...previous, [question.id]: index }))}
                    />
                    {option}
                  </label>
                ))}
                {submitted && (
                  <p>
                    Correct answer: {question.options[question.correct]}. {question.explanation}
                  </p>
                )}
              </fieldset>
            ))}
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            <footer>
              {submitted ? (
                <>
                  <button
                    type="button"
                    className="button secondary"
                    onClick={() => {
                      setSubmitted(false)
                      setAnswers({})
                    }}
                  >
                    Try again
                  </button>
                  <button type="button" className="button primary" onClick={onClose}>
                    Done
                  </button>
                </>
              ) : (
                <>
                  <button type="button" className="text-btn" onClick={() => setEditing(true)}>
                    Use syllabus-specific questions
                  </button>
                  <button className="button primary">Check answers</button>
                </>
              )}
            </footer>
          </form>
        )}
      </section>
    </div>
  )
}
