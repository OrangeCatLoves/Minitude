// Official Singapore registers from data.gov.sg (Singapore Open Data Licence), downloaded once and kept in list-build/complete/sg/govsg/.
// Each dataset is named as it is in the catalogue (govsg-catalog.json, from catalog.cjs).
//   node govsg.cjs      prints, for each dataset, the file kept and how many records or features it has
const fs = require('fs'), path = require('path')
const L = require('../lib.cjs')
const DIR = 'C:/Users/weibi/minitude/list-build/complete/sg/govsg'
fs.mkdirSync(DIR, { recursive: true })
const catalog = JSON.parse(fs.readFileSync('C:/Users/weibi/minitude/list-build/complete/sg/govsg-catalog.json', 'utf8'))
const WANT = ['Street and Places', 'Master Plan 2019 Road Name layer', 'Master Plan 2025 Rail Station Name Layer', 'List of Government Markets Hawker Centres', 'NEA Market and Food Centre', 'Hawker Centres (GEOJSON)',
  'List of NEA Licensed Eating Establishments', 'List of Supermarket Licences', 'Licensed Premises for Liquors & Tabacco Products', 'General information of schools', 'Kindergartens', 'Pre-Schools Location', 'Child Care Services',
  'NParks Parks and Nature Reserves', 'Parks@SG', 'Parks', 'Park Connector Loop', 'Heritage Trees', 'Hotels', 'Tourist Attractions', 'Historic Sites (GEOJSON)', 'Monuments (GEOJSON)', 'Theatre', 'Libraries',
  'Community Club / PAssion WaVe Outlet', "Residents' Committee / Residents' Network Centre", 'SAFRA Centres', 'Electoral Boundary 2006 (GEOJSON)', 'Electoral Boundary 2011 (GEOJSON)', 'Electoral Boundary 2015 (GEOJSON)',
  'Electoral Boundary 2020 (GEOJSON)', 'Electoral Boundary 2025 (GEOJSON)', 'LTA Bus Stop', 'LTA Vehicular Bridge/Underpass/Flyover (GEOJSON)', 'SportSG Sport Facilities (GEOJSON)', 'CHAS Clinics', 'Fire Stations',
  'Active Cemeteries (GEOJSON)', 'Master Plan 2025 SDCP Park Text layer', 'MP14 SDCP PW PLAN - Island and Other Text', 'Master Plan 2025 Building Layer', 'Gyms@SG (GEOJSON)', 'Bus Stop Chinese Names', 'HDB Property Information', 'JTC Estate Name Boundary (GEOJSON)', 'Master Plan 2014 Subzone Boundary (No Sea)', 'Master Plan 2019 Subzone Boundary (No Sea) (GEOJSON)', 'Master Plan 2019 Planning Area Boundary (No Sea)', 'Master Plan 1998 Planning Area Boundary (No Sea)', 'Wheelchair Accessible Bus Services', 'Master Plan 2019 SDCP Park Connector Text layer (GEOJSON)', 'MP14 SDCP PW PLAN - Parks and Open Space Name', 'Master Plan 2019 SDCP Park and Open Space Text layer (GEOJSON)', 'MP08 Mapsheet Nature Text', 'Master Plan 2025 Rail Station Layer']
;(async () => {
  for (const name of WANT) {
    const d = catalog.find((x) => x.name === name && !x.deprecated) ?? catalog.find((x) => x.name === name)
    if (!d) { console.log('NOT IN CATALOGUE:', name); continue }
    const ext = /geojson/i.test(d.format) ? 'geojson' : /csv/i.test(d.format) ? 'csv' : (d.format || 'bin').toLowerCase()
    const file = path.join(DIR, d.id + '.' + ext)
    if (!fs.existsSync(file)) {
      let url
      for (let k = 0; k < 10 && !url; k++) {
        const j = await L.get(`https://api-open.data.gov.sg/v1/public/api/datasets/${d.id}/poll-download`, { cache: false })
        url = j?.data?.url
        if (!url) await L.sleep(3000)
      }
      if (!url) { console.log('NO DOWNLOAD:', name); continue }
      const r = await fetch(url); if (!r.ok) { console.log('FAILED', r.status, name); continue }
      fs.writeFileSync(file, Buffer.from(await r.arrayBuffer()))
      await L.sleep(1500)
    }
    const t = fs.readFileSync(file, 'utf8')
    const n = ext === 'geojson' ? (JSON.parse(t).features?.length ?? 0) : t.split('\n').length - 1
    console.log(String(n).padStart(7), ext.padEnd(8), d.id, name)
  }
})().catch((e) => { console.error(e); process.exit(1) })
