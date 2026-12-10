import assert from 'node:assert/strict'
import {execFile} from 'node:child_process'
import {cp, mkdir, mkdtemp, readFile, readdir, rm, writeFile} from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {test} from 'node:test'
import {promisify} from 'node:util'
import {connectFolder, dependencyFingerprint, pullUpdates} from '../scripts/desktop.mjs'

const execute = promisify(execFile)
async function git(folder, ...args) {
  return (await execute('git', ['-C', folder, ...args])).stdout.trim()
}

async function fixture(t) {
  const root = await mkdtemp(path.join(os.tmpdir(), 'studyspace updater '))
  t.after(() => rm(root, {recursive: true, force: true}))
  const remote = path.join(root, 'remote.git')
  const author = path.join(root, 'author')
  const desktop = path.join(root, 'existing app')
  await mkdir(author)
  await git(root, 'init', '--bare', remote)
  await git(author, 'init', '-b', 'main')
  await git(author, 'config', 'user.name', 'Updater test')
  await git(author, 'config', 'user.email', 'updater@example.test')
  await writeFile(path.join(author, 'package.json'), '{"name":"studyspace","version":"1.0.0"}\n')
  await writeFile(path.join(author, 'package-lock.json'), '{}\n')
  await writeFile(path.join(author, '.gitignore'), 'node_modules/\n.env.local\n.studyspace-desktop.lock\n')
  await writeFile(path.join(author, 'app.txt'), 'first version\n')
  await git(author, 'add', '.')
  await git(author, 'commit', '-m', 'Initial app')
  await git(author, 'remote', 'add', 'origin', remote)
  await git(author, 'push', '-u', 'origin', 'main')
  await git(root, 'clone', '--branch', 'main', remote, desktop)
  await git(desktop, 'config', 'user.name', 'Desktop test')
  await git(desktop, 'config', 'user.email', 'desktop@example.test')
  return {root, remote, author, desktop}
}

async function update(fixture, filename = 'app.txt', content = 'updated app\n') {
  await writeFile(path.join(fixture.author, filename), content)
  await git(fixture.author, 'add', filename)
  await git(fixture.author, 'commit', '-m', 'App update')
  await git(fixture.author, 'push', 'origin', 'main')
}

test('updates the existing folder and preserves local settings and unrelated files', async t => {
  const f = await fixture(t)
  await writeFile(path.join(f.desktop, '.env.local'), 'LOCAL_SETTING=kept\n')
  await writeFile(path.join(f.desktop, 'personal-notes.txt'), 'My notes')
  await update(f)
  assert.equal((await pullUpdates(f.desktop)).updated, true)
  assert.equal(await readFile(path.join(f.desktop, 'app.txt'), 'utf8'), 'updated app\n')
  assert.equal(await readFile(path.join(f.desktop, '.env.local'), 'utf8'), 'LOCAL_SETTING=kept\n')
  assert.equal(await readFile(path.join(f.desktop, 'personal-notes.txt'), 'utf8'), 'My notes')
  assert.equal((await pullUpdates(f.desktop)).updated, false)
})

test('pauses safely for local edits and resumes when they are saved', async t => {
  const f = await fixture(t)
  await writeFile(path.join(f.desktop, 'app.txt'), 'Local work\n')
  await update(f)
  assert.match((await pullUpdates(f.desktop)).message, /local code edits/)
  assert.equal(await readFile(path.join(f.desktop, 'app.txt'), 'utf8'), 'Local work\n')
  await git(f.desktop, 'restore', 'app.txt')
  assert.equal((await pullUpdates(f.desktop)).updated, true)
})

test('preserves local commits and refuses to overwrite colliding untracked files', async t => {
  const f = await fixture(t)
  await writeFile(path.join(f.desktop, 'app.txt'), 'My committed work\n')
  await git(f.desktop, 'add', '.')
  await git(f.desktop, 'commit', '-m', 'Local change')
  const local = await git(f.desktop, 'rev-parse', 'HEAD')
  await update(f)
  assert.match((await pullUpdates(f.desktop)).message, /local commits/)
  assert.equal(await git(f.desktop, 'rev-parse', 'HEAD'), local)
  const second = path.join(f.root, 'second app')
  await git(f.root, 'clone', '--branch', 'main', f.remote, second)
  await writeFile(path.join(second, 'new.txt'), 'Personal file\n')
  await update(f, 'new.txt', 'Remote file\n')
  await assert.rejects(pullUpdates(second))
  assert.equal(await readFile(path.join(second, 'new.txt'), 'utf8'), 'Personal file\n')
})

