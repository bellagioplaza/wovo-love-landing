// Vercel packaging (Build Output API v3). One build command for every environment, fail-closed:
//   • preview / development deployments → the private-review build (noindex, preview banner, no-store);
//   • production → the PUBLIC build, which refuses while draft policy text or the pending-mailbox notice remains, so a
//     production deployment fails and the previous production deployment stays live;
//   • headers come from the build's own _headers (same CSP/HSTS/nosniff as the Hostinger .htaccess);
//   • wovo.love → https://www.wovo.love (308), /privacy → /privacy/ (canonical trailing slash), unknown paths → 404.
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'

const production = process.env.VERCEL_ENV === 'production'
execFileSync(process.execPath, ['scripts/build.mjs', ...(production ? ['--public'] : [])], { stdio: 'inherit' })
const dir = production ? 'dist-public' : 'dist'
if (production) execFileSync(process.execPath, ['scripts/release-gate.mjs', dir], { stdio: 'inherit' })
const lines = readFileSync(dir + '/_headers', 'utf8').split(/\r?\n/).filter((l) => l.startsWith('  '))
const headers = Object.fromEntries(lines.map((l) => { const i = l.indexOf(':'); return [l.slice(0, i).trim(), l.slice(i + 1).trim()] }))
if (!/^default-src 'none'/.test(headers['Content-Security-Policy'] ?? '') || !headers['Strict-Transport-Security']) {
  console.error('vercel-output: security headers missing'); process.exit(1)
}
const pages = ['safety', 'support', 'privacy', 'terms', 'community-guidelines', 'account-deletion', 'availability']
for (const p of pages) if (!existsSync(`${dir}/${p}/index.html`)) { console.error('vercel-output: missing page ' + p); process.exit(1) }

const out = '.vercel/output'
rmSync(out, { recursive: true, force: true })
mkdirSync(out + '/static', { recursive: true })
cpSync(dir, out + '/static', { recursive: true, filter: (p) => !/[\\/](_headers|\.htaccess)$/.test(p) })
writeFileSync(out + '/config.json', JSON.stringify({
  version: 3,
  routes: [
    { src: '/(.*)', has: [{ type: 'host', value: 'wovo.love' }], status: 308, headers: { Location: 'https://www.wovo.love/$1' } },
    { src: '/(.*)', headers, continue: true },
    { src: `/(${pages.join('|')})`, status: 308, headers: { Location: '/$1/' } },
    { handle: 'filesystem' },
    { src: '/.*', status: 404, dest: '/404.html' },
  ],
}, null, 1))
writeFileSync(out + '/static/404.html', '<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><title>Page not found · WOVO Love</title><link rel="stylesheet" href="/styles.css"><main id="main"><section class="page-intro"><div class="wrap narrow"><h1>Page not found</h1><p><a href="/">Return to WOVO Love</a></p></div></section></main>\n')
console.log(`vercel-output: ${production ? 'PUBLIC' : 'private-review'} build packaged in ${out}`)
