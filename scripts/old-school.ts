/**
 * public/old-school/index.html: the whole site as one plain page, styled like a
 * personal home page from around 1998. The top nav links to it.
 *
 * Built from the same src/data as every other surface, so it cannot drift from
 * the real site, and written by generate-agent-files.ts alongside the others.
 *
 * No JavaScript and no web fonts. One inline stylesheet, which the CSP's
 * `style-src 'unsafe-inline'` covers; an inline <script> would need a hash that
 * cspInlineScriptHashes only computes for index.html.
 *
 * noindex, and not in sitemap.xml: it repeats the main page, and a search for
 * the name should land there.
 */
import { profile, type EducationEntry, type NowItem, type TechItem } from '../src/data/profile'
import { projects, type Project } from '../src/data/projects'

const esc = (t: string) =>
  t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const link = (href: string, text: string) => `<a href="${esc(href)}">${esc(text)}</a>`
const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')

const github = profile.socials.find((s) => s.label === 'GitHub')?.url
const linkedin = profile.socials.find((s) => s.label === 'LinkedIn')?.url
const mail = `mailto:${profile.email}`

const work = [...profile.work].sort((a, b) => b.order - a.order)
// The Work view lists repos only, public and private, and so does this page.
const repos = projects.filter((p) => p.kind === 'repo')

// The badges a project card carries in the Work view, in the same order.
function badges(p: Project): string[] {
  const out: string[] = []
  if (p.isPrivate) out.push(p.isVerifiable ? 'Live' : 'Private')
  if (p.status) out.push(p.status)
  if (!p.isVerifiable) out.push('Unverifiable')
  if (p.syntheticData) out.push('Synthetic')
  return out
}
const inParens = (labels: string[]) => (labels.length ? ` (${esc(labels.join(', '))})` : '')

function projectLinks(p: Project): string {
  const out: string[] = []
  if (p.repoUrl) out.push(link(p.repoUrl, 'Repo'))
  if (p.liveDemoUrl) out.push(link(p.liveDemoUrl, p.liveDemoLabel ?? 'Live'))
  return out.join(' · ')
}

// The Education card's own labels, so a degree in progress never reads as a
// graduation.
const eduWhen = (e: EducationEntry) =>
  e.status === 'incoming'
    ? `Starting: ${e.startYear}`
    : `Started: ${e.startYear} · ${e.status === 'in-progress' ? 'Expected' : 'Graduated'}: ${e.endYear}`

const nowTitle = (n: NowItem) => (n.url ? link(n.url, n.title) : esc(n.title))
const marks = (t: TechItem) => `${t.hasHeart ? ' &hearts;' : ''}${t.hasTooltip ? ' *' : ''}`

const sections: { id: string; title: string; html: string }[] = [
  {
    id: 'now',
    title: 'Now',
    html: `<dl>
${profile.now.map((n) => `<dt>${nowTitle(n)}${inParens(n.badge ? [n.badge] : [])}</dt>\n<dd>${esc(n.description)}</dd>`).join('\n')}
</dl>`,
  },
  {
    id: 'work',
    title: 'Work Experience',
    html: `<dl>
${work.map((w) => `<dt>${esc(w.title)}, ${esc(w.company)}${inParens(w.status ? [w.status] : [])}</dt>\n<dd><span class="muted">${esc(w.period)}</span><br>${esc(w.description)}</dd>`).join('\n')}
</dl>`,
  },
  {
    id: 'projects',
    title: 'Projects',
    html: `<dl>
${repos.map((p) => `<dt>${esc(p.name)}${inParens(badges(p))}</dt>\n<dd>${esc(p.signal)}<br><span class="muted">${esc((p.tech ?? []).join(', '))}</span><br>${projectLinks(p)}</dd>`).join('\n')}
</dl>`,
  },
  {
    id: 'education',
    title: 'Education',
    html: `<dl>
${profile.education.map((e) => `<dt>${esc(e.institution)}</dt>\n<dd>${esc(e.degree)}, ${esc(e.field)}<br><span class="muted">${esc(eduWhen(e))}</span></dd>`).join('\n')}
</dl>`,
  },
  {
    id: 'skills',
    title: 'Skills',
    html: `<ul class="skills">
${profile.tech.map((t) => `<li>${esc(t.name)} <span class="muted">(${esc(t.description)})</span>${marks(t)}${t.certification ? `, ${esc(t.certification)}` : ''}</li>`).join('\n')}
</ul>
<p class="muted"><small>&hearts; Favourite · * Used in this portfolio</small></p>`,
  },
  {
    id: 'not-yet',
    title: 'Not Yet',
    html: `<dl>
${profile.growth.map((g) => `<dt>${esc(g.area)}${g.brokenHeart ? ' &#x1F494;' : ''}</dt>\n<dd>${esc(g.note)}</dd>`).join('\n')}
</dl>`,
  },
  {
    id: 'links',
    title: 'Links',
    html: `<ul>
<li>Email: ${link(mail, profile.email)}</li>
${github ? `<li>GitHub: ${link(github, bare(github))}</li>\n` : ''}${linkedin ? `<li>LinkedIn: ${link(linkedin, bare(linkedin))}</li>\n` : ''}<li>Connect your AI to this site: <code>${esc(profile.mcp.url)}</code></li>
<li>Plain files: ${link('/resume.json', 'resume.json')}, ${link('/llms.txt', 'llms.txt')}, ${link('/SKILL.md', 'SKILL.md')}</li>
</ul>`,
  },
]

