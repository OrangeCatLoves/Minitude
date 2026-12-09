// data.gov.sg (Singapore Open Data Licence): the whole catalogue of datasets, so the lists can come from the official registers
//   node catalog.cjs     writes list-build/complete/sg/govsg-catalog.json [{ id, name, format, desc }]
const fs = require('fs')
const L = require('../lib.cjs')
;(async () => {
  const all = []
  for (let page = 1; page < 400; page++) {
    const j = await L.get(`https://api-production.data.gov.sg/v2/public/api/datasets?page=${page}`)
    const ds = j?.data?.datasets ?? []
    if (!ds.length) break
    for (const d of ds) all.push({ id: d.datasetId, name: d.name, format: d.format, desc: (d.description ?? '').slice(0, 200).replace(/\s+/g, ' '), deprecated: d.isDeprecated })
    await L.sleep(300)
  }
  fs.writeFileSync('C:/Users/weibi/minitude/list-build/complete/sg/govsg-catalog.json', JSON.stringify(all, null, 1))
  console.log(all.length, 'datasets')
})()
