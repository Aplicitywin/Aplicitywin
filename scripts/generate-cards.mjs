#!/usr/bin/env node
/**
 * 生成 GitHub Profile README 的数据卡片（亮 / 暗两套 SVG）。
 *
 * 输出（assets/）：
 *   stats-light.svg / stats-dark.svg        GitHub 数据总览
 *   langs-light.svg / langs-dark.svg        自有仓库语言分布
 *   activity-light.svg / activity-dark.svg  近 53 周贡献活动 + 连续贡献
 *
 * 只依赖 Node 18+ 内置 fetch，无第三方包。
 * 环境变量：GITHUB_TOKEN（必填，Actions 里用 secrets.GITHUB_TOKEN 即可）
 *           GITHUB_LOGIN（可选，默认 Aplicitywin）
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const LOGIN = process.env.GITHUB_LOGIN || 'Aplicitywin'
const TOKEN = process.env.GITHUB_TOKEN
const OUT_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'assets')

if (!TOKEN) {
  console.error('缺少 GITHUB_TOKEN 环境变量')
  process.exit(1)
}

/* ------------------------------------------------------------------ */
/* 主题：与个人站 193853.xyz 的暖纸编辑式配色一致（亮 / 暗）              */
/* ------------------------------------------------------------------ */

const THEMES = {
  light: {
    card: '#FEFCF7',
    cardEdge: '#E6DDD0',
    fg: '#1F1C1A',
    body: '#3B3531',
    muted: '#706963',
    faint: '#9A9086',
    track: '#EFE7DA',
    primary: '#B23A24',
    barStops: ['#B23A24', '#C0543C', '#CC7059', '#D68D78', '#E0AA98', '#E9C7BA'],
    shadow: 'rgba(31, 28, 26, 0.06)',
  },
  dark: {
    card: '#1E1A16',
    cardEdge: '#302923',
    fg: '#EAE2D6',
    body: '#D3C8BA',
    muted: '#B0A39A',
    faint: '#7D736A',
    track: '#2A241F',
    primary: '#D58A5B',
    barStops: ['#D58A5B', '#C57C51', '#B26E47', '#9C603F', '#855237', '#6E442F'],
    shadow: 'rgba(0, 0, 0, 0.35)',
  },
}

const FONT = {
  serif: "'Noto Serif SC', 'Source Han Serif SC', 'Songti SC', STSong, SimSun, Georgia, serif",
  sans: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif",
  mono: "'JetBrains Mono', 'SFMono-Regular', Menlo, Consolas, monospace",
  display: "Georgia, 'Times New Roman', 'Noto Serif SC', 'Songti SC', serif",
}

/* ------------------------------------------------------------------ */
/* 数据获取                                                             */
/* ------------------------------------------------------------------ */

const QUERY = `
query ($login: String!, $merged: String!, $review: String!) {
  user(login: $login) {
    login
    createdAt
    followers { totalCount }
    repositories(privacy: PUBLIC, ownerAffiliations: OWNER, isFork: false, first: 100, orderBy: { field: PUSHED_AT, direction: DESC }) {
      totalCount
      nodes {
        name
        stargazerCount
        forkCount
        languages(first: 12, orderBy: { field: SIZE, direction: DESC }) {
          edges { size node { name } }
        }
      }
    }
    contributionsCollection {
      totalCommitContributions
      totalPullRequestContributions
      totalRepositoriesWithContributedCommits
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount } }
      }
    }
  }
  merged: search(query: $merged, type: ISSUE, first: 50) {
    issueCount
    nodes { ... on PullRequest { repository { nameWithOwner } } }
  }
  review: search(query: $review, type: ISSUE, first: 1) {
    issueCount
  }
}
`

