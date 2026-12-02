import { rmSync } from 'node:fs'

rmSync('./dist', { recursive: true, force: true })

const pkg = await Bun.file('./package.json').json()
const entrypoints = Object.values(pkg.exports)
  .map((val) => (typeof val === 'string' ? val : val?.default))
  .filter((p): p is string => typeof p === 'string' && /\.(ts|tsx)$/.test(p))

const uniqueEntries = [...new Set(entrypoints)]

const buildResult = await Bun.build({
  entrypoints: uniqueEntries,
  root: './src',
  outdir: './dist',
  format: 'esm',
  splitting: true,
  sourcemap: 'external',
  packages: 'external',
})

if (!buildResult.success) {
  for (const log of buildResult.logs) {
    console.error(log)
  }
  process.exit(1)
}

const tsc = Bun.spawnSync(['bun', 'x', 'tsc', '-p', 'tsconfig.build.json'], {
  stdout: 'inherit',
  stderr: 'inherit',
})

console.log(`Built ${uniqueEntries.length} entrypoints into ./dist (tsc exit=${tsc.exitCode})`)
