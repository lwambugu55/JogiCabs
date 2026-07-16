// Next.js's `output: 'standalone'` build doesn't copy static assets into
// .next/standalone on its own -- this fills that gap so `npm run build`
// produces a directory that's immediately runnable via
// `node .next/standalone/server.js` (what Passenger/cPanel needs).
import { cpSync, existsSync, rmSync, mkdirSync, mkdtempSync, readdirSync, lstatSync, realpathSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import { tmpdir } from 'os'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const standalone = join(root, '.next', 'standalone')

if (!existsSync(standalone)) {
  console.error('.next/standalone not found -- did next.config.ts set output: "standalone"?')
  process.exit(1)
}

if (existsSync(join(root, 'public'))) {
  cpSync(join(root, 'public'), join(standalone, 'public'), { recursive: true })
}
cpSync(join(root, '.next', 'static'), join(standalone, '.next', 'static'), { recursive: true })

// Turbopack externalizes native/runtime-heavy packages (pg, @prisma/client)
// under content-hashed aliases (e.g. "pg-587764f78a6c7a9c") instead of
// bundling them, and stores those hashed packages in .next/node_modules --
// a separate location from the regular node_modules that standalone's own
// tracer does NOT copy. Route handlers `require()` these hashed names at
// runtime and crash with ERR_MODULE_NOT_FOUND if they're missing. This only
// went unnoticed in local testing because Node's module resolution walked
// up from .next/standalone and found the real .next/node_modules sitting
// right above it in the full project tree -- a fallback that doesn't exist
// once .next/standalone is deployed in isolation elsewhere (e.g. Truehost).
//
// These hashed entries are themselves symlinks pointing at absolute paths
// on THIS machine, so copying them as symlinks would produce broken links
// once uploaded elsewhere -- they need dereferencing (real target content
// copied, not the link). Resolve each symlink's real target ourselves and
// copy from there into a scratch dir first.
function copyResolved(src, dest) {
  mkdirSync(dest, { recursive: true })
  for (const entry of readdirSync(src)) {
    const srcPath = join(src, entry)
    const destPath = join(dest, entry)
    const stat = lstatSync(srcPath)
    if (stat.isSymbolicLink()) {
      cpSync(realpathSync(srcPath), destPath, { recursive: true })
    } else if (stat.isDirectory()) {
      copyResolved(srcPath, destPath)
    } else {
      cpSync(srcPath, destPath)
    }
  }
}

const nextNodeModules = join(root, '.next', 'node_modules')
if (existsSync(nextNodeModules)) {
  const dest = join(standalone, '.next', 'node_modules')
  // `next build` itself already creates .next/standalone/.next/node_modules
  // with these same hashed entries AS SYMLINKS (confirmed: they exist right
  // after `next build`, before this script even runs). cpSync's recursive
  // copy silently leaves an existing destination entry in place rather than
  // overwriting it with source content of a different type (symlink vs real
  // dir) -- so without clearing it first, the broken symlink survives every
  // subsequent copy attempt untouched. Clear it, then copy the fully
  // resolved (dereferenced) content in from a scratch dir.
  rmSync(dest, { recursive: true, force: true })
  const scratch = mkdtempSync(join(tmpdir(), 'next-node-modules-'))
  copyResolved(nextNodeModules, scratch)
  cpSync(scratch, dest, { recursive: true })
  rmSync(scratch, { recursive: true, force: true })
  console.log('Copied .next/node_modules (Turbopack externalized packages) into .next/standalone/.next')
}

// This is an API-only backend -- no <Image> usage anywhere -- but Next's
// file tracer bundles `sharp` (next/image's optional optimizer) into the
// standalone output regardless (its outputFileTracingExcludes config option
// doesn't reliably exclude it). Sharp ships OS-specific native binaries, so
// a Windows-built standalone folder would carry a Windows-only .node binary
// that crashes on the Linux host it gets deployed to. Since nothing here
// ever imports it, just delete it outright rather than fight the tracer.
for (const pkg of ['sharp', '@img']) {
  const dir = join(standalone, 'node_modules', pkg)
  if (existsSync(dir)) {
    rmSync(dir, { recursive: true, force: true })
    console.log(`Removed unused ${pkg} from .next/standalone/node_modules (platform-specific binary, not needed)`)
  }
}

console.log('Copied public/ and .next/static into .next/standalone')
