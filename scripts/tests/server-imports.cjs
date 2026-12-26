/**
 * Finds imports in the built server that Node cannot resolve. package.json maps
 * '#server/x/*' to './dist/…/*.js', so import('#server/x/y.js') looks for
 * y.js.js and fails, but only when that line runs. TypeScript does not notice.
 *
 *   yarn server:build && node scripts/tests/server-imports.cjs
 *
 * Exits 1 if any import is broken.
 */
const fs = require('fs')
const path = require('path')
const root = path.join(__dirname, '../..')
const map = Object.entries(require(path.join(root, 'package.json')).imports)
  .sort((a, b) => b[0].length - a[0].length) // longest key wins, as in Node
const resolve = (spec) => {
  for (const [key, target] of map) {
    if (key === spec) return target
    if (key.endsWith('*') && spec.startsWith(key.slice(0, -1))) return target.replace('*', spec.slice(key.length - 1))
  }
}
let broken = 0
const walk = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, e.name)
    if (e.isDirectory()) { walk(file); continue }
    if (!file.endsWith('.js')) continue
    const counts = {}
    for (const [, spec] of fs.readFileSync(file, 'utf8').matchAll(/(?:from\s+|import\()['"](#[^'"]+)['"]/g)) {
      const target = resolve(spec)
      if (!target || !fs.existsSync(path.join(root, target))) counts[spec] = (counts[spec] || 0) + 1
    }
    for (const [spec, n] of Object.entries(counts)) { broken += n; console.log(`BROKEN  ${path.relative(root, file)}  ${spec}  x${n}`) }
  }
}
walk(path.join(root, 'dist/server'))
console.log(`${broken} broken imports`)
process.exit(broken ? 1 : 0)
