import assert from 'node:assert/strict'
import { test } from 'node:test'
import { blockUnlocked, checkpointKey, checkpointQuestions } from '../src/school-checkpoints.ts'

const profile = { id: 'school-a', blocks: '4', level: 'Grade 8' }
const topics = [
  { id: 'a1', subject: 'Mathematics', week: '1', title: 'Integers, fractions and algebra' },
  { id: 'a2', subject: 'Mathematics', week: '2', title: 'Functions and graphs' }
]
const empty = () => ({ settings: [], assessments: [] })
function attempt(data, block, pass = true) {
  const questions = checkpointQuestions(profile, data, topics, 'Mathematics', block)
  return {
    id: 'attempt-' + block,
    workspace: profile.id,
    scope: 'School checkpoint',
    subject: 'Mathematics',
    week: String(block),
    mark: '3',
    max: '3',
    questionSet: JSON.stringify(questions),
    answers: JSON.stringify(
      Object.fromEntries(
        questions.map((question) => [question.id, pass ? question.correct : (question.correct + 1) % 3])
      )
    )
  }
}

test('school blocks start locked and use stable three-question checkpoints', () => {
  const data = empty()
  const questions = checkpointQuestions(profile, data, topics, 'Mathematics', 1)
  assert.equal(questions.length, 3)
  assert.deepEqual(checkpointQuestions(profile, data, topics, 'Mathematics', 1), questions)
  assert.equal(new Set(questions.map((question) => question.id)).size, 3)
  assert.equal(blockUnlocked(profile, data, topics, 'Mathematics', 1), false)
  assert.equal(blockUnlocked(profile, data, topics, 'Mathematics', 0), false)
  assert.equal(blockUnlocked(profile, data, topics, 'Mathematics', 5), false)
})

test('manual perfect scores and failed answers cannot unlock a lesson block', () => {
  const data = empty()
  data.assessments.push({
    workspace: profile.id,
    scope: 'School checkpoint',
    subject: 'Mathematics',
    week: '1',
    mark: '3',
    max: '3'
  })
  assert.equal(blockUnlocked(profile, data, topics, 'Mathematics', 1), false)
  data.assessments.push(attempt(data, 1, false))
  assert.equal(blockUnlocked(profile, data, topics, 'Mathematics', 1), false)
})

test('passing answers persist and all earlier checkpoints are required', () => {
  const data = empty()
  data.assessments.push(attempt(data, 2))
  assert.equal(blockUnlocked(profile, data, topics, 'Mathematics', 2), false)
  data.assessments.push(attempt(data, 1))
  assert.equal(blockUnlocked(profile, JSON.parse(JSON.stringify(data)), topics, 'Mathematics', 2), true)
  assert.equal(blockUnlocked(profile, data, topics, 'Physics', 1), false)
  assert.equal(blockUnlocked({ ...profile, id: 'school-b' }, data, topics, 'Mathematics', 1), false)
})

test('school syllabus questions override defaults and changed questions require a fresh pass', () => {
  const data = empty()
  data.assessments.push(attempt(data, 1))
  assert.equal(blockUnlocked(profile, data, topics, 'Mathematics', 1), true)
  const questions = checkpointQuestions(profile, data, topics, 'Mathematics', 1)
  questions[0] = { ...questions[0], prompt: 'A new syllabus-specific question' }
  data.settings.push({
    workspace: profile.id,
    key: checkpointKey('Mathematics', 1),
    questions: JSON.stringify(questions)
  })
  assert.equal(blockUnlocked(profile, data, topics, 'Mathematics', 1), false)
  data.assessments.push(attempt(data, 1))
  assert.equal(blockUnlocked(profile, data, topics, 'Mathematics', 1), true)
  data.settings[0].questions = 'invalid JSON'
  assert.equal(blockUnlocked(profile, data, topics, 'Mathematics', 1), false)
})

test('subjects without a built-in bank require syllabus-specific questions', () => {
  const data = empty()
  assert.deepEqual(checkpointQuestions(profile, data, topics, 'History', 1), [])
  assert.equal(blockUnlocked(profile, data, topics, 'History', 1), false)
  const questions = [0, 1, 2].map((index) => ({
    id: 'history-' + index,
    prompt: 'Syllabus question ' + index,
    options: ['A', 'B', 'C'],
    correct: 1,
    explanation: 'Teacher explanation'
  }))
  data.settings.push({
    workspace: profile.id,
    key: checkpointKey('History', 1),
    questions: JSON.stringify(questions)
  })
  assert.deepEqual(checkpointQuestions(profile, data, topics, 'History', 1), questions)
})
