import { execFileSync } from 'node:child_process'
import { appendFileSync, readFileSync } from 'node:fs'
import { REPO, SITE } from '../public/src/routes'

const worker = 'byproduct'
const main = 'refs/heads/main'

export function uploadedVersion(output: string): string {
  const uploads = output
    .trim()
    .split('\n')
    .map((line) => JSON.parse(line))
    .filter((entry) => entry.type === 'version-upload')
  const [upload] = uploads
  if (
    uploads.length !== 1 ||
    upload.worker_name !== worker ||
    !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(upload.version_id)
  )
    throw new Error('Expected one byproduct Worker version from Wrangler.')
  return upload.version_id
}

export function checkRevision(env: NodeJS.ProcessEnv, head: string) {
  const sha = env.GITHUB_SHA
  if (
    env.GITHUB_REPOSITORY !== 'Tokens4Humanity/byproduct' ||
    env.GITHUB_REF !== main ||
    !['push', 'workflow_dispatch'].includes(env.GITHUB_EVENT_NAME ?? '') ||
    !sha ||
    !/^[a-f0-9]{40}$/.test(sha) ||
    sha !== head
  )
    throw new Error('Only the current main commit can release byproduct.io.')
  return sha
}

function currentRevision() {
  // A queued run or a rerun of an old workflow must never roll back production.
  const remote = execFileSync(
    'git',
    ['ls-remote', '--exit-code', REPO + '.git', main],
    {
      encoding: 'utf8',
      env: { PATH: process.env.PATH, GIT_TERMINAL_PROMPT: '0' },
    },
  )
  return checkRevision(process.env, remote.split('\t')[0])
}

export function publishVersion(dir: string, dry: boolean) {
  const config = JSON.parse(readFileSync('wrangler.jsonc', 'utf8'))
  if (config.name !== worker || SITE !== 'https://byproduct.io' || config.build)
    throw new Error('Unexpected production Worker or custom build command.')
  const cli = 'node_modules/wrangler/bin/wrangler.js'
  const upload = [cli, 'versions', 'upload', '--assets', dir, '--keep-vars']
  if (dry) {
    execFileSync(process.execPath, [...upload, '--dry-run'], {
      stdio: 'inherit',
    })
    return
  }
  for (const key of ['CLOUDFLARE_API_TOKEN', 'CLOUDFLARE_ACCOUNT_ID'])
    if (!process.env[key]) throw new Error('Missing production secret ' + key)

  checkRevision(
    process.env,
    execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
  )
  const sha = currentRevision()
  const message = 'GitHub ' + sha + (dir.endsWith('/stage') ? ' (stage)' : '')
  // Write outside the assets directory, in this deployment's temporary folder.
  const output = dir + '.jsonl'
  execFileSync(process.execPath, [...upload, '--message', message], {
    stdio: 'inherit',
    env: { ...process.env, WRANGLER_OUTPUT_FILE_PATH: output },
  })
  const version = uploadedVersion(readFileSync(output, 'utf8'))
  currentRevision()
  execFileSync(
    process.execPath,
    [
      cli,
      'versions',
      'deploy',
      version + '@100%',
      '--yes',
      '--message',
      message,
    ],
    { stdio: 'inherit' },
  )
  if (process.env.GITHUB_STEP_SUMMARY)
    appendFileSync(
      process.env.GITHUB_STEP_SUMMARY,
      message + ' → Worker version ' + version + '\n\n',
    )
}