const contacts = [
  link(mail, 'Email'),
  github && link(github, 'GitHub'),
  linkedin && link(linkedin, 'LinkedIn'),
]
  .filter(Boolean)
  .join(' · ')

// A tiled starfield drawn with gradients, so the page needs no image for it.
const stars = [
  '1px 1px at 20px 30px,#fff',
  '1px 1px at 140px 70px,#fff',
  '1.5px 1.5px at 60px 150px,#ffd',
  '1px 1px at 170px 20px,#aaf',
  '1px 1px at 95px 110px,#fff',
  '2px 2px at 175px 175px,#fff',
]
  .map((s) => `radial-gradient(${s},transparent)`)
  .join(',')

// The picture at the foot of the page, public/old-school/sisyphus.png. Pixel art
// made with ChatGPT's image generator from a written prompt, then put back on its
// real 353x238 pixel grid and limited to seven colours. Its sky is the page's own
// #000a33 and its edges dissolve into it, so it shows no frame. Drawn at 1.5x with
// image-rendering: pixelated so the pixels stay square instead of blurring.
const sisyphus = { src: '/old-school/sisyphus.png', width: 530, height: 357 }

const css = `
:root{color-scheme:dark}
body{margin:0;padding:0 0 2.5em;color:#eee;font:17px/1.55 "Times New Roman",Times,serif;background-color:#000a33;background-image:${stars};background-size:200px 200px}
a{color:#6cf}a:visited{color:#c9f}
.wrap{max-width:780px;margin:0 auto;padding:0 16px}
.top{text-align:right;font-size:.85em;margin:.9em 0 0}
h1{font:bold 2.3em/1.2 Arial,Helvetica,sans-serif;color:#fc3;text-align:center;margin:.4em 0 .7em}
h2{font:bold 1.35em Arial,Helvetica,sans-serif;color:#fc3;text-align:center;margin:0 0 .5em}
hr{margin:2.2em 0}
.intro td{vertical-align:top;padding:6px 10px}
.me{border:5px ridge #c0c0c0}
dt{font-weight:bold;margin-top:.8em}
dd{margin:0 0 0 1.5em}
.muted{color:#9aa6c8}
ul.skills{columns:2;column-gap:2em}
.foot{text-align:center;font-size:.85em;color:#9aa6c8}
.sisyphus{margin:2.5em 0 0;text-align:center}
.sisyphus img{max-width:100%;height:auto;image-rendering:pixelated}
@media (max-width:560px){ul.skills{columns:1}.intro td{display:block}}
`

export function renderOldSchool(generatedNote: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${esc(profile.name)}</title>
<!-- ${generatedNote} -->
<style>${css}</style>
</head>
<body>
<div class="wrap">
<p class="top"><a href="/">Modern version</a></p>
<h1>${esc(profile.name)}</h1>
<table class="intro"><tr>
<td><img class="me" src="${esc(profile.photo)}" width="150" height="150" alt="${esc(profile.name)}"></td>
<td>
<p>${esc(profile.role)}${profile.location ? `<br>${esc(profile.location)}` : ''}</p>
<p>${esc(profile.tagline)}</p>
<p>${contacts}</p>
</td>
</tr></table>
${sections.map((s) => `<hr>\n<h2 id="${s.id}">${s.title}</h2>\n${s.html}`).join('\n')}
<hr>
<p class="foot">${esc(profile.name)}. ${link('/privacy/', 'Privacy')} · Source code available on ${link(profile.sourceRepoUrl, 'GitHub')} · <a href="/">Modern version</a></p>
<p class="sisyphus"><img src="${sisyphus.src}" width="${sisyphus.width}" height="${sisyphus.height}" alt="" loading="lazy" decoding="async"></p>
</div>
</body>
</html>
`
}
