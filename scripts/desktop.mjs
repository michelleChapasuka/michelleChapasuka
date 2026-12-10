import {execFile, spawn} from 'node:child_process'
import {createHash} from 'node:crypto'
import {once} from 'node:events'
import {cp, lstat, mkdir, mkdtemp, open, readFile, realpath, rm, writeFile} from 'node:fs/promises'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'
import {promisify} from 'node:util'
import {pathToFileURL} from 'node:url'
import {setTimeout as delay} from 'node:timers/promises'

const execute = promisify(execFile)
const repository = 'https://github.com/michelleChapasuka/StudySpace-Project.git'
const previousRepository = 'https://github.com/michelleChapasuka/michelleChapasuka.git'
const remoteBranch = 'refs/remotes/origin/main'
const lockName = '.studyspace-desktop.lock'

async function git(folder, args) {
  const {stdout} = await execute('git', ['-C', folder, ...args], {
    timeout: 30000,
    maxBuffer: 8 * 1024 * 1024,
    env: {...process.env, GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'never'}
  })
  return stdout.trim()
}

async function exists(filename) {
  try {
    await lstat(filename)
    return true
  } catch (error) {
    if (error.code === 'ENOENT') return false
    throw error
  }
}

function sameRepository(first, second) {
  const normalise = value => value.replace(/\.git$/, '').toLowerCase()
  return normalise(first) === normalise(second) ||
    (normalise(second) === normalise(repository) && normalise(first) === normalise(previousRepository))
}

export async function connectFolder(folder, remote = repository) {
  const manifest = JSON.parse(await readFile(path.join(folder, 'package.json'), 'utf8'))
  if (manifest.name !== 'studyspace') throw new Error('Place the launcher beside StudySpace’s package.json.')

  if (await exists(path.join(folder, '.git'))) {
    const root = await realpath(await git(folder, ['rev-parse', '--show-toplevel']))
    if (root !== await realpath(folder)) throw new Error('Start the launcher in the StudySpace repository folder.')
    const origin = await git(folder, ['config', '--get', 'remote.origin.url'])
    if (!sameRepository(origin, remote)) throw new Error('This folder’s origin points to a different repository.')
    return null
  }

  // Prepare the whole checkout before touching an existing ZIP-based copy.
  const staging = await mkdtemp(path.join(os.tmpdir(), 'studyspace-connect-'))
  const checkout = path.join(staging, 'checkout')
  let backup = null
  const replaced = []
  const created = []
  try {
    await execute('git', ['clone', '--branch', 'main', '--single-branch', '--no-tags', remote, checkout], {
      timeout: 60000,
      env: {...process.env, GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'never'}
    })
    const files = (await git(checkout, ['ls-files', '-z'])).split('\0').filter(Boolean)
    const changed = []
    for (const file of files) {
      const target = path.join(folder, file)
      if (await exists(target)) {
        if (!(await lstat(target)).isFile()) throw new Error('A file or folder conflicts with ' + file)
        if (!(await readFile(target)).equals(await readFile(path.join(checkout, file)))) changed.push(file)
      }
    }
    if (changed.length) {
      backup = await mkdtemp(path.join(path.dirname(folder), path.basename(folder) + '-before-link-'))
      for (const file of changed) {
        const destination = path.join(backup, file)
        await mkdir(path.dirname(destination), {recursive: true})
        await cp(path.join(folder, file), destination)
      }
    }
    for (const file of files) {
      const target = path.join(folder, file)
      if (await exists(target)) replaced.push(file)
      else created.push(file)
      await mkdir(path.dirname(target), {recursive: true})
      await cp(path.join(checkout, file), target)
    }
    await cp(path.join(checkout, '.git'), path.join(folder, '.git'), {recursive: true})
    return backup
  } catch (error) {
    // Restore replaced files on a partial copy failure. Retain the backup for review.
    for (const file of replaced) {
      if (backup && await exists(path.join(backup, file))) await cp(path.join(backup, file), path.join(folder, file))
    }
    for (const file of created) await rm(path.join(folder, file), {force: true})
    await rm(path.join(folder, '.git'), {recursive: true, force: true})
    throw error
  } finally {
    await rm(staging, {recursive: true, force: true})
  }
}

export async function pullUpdates(folder) {
  await git(folder, ['fetch', '--no-tags', 'origin', 'refs/heads/main:' + remoteBranch])
  if (await git(folder, ['status', '--porcelain', '--untracked-files=no'])) {
    return {updated: false, message: 'Automatic updates are paused because this folder has local code edits. Commit or save those edits before updating.'}
  }
  const before = await git(folder, ['rev-parse', 'HEAD'])
  const remote = await git(folder, ['rev-parse', remoteBranch])
  try {
    await git(folder, ['merge-base', '--is-ancestor', 'HEAD', remoteBranch])
  } catch {
    return {updated: false, message: 'Automatic updates are paused because this folder has local commits. Review them before updating.'}
  }
  const branch = await git(folder, ['branch', '--show-current'])
  if (branch !== 'main') {
    const branches = (await git(folder, ['branch', '--format=%(refname:short)'])).split('\n')
    if (branches.includes('main')) {
      try {
        await git(folder, ['merge-base', '--is-ancestor', 'main', remoteBranch])
      } catch {
        return {updated: false, message: 'The local main branch has local commits. Review them before updating.'}
      }
      await git(folder, ['switch', 'main'])
    } else {
      await git(folder, ['switch', '--create', 'main', '--track', 'origin/main'])
    }
  }
  await git(folder, ['merge', '--ff-only', '--no-edit', remoteBranch])
  if (before === remote) return {updated: false, message: 'StudySpace is up to date.'}
  return {updated: true, message: 'Updated StudySpace to ' + remote.slice(0, 7) + '.'}
}

