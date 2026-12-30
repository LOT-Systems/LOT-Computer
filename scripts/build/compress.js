/**
 * Writes .br and .gz copies of the built .js / .css files, served by
 * @fastify/static (preCompressed). Runs as the last step of each client build.
 *
 *   node scripts/build/compress.js dist/client/js
 */
import { readdir, readFile, writeFile, rm } from 'fs/promises'
import path from 'path'
import { promisify } from 'util'
import { brotliCompress, gzip } from 'zlib'

const dir = process.argv[2]
const names = await readdir(dir)

// Copies of files from an earlier build must not outlive their source
await Promise.all(names.filter((n) => /\.(js|css)\.(br|gz)$/.test(n)).map((n) => rm(path.join(dir, n))))

let before = 0
let after = 0
await Promise.all(
  names.filter((n) => /\.(js|css)$/.test(n)).map(async (n) => {
    const file = path.join(dir, n)
    const source = await readFile(file)
    const [br, gz] = await Promise.all([promisify(brotliCompress)(source), promisify(gzip)(source, { level: 9 })])
    await Promise.all([writeFile(`${file}.br`, br), writeFile(`${file}.gz`, gz)])
    before += source.length
    after += br.length
  })
)
console.log(`Compressed ${dir}: ${Math.round(before / 1024)} KB to ${Math.round(after / 1024)} KB (brotli)`)
