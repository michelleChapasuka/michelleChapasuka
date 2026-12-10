import type { Row } from './data'
import { curricula, profileSubjects, type SchoolProfile } from './school'

// Editable planning outlines. Schools determine the exact content, sequence and
// syllabus edition. Each generated topic starts with unconfirmed alignment.
const capsMaths: Record<number, string> = {
  8: 'Integers and rational numbers|Fractions, decimals and percentages|Exponents|Number patterns|Algebraic expressions and equations|Functions and relationships|Geometry of lines and two-dimensional shapes|The theorem of Pythagoras|Area, perimeter and volume|Data handling and probability',
  9: 'Real numbers and exponents|Patterns and algebraic expressions|Factorisation and equations|Functions and graphs|Geometry and transformations|Similarity and congruence|The theorem of Pythagoras|Surface area and volume|Data handling|Probability',
  10: 'Algebraic expressions, exponents and surds|Equations and inequalities|Number patterns|Functions and graphs|Finance and growth|Trigonometry|Analytical geometry|Euclidean geometry|Measurement|Statistics and probability',
  11: 'Exponents, surds and equations|Quadratic number patterns|Functions and graphs|Trigonometry and identities|Analytical geometry|Euclidean geometry|Sine and cosine rules|Finance, growth and decay|Statistics|Probability',
  12: 'Sequences and series|Functions and inverse functions|Exponential and logarithmic functions|Finance, growth and decay|Differential calculus|Trigonometry|Analytical geometry|Euclidean geometry|Statistics|Probability'
}
const capsNatural: Record<number, string> = {
  8: 'Photosynthesis and respiration|Interactions within ecosystems|Microorganisms|Atoms and the particle model of matter|Chemical reactions|Static electricity|Electrical circuits and energy transfer|Visible light|The solar system and space',
  9: 'Cells and biological organisation|Human body systems|Human reproduction|Compounds and chemical reactions|Acids, bases and reactions|Forces|Electricity and electrical energy|Earth systems and resources'
}
const capsPhysical: Record<number, string> = {
  10: 'Measurement, units and vectors|Motion in one dimension|Energy|Waves, sound and light|Electrostatics and electric circuits|Classification and states of matter|Atomic structure and the periodic table|Chemical bonding|Chemical equations and quantitative chemistry',
  11: 'Vectors and Newton’s laws|Gravitation|Geometrical optics|Electrostatics|Electromagnetism and electric circuits|Chemical bonding and intermolecular forces|Gas laws|Quantitative chemistry|Energy and chemical change|Types of chemical reactions',
  12: 'Momentum and impulse|Vertical projectile motion|Work, energy and power|Doppler effect|Electrodynamics and electric circuits|Optical phenomena and the photoelectric effect|Organic chemistry|Reaction rates and equilibrium|Acids and bases|Electrochemical reactions'
}
const capsLife: Record<number, string> = {
  10: 'Biological molecules and enzymes|Cells and cell division|Plant and animal tissues|Support and transport systems|The biosphere and ecosystems|Biodiversity and classification|History of life on Earth',
  11: 'Biodiversity of microorganisms and plants|Animal diversity|Photosynthesis|Animal nutrition|Cellular respiration|Gas exchange|Excretion|Population ecology|Human impact on the environment',
  12: 'DNA and protein synthesis|Meiosis|Reproduction in vertebrates|Human reproduction|Genetics and inheritance|Responding to the environment|Endocrine systems and homeostasis|Evolution'
}
const middleMaths: Record<number, string> = {
  6: 'Ratios and rates|Fractions and decimals|Expressions and equations|Area and volume|Statistics and distributions',
  7: 'Rational numbers|Proportional relationships|Expressions and equations|Geometry and scale drawings|Probability and statistics',
  8: 'Real numbers and exponents|Linear equations|Functions and graphs|Transformations and congruence|The theorem of Pythagoras|Data and associations'
}
const cbseMaths: Record<number, string> = {
  8: 'Rational numbers and exponents|Linear equations|Quadrilaterals|Algebraic expressions and identities|Factorisation|Comparing quantities|Mensuration|Graphs and data handling',
  9: 'Number systems|Polynomials|Linear equations in two variables|Coordinate geometry|Euclidean geometry, lines and angles|Triangles, quadrilaterals and circles|Areas and volumes|Statistics',
  10: 'Real numbers and polynomials|Pairs of linear equations|Quadratic equations|Arithmetic progressions|Triangles and coordinate geometry|Trigonometry|Circles|Areas, surface areas and volumes|Statistics and probability',
  11: 'Sets, relations and functions|Trigonometric functions|Complex numbers and quadratic equations|Permutations and combinations|Binomial theorem and sequences|Coordinate geometry|Limits and derivatives|Statistics and probability',
  12: 'Relations and functions|Inverse trigonometric functions|Matrices and determinants|Continuity and differentiation|Applications of derivatives|Integration and differential equations|Vectors and three-dimensional geometry|Probability'
}
const middleScience =
  'Cells and living systems|Ecosystems and interactions|Matter and particles|Chemical changes|Forces and motion|Energy transfers|Electricity and magnetism|Waves and light|Earth and space'