async function gh(path, { method = 'GET', body } = {}) {
  const res = await fetch(`https://api.github.com${path}`, {
    method,
    headers: {
      Authorization: `bearer ${TOKEN}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': `${LOGIN}-profile-cards`,
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`GitHub API ${res.status} ${path}: ${text.slice(0, 300)}`)
  }
  return res.json()
}

async function collect() {
  const mergedQuery = `is:pr author:${LOGIN} is:merged -user:${LOGIN} -repo:firstcontributions/first-contributions`
  const reviewQuery = `is:pr author:${LOGIN} is:open -user:${LOGIN}`

  const json = await gh('/graphql', {
    method: 'POST',
    body: {
      query: QUERY,
      variables: { login: LOGIN, merged: mergedQuery, review: reviewQuery },
    },
  })
  if (json.errors?.length) {
    throw new Error(`GraphQL error: ${JSON.stringify(json.errors).slice(0, 500)}`)
  }
  const { user, merged, review } = json.data

  const repos = user.repositories.nodes
  const totalStars = repos.reduce((sum, r) => sum + r.stargazerCount, 0)
  const totalForks = repos.reduce((sum, r) => sum + r.forkCount, 0)

  const langBytes = new Map()
  for (const repo of repos) {
    for (const edge of repo.languages.edges) {
      langBytes.set(edge.node.name, (langBytes.get(edge.node.name) || 0) + edge.size)
    }
  }
  const langTotal = [...langBytes.values()].reduce((a, b) => a + b, 0) || 1
  const languages = [...langBytes.entries()]
    .map(([name, bytes]) => ({ name, bytes, pct: (bytes / langTotal) * 100 }))
    .sort((a, b) => b.bytes - a.bytes)

  const days = user.contributionsCollection.contributionCalendar.weeks
    .flatMap((w) => w.contributionDays)
    .sort((a, b) => (a.date < b.date ? -1 : 1))

  // 连续贡献：今天还没提交时，从昨天开始往前数
  let current = 0
  let cursor = days.length - 1
  if (cursor >= 0 && days[cursor].contributionCount === 0) cursor -= 1
  while (cursor >= 0 && days[cursor].contributionCount > 0) {
    current += 1
    cursor -= 1
  }
  let longest = 0
  let run = 0
  for (const d of days) {
    if (d.contributionCount > 0) {
      run += 1
      longest = Math.max(longest, run)
    } else {
      run = 0
    }
  }
  const activeDays = days.filter((d) => d.contributionCount > 0).length

  const upstreamRepos = new Set(
    merged.nodes.map((n) => n.repository?.nameWithOwner).filter(Boolean),
  )

  const sinceYear = new Date(user.createdAt).getFullYear()

  return {
    login: user.login,
    sinceYear,
    followers: user.followers.totalCount,
    publicRepos: user.repositories.totalCount,
    totalStars,
    totalForks,
    languages,
    langTotal,
    contributions: user.contributionsCollection.contributionCalendar.totalContributions,
    commits: user.contributionsCollection.totalCommitContributions,
    pullRequests: user.contributionsCollection.totalPullRequestContributions,
    reposContributed: user.contributionsCollection.totalRepositoriesWithContributedCommits,
    weeks: user.contributionsCollection.contributionCalendar.weeks,
    days,
    currentStreak: current,
    longestStreak: longest,
    activeDays,
    upstreamMerged: merged.issueCount,
    upstreamRepos: upstreamRepos.size,
    inReview: review.issueCount,
  }
}

/* ------------------------------------------------------------------ */
/* SVG 工具                                                             */
/* ------------------------------------------------------------------ */

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const fmt = (n) => Math.round(n).toLocaleString('en-US')

const svgOpen = (w, h, t) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" fill="none">` +
  `<defs>` +
  `<linearGradient id="edge" x1="0" y1="0" x2="1" y2="0">` +
  `<stop offset="0" stop-color="${t.primary}" stop-opacity="0.75"/>` +
  `<stop offset="0.55" stop-color="${t.primary}" stop-opacity="0.18"/>` +
  `<stop offset="1" stop-color="${t.primary}" stop-opacity="0"/>` +
  `</linearGradient>` +
  `<filter id="soft" x="-10%" y="-10%" width="120%" height="130%">` +
  `<feDropShadow dx="0" dy="1" stdDeviation="1.2" flood-color="${t.shadow}"/>` +
  `</filter>` +
  `</defs>`

function cardShell(w, h, t) {
  return (
    `<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="14" fill="${t.card}" stroke="${t.cardEdge}"/>` +
    `<rect x="18" y="0" width="${w - 36}" height="1.6" fill="url(#edge)"/>`
  )
}

function kicker(xLeft, xRight, y, label, t, right) {
  const left =
    `<text x="${xLeft}" y="${y}" font-family="${FONT.mono}" font-size="9.5" font-weight="600" letter-spacing="1.9" fill="${t.primary}">${esc(label)}</text>`
  const r = right
    ? `<text x="${xRight}" y="${y}" text-anchor="end" font-family="${FONT.mono}" font-size="9" letter-spacing="0.6" fill="${t.faint}">${esc(right)}</text>`
    : ''
  return left + r
}

/* ------------------------------------------------------------------ */
/* 卡片 01 · GitHub 数据总览                                            */
/* ------------------------------------------------------------------ */

function statsCard(t, d) {
  const W = 440
  const H = 246
  const x0 = 24
  const x1 = W - 24
  const inner = x1 - x0
  const col = inner / 3

  const hero = fmt(d.contributions)
  const heroW = hero.length * 26

  const metrics = [
    { label: 'STARS', value: fmt(d.totalStars) },
    { label: 'COMMITS · 1Y', value: fmt(d.commits) },
    { label: 'PULL REQUESTS · 1Y', value: fmt(d.pullRequests) },
    { label: 'REPOS CONTRIBUTED', value: fmt(d.reposContributed) },
    { label: 'UPSTREAM MERGED', value: fmt(d.upstreamMerged) },
    { label: 'PUBLIC REPOS', value: fmt(d.publicRepos) },
  ]

  let out = svgOpen(W, H, t) + cardShell(W, H, t)
  out += kicker(x0, x1, 31, 'GITHUB STATS', t, `since ${d.sinceYear}`)
  out += `<line x1="${x0}" y1="44" x2="${x1}" y2="44" stroke="${t.cardEdge}" stroke-width="1"/>`

  // Hero：近一年贡献总数
  out += `<text x="${x0}" y="92" font-family="${FONT.serif}" font-size="46" font-weight="600" fill="${t.fg}">${esc(hero)}</text>`
  out += `<text x="${x0 + heroW + 14}" y="72" font-family="${FONT.mono}" font-size="9" letter-spacing="1.6" fill="${t.faint}">CONTRIBUTIONS</text>`
  out += `<text x="${x0 + heroW + 14}" y="90" font-family="${FONT.sans}" font-size="13" fill="${t.body}">次贡献 · 近一年</text>`
  out += `<text x="${x0 + heroW + 14}" y="107" font-family="${FONT.mono}" font-size="9" letter-spacing="0.4" fill="${t.muted}">${esc(d.reposContributed)} 个仓库 · ${esc(fmt(d.commits))} 次提交 · ${esc(fmt(d.pullRequests))} 个 PR</text>`

  out += `<line x1="${x0}" y1="124" x2="${x1}" y2="124" stroke="${t.cardEdge}" stroke-width="1"/>`

  metrics.forEach((m, i) => {
    const cx = x0 + col * (i % 3)
    const rowY = i < 3 ? 0 : 62
    out += `<text x="${cx}" y="${146 + rowY}" font-family="${FONT.mono}" font-size="8.5" letter-spacing="1.5" fill="${t.faint}">${esc(m.label)}</text>`
    out += `<text x="${cx}" y="${175 + rowY}" font-family="${FONT.serif}" font-size="25" font-weight="600" fill="${t.fg}">${esc(m.value)}</text>`
  })

  return out + '</svg>'
}

/* ------------------------------------------------------------------ */
/* 卡片 02 · 语言分布                                                   */
/* ------------------------------------------------------------------ */

function langsCard(t, d) {
  const W = 440
  const H = 246
  const x0 = 24
  const x1 = W - 24
  const inner = x1 - x0

  const top = d.languages.slice(0, 5)
  const restPct = 100 - top.reduce((s, l) => s + l.pct, 0)
  const rows = top.map((l) => ({ name: l.name, pct: l.pct }))
  if (restPct > 0.05) rows.push({ name: '其他', pct: restPct })

  const maxPct = rows[0].pct
  const display = {
    TypeScript: 'TypeScript',
    JavaScript: 'JavaScript',
    Python: 'Python',
    Java: 'Java',
    Vue: 'Vue',
    CSS: 'CSS',
    HTML: 'HTML',
    Shell: 'Shell',
    PowerShell: 'PowerShell',
  }

  let out = svgOpen(W, H, t) + cardShell(W, H, t)
  out += kicker(x0, x1, 31, 'TOP LANGUAGES', t, `自有仓库 · ${d.publicRepos} 个`)
  out += `<line x1="${x0}" y1="44" x2="${x1}" y2="44" stroke="${t.cardEdge}" stroke-width="1"/>`

  rows.forEach((row, i) => {
    const y = 70 + i * 30
    const barW = Math.max(6, (row.pct / maxPct) * inner)
    out += `<text x="${x0}" y="${y}" font-family="${FONT.mono}" font-size="11.5" font-weight="500" fill="${t.fg}">${esc(display[row.name] || row.name)}</text>`
    out += `<text x="${x1}" y="${y}" text-anchor="end" font-family="${FONT.mono}" font-size="10.5" fill="${t.muted}">${row.pct.toFixed(1)}%</text>`
    out += `<rect x="${x0}" y="${y + 7}" width="${inner}" height="4" rx="2" fill="${t.track}"/>`
    out += `<rect x="${x0}" y="${y + 7}" width="${barW.toFixed(1)}" height="4" rx="2" fill="${t.barStops[Math.min(i, t.barStops.length - 1)]}"/>`
  })

  return out + '</svg>'
}

/* ------------------------------------------------------------------ */
/* 卡片 03 · 贡献活动                                                   */
/* ------------------------------------------------------------------ */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function activityCard(t, d) {
  const W = 880
  const H = 246
  const x0 = 24
  const chartRight = 648
  const baseY = 198
  const topY = 70
  const maxH = baseY - topY

  const weeks = d.weeks.map((w) => ({
    start: w.contributionDays[0]?.date,
    total: w.contributionDays.reduce((s, day) => s + day.contributionCount, 0),
  }))
  const maxWeek = Math.max(1, ...weeks.map((w) => w.total))
  const slot = (chartRight - x0) / weeks.length
  const barW = Math.max(5, slot - 4.4)

  const firstDate = new Date(d.days[0].date + 'T00:00:00Z')
  const lastDate = new Date(d.days[d.days.length - 1].date + 'T00:00:00Z')
  const range = `${firstDate.getUTCFullYear()}.${String(firstDate.getUTCMonth() + 1).padStart(2, '0')} — ${lastDate.getUTCFullYear()}.${String(lastDate.getUTCMonth() + 1).padStart(2, '0')}`

  let out = svgOpen(W, H, t)
  out +=
    `<defs><linearGradient id="bar" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="${t.primary}" stop-opacity="0.95"/>` +
    `<stop offset="1" stop-color="${t.primary}" stop-opacity="0.38"/>` +
    `</linearGradient></defs>`
  out += cardShell(W, H, t)
  out += kicker(x0, W - 24, 31, 'CONTRIBUTION ACTIVITY', t, range)
  out += `<line x1="${x0}" y1="44" x2="${W - 24}" y2="44" stroke="${t.cardEdge}" stroke-width="1"/>`

  // 柱状图：每周一根
  let lastLabelX = -999
  weeks.forEach((w, i) => {
    const x = x0 + i * slot + (slot - barW) / 2
    const h = w.total === 0 ? 2 : Math.max(3, (w.total / maxWeek) * maxH)
    const y = baseY - h
    out += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="1.6" fill="${w.total === 0 ? t.track : 'url(#bar)'}"/>`

    // 月份标签：跨月且与上一个标签保持间距
    const month = new Date(w.start + 'T00:00:00Z').getUTCMonth()
    const prevMonth = i > 0 ? new Date(weeks[i - 1].start + 'T00:00:00Z').getUTCMonth() : -1
    if (month !== prevMonth && x - lastLabelX >= 42) {
      out += `<text x="${(x + barW / 2).toFixed(1)}" y="${baseY + 20}" text-anchor="middle" font-family="${FONT.mono}" font-size="9" fill="${t.faint}">${MONTHS[month]}</text>`
      lastLabelX = x
    }
  })
  out += `<line x1="${x0}" y1="${baseY + 1}" x2="${chartRight}" y2="${baseY + 1}" stroke="${t.cardEdge}" stroke-width="1"/>`

  // 右侧：连续贡献摘要
  const sx = 676
  out += `<line x1="${sx - 16}" y1="62" x2="${sx - 16}" y2="${H - 24}" stroke="${t.cardEdge}" stroke-width="1"/>`

  const blocks = [
    { label: '当前连续', value: d.currentStreak, unit: '天' },
    { label: '最长连续', value: d.longestStreak, unit: '天' },
    { label: '活跃天数', value: d.activeDays, unit: '天' },
  ]
  blocks.forEach((b, i) => {
    const y = 86 + i * 56
    out += `<text x="${sx}" y="${y}" font-family="${FONT.mono}" font-size="9" letter-spacing="1.4" fill="${t.faint}">${esc(b.label)}</text>`
    out += `<text x="${sx}" y="${y + 28}" font-family="${FONT.serif}" font-size="26" font-weight="600" fill="${t.fg}">${esc(fmt(b.value))}<tspan font-family="${FONT.sans}" font-size="12" font-weight="400" fill="${t.muted}" dx="4">${b.unit}</tspan></text>`
  })

  return out + '</svg>'
}

/* ------------------------------------------------------------------ */
/* 横幅 · 编辑式页眉                                                    */
/* ------------------------------------------------------------------ */

function banner(t) {
  const W = 1280
  const H = 300
  let out =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" fill="none">` +
    `<defs>` +
    `<pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">` +
    `<path d="M48 0H0V48" stroke="${t.cardEdge}" stroke-width="1"/>` +
    `</pattern>` +
    `<radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">` +
    `<stop offset="0" stop-color="${t.primary}" stop-opacity="0.10"/>` +
    `<stop offset="1" stop-color="${t.primary}" stop-opacity="0"/>` +
    `</radialGradient>` +
    `<linearGradient id="rule" x1="0" y1="0" x2="1" y2="0">` +
    `<stop offset="0" stop-color="${t.primary}" stop-opacity="0.85"/>` +
    `<stop offset="1" stop-color="${t.primary}" stop-opacity="0"/>` +
    `</linearGradient>` +
    `</defs>`

  out += `<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="16" fill="${t.card}" stroke="${t.cardEdge}"/>`
  out += `<rect x="16" y="16" width="${W - 32}" height="${H - 32}" rx="8" fill="url(#grid)" opacity="0.45"/>`
  out += `<ellipse cx="360" cy="150" rx="420" ry="200" fill="url(#glow)"/>`
  out += `<rect x="64" y="0" width="${W - 128}" height="1.6" fill="url(#rule)"/>`

  // 左：编号 / 品牌名 / 身份 / 主张 / 坐标
  out += `<text x="64" y="62" font-family="${FONT.mono}" font-size="12" font-weight="600" letter-spacing="3.4" fill="${t.primary}">PROFILE · No.00</text>`
  out += `<line x1="64" y1="73" x2="212" y2="73" stroke="${t.primary}" stroke-width="2"/>`
  out += `<text x="60" y="162" font-family="${FONT.display}" font-size="100" font-weight="600" letter-spacing="1" fill="${t.fg}">Aplicity<tspan fill="${t.primary}">.</tspan></text>`
  out += `<text x="66" y="204" font-family="${FONT.mono}" font-size="14" letter-spacing="4.6" fill="${t.muted}">BACKEND ENGINEER <tspan fill="${t.primary}">·</tspan> AI DIRECTION</text>`
  out += `<text x="66" y="246" font-family="${FONT.serif}" font-size="22" letter-spacing="1" fill="${t.body}">把系统写到能被审计，把结论写到能被复现</text>`
  out += `<text x="66" y="276" font-family="${FONT.mono}" font-size="12" letter-spacing="1.6" fill="${t.faint}">2026 届 · 后端开发（AI 方向）· 杭州</text>`

  // 右：印章
  const cx = 1120
  const cy = 134
  out += `<line x1="1008" y1="56" x2="1008" y2="244" stroke="${t.cardEdge}" stroke-width="1"/>`
  out += `<circle cx="${cx}" cy="${cy}" r="66" stroke="${t.primary}" stroke-width="1.6" opacity="0.9"/>`
  out += `<circle cx="${cx}" cy="${cy}" r="58" stroke="${t.primary}" stroke-width="1" opacity="0.45"/>`
  out += `<text x="${cx}" y="${cy + 4}" text-anchor="middle" dominant-baseline="central" font-family="${FONT.display}" font-size="66" font-weight="600" fill="${t.primary}">A</text>`
  out += `<text x="${cx}" y="236" text-anchor="middle" font-family="${FONT.mono}" font-size="11" letter-spacing="2.2" fill="${t.muted}">@Aplicitywin</text>`
  out += `<text x="${cx}" y="256" text-anchor="middle" font-family="${FONT.mono}" font-size="9.5" letter-spacing="2" fill="${t.faint}">WWW.193853.XYZ</text>`

  return out + '</svg>'
}

/* ------------------------------------------------------------------ */

async function main() {
  console.log(`[cards] fetching GitHub data for ${LOGIN} ...`)
  const data = await collect()
  console.log(
    `[cards] stars=${data.totalStars} contrib=${data.contributions} merged=${data.upstreamMerged} review=${data.inReview} streak=${data.currentStreak}/${data.longestStreak}`,
  )

  await mkdir(OUT_DIR, { recursive: true })
  const builders = {
    stats: statsCard,
    langs: langsCard,
    activity: activityCard,
    banner: banner,
  }
  for (const [name, build] of Object.entries(builders)) {
    for (const [mode, theme] of Object.entries(THEMES)) {
      const svg = build(theme, data)
      const file = resolve(OUT_DIR, `${name}-${mode}.svg`)
      await writeFile(file, svg, 'utf8')
      console.log(`[cards] wrote ${file} (${svg.length} bytes)`)
    }
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