test('connects a ZIP folder in place, backs up replaced files, and supports future updates', async t => {
  const f = await fixture(t)
  const zip = path.join(f.root, 'downloaded app')
  await mkdir(zip)
  await cp(path.join(f.desktop, 'package.json'), path.join(zip, 'package.json'))
  await writeFile(path.join(zip, 'app.txt'), 'Original ZIP copy with my edits\n')
  await writeFile(path.join(zip, '.env.local'), 'USER_CONFIGURATION=kept\n')
  const backup = await connectFolder(zip, f.remote)
  assert.ok(backup)
  assert.equal(await readFile(path.join(backup, 'app.txt'), 'utf8'), 'Original ZIP copy with my edits\n')
  assert.equal(await readFile(path.join(zip, '.env.local'), 'utf8'), 'USER_CONFIGURATION=kept\n')
  assert.equal(await git(zip, 'status', '--porcelain'), '')
  await update(f)
  assert.equal((await pullUpdates(zip)).updated, true)
  assert.equal(await readFile(path.join(zip, 'app.txt'), 'utf8'), 'updated app\n')
  assert.equal(await connectFolder(zip, f.remote), null)
})

test('failed initial connections leave the old folder intact and an unrelated origin is preserved', async t => {
  const f = await fixture(t)
  const zip = path.join(f.root, 'unconnected')
  await mkdir(zip)
  await cp(path.join(f.desktop, 'package.json'), path.join(zip, 'package.json'))
  const before = await readdir(zip)
  await assert.rejects(connectFolder(zip, path.join(f.root, 'missing.git')))
  assert.deepEqual(await readdir(zip), before)
  const origin = await git(f.desktop, 'remote', 'get-url', 'origin')
  await assert.rejects(connectFolder(f.desktop, 'https://github.com/example/another-app.git'), /different repository/)
  assert.equal(await git(f.desktop, 'remote', 'get-url', 'origin'), origin)
})

test('handles a clean work branch and identifies changed dependency manifests', async t => {
  const f = await fixture(t)
  const first = await dependencyFingerprint(f.desktop)
  await git(f.desktop, 'switch', '-c', 'work')
  await git(f.desktop, 'branch', '-D', 'main')
  await update(f, 'package-lock.json', '{"lockfileVersion":3}\n')
  assert.equal((await pullUpdates(f.desktop)).updated, true)
  assert.equal(await git(f.desktop, 'branch', '--show-current'), 'main')
  assert.notEqual(await dependencyFingerprint(f.desktop), first)
})

test('a downloaded connector can receive the managed launcher on its first update', async t => {
  const f = await fixture(t)
  const launcher = '@echo off\nnode scripts/desktop.mjs\n'
  await writeFile(path.join(f.desktop, 'Connect-StudySpace.cmd'), launcher)
  await update(f, 'Start-StudySpace.cmd', launcher)
  assert.equal((await pullUpdates(f.desktop)).updated, true)
  assert.equal(await readFile(path.join(f.desktop, 'Start-StudySpace.cmd'), 'utf8'), launcher)
  assert.equal(await readFile(path.join(f.desktop, 'Connect-StudySpace.cmd'), 'utf8'), launcher)
})

test('recognises both GitHub addresses after the repository rename',async t=>{
 const f=await fixture(t)
 for(const url of ['https://github.com/michelleChapasuka/michelleChapasuka.git','https://github.com/michelleChapasuka/StudySpace-Project.git']){
  await git(f.desktop,'remote','set-url','origin',url)
  assert.equal(await connectFolder(f.desktop),null)
  assert.equal(await git(f.desktop,'config','--get','remote.origin.url'),url)
 }
})
