import { collections, empty, safeLink, type Data, type Kind, type Row } from './data'

export type SchoolProfile = Row & {
  tier: 'school'
  country: string
  curriculum: string
  curriculumName: string
  level: string
  region: string
  board: string
  authorityUrl: string
  subjects: string
  blocks: string
  weeklyMin: string
  weeklyMax: string
}
export type Source = { title: string; url: string; reason: string; priority: string }
export type Curriculum = {
  id: string
  name: string
  countries: string[]
  levels: string[]
  authority: Source
}
const grades = (word: string, start: number, end: number) =>
  Array.from({ length: end - start + 1 }, (_, index) => word + ' ' + (start + index))
export const curricula: Curriculum[] = [
  {
    id: 'caps',
    name: 'South Africa · CAPS',
    countries: ['ZA'],
    levels: grades('Grade', 8, 12),
    authority: {
      title: 'Department of Basic Education',
      url: 'https://www.education.gov.za/',
      reason: 'Use CAPS subject policies and the current Annual Teaching Plans for your grade.',
      priority: 'Curriculum authority'
    }
  },
  {
    id: 'england',
    name: 'England · National Curriculum / GCSE / A level',
    countries: ['GB'],
    levels: grades('Year', 7, 13),
    authority: {
      title: 'Department for Education',
      url: 'https://www.gov.uk/government/collections/national-curriculum',
      reason: 'Check the key stage and programme of study, then your exam board’s specification.',
      priority: 'Curriculum authority'
    }
  },
  {
    id: 'scotland',
    name: 'Scotland · Curriculum for Excellence / qualifications',
    countries: ['GB'],
    levels: grades('S', 1, 6),
    authority: {
      title: 'Education Scotland',
      url: 'https://education.gov.scot/',
      reason: 'Use Curriculum for Excellence guidance and your school’s qualification specifications.',
      priority: 'Curriculum authority'
    }
  },
  {
    id: 'wales',
    name: 'Wales · Curriculum for Wales / qualifications',
    countries: ['GB'],
    levels: grades('Year', 7, 13),
    authority: {
      title: 'Hwb · Welsh Government',
      url: 'https://hwb.gov.wales/',
      reason: 'Check Curriculum for Wales guidance and the specification for your qualification.',
      priority: 'Curriculum authority'
    }
  },
  {
    id: 'northern-ireland',
    name: 'Northern Ireland · Curriculum / qualifications',
    countries: ['GB'],
    levels: grades('Year', 8, 14),
    authority: {
      title: 'CCEA',
      url: 'https://ccea.org.uk/',
      reason: 'Use Northern Ireland curriculum guidance and your chosen qualification specification.',
      priority: 'Curriculum and assessments'
    }
  },
  {
    id: 'us',
    name: 'United States · State / school curriculum',
    countries: ['US'],
    levels: grades('Grade', 6, 12),
    authority: {
      title: 'U.S. Department of Education',
      url: 'https://www.ed.gov/',
      reason:
        'Education requirements vary by state and school. Add your state or school’s curriculum link for first priority.',
      priority: 'Education directory'
    }
  },
  {
    id: 'cbse',
    name: 'India · CBSE / NCERT',
    countries: ['IN'],
    levels: grades('Class', 6, 12),
    authority: {
      title: 'CBSE',
      url: 'https://www.cbse.gov.in/',
      reason:
        'Check your class’s current syllabus and assessment requirements. Use the prescribed NCERT textbook edition.',
      priority: 'Curriculum and assessments'
    }
  },
  {
    id: 'canada',
    name: 'Canada · Provincial / territorial curriculum',
    countries: ['CA'],
    levels: grades('Grade', 6, 12),
    authority: {
      title: 'Council of Ministers of Education, Canada',
      url: 'https://www.cmec.ca/',
      reason:
        'Curricula are set by provinces and territories. Add the local curriculum authority or school syllabus link.',
      priority: 'Education directory'
    }
  },
  {
    id: 'australia',
    name: 'Australia · Australian / state curriculum',
    countries: ['AU'],
    levels: grades('Year', 7, 12),
    authority: {
      title: 'Australian Curriculum',
      url: 'https://www.australiancurriculum.edu.au/',
      reason: 'Check the year-level content and your state or territory’s senior secondary syllabus.',
      priority: 'Curriculum authority'
    }
  },
  {
    id: 'kenya',
    name: 'Kenya · CBC / school curriculum',
    countries: ['KE'],
    levels: grades('Grade', 7, 12),
    authority: {
      title: 'Kenya Institute of Curriculum Development',
      url: 'https://kicd.ac.ke/',
      reason: 'Confirm the curriculum design, grade and senior-school pathway used by your school.',
      priority: 'Curriculum authority'
    }
  },
  {
    id: 'nigeria',
    name: 'Nigeria · Junior / senior secondary curriculum',
    countries: ['NG'],
    levels: ['JSS 1', 'JSS 2', 'JSS 3', 'SSS 1', 'SSS 2', 'SSS 3'],
    authority: {
      title: 'NERDC',
      url: 'https://nerdc.gov.ng/',
      reason:
        'Check the appropriate junior or senior secondary curriculum and your school’s subject choices.',
      priority: 'Curriculum authority'
    }
  },
  {
    id: 'cambridge',
    name: 'Cambridge International',
    countries: [],
    levels: [
      'Lower Secondary · Stage 7',
      'Lower Secondary · Stage 8',
      'Lower Secondary · Stage 9',
      'IGCSE · First year',
      'IGCSE · Second year',
      'AS level',
      'A level'
    ],
    authority: {
      title: 'Cambridge International',
      url: 'https://www.cambridgeinternational.org/',
      reason: 'Use the syllabus code and examination year supplied by your school.',
      priority: 'Curriculum and assessments'
    }
  },
  {
    id: 'custom',
    name: 'Another curriculum / school syllabus',
    countries: [],
    levels: [],
    authority: {
      title: 'Your school syllabus',
      url: '',
      reason: 'Add your curriculum authority or school’s syllabus URL to prioritise it here.',
      priority: 'Curriculum authority'
    }
  }
]

