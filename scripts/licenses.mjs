import { readFile, readdir, writeFile } from 'node:fs/promises'
const read = (file) => readFile(file, 'utf8')
const texts = [await read('NOTICE'), await read('LICENSE')]
for (const f of (await readdir('licenses')).sort())
  texts.push(f + '\n' + (await read('licenses/' + f)))
const lock = JSON.parse(await read('package-lock.json'))
for (const [folder, pkg] of Object.entries(lock.packages)) {
  if (!folder || pkg.dev || folder.startsWith('node_modules/@types/')) continue
  const files = await readdir(folder).catch(() => [])
  if (!files.length) continue
  texts.push(
    folder.slice('node_modules/'.length) +
      ' ' +
      pkg.version +
      ' · ' +
      pkg.license,
  )
  for (const f of files.filter((x) => /^(license|licence|notice)\b/i.test(x))) {
    texts.push(await read(folder + '/' + f))
  }
}
await writeFile('dist/licenses.txt', texts.join('\n\n') + '\n')
