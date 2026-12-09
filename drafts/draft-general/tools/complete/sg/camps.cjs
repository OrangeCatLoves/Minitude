// "Name an SAF camp or base.": every camp, base and barracks of the Singapore Armed Forces, past and present (Army, Navy, Air Force),
// and the Home Team camps where national servicemen serve (police, civil defence). From Wikipedia's "List of Singapore Armed Forces
// bases" (today's page and its May 2017 version, which also lists the closed camps), and OpenStreetMap's military places in Singapore.
// Numbered camps (Kranji Camp II, III) are one answer; "Pasir Laba" without "Camp" counts (build.cjs). Rarity is the order below, set
// by hand: Tekong and the camps most NSmen pass through first, the closed and small ones last.
//   node camps.cjs     writes ext/sg-camp.json
const fs = require('fs')
const OUT = 'C:/Users/weibi/minitude/list-build/complete/sg/ext/sg-camp.json'
// name | other names (BMTC, SISPEC and OCS are the schools in those camps: what most NSmen call them)
const LIST = `
Pulau Tekong|Tekong|BMTC|Basic Military Training Centre|Tekong Island|BMT camp
Pasir Laba Camp|Pasir Laba|SISPEC|Specialist Cadet School|SCS
SAFTI Military Institute|SAFTI|SAFTI MI|OCS|Officer Cadet School|SAFTI camp
Nee Soon Camp|Nee Soon|School of Military Medicine|SMM
Mandai Hill Camp|Mandai Hill
Kranji Camp|Kranji Camp I|Kranji Camp II|Kranji Camp III|Kranji Camp 1|Kranji Camp 2|Kranji Camp 3|BMTC School V|Kranji
Maju Camp|Maju
Khatib Camp|Khatib
Sungei Gedong Camp|Sungei Gedong|SGC
Selarang Camp|Selarang|Selarang Barracks
Hendon Camp|Hendon
Bedok Camp|Bedok Camp 1|Bedok Camp 2
Clementi Camp
Jurong Camp|Jurong Camp I|Jurong Camp II|Jurong Camp 1|Jurong Camp 2
Keat Hong Camp|Keat Hong|Keat Hong Camp I|Keat Hong Camp II
Gombak Base|CMPB|Central Manpower Base|Bukit Gombak|MINDEF HQ|MINDEF Headquarters
Dieppe Barracks|Dieppe
Changi Air Base|Changi Air Base East|Changi Air Base West|Changi Airbase|CAB
Tengah Air Base|Tengah Airbase|TAB
Paya Lebar Air Base|Paya Lebar Airbase|PLAB
Sembawang Air Base|Sembawang Airbase|SBAB
Changi Naval Base|RSS Singapura Changi Naval Base|CNB
Tuas Naval Base|TNB
Seletar Camp|Seletar
Mowbray Camp|Mowbray|SAF Detention Barracks|DB|Detention Barracks
Amoy Quee Camp|Amoy Quee
Ladang Camp|Ladang
Rocky Hill Camp|Rocky Hill
Sembawang Camp
Kaki Bukit Camp|Kaki Bukit|SAF Driving School|Driving Training Centre
Stagmont Camp|Stagmont
Pasir Ris Camp
Murai Camp|Murai|Murai Urban Training Facility|MUTF
Chong Pang Camp|Chong Pang
Choa Chu Kang Camp
Lim Chu Kang Camp|Lim Chu Kang Camp I|Lim Chu Kang Camp II|Lim Chu Kang Camp 1|Lim Chu Kang Camp 2
Mandai Camp|Mandai Camp II|Mandai Camp 2
Mandai West Camp
Rifle Range Road Camp|Rifle Range Camp|Rifle Range Road Camp I|Rifle Range Road Camp II|Rifle Range Camp II
Nee Soon Driclad Centre|Driclad|Nee Soon Driclad|Driclad Centre
Depot Road Camp|Depot Road
Bukit Panjang Camp
Seletar Airport|Seletar Air Base|RSAF Seletar
Home Team Academy|HTA
Civil Defence Academy|CDA|SCDF Academy
Basic Rescue Training Centre|BRTC
Police Tactical Training Camp|PTTC
Mandai Police Training Camp
Police KINS Training Camp|KINS Training Camp
SCDF Nee Soon Camp
Mount Vernon Camp|Gurkha Contingent camp|Gurkha camp
Taman Jurong Camp
Ulu Pandan Camp|Ulu Pandan
Beach Road Camp
Ayer Rajah Camp|Ayer Rajah
Portsdown Camp|Portsdown
Tanglin Camp|Tanglin Barracks
Guillemard Camp|Guillemard
Gillman Barracks|Gillman Camp
Hillview Camp|Hill View Camp
Haig Road Camp
Jalan Bahar Camp|Jalan Bahar
Jubilee Camp
Loyang Camp
Woodlands Camp|Woodlands Camp I|Woodlands Camp II
Gloucester Camp
Buller Camp
Chia Keng Camp
Colombo Camp
Hill Street Camp
Jalan Ibadat Camp
Pulau Blakang Mati Camp|Blakang Mati Camp
Sarimbun Camp
Simon Road Camp
Springleaf Camp
Tampines Camp
Tanah Merah Camp
Tanjong Berlayer Camp
Tanjong Gul Camp|Gul Camp
`
const rows = LIST.trim().split('\n').map((l) => l.split('|').map((s) => s.trim()))
const out = rows.map(([name, ...aliases], i) => ({ name, aliases: [...new Set(aliases.filter((a) => a && a.toLowerCase() !== name.toLowerCase()))], sig: rows.length - i }))
fs.writeFileSync(OUT, JSON.stringify(out, null, 1))
console.log(out.length, 'camps')
