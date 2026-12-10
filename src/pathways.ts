import { subjects, type Row } from './data'

export type Course = {
  id: string
  title: string
  subject: (typeof subjects)[number]
  issuer: string
  url: string
  week: number
  focus: string
  award: string
}

const mathsCatalogue = 'https://learn.saylor.org/course/index.php?categoryid=13'
const physicsCatalogue = 'https://learn.saylor.org/course/index.php?categoryid=23'

// Course names and destinations supplied by the student. External requests were
// blocked by the Cloud network policy on 10 December 2026.
export const certificateCourses: Course[] = [
  {
    id: 'openlearn-maths-1',
    subject: 'Mathematics',
    title: 'Succeed with Maths – Part 1',
    issuer: 'The Open University · OpenLearn',
    url: 'https://www.open.edu/openlearn/mod/oucontent/view.php?id=126533',
    week: 4,
    focus: 'Fractions, decimals, percentages and ratios. Explore unit badges along the way.',
    award: 'Digital badge'
  },
  {
    id: 'saylor-ma007',
    subject: 'Mathematics',
    title: 'MA007 · Real World Math: Algebra',
    issuer: 'Saylor University',
    url: mathsCatalogue,
    week: 8,
    focus: 'Build confidence with foundational algebra.',
    award: 'Course completion certificate'
  },
  {
    id: 'saylor-ma008',
    subject: 'Mathematics',
    title: 'MA008 · Real World Math: Geometry',
    issuer: 'Saylor University',
    url: mathsCatalogue,
    week: 12,
    focus: 'Consolidate geometry and spatial reasoning.',
    award: 'Course completion certificate'
  },
  {
    id: 'saylor-ma121',
    subject: 'Mathematics',
    title: 'MA121 · Introduction to Statistics',
    issuer: 'Saylor University',
    url: mathsCatalogue,
    week: 12,
    focus: 'Extend the programme’s statistics and probability topics.',
    award: 'Course completion certificate'
  },
  {
    id: 'saylor-ma120',
    subject: 'Mathematics',
    title: 'MA120 · Applied College Algebra',
    issuer: 'Saylor University',
    url: mathsCatalogue,
    week: 16,
    focus: 'Develop equations, functions and graphs before calculus.',
    award: 'Course completion certificate'
  },
  {
    id: 'saylor-ma122',
    subject: 'Mathematics',
    title: 'MA122 · Calculus I',
    issuer: 'Saylor University',
    url: mathsCatalogue,
    week: 24,
    focus: 'Consolidate limits, differentiation and integration.',
    award: 'Course completion certificate'
  },
  {
    id: 'saylor-phys101',
    subject: 'Physics',
    title: 'PHYS101 · Introduction to Mechanics',
    issuer: 'Saylor University',
    url: physicsCatalogue,
    week: 8,
    focus: 'Review motion, forces, energy and momentum.',
    award: 'Course completion certificate'
  },
  {
    id: 'saylor-phys102',
    subject: 'Physics',
    title: 'PHYS102 · Introduction to Electromagnetism',
    issuer: 'Saylor University',
    url: physicsCatalogue,
    week: 20,
    focus: 'Review electricity and magnetism after the advanced phase.',
    award: 'Course completion certificate'
  },
  {
    id: 'saylor-chem101',
    subject: 'Chemistry',
    title: 'CHEM101 · General Chemistry',
    issuer: 'Saylor University',
    url: 'https://learn.saylor.org/mod/page/view.php?id=87235',
    week: 20,
    focus: 'Check general chemistry coverage against the provider’s complete syllabus.',
    award: 'Course completion certificate'
  },
  {
    id: 'saylor-bio101',
    subject: 'Biology',
    title: 'BIO101 · Introduction to Molecular and Cellular Biology',
    issuer: 'Saylor University',
    url: 'https://learn.saylor.org/course/bio101',
    week: 20,
    focus: 'Consolidate cells, genetics and molecular biology.',
    award: 'Course completion certificate'
  }
]

export function courseAssessment(course: Course): Omit<Row, 'id'> {
  const badge = course.award === 'Digital badge'
  return {
    subject: course.subject,
    courseId: course.id,
    provider: course.issuer,
    sourceUrl: course.url,
    title: course.title + (badge ? ' · Badge activities' : ' · Certificate Final Exam'),
    scope: badge ? 'Badge activity' : 'Certificate exam'
  }
}

export const practiceUrl = 'https://www.siyavula.com/products/learners'
export const papersUrl =
  'https://www.education.gov.za/Curriculum/NationalSeniorCertificate%28NSC%29Examinations.aspx'
export const saylorHelpUrl = 'https://support.saylor.org/hc/en-us/articles/23586212781844-FAQ-General'
