import type { Data, Row } from './data'
import type { SchoolProfile } from './school'

export type CheckpointQuestion = {
  id: string
  prompt: string
  options: string[]
  correct: number
  explanation: string
}
type Item = [prompt: string, options: [string, string, string], correct: number, explanation: string]
const bank: { match: RegExp; subjects: string[]; items: Item[] }[] = [
  {
    match: /number|fraction|decimal|percent|ratio|integer|real number/i,
    subjects: ['Mathematics'],
    items: [
      ['What is 15% of 240?', ['24', '36', '48'], 1, 'Multiply 240 by 0.15.'],
      [
        'Which fraction is equal to 0.75?',
        ['3/4', '1/4', '3/5'],
        0,
        '0.75 is 75/100, which simplifies to 3/4.'
      ],
      ['What is −3 + 8?', ['−11', '−5', '5'], 2, 'Move 8 units right from −3 on the number line.']
    ]
  },
  {
    match: /algebra|equation|polynomial|factor|exponent|surds|complex/i,
    subjects: ['Mathematics'],
    items: [
      ['Solve 3x − 4 = 11.', ['x = 3', 'x = 5', 'x = 7'], 1, 'Add 4 and divide by 3.'],
      [
        'Factorise x² − 9.',
        ['(x − 3)²', '(x − 3)(x + 3)', 'x(x − 9)'],
        1,
        'Use the difference of two squares.'
      ],
      ['What is 2³ × 2²?', ['16', '32', '64'], 1, 'Add the exponents to obtain 2⁵.']
    ]
  },
  {
    match: /function|graph|coordinate|analytical|relation|pattern|sequence|series/i,
    subjects: ['Mathematics'],
    items: [
      ['For f(x) = 2x + 1, what is f(3)?', ['6', '7', '9'], 1, 'Substitute x = 3 to get 2 × 3 + 1.'],
      [
        'What is the gradient of y = 3x − 2?',
        ['−2', '1', '3'],
        2,
        'In y = mx + c, the coefficient m is the gradient.'
      ],
      ['What is the next term in 4, 7, 10, 13, …?', ['15', '16', '17'], 1, 'Each term increases by 3.']
    ]
  },
  {
    match: /geometry|triangle|circle|area|volume|measurement|mensuration|pythagor|quadrilateral|trig/i,
    subjects: ['Mathematics'],
    items: [
      [
        'What is the area of a rectangle with sides 5 cm and 3 cm?',
        ['8 cm²', '15 cm²', '30 cm²'],
        1,
        'Area is length multiplied by width.'
      ],
      [
        'Two angles in a triangle are 50° and 60°. What is the third?',
        ['70°', '90°', '110°'],
        0,
        'Triangle angles sum to 180°.'
      ],
      [
        'A right-angled triangle has perpendicular sides 3 and 4. What is its hypotenuse?',
        ['5', '7', '12'],
        0,
        'Apply c² = 3² + 4² = 25.'
      ]
    ]
  },
  {
    match: /statistic|probab|data|distribution/i,
    subjects: ['Mathematics'],
    items: [
      ['What is the mean of 2, 4 and 9?', ['4', '5', '6'], 1, 'The sum is 15. Divide by the 3 observations.'],
      [
        'What is the probability of rolling a 6 on a fair six-sided die?',
        ['1/2', '1/3', '1/6'],
        2,
        'There is one favourable outcome out of six equally likely outcomes.'
      ],
      [
        'What is the median of 1, 3, 8, 10 and 12?',
        ['3', '8', '10'],
        1,
        'The median is the middle value in the ordered set.'
      ]
    ]
  },
  {
    match: /calculus|different|derivative|integrat|limit/i,
    subjects: ['Mathematics'],
    items: [
      ['What is the derivative of x² with respect to x?', ['x', '2x', '2'], 1, 'Use the power rule.'],
      ['Which is an antiderivative of 2x?', ['x²', '2', '2x²'], 0, 'Differentiating x² gives 2x.'],
      [
        'If s(t) = t² metres, what is the velocity at t = 3 seconds?',
        ['3 m/s', '6 m/s', '9 m/s'],
        1,
        'Velocity is ds/dt = 2t.'
      ]
    ]
  },
  {
    match: /financ|growth|decay/i,
    subjects: ['Mathematics'],
    items: [
      ['An amount of 100 grows by 10%. What is the new amount?', ['101', '110', '120'], 1, 'Add 10% of 100.'],
      [
        'What multiplier represents a decrease of 20%?',
        ['0.8', '1.2', '0.2'],
        0,
        'The remaining amount is 80% of the original.'
      ],
      [
        'At 10% simple interest per year, how much interest does 200 earn in two years?',
        ['20', '40', '242'],
        1,
        'Interest is principal × rate × time.'
      ]
    ]
  },
  {
    match: /measurement|unit|vector|motion|force|newton|gravitation|momentum|projectile|energy|power|work/i,
    subjects: ['Physics', 'Physical Sciences', 'Science', 'Natural Sciences'],
    items: [
      ['Which is the SI unit of force?', ['Kilogram', 'Newton', 'Joule'], 1, 'Force is measured in newtons.'],
      [
        'An object travels 60 m in 3 s. What is its average speed?',
        ['20 m/s', '57 m/s', '180 m/s'],
        0,
        'Divide distance by time.'
      ],
      [
        'Which expression gives kinetic energy?',
        ['mv', 'mgh', '½mv²'],
        2,
        'Kinetic energy is one half of mass times speed squared.'
      ]
    ]
  },
  {
    match: /electric|magnet|circuit|wave|sound|light|optic|doppler|electrodynamic/i,
    subjects: ['Physics', 'Physical Sciences', 'Science', 'Natural Sciences'],
    items: [
      [
        'A 6 V source supplies a 3 Ω resistor. What is the current?',
        ['0.5 A', '2 A', '18 A'],
        1,
        'Use I = V/R.'
      ],
      [
        'What happens to wave speed if frequency doubles and wavelength halves?',
        ['It stays the same', 'It doubles', 'It halves'],
        0,
        'Speed is frequency multiplied by wavelength.'
      ],
      [
        'Which quantity is measured in hertz?',
        ['Current', 'Frequency', 'Potential difference'],
        1,
        'One hertz is one cycle per second.'
      ]
    ]
  },
  {
    match:
      /matter|particle|atom|periodic|bond|compound|reaction|acid|base|gas|chem|organic|electrochem|rate|equilibrium/i,
    subjects: ['Chemistry', 'Physical Sciences', 'Science', 'Natural Sciences'],
    items: [
      [
        'Which particle carries a negative electric charge?',
        ['Proton', 'Neutron', 'Electron'],
        2,
        'Electrons are negatively charged.'
      ],
      [
        'How many oxygen atoms are in one CO₂ molecule?',
        ['1', '2', '3'],
        1,
        'The subscript 2 applies to oxygen.'
      ],
      [
        'Which pH describes an acidic aqueous solution?',
        ['3', '7', '11'],
        0,
        'An acidic solution has a pH below 7 under ordinary classroom conditions.'
      ]
    ]
  },
  {
    match: /cell|biolog|living|molecule|tissue|microorgan|enzyme/i,
    subjects: ['Biology', 'Life Sciences', 'Science', 'Natural Sciences'],
    items: [
      [
        'Which structure contains most of a eukaryotic cell’s DNA?',
        ['Nucleus', 'Cell membrane', 'Ribosome'],
        0,
        'Most DNA is contained in the nucleus.'
      ],
      [
        'What do enzymes do in biological reactions?',
        ['Increase activation energy', 'Act as catalysts', 'Get used up as fuel'],
        1,
        'Enzymes speed reactions by lowering activation energy.'
      ],
      [
        'Which is the basic structural unit of living organisms?',
        ['Cell', 'Organ', 'Tissue'],
        0,
        'Cells are the basic units of life.'
      ]
    ]
  },
  {
    match:
      /photosynth|respirat|nutrition|transport|body|support|reproduct|endocrine|homeostas|excret|exchange/i,
    subjects: ['Biology', 'Life Sciences', 'Science', 'Natural Sciences'],
    items: [
      [
        'Which gas is taken in during photosynthesis?',
        ['Oxygen', 'Carbon dioxide', 'Nitrogen'],
        1,
        'Carbon dioxide supplies carbon for making sugars.'
      ],
      [
        'What is the main function of red blood cells?',
        ['Transport oxygen', 'Produce bile', 'Digest starch'],
        0,
        'Haemoglobin carries oxygen in red blood cells.'
      ],
      [
        'Which process releases usable energy from glucose in cells?',
        ['Diffusion', 'Respiration', 'Osmosis'],
        1,
        'Cellular respiration transfers energy to ATP.'
      ]
    ]
  },
  {
    match:
      /genetic|dna|meiosis|mitosis|inherit|evolution|ecosystem|ecolog|population|diversity|biosphere|environment|earth|space/i,
    subjects: ['Biology', 'Life Sciences', 'Science', 'Natural Sciences'],
    items: [
      [
        'What is the main role of DNA?',
        ['Store genetic information', 'Carry oxygen in blood', 'Break down all food'],
        0,
        'DNA stores inherited instructions.'
      ],
      [
        'Which is a producer in a food chain?',
        ['Grass', 'Rabbit', 'Hawk'],
        0,
        'Plants make organic food from light energy.'
      ],
      [
        'What does biodiversity describe?',
        ['The temperature of a habitat', 'The variety of living organisms', 'Only the number of predators'],
        1,
        'Biodiversity describes the variety of life.'
      ]
    ]
  }
]
export function checkpointKey(subject: string, block: number) {
  return 'checkpoint-' + encodeURIComponent(subject) + '-' + block
}
export function checkpointQuestions(
  profile: SchoolProfile,
  data: Data,
  topics: Row[],
  subject: string,
  block: number
): CheckpointQuestion[] {
  if (!Number.isInteger(block) || block < 1 || block > Number(profile.blocks)) return []
  const custom = data.settings.find(
    (row) => row.workspace === profile.id && row.key === checkpointKey(subject, block)
  )
  if (custom) {
    try {
      const questions: CheckpointQuestion[] = JSON.parse(custom.questions)
      if (
        questions.length === 3 &&
        questions.every(
          (question) =>
            question.prompt &&
            question.options.length === 3 &&
            question.options.every(Boolean) &&
            Number.isInteger(question.correct) &&
            question.correct >= 0 &&
            question.correct < 3
        )
      )
        return questions
    } catch {
      return []
    }
    return []
  }
  const previous = topics.filter(
    (topic) => topic.subject === subject && Number(topic.week) === Math.max(1, block - 1)
  )
  const candidates = bank.filter(
    (group) => group.subjects.includes(subject) && previous.some((topic) => group.match.test(topic.title))
  )
  if (!candidates.length) return []
  // Select across the previous block’s learning areas before adding more questions
  // from one area. The set is stable across refreshes and retries.
  const selected: Item[] = []
  for (let index = 0; index < 3; index++)
    for (const group of candidates) {
      if (selected.length < 3) selected.push(group.items[index])
    }
  return selected.map(([prompt, options, correct, explanation], index) => ({
    id: checkpointKey(subject, block) + '-q' + index,
    prompt,
    options,
    correct,
    explanation
  }))
}
export function checkpointPassed(
  profile: SchoolProfile,
  data: Data,
  subject: string,
  block: number,
  questions: CheckpointQuestion[]
) {
  if (questions.length !== 3) return false
  const version = JSON.stringify(questions)
  return data.assessments.some((row) => {
    if (
      row.workspace !== profile.id ||
      row.scope !== 'School checkpoint' ||
      row.subject !== subject ||
      Number(row.week) !== block ||
      row.questionSet !== version
    )
      return false
    try {
      const answers: Record<string, number> = JSON.parse(row.answers)
      return questions.every((question) => answers[question.id] === question.correct)
    } catch {
      return false
    }
  })
}
export function blockUnlocked(
  profile: SchoolProfile,
  data: Data,
  topics: Row[],
  subject: string,
  block: number
) {
  if (!Number.isInteger(block) || block < 1 || block > Number(profile.blocks)) return false
  for (let current = 1; current <= block; current++)
    if (
      !checkpointPassed(
        profile,
        data,
        subject,
        current,
        checkpointQuestions(profile, data, topics, subject, current)
      )
    )
      return false
  return true
}