export async function dependencyFingerprint(folder) {
  const hash = createHash('sha256')
  hash.update(await readFile(path.join(folder, 'package.json')))
  hash.update(await readFile(path.join(folder, 'package-lock.json')))
  return hash.digest('hex')
}

async function acquireLock(folder) {
  const filename = path.join(folder, lockName)
  try {
    const previous = JSON.parse(await readFile(filename, 'utf8'))
    let alive = true
    try { process.kill(previous.pid, 0) } catch (error) {
      if (error.code !== 'ESRCH') throw error
      alive = false
    }
    if (alive) throw new Error('Another StudySpace launcher is already running for this folder.')
    await rm(filename)
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
  }
  const handle = await open(filename, 'wx')
  await handle.writeFile(JSON.stringify({pid: process.pid}))
  await handle.close()
  return () => rm(filename, {force: true})
}

function npm(folder, args) {
  const options = {cwd: folder, stdio: 'inherit', detached: process.platform !== 'win32'}
  if (process.platform === 'win32') {
    // Only fixed application commands enter this shell. Folder paths use cwd.
    return spawn(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', 'npm.cmd ' + args.join(' ')], options)
  }
  return spawn('npm', args, options)
}

async function stopProcess(child) {
  if (!child || child.exitCode !== null || child.signalCode !== null) return
  if (process.platform === 'win32') {
    try { await execute('taskkill', ['/pid', String(child.pid), '/t', '/f']) } catch (error) {
      if (child.exitCode === null && child.signalCode === null) throw error
    }
  } else {
    try { process.kill(-child.pid, 'SIGTERM') } catch (error) {
      if (error.code !== 'ESRCH') throw error
    }
  }
  await Promise.race([once(child, 'exit'), delay(3000)])
}

async function portIsBusy() {
  return new Promise(resolve => {
    const connection = net.connect({host: '127.0.0.1', port: 5173})
    connection.once('connect', () => {connection.destroy(); resolve(true)})
    connection.once('error', () => resolve(false))
    connection.setTimeout(1000, () => {connection.destroy(); resolve(false)})
  })
}

export async function runDesktop(folder) {
  folder = await realpath(folder)
  await execute('git', ['--version'])
  const release = await acquireLock(folder)
  const controller = new AbortController()
  let app = null
  let installing = null
  const stop = () => {
    controller.abort()
    void stopProcess(installing)
  }
  process.on('SIGINT', stop)
  process.on('SIGTERM', stop)
  let lastMessage = ''
  function report(message) {
    if (message !== lastMessage) console.log('\n' + message)
    lastMessage = message
  }
  try {
    if (await portIsBusy()) throw new Error('Port 5173 is in use. Stop your old StudySpace terminal with Ctrl+C, then open this launcher again.')
    const backup = await connectFolder(folder)
    if (backup) console.log('Previous app files were backed up to ' + backup)
    console.log('This folder is connected to GitHub. Checks run every 60 seconds while this window is open.')
    console.log('StudySpace uses http://localhost:5173/ in your usual browser. Updates may refresh an open page. Save unfinished notes before an update.')
    while (!controller.signal.aborted) {
      try {
        const result = await pullUpdates(folder)
        report(result.message)
        if (result.updated) {
          await stopProcess(app)
          app = null
        }
      } catch (error) {
        report('Could not update from GitHub. The launcher will retry. ' + error.message)
      }
      if (!app || app.exitCode !== null || app.signalCode !== null) {
        try {
          const fingerprint = await dependencyFingerprint(folder)
          const marker = path.join(folder, 'node_modules', '.studyspace-dependencies')
          const saved = await exists(marker) ? await readFile(marker, 'utf8') : ''
          if (saved !== fingerprint || !await exists(path.join(folder, 'node_modules', 'vite', 'bin', 'vite.js'))) {
            console.log('Installing app dependencies…')
            installing = npm(folder, ['ci', '--no-audit', '--no-fund'])
            const [code] = await once(installing, 'exit')
            installing = null
            if (code !== 0) throw new Error('Dependency installation failed. Check the connection. It will retry in 60 seconds.')
            await writeFile(marker, fingerprint)
          }
          if (controller.signal.aborted) break
          app = npm(folder, ['run', 'dev', '--', '--host', '127.0.0.1', '--port', '5173', '--strictPort'])
          app.once('error', error => report('Could not start StudySpace. ' + error.message))
        } catch (error) {
          report(error.message)
        }
      }
      await delay(60000, undefined, {signal: controller.signal}).catch(error => {
        if (error.name !== 'AbortError') throw error
      })
    }
  } finally {
    await stopProcess(installing)
    await stopProcess(app)
    process.off('SIGINT', stop)
    process.off('SIGTERM', stop)
    await release()
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  runDesktop(process.cwd()).catch(error => {
    console.error('\nStudySpace launcher stopped. ' + error.message)
    process.exitCode = 1
  })
}
