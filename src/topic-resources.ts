import type { Row } from './data'
import type { SchoolProfile } from './school'

export type ResourceRoute = { provider: string; url: string; path: string; terms: string[]; purpose: string }
type Mapping = { match: RegExp; terms: string[]; path: string }
const maths: Mapping[] = [
  {
    match: /fraction|decimal|percentage|rational|integer|number system/i,
    path: 'Math → Arithmetic / Pre-algebra',
    terms: ['Fractions', 'Decimals', 'Percents', 'Negative numbers']
  },
  {
    match: /indice|exponent|root|surds|scientific notation/i,
    path: 'Math → Pre-algebra / Algebra basics',
    terms: ['Exponents', 'Radicals', 'Scientific notation']
  },
  {
    match: /factor|algebraic expression|polynomial/i,
    path: 'Math → Algebra 1 → Quadratics',
    terms: ['Combining like terms', 'Distributive property', 'Factoring quadratics']
  },
  {
    match: /linear equation|simultaneous|inequalit/i,
    path: 'Math → Algebra 1',
    terms: ['Solving equations & inequalities', 'Systems of equations', 'Linear equations']
  },
  {
    match: /quadratic/i,
    path: 'Math → Algebra 1 / Algebra 2',
    terms: ['Quadratic functions & equations', 'Completing the square', 'The quadratic formula']
  },
  {
    match: /logarithm|exponential/i,
    path: 'Math → Algebra 2',
    terms: ['Exponential & logarithmic functions', 'Logarithms', 'Exponential growth & decay']
  },
  {
    match: /function|input.output|domain|range|modelling/i,
    path: 'Math → Algebra 1 / Algebra 2',
    terms: ['Functions', 'Domain and range', 'Function notation', 'Transformations of functions']
  },
  {
    match: /trigonom|triangle/i,
    path: 'Math → Trigonometry / Geometry',
    terms: [
      'Right triangle trigonometry',
      'Unit circle',
      'Trigonometric identities',
      'Law of sines',
      'Law of cosines'
    ]
  },
  {
    match: /coordinate|analytical geometry/i,
    path: 'Math → Geometry',
    terms: ['Analytic geometry', 'Distance and midpoints', 'Equations of lines']
  },
  {
    match: /sequence|series|pattern|binomial/i,
    path: 'Math → Algebra 1 / Algebra 2',
    terms: ['Arithmetic sequences', 'Geometric sequences', 'Geometric series', 'Binomial theorem']
  },
  {
    match: /statistic|probability|data/i,
    path: 'Math → Statistics and probability',
    terms: ['Descriptive statistics', 'Probability', 'Random variables', 'Sampling distributions']
  },
  {
    match: /limit|rate of change/i,
    path: 'Math → Differential Calculus',
    terms: ['Limits and continuity', 'Average and instantaneous rate of change']
  },
  {
    match: /differentiat|derivative|calculus problem/i,
    path: 'Math → Differential Calculus',
    terms: ['Derivative rules', 'Applications of derivatives', 'Optimization']
  },
  {
    match: /integrat/i,
    path: 'Math → Integral Calculus',
    terms: ['Antiderivatives', 'Definite integrals', 'Applications of integrals']
  },
  {
    match: /differential equation/i,
    path: 'Math → Calculus',
    terms: ['Differential equations', 'Separable equations', 'Slope fields']
  },
  {
    match: /geometr|pythagor|perimeter|area|volume|mensuration/i,
    path: 'Math → Geometry',
    terms: ['Congruence', 'Similarity', 'Pythagorean theorem', 'Area and volume']
  },
  {
    match: /financ|growth|decay/i,
    path: 'Math → Pre-algebra / Algebra 2',
    terms: ['Simple and compound interest', 'Exponential growth & decay']
  }
]
const physics: Mapping[] = [
  {
    match: /unit|notation|measure/i,
    path: 'Science → Physics → One-dimensional motion',
    terms: ['Scientific notation', 'Significant figures', 'Unit conversion']
  },
  {
    match: /motion|distance|displacement|velocity|speed|acceleration|graph|projectile/i,
    path: 'Science → Physics → Motion',
    terms: [
      'One-dimensional motion',
      'Two-dimensional motion',
      'Position vs. time graphs',
      'Projectile motion'
    ]
  },
  {
    match: /newton|force|friction|weight|mass|rotational|equilibrium|mechanics/i,
    path: 'Science → Physics → Forces',
    terms: [
      'Newton’s laws of motion',
      'Forces and free-body diagrams',
      'Centripetal force',
      'Torque and angular momentum'
    ]
  },
  {
    match: /energy|power|work/i,
    path: 'Science → Physics → Work and energy',
    terms: ['Work and energy', 'Conservation of energy', 'Power']
  },
  {
    match: /momentum|impulse/i,
    path: 'Science → Physics → Linear momentum',
    terms: ['Momentum and impulse', 'Conservation of momentum', 'Collisions']
  },
  {
    match: /charge|electrostat|electric field|potential difference/i,
    path: 'Science → Physics → Electric charge, field, and potential',
    terms: ['Coulomb’s law', 'Electric field', 'Electric potential energy and electric potential']
  },
  {
    match: /circuit|ohm/i,
    path: 'Science → Physics → Circuits',
    terms: ['Ohm’s law', 'Resistors in series and parallel', 'DC circuits']
  },
  {
    match: /electromagnet|magnet|induction|electrodynamic/i,
    path: 'Science → Physics → Magnetic forces and fields',
    terms: ['Magnetic force', 'Magnetic flux', 'Electromagnetic induction', 'Faraday’s law']
  },
  {
    match: /wave|sound|light|optic|doppler/i,
    path: 'Science → Physics → Waves / Optics',
    terms: ['Waves and sound', 'Frequency and wavelength', 'Geometric optics', 'Doppler effect']
  },
  {
    match: /nuclear|atomic|modern|photoelectric/i,
    path: 'Science → Physics → Quantum physics / Nuclear physics',
    terms: ['Photoelectric effect', 'Atomic energy levels', 'Radioactive decay']
  }
]
const chemistry: Mapping[] = [
  {
    match: /matter|element|compound|mixture|state|particle/i,
    path: 'Science → Chemistry → Atoms, compounds, and ions',
    terms: ['Elements and compounds', 'Pure substances and mixtures', 'States of matter']
  },
  {
    match: /atomic|atom|isotope|electron|periodic/i,
    path: 'Science → Chemistry → Atomic structure / Periodic table',
    terms: ['Atomic structure', 'Isotopes', 'Electron configurations', 'Periodic table trends']
  },
  {
    match: /bond|intermolecular|formula|naming/i,
    path: 'Science → Chemistry → Chemical bonds',
    terms: [
      'Ionic and covalent bonding',
      'Chemical formulas',
      'Naming ionic compounds',
      'Intermolecular forces'
    ]
  },
  {
    match: /mole|molar|stoichiom|balanc|quantitative|calculation/i,
    path: 'Science → Chemistry → Chemical reactions and stoichiometry',
    terms: ['Moles and molar mass', 'Balancing chemical equations', 'Stoichiometry', 'Limiting reactant']
  },
  {
    match: /acid|base|ph\b/i,
    path: 'Science → Chemistry → Acids and bases',
    terms: ['Acid-base definitions', 'pH and pOH', 'Acid-base equilibria', 'Titrations']
  },
  {
    match: /rate|collision|kinetic/i,
    path: 'Science → Chemistry → Kinetics',
    terms: ['Rate law and reaction order', 'Collision theory', 'Activation energy']
  },
  {
    match: /equilibrium/i,
    path: 'Science → Chemistry → Chemical equilibrium',
    terms: ['Equilibrium constant', 'Le Chatelier’s principle', 'Reaction quotient']
  },
  {
    match: /oxidation|reduction|electrochem/i,
    path: 'Science → Chemistry → Redox reactions and electrochemistry',
    terms: ['Oxidation numbers', 'Balancing redox reactions', 'Galvanic cells', 'Electrolytic cells']
  },
  {
    match: /organic|hydrocarbon|functional/i,
    path: 'Science → Organic chemistry',
    terms: ['Structure and bonding', 'Naming alkanes', 'Functional groups', 'Organic reactions']
  },
  {
    match: /thermo|energy|enthalpy/i,
    path: 'Science → Chemistry → Thermodynamics',
    terms: ['Enthalpy', 'Calorimetry', 'Hess’s law', 'Gibbs free energy']
  },
  {
    match: /biochem/i,
    path: 'Science → Biology → Macromolecules',
    terms: ['Proteins', 'Carbohydrates', 'Lipids', 'Nucleic acids']
  }
]
const biology: Mapping[] = [
  {
    match: /organism|organisation|cell theory|prokaryot|eukaryot|organelle|cell biology|cells$/i,
    path: 'Science → Biology → Structure of a cell',
    terms: ['Prokaryotic and eukaryotic cells', 'Cellular organelles', 'Cell size']
  },
  {
    match: /membrane|diffusion|osmosis/i,
    path: 'Science → Biology → Membranes and transport',
    terms: ['Diffusion and osmosis', 'Passive transport', 'Active transport']
  },
  {
    match: /molecule|enzyme|protein|biochem/i,
    path: 'Science → Biology → Macromolecules / Energy and enzymes',
    terms: ['Biological macromolecules', 'Enzymes', 'Enzyme regulation']
  },
  {
    match: /photosynth/i,
    path: 'Science → Biology → Photosynthesis',
    terms: ['Light-dependent reactions', 'Calvin cycle', 'Photosynthesis']
  },
  {
    match: /cellular respiration|respiration$|energy transfer/i,
    path: 'Science → Biology → Cellular respiration',
    terms: ['Glycolysis', 'Citric acid cycle', 'Oxidative phosphorylation']
  },
  {
    match: /dna|gene|chromosome|genetic|inherit|mendel|molecular/i,
    path: 'Science → Biology → Classical genetics / Gene expression',
    terms: ['DNA structure', 'Mendelian genetics', 'Transcription and translation', 'Gene regulation']
  },
  {
    match: /mitosis|meiosis|division/i,
    path: 'Science → Biology → Cell division',
    terms: ['The cell cycle and mitosis', 'Meiosis', 'Sexual reproduction']
  },
  {
    match: /evolution|selection|diversity|history of life/i,
    path: 'Science → Biology → Evolution and the tree of life',
    terms: ['Natural selection', 'Evidence for evolution', 'Speciation']
  },
  {
    match: /digest|nutrition/i,
    path: 'Science → Biology → Human biology',
    terms: ['Digestive system', 'Enzymes and digestion', 'Absorption of nutrients']
  },
  {
    match: /circulat|transport|gas exchange|respiratory system/i,
    path: 'Science → Biology → Human biology',
    terms: ['Circulatory system', 'Respiratory system', 'Gas exchange']
  },
  {
    match: /nervous|endocrine|homeostas|immun|environment|reproduct|excret/i,
    path: 'Science → Biology → Human biology / Ecology',
    terms: ['Nervous system', 'Endocrine system', 'Homeostasis', 'Immune system', 'Ecology']
  },
  {
    match: /microbiol|microorganism/i,
    path: 'Science → Biology → Bacteria, archaea, and viruses',
    terms: ['Bacteria', 'Viruses', 'Prokaryotes']
  }
]
const simulations: [RegExp, string[]][] = [
  [/atom|isotope|periodic/, ['Build an Atom', 'Isotopes and Atomic Mass']],
  [
    /balanc|stoichiom|chemical reaction/,
    ['Balancing Chemical Equations', 'Reactants, Products and Leftovers']
  ],
  [/acid|base|\bph\b/, ['pH Scale: Basics', 'Acid-Base Solutions']],
  [/circuit|ohm|electric/, ['Circuit Construction Kit: DC', 'Ohm’s Law']],
  [/force|newton|friction|motion/, ['Forces and Motion: Basics']],
  [/energy|work|power/, ['Energy Skate Park']],
  [/wave|sound|light|optic/, ['Wave on a String', 'Wave Interference', 'Bending Light']],
  [/gene|evolution|selection/, ['Gene Expression Essentials', 'Natural Selection']]
]
// Provider-specific vocabulary is kept separate from the StudySpace topic name.
// These are proposed search labels until a current provider page is checked.
const siyavulaVocabulary: [RegExp, string[]][] = [
  [/algebra|factor|polynomial/, ['Algebraic expressions', 'Products', 'Factorisation']],
  [/equation|inequalit/, ['Equations and inequalities']],
  [/exponent|indice|root|surds/, ['Exponents', 'Surds']],
  [/function|quadratic/, ['Functions', 'Quadratic functions']],
  [/trigonom/, ['Trigonometry', 'Trigonometric identities']],
  [/sequence|series|pattern/, ['Number patterns', 'Sequences and series']],
  [/differentiat|derivative|calculus/, ['Differential calculus', 'Applications of calculus']],
  [/coordinate|analytical/, ['Analytical geometry']],
  [/statistic|data/, ['Statistics']],
  [/probability/, ['Probability']],
  [/atom|isotope|periodic/, ['Atomic structure', 'The periodic table']],
  [/matter|mixture|element|compound/, ['Classification of matter']],
  [/bond/, ['Chemical bonding']],
  [
    /mole|molar|stoichiom|quantitative|balanc/,
    ['Quantitative aspects of chemical change', 'Representing chemical change']
  ],
  [/rate|kinetic|collision/, ['Rate and extent of reaction']],
  [/acid|base|\bph\b/, ['Acids and bases']],
  [/equilibrium/, ['Chemical equilibrium']],
  [/redox|oxidation|reduction|electrochem/, ['Electrochemical reactions']],
  [/organic|hydrocarbon/, ['Organic molecules']],
  [
    /motion|speed|velocity|displacement|acceleration/,
    ['Motion in one dimension', 'Motion in two dimensions']
  ],
  [/force|newton|friction/, ['Newton’s laws']],
  [/momentum|impulse/, ['Momentum and impulse']],
  [/work|energy|power/, ['Work, energy and power']],
  [/circuit|ohm/, ['Electric circuits']],
  [/charge|field|potential/, ['Electrostatics']],
  [/wave|sound|light/, ['Waves, sound and light']]
]
const openstaxVocabulary: [RegExp, string[]][] = [
  [/algebra|linear equation|quadratic equation|inequalit/, ['Equations and Inequalities', 'Polynomial and Rational Functions']],
  [/function|logarithm|exponential/, ['Functions', 'Exponential and Logarithmic Functions']],
  [/trigonom/, ['Trigonometric Functions', 'Analytic Trigonometry']],
  [/limit/, ['Limits']],
  [/differentiat|derivative/, ['Derivatives', 'Applications of Derivatives']],
  [/integrat/, ['Integration', 'Applications of Integration']],
  [/differential equation/, ['Introduction to Differential Equations']],
  [/cell membrane|diffusion|osmosis/, ['Structure and Function of Plasma Membranes']],
  [/cell theory|organelle|cells\b|cell biology/, ['Cell Structure']],
  [/photosynth/, ['Photosynthesis']],
  [/cellular respiration/, ['Cellular Respiration']],
  [/enzyme|metabolism/, ['Metabolism']],
  [/mitosis|meiosis|division/, ['Cell Reproduction', 'Meiosis and Sexual Reproduction']],
  [/genetic|mendel|inherit/, ['Mendel’s Experiments and Heredity']],
  [/dna|gene|chromosome/, ['DNA Structure and Function', 'Gene Expression']],
  [/motion|velocity|acceleration/, ['Motion Along a Straight Line', 'Motion in Two and Three Dimensions']],
  [/newton|force/, ['Newton’s Laws of Motion']],
  [/energy|work|power/, ['Work and Kinetic Energy', 'Potential Energy and Conservation of Energy']],
  [
    /electric|charge|circuit/,
    ['Electric Charges and Fields', 'Electric Potential', 'Direct-Current Circuits']
  ],
  [/atom|periodic/, ['Electronic Structure and Periodic Properties of Elements']],
  [/bond/, ['Chemical Bonding and Molecular Geometry']],
  [/stoichiom|mole|molar|balanc/, ['Stoichiometry of Chemical Reactions']],
  [/acid|base|\bph\b/, ['Acid-Base Equilibria']],
  [/rate|kinetic/, ['Kinetics']],
  [/thermo|enthalpy/, ['Thermochemistry', 'Thermodynamics']],
  [/equilibrium/, ['Fundamental Equilibrium Concepts']]
]
const amoebaVocabulary: [RegExp, string[]][] = [
  [/dna|gene|chromosome/, ['DNA, Chromosomes, Genes, and Traits', 'Protein Synthesis']],
  [/membrane|diffusion|osmosis/, ['Cell Transport', 'Osmosis']],
  [/mitosis|meiosis|division/, ['Mitosis', 'Meiosis', 'Mitosis vs. Meiosis']],
  [/photosynth/, ['Photosynthesis']],
  [/cellular respiration/, ['Cellular Respiration']],
  [/enzyme/, ['Enzymes']],
  [/prokaryot|eukaryot|organelle|cell theory/, ['Prokaryotic vs. Eukaryotic Cells', 'Introduction to Cells']],
  [/evolution|natural selection/, ['Natural Selection', 'Evidence for Evolution']]
]
function providerTerms(vocabulary: [RegExp, string[]][], title: string, fallback: string[]) {
  const matches = [
    ...new Set(vocabulary.filter(([pattern]) => pattern.test(title)).flatMap(([, terms]) => terms))
  ]
  return matches.length ? matches.slice(0, 5) : fallback
}
export function topicResourceRoutes(topic: Row, profile: SchoolProfile | null): ResourceRoute[] {
  const title = topic.title.toLowerCase()
  let mappings: Mapping[] =
    topic.subject === 'Mathematics' ? maths : topic.subject === 'Physics' ? physics : []
  if (['Chemistry'].includes(topic.subject)) mappings = chemistry
  if (['Biology', 'Life Sciences'].includes(topic.subject)) mappings = biology
  if (['Science', 'Natural Sciences', 'Physical Sciences'].includes(topic.subject))
    mappings = [...physics, ...chemistry, ...biology]
  const found = mappings.filter((item) => item.match.test(title))
  const terms = [...new Set(found.flatMap((item) => item.terms))].slice(0, 8)
  const paths = [...new Set(found.map((item) => item.path))].slice(0, 2)
  const routes: ResourceRoute[] = [
    {
      provider: 'Khan Academy',
      url: 'https://www.khanacademy.org/',
      path: paths.join(' / ') || 'Use the site’s search',
      terms: terms.length ? terms : [topic.title],
      purpose: 'Lessons and practice exercises'
    }
  ]
  if (
    (!profile || profile.curriculum === 'caps') &&
    ['Mathematics', 'Physics', 'Chemistry', 'Physical Sciences'].includes(topic.subject)
  ) {
    routes.unshift({
      provider: 'Siyavula',
      url: 'https://www.siyavula.com/',
      path:
        (profile ? profile.level + ' → ' : '') +
        (topic.subject === 'Mathematics' ? 'Mathematics' : 'Physical Sciences') +
        ' → Read / Practice',
      terms: providerTerms(siyavulaVocabulary, title, [topic.title]),
      purpose: 'South African textbook explanations and practice'
    })
  }
  const simulationTerms = [
    ...new Set(simulations.filter(([pattern]) => pattern.test(title)).flatMap(([, names]) => names))
  ].slice(0, 3)
  if (simulationTerms.length)
    routes.push({
      provider: 'PhET Interactive Simulations',
      url: 'https://phet.colorado.edu/',
      path: 'Simulations → Subject → Search',
      terms: simulationTerms,
      purpose: 'Interactive exploration of the concept'
    })
  if (
    [
      'Mathematics',
      'Physics',
      'Chemistry',
      'Biology',
      'Physical Sciences',
      'Life Sciences',
      'Science',
      'Natural Sciences'
    ].includes(topic.subject) &&
    (!profile ||
      Number(profile.level.match(/\d+/)?.[0]) >= 10 ||
      ['AS level', 'A level'].includes(profile.level))
  ) {
    routes.push({
      provider: 'OpenStax',
      url: 'https://openstax.org/',
      path:
        topic.subject === 'Mathematics'
          ? 'Subjects → Math → Textbooks'
          : topic.subject === 'Biology' || topic.subject === 'Life Sciences'
            ? 'Subjects → Science → Biology'
            : topic.subject === 'Chemistry'
              ? 'Subjects → Science → Chemistry'
              : topic.subject === 'Physics'
                ? 'Subjects → Science → Physics'
                : 'Subjects → Science',
      terms: providerTerms(openstaxVocabulary, title, terms.length ? terms.slice(0, 4) : [topic.title]),
      purpose: 'Textbook sections and worked examples'
    })
  }
  if (['Biology', 'Life Sciences'].includes(topic.subject))
    routes.push({
      provider: 'Amoeba Sisters',
      url: 'https://www.amoebasisters.com/',
      path: 'Videos / Biology learning materials',
      terms: providerTerms(amoebaVocabulary, title, [topic.title]),
      purpose: 'Visual explanations to support recall'
    })
  if (/examination preparation|final .*assessment/.test(title)) {
    for (const route of routes) {
      if (route.provider==='Khan Academy') {
        route.path=(topic.subject==='Mathematics'?'Math':'Science')+' → Choose the completed course'
        route.terms=['Course challenge','Unit test','Practice']
      }
      if (route.provider==='Siyavula')route.terms=['Practice','Exam preparation']
      if (route.provider==='OpenStax')route.terms=['Review Questions','Problems','Conceptual Questions']
      if (route.provider==='Amoeba Sisters')route.terms=['Biology review','Video recap']
    }
  }
  return routes
}
