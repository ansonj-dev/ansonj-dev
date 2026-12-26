import {writeFileSync} from 'node:fs'
const groups = {
  "Climate & sustainability": "Flagwa TRIPLEES QUASAR Finsci",
  "Blockchain & payments": "jefpass ORCHESTRA--NEAR tabcash passage second-chance-xo open-grant-xo-migration keyweave workorder-solidcash foldclaim",
  "AI & data systems": "TXENT DNA Orchestra Walletx The-Written-Entity Syncpact",
  "Financial markets": "Flight-Radar Nocturne Syncpact-2.0 dreamdex-perps-feedback-2026",
  "Games & worlds": "NEON-REVERIE neon-reverse voidbound chakravyuh-siege RUBE-RELAY NIGHTWIRE-",
  "Community & operations": "VAATHIL AUTOTRIAN ROAST2IMPACT traderipple-docs"
}
function chart(groups,dates){
 const colors=['#59efc1','#c299ff','#67cdff','#ffbc70','#ff89ae','#bdde74']
 const counts=Object.entries(groups).map(([k,v])=>[k,v.split(' ').filter(n=>dates[n]).length])
 const total=counts.reduce((s,[,v])=>s+v,0)
 const months={}
 for(const d of Object.values(dates)){const m=d.slice(0,7);months[m]=(months[m]||0)+1}
 const series=Object.entries(months).sort().slice(-9)
 const peak=Math.max(...series.map(([,v])=>v),1),step=450/series.length
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1120 410" width="1120" height="410">
<title>Public repository breakdown and most recent default branch commit months</title>
<style>text{fill:#f3f6ff;font-family:Arial,sans-serif;font-size:21px}.label{font-size:18px;letter-spacing:2px;fill:#a6b8dc;font-weight:bold}.small{font-size:17px;fill:#bccce7}
@keyframes rise{from{transform:scaleY(.01)}}@keyframes grow{from{transform:scaleX(.01)}}.bar,.col{transform-box:fill-box;transform-origin:left bottom;animation:grow 1s ease-out both}.col{animation-name:rise}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>
<rect width="1120" height="410" rx="22" fill="#0c1730"/><path d="M563 34V375" stroke="#334365"/>
<text x="32" y="46" class="label">${total} PUBLIC REPOS BY DOMAIN</text>
${counts.map(([k,v],i)=>`<g transform="translate(32 ${96+i*47})"><text>${k.replaceAll('&','&amp;')}</text><rect x="254" y="-15" width="193" height="14" rx="7" fill="#223353"/><rect class="bar" x="254" y="-15" width="${193*v/Math.max(...counts.map(a=>a[1]),1)}" height="14" rx="7" fill="${colors[i]}"/><text x="477">${v}</text></g>`).join('\n')}
<text x="32" y="379" class="small">One primary domain per repository</text>
<text x="603" y="46" class="label">LAST COMMIT BY MONTH</text>
<path d="M603 297h460M603 197h460M603 97h460" stroke="#293958"/>
${series.map(([m,v],i)=>{const x=610+(i+.5)*step,h=190*v/peak;return `<g text-anchor="middle"><rect class="col" x="${x-15}" y="${297-h}" height="${h}" width="30" rx="6" fill="${v===peak?'#58ebc8':'#a596fc'}"/><text x="${x}" y="${284-h}">${v}</text><text class="small" x="${x}" y="326">${'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[Number(m.slice(5))-1]}</text><text class="small" x="${x}" y="347">${m.slice(2,4)}</text></g>`}).join('\n')}
<text x="603" y="379" class="small">Repos grouped by latest default branch commit</text></svg>\n`
}

async function api(path) {
  const response = await fetch('https://api.github.com/' + path, {
    headers: {Authorization: 'Bearer ' + process.env.GH_TOKEN}
  })
  if (!response.ok) throw Error(path + ' returned ' + response.status)
  return response.json()
}
const names = new Set(Object.values(groups).join(' ').split(' '))
const dates = {}
for (let page=1; ; page++) {
  const repos = await api('users/ansonj-dev/repos?type=owner&per_page=100&page='+page)
  for (const repo of repos) {
    if (repo.private || repo.visibility !== 'public' || !names.has(repo.name)) continue
    const head = await api('repos/ansonj-dev/'+encodeURIComponent(repo.name)+'/commits/'+encodeURIComponent(repo.default_branch))
    dates[repo.name] = head.commit.committer.date.slice(0,10)
  }
  if (repos.length < 100) break
}
if (!Object.keys(dates).length) throw Error('No public data returned')
writeFileSync('assets/insights.svg',chart(groups,dates))