const science: Record<string, string> = {
  Physics:
    'Measurement and mathematical skills|Motion and forces|Work, energy and power|Waves and optics|Electricity and magnetism|Atomic and nuclear physics',
  Chemistry:
    'Matter and atomic structure|The periodic table|Chemical bonding|Chemical reactions and calculations|Acids, bases and salts|Rates and energy changes|Organic chemistry',
  Biology:
    'Cells and biological molecules|Nutrition and energy transfer|Transport and human body systems|Genetics and reproduction|Ecology|Evolution',
  Science: middleScience
}
export function hasStarterOutline(curriculum: string) {
  return ['caps', 'england', 'us', 'cbse', 'cambridge'].includes(curriculum)
}
export function schoolTopics(profile: SchoolProfile): Row[] {
  if (!hasStarterOutline(profile.curriculum) || profile.outline === 'empty') return []
  const grade = Number(profile.level.match(/\d+/)?.[0] || 0)
  const lower =
    profile.level.includes('Lower Secondary') ||
    (['england'].includes(profile.curriculum) && grade <= 9) ||
    (['us', 'cbse'].includes(profile.curriculum) && grade <= 8)
  const advanced =
    ['AS level', 'A level'].includes(profile.level) ||
    (profile.curriculum === 'england' && grade >= 12) ||
    (profile.curriculum === 'cbse' && grade >= 11)
  let mathematics =
    'Numbers, fractions and percentages|Algebra and equations|Functions and graphs|Geometry and measurement|Trigonometry|Statistics and probability'
  if (lower) mathematics = middleMaths[grade] || middleMaths[8]
  if (advanced)
    mathematics =
      'Algebra and functions|Sequences and series|Trigonometry|Coordinate geometry|Differentiation|Integration|Statistics and probability'
  if (profile.curriculum === 'caps') mathematics = capsMaths[grade]
  if (profile.curriculum === 'cbse') mathematics = cbseMaths[grade] || middleMaths[grade] || mathematics
  const authority =
    profile.authorityUrl || curricula.find((item) => item.id === profile.curriculum)?.authority.url || ''
  return profileSubjects(profile).flatMap((subject, subjectIndex) => {
    let outline = subject === 'Mathematics' ? mathematics : science[subject]
    if (profile.curriculum === 'caps') {
      if (subject === 'Natural Sciences') outline = capsNatural[grade]
      if (subject === 'Physical Sciences') outline = capsPhysical[grade]
      if (subject === 'Life Sciences') outline = capsLife[grade]
    }
    if (!outline) return []
    return outline.split('|').map((title, index, list) => ({
      id: profile.id + '-s' + subjectIndex + '-t' + index,
      workspace: profile.id,
      title,
      subject,
      week: String(Math.floor((index * Number(profile.blocks)) / list.length) + 1),
      order: String(index),
      status: 'Not started',
      objectives: 'Explain ' + title.toLowerCase() + ' and solve problems at ' + profile.level + ' level.',
      practice: 'Use your school syllabus to choose exercises, then attempt questions independently.',
      assessment: 'Check understanding using the current school or exam-board assessment requirements.',
      resource: authority,
      sourceUrl: authority,
      alignment: 'Starter outline',
      syllabusRef: ''
    }))
  })
}
