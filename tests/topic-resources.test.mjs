import assert from 'node:assert/strict'
import { test } from 'node:test'
import { topics } from '../src/data.ts'
import { topicResourceRoutes } from '../src/topic-resources.ts'

const providers = new Set([
  'www.khanacademy.org',
  'www.siyavula.com',
  'phet.colorado.edu',
  'openstax.org',
  'www.amoebasisters.com'
])
test('every refresher topic has usable provider routes and search terms', () => {
  for (const topic of topics) {
    const routes = topicResourceRoutes(topic, null)
    assert.ok(routes.length > 0)
    for (const route of routes) {
      assert.ok(providers.has(new URL(route.url).hostname))
      assert.equal(new URL(route.url).pathname, '/')
      assert.ok(route.path)
      assert.ok(route.terms.length > 0)
      assert.ok(route.terms.every((term) => term.trim()))
    }
  }
})

test('respiration and differential equations use the relevant subject vocabulary', () => {
  const respiration = topicResourceRoutes({ subject: 'Biology', title: 'Cellular respiration' }, null).find(
    (route) => route.provider === 'Khan Academy'
  )
  assert.ok(respiration.terms.includes('Glycolysis'))
  assert.ok(!respiration.terms.includes('Cellular organelles'))
  const respiratory = topicResourceRoutes(
    { subject: 'Biology', title: 'Human respiratory system' },
    null
  ).find((route) => route.provider === 'Khan Academy')
  assert.ok(respiratory.terms.includes('Respiratory system'))
  const equations = topicResourceRoutes(
    { subject: 'Mathematics', title: 'Introduction to differential equations' },
    null
  ).find((route) => route.provider === 'Khan Academy')
  assert.ok(equations.terms.includes('Separable equations'))
})

test('school routes respect curriculum and avoid unrelated science books for other subjects', () => {
  const profile = { curriculum: 'england', level: 'Year 11' }
  const routes = topicResourceRoutes({ subject: 'Mathematics', title: 'Quadratic equations' }, profile)
  assert.equal(
    routes.some((route) => route.provider === 'Siyavula'),
    false
  )
  const english = topicResourceRoutes({ subject: 'English', title: 'Reading a passage' }, profile)
  assert.equal(
    english.some((route) => route.provider === 'OpenStax'),
    false
  )
  const physics = topicResourceRoutes(
    { subject: 'Physics', title: 'Electric circuits and Ohm’s law' },
    profile
  )
  assert.ok(
    physics.find((route) => route.provider === 'PhET Interactive Simulations').terms.includes('Ohm’s Law')
  )
})

test('provider vocabularies offer distinct terms for an algebra topic',()=>{
 const routes=topicResourceRoutes({subject:'Mathematics',title:'Algebraic expressions, factorisation and equations'},null)
 assert.ok(routes.find(route=>route.provider==='Siyavula').terms.includes('Factorisation'))
 assert.ok(routes.find(route=>route.provider==='Khan Academy').terms.includes('Factoring quadratics'))
 assert.notDeepEqual(routes.find(route=>route.provider==='Siyavula').terms,routes.find(route=>route.provider==='Khan Academy').terms)
})
