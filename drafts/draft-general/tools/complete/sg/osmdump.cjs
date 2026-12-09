// Every named OpenStreetMap element in Singapore, one tag key at a time (the public servers refuse one big query), kept in
// list-build/complete/sg/osm/<key>.json as [{ t: type, tags }]. Retries each piece on three servers until it comes back.
//   node osmdump.cjs
const fs = require('fs'), path = require('path')
const DIR = 'C:/Users/weibi/minitude/list-build/complete/sg/osm'
fs.mkdirSync(DIR, { recursive: true })
const SERVERS = ['https://overpass-api.de/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass.private.coffee/api/interpreter']
const PIECES = {
  amenity: '["amenity"]["name"]', shop: '["shop"]["name"]', tourism: '["tourism"]["name"]', leisure: '["leisure"]["name"]', historic: '["historic"]["name"]',
  place: '["place"]["name"]', landuse: '["landuse"]["name"]', building: '["building"]["name"]', waterway: '["waterway"]["name"]', natural: '["natural"]["name"]',
  railway: '["railway"]["name"]', bridge: '["bridge"]["name"]', highway: '["highway"]["name"]', office: '["office"]["name"]', boundary: '["boundary"]["name"]',
  busroute: '["route"="bus"]', water: '["water"]["name"]', sport: '["sport"]["name"]', club: '["club"]["name"]', healthcare: '["healthcare"]["name"]', craft: '["craft"]["name"]', man_made: '["man_made"]["name"]', public_transport: '["public_transport"]["name"]',
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
;(async () => {
  const todo = Object.entries(PIECES).filter(([k]) => !fs.existsSync(path.join(DIR, k + '.json')))
  for (let round = 0; todo.length && round < 40; round++) {
    for (const [k, f] of [...todo]) {
      const q = `[out:json][timeout:300];area["ISO3166-1"="SG"][admin_level=2]->.a;nwr(area.a)${f};out tags;`
      const s = SERVERS[(round + todo.indexOf(todo.find((x) => x[0] === k))) % SERVERS.length]
      try {
        const r = await fetch(s, { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'answer-list-research/1.0' }, signal: AbortSignal.timeout(400000) })
        const t = await r.text()
        if (!r.ok || !t.startsWith('{')) throw new Error(r.status + ' ' + t.slice(0, 80).replace(/\s+/g, ' '))
        const j = JSON.parse(t)
        if (j.remark && /runtime error|timed out|out of memory/i.test(j.remark)) throw new Error(j.remark.slice(0, 100))
        fs.writeFileSync(path.join(DIR, k + '.json'), JSON.stringify(j.elements.map((e) => ({ t: e.type[0], tags: e.tags }))))
        console.log(k.padEnd(16), j.elements.length, 'from', s.split('/')[2]); todo.splice(todo.findIndex((x) => x[0] === k), 1)
      } catch (e) { console.log(k.padEnd(16), 'failed on', s.split('/')[2], e.message.slice(0, 90)) }
      await sleep(5000)
    }
    if (todo.length) await sleep(60000)
  }
  console.log('left:', todo.map((x) => x[0]).join(' ') || 'none')
})()
