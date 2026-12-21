// Public-release gate for the built site (dist). It does not change anything: it lists every condition that still
// blocks publishing to the public www.wovo.love root and exits 1 while any remains. `npm test` keeps checking the
// private-review build; this gate must pass only after counsel-approved text and owner release approval.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const dir = process.argv[2] ?? 'dist'
const pages = ['', 'safety', 'support', 'privacy', 'terms', 'community-guidelines', 'account-deletion', 'availability']
const html = Object.fromEntries(pages.map((p) => [p || 'home', readFileSync(join(dir, p, 'index.html'), 'utf8')]))
const blockers = []
const gate = (ok, what) => { if (!ok) blockers.push(what) }

for (const [p, t] of Object.entries(html)) {
  gate(!/Draft for company and counsel review/.test(t), `${p}: policy text is still a draft (counsel/company approval)`)
  gate(!/Private review preview/.test(t), `${p}: private-review banner still present`)
  gate(!/content="noindex/.test(t), `${p}: page is noindex`)
  gate(!/bellagioplaza/.test(t), `${p}: legacy prototype inbox`)
  for (const m of t.matchAll(/mailto:([^?"]+)/g)) gate(/@wovo\.love$/.test(m[1]), `${p}: contact ${m[1]} is not a company wovo.love inbox`)
  gate(!/Dedicated monitoring and verification of the support, safety and privacy channels are pending/.test(t), `${p}: mailbox monitoring not yet accepted`)
  gate(!/(apps\.apple\.com|play\.google\.com)/.test(t) || /data-store-verified="true"/.test(t), `${p}: store link present without verified availability`)
}
const robots = readFileSync(join(dir, 'robots.txt'), 'utf8')
gate(!/Disallow:\s*\/\s*$/m.test(robots), 'robots.txt disallows all crawling')
gate(existsSync(join(dir, 'sitemap.xml')), 'no sitemap.xml')
const headers = readFileSync(join(dir, '.htaccess'), 'utf8')
gate(!/X-Robots-Tag.*noindex/i.test(headers), '.htaccess sends X-Robots-Tag noindex')
gate(/Content-Security-Policy/.test(headers) && /Strict-Transport-Security/.test(headers) && /nosniff/.test(headers), '.htaccess missing CSP / HSTS / nosniff')
const files = []
const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : files.push(p) } }
walk(dir)
gate(!files.some((f) => /\.(map|env)$|\.git/.test(f)), 'source maps, env or git files in dist')

if (blockers.length) {
  const unique = [...new Set(blockers.map((b) => b.replace(/^[a-z-]+: /, '')))]
  console.log(`PUBLIC RELEASE BLOCKED — ${unique.length} condition(s):`)
  for (const b of unique) console.log(' - ' + b + ' [' + blockers.filter((x) => x.endsWith(b)).map((x) => x.split(':')[0]).filter((x) => x !== b).join(', ') + ']')
  process.exit(1)
}
console.log('PUBLIC RELEASE GATE PASS — publish only with explicit owner authorization and a verified host backup.')