const countryCodes =
  'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW'.split(
    ' '
  )
const names = new Intl.DisplayNames(['en'], { type: 'region' })
export const countries = countryCodes
  .map((code) => ({ code, name: names.of(code) || code }))
  .sort((a, b) => a.name.localeCompare(b.name))
export const countryName = (code: string) => names.of(code) || code
export const profileSubjects = (profile: SchoolProfile) =>
  profile.subjects
    .split('\n')
    .map((subject) => subject.trim())
    .filter(Boolean)
export const schoolBlocks = (profile: SchoolProfile) =>
  Array.from({ length: Number(profile.blocks) }, (_, index) => 'Study block ' + (index + 1))
export const profileTitle = (profile: SchoolProfile) => {
  const country = countryName(profile.country)
  const curriculum = profile.curriculumName.startsWith(country + ' · ')
    ? profile.curriculumName.slice(country.length + 3)
    : profile.curriculumName
  return country + ' · ' + profile.level + ' · ' + curriculum
}
export function isSchoolProfile(row: Row): row is SchoolProfile {
  return (
    row.tier === 'school' &&
    countryCodes.includes(row.country) &&
    curricula.some((item) => item.id === row.curriculum) &&
    Boolean(row.curriculumName?.trim() && row.level?.trim() && row.subjects?.trim()) &&
    [2, 3, 4].includes(Number(row.blocks)) &&
    Number.isFinite(Number(row.weeklyMin)) &&
    Number.isFinite(Number(row.weeklyMax)) &&
    Number(row.weeklyMin) > 0 &&
    Number(row.weeklyMax) >= Number(row.weeklyMin) &&
    (!row.authorityUrl || Boolean(safeLink(row.authorityUrl)))
  )
}
export function forProgramme(data: Data, workspace: string): Data {
  const scoped = empty()
  for (const kind of collections)
    scoped[kind] = data[kind].filter(
      (row) =>
        (row.workspace || '') === workspace &&
        !(kind === 'settings' && (row.tier === 'school' || row.id === 'learning-context'))
    )
  return scoped
}
export function programmeChanges(changes: { kind: Kind; id: string; row: Row | null }[], workspace: string) {
  return changes.map((change) => {
    const id =
      workspace && change.kind === 'settings' && change.id === 'preferences'
        ? workspace + '-preferences'
        : change.id
    return {
      ...change,
      id,
      row: change.row
        ? {
            ...change.row,
            id,
            ...(workspace ? { workspace } : {}),
            ...(change.kind === 'settings' && change.id === 'preferences' ? { key: 'preferences' } : {})
          }
        : null
    }
  })
}
export function defaultSubjects(curriculum: string, level: string) {
  const grade = Number(level.match(/\d+/)?.[0] || 0)
  if (curriculum === 'caps')
    return grade < 10
      ? ['Mathematics', 'Natural Sciences']
      : ['Mathematics', 'Physical Sciences', 'Life Sciences']
  if (curriculum === 'cbse')
    return grade <= 10 ? ['Mathematics', 'Science'] : ['Mathematics', 'Physics', 'Chemistry', 'Biology']
  if (curriculum === 'us' && grade <= 8) return ['Mathematics', 'Science']
  if (curriculum === 'england' && grade <= 9) return ['Mathematics', 'Science']
  return ['Mathematics', 'Physics', 'Chemistry', 'Biology']
}
export function prioritySources(profile: SchoolProfile): Source[] {
  const curriculum = curricula.find((item) => item.id === profile.curriculum)!
  const sources: Source[] = []
  if (safeLink(profile.authorityUrl))
    sources.push({
      title: 'Your school / local curriculum',
      url: profile.authorityUrl,
      reason: [profile.region, profile.board, profile.level].filter(Boolean).join(' · '),
      priority: 'School specification'
    })
  if (curriculum.authority.url) sources.push(curriculum.authority)
  if (profile.curriculum === 'caps') {
    sources.push({
      title: 'Siyavula',
      url: 'https://www.siyavula.com/',
      reason: 'South African mathematics and science practice. Choose your grade and subject.',
      priority: 'Local practice'
    })
    if (Number(profile.level.match(/\d+/)?.[0]) >= 10)
      sources.push({
        title: 'DBE examinations and past papers',
        url: 'https://www.education.gov.za/Curriculum/NationalSeniorCertificate%28NSC%29Examinations.aspx',
        reason:
          'Select Mathematics, Physical Sciences or Life Sciences papers appropriate to your assessment.',
        priority: 'Local assessments'
      })
  }
  const boards: Record<string, [string, string]> = {
    AQA: ['AQA', 'https://www.aqa.org.uk/'],
    OCR: ['OCR', 'https://www.ocr.org.uk/'],
    'Pearson Edexcel': ['Pearson Edexcel', 'https://qualifications.pearson.com/']
  }
  if (profile.curriculum === 'england' && boards[profile.board]) {
    const [title, url] = boards[profile.board]
    sources.push({
      title,
      url,
      reason: 'Use the correct subject specification, syllabus code and examination year.',
      priority: 'Exam board'
    })
  }
  if (profile.curriculum === 'cbse')
    sources.push({
      title: 'NCERT',
      url: 'https://ncert.nic.in/',
      reason: 'Choose the prescribed class, subject and current textbook edition.',
      priority: 'Prescribed textbooks'
    })
  if (profile.curriculum === 'us')
    sources.push(
      {
        title: 'Common Core State Standards',
        url: 'https://www.thecorestandards.org/',
        reason:
          'Mathematics standards reference. Confirm adoption and the course sequence with your state or school.',
        priority: 'Standards reference'
      },
      {
        title: 'Next Generation Science Standards',
        url: 'https://www.nextgenscience.org/',
        reason: 'Science standards reference. Confirm which standards your school follows.',
        priority: 'Standards reference'
      }
    )
  sources.push({
    title: 'Khan Academy',
    url: 'https://www.khanacademy.org/',
    reason:
      'Supporting lessons and exercises. Match each lesson to a topic in your selected school syllabus.',
    priority: 'Supporting practice'
  })
  return sources
}
