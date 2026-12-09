// School CCAs: MOE's register of co-curricular activities (data.gov.sg "Co-curricular activities (CCAs)", every primary, secondary and
// pre-university school, 335 schools). Each CCA's rarity is how many schools offer it. The names schools give their own CCA ("Art Club",
// "Symphonic Band", "Green Club") count as other ways to say it when at least two schools use the name and they all mean the same CCA.
//   node cca.cjs      writes list-build/complete/sg/ext/sg-cca.json
const fs = require('fs'), path = require('path')
const SG = 'C:/Users/weibi/minitude/list-build/complete/sg'
const t = fs.readFileSync(path.join(SG, 'govsg/d_9aba12b5527843afb0b2e8e4ed6ac6bd.csv'), 'utf8').split(/\r?\n/).filter(Boolean)
const parse = (l) => { const o = []; let c = '', q = false; for (const ch of l) { if (ch === '"') q = !q; else if (ch === ',' && !q) { o.push(c); c = '' } else c += ch } o.push(c); return o }
const head = parse(t[0]); const rows = t.slice(1).map((l) => Object.fromEntries(parse(l).map((v, i) => [head[i], (v || '').trim()])))

// register name -> the answer it counts under (null = an administrative grouping, not a CCA anyone would name)
const MERGE = {
  'SP-CCA (ATHLETICS)': 'TRACK AND FIELD', 'SP-CCA (WATER POLO)': 'WATER POLO', 'SP-CCA (CANOEING)': 'CANOEING', 'SP-CCA (HOCKEY)': 'HOCKEY', 'SP-CCA (ETHNIC DANCE)': 'CULTURAL DANCE',
  'NATIONAL CADET CORPS (LAND)': 'NATIONAL CADET CORPS', 'NATIONAL CADET CORPS (SEA)': 'NATIONAL CADET CORPS', 'NATIONAL CADET CORPS (AIR)': 'NATIONAL CADET CORPS',
  'NATIONAL POLICE CADET CORPS (SEA)': 'NATIONAL POLICE CADET CORPS', 'CIVIL DEFENCE': 'NATIONAL CIVIL DEFENCE CADET CORPS', 'GIRL GUIDES (BROWNIES)': 'GIRL GUIDES',
  "STUDENTS' COUNCIL": 'STUDENT LEADERSHIP (COUNCIL)', 'INFOCOMM TECHNOLOGY (MEDIA PRODUCTION)': 'INFOCOMM TECHNOLOGY', 'INFOCOMM TECHNOLOGY (COMPUTING)': 'INFOCOMM TECHNOLOGY',
  'COMMUNITY SERVICE (ROTARY-SPONSORED)': 'INTERACT CLUB', 'COMMUNITY SERVICE (FIRST AID)': 'FIRST AID', 'DESIGN': 'DESIGN AND INNOVATION',
  'MODULAR CCA (SPORTS)': null, 'MODULAR CCA (C&S)': null, 'MODULAR CCA (VPA)': null, 'FAITH-BASED CCA': null,
  'STUDENT INITIATED ACTIVITIES (CLUBS & SOCIETIES)': null, 'STUDENT INITIATED ACTIVITIES (PHYSICAL SPORTS AND OUTDOORS)': null, 'STUDENT INITIATED ACTIVITIES (VISUAL & PERFORMING ARTS)': null,
}
// how each answer is shown, where plain title case is wrong, and the names people use for it
const SHOW = {
  'NATIONAL POLICE CADET CORPS': ['National Police Cadet Corps', 'NPCC', 'Police Cadets'],
  'NATIONAL CADET CORPS': ['National Cadet Corps', 'NCC', 'NCC Land', 'NCC Sea', 'NCC Air', 'NCC (Land)', 'NCC (Sea)', 'NCC (Air)'],
  'NATIONAL CIVIL DEFENCE CADET CORPS': ['National Civil Defence Cadet Corps', 'NCDCC', 'Civil Defence Cadets'],
  "BOYS' BRIGADE": ["Boys' Brigade", 'BB', 'The Boys Brigade'], "GIRLS' BRIGADE": ["Girls' Brigade", 'GB'],
  'GIRL GUIDES': ['Girl Guides', 'Guides', 'Brownies'], 'RED CROSS YOUTH': ['Red Cross Youth', 'RCY', 'Red Cross'],
  'ST JOHN BRIGADE': ['St John Brigade', 'SJB', 'St John Ambulance Brigade', "St John's Brigade", 'St John Ambulance'],
  'SCOUTS': ['Scouts', 'Scouting', 'Cub Scouts', 'Boy Scouts', 'Cubs', 'Venture Scouts'],
  'SINGAPORE YOUTH FLYING CLUB': ['Singapore Youth Flying Club', 'SYFC', 'Flying Club'],
  'INFOCOMM TECHNOLOGY': ['Infocomm Club', 'Infocomm', 'Infocomm Technology', 'ICT Club', 'IT Club', 'Computer Club', 'Media Club', 'Media Production', 'Computing'],
  'AUDIO VISUAL AID': ['Audio Visual Aid', 'AVA', 'AV Club', 'Audio Visual Club'],
  'STUDENT LEADERSHIP (PREFECT)': ['Prefects', 'Prefectorial Board', 'Prefect Board', 'Prefect'],
  'STUDENT LEADERSHIP (COUNCIL)': ['Student Council', "Students' Council", 'Student Councillors', 'Student Leaders'],
  'STUDENT LEADERSHIP (PEER SUPPORT)': ['Peer Support', 'Peer Support Leaders', 'Peer Helpers'],
  'STUDENT LEADERSHIP (HOUSE)': ['House Committee', 'House Captains', 'House Leaders'],
  'TRACK AND FIELD': ['Track and Field', 'Athletics', 'Track'], 'FOOTBALL': ['Football', 'Soccer'],
  'INTERNATIONAL CHESS': ['Chess', 'International Chess', 'Chess Club'], 'CHINESE CHESS': ['Chinese Chess', 'Xiangqi'], 'CHINESE WEIQI': ['Weiqi', 'Go', 'Chinese Weiqi'],
  'STRATEGY GAMES': ['Strategy Games', 'Board Games', 'Mind Sports'],
  'ENVIRONMENTAL SCIENCE': ['Environmental Science', 'Green Club', 'Environment Club', 'Environmental Club', 'Eco Club', 'Nature Club'],
  'ART AND CRAFTS': ['Art Club', 'Art and Crafts', 'Arts and Crafts', 'Visual Arts', 'Visual Arts Club', 'Art'],
  'MODERN DANCE': ['Modern Dance', 'International Dance', 'Contemporary Dance', 'Dance Club', 'Hip Hop Dance', 'Dance'],
  'TABLE TENNIS': ['Table Tennis', 'Ping Pong'], 'TAEKWONDO': ['Taekwondo', 'TKD'], 'CHINESE ORCHESTRA': ['Chinese Orchestra', 'CO'],
  'CONCERT BAND': ['Concert Band', 'Symphonic Band', 'Wind Band', 'Band'],
  'ENGLISH DRAMA': ['English Drama', 'Drama Club', 'Drama'], 'SPEECH AND DRAMA': ['Speech and Drama'],
  'ENGLISH LANGUAGE, DRAMA AND DEBATING': ['English Language, Drama and Debating Society', 'ELDDS'],
  'CHINESE LANGUAGE, DRAMA AND DEBATING': ['Chinese Language, Drama and Debating Society', 'CLDDS'],
  'MALAY LANGUAGE, DRAMA AND DEBATING': ['Malay Language, Drama and Debating Society', 'MLDDS'],
  'INDIAN LANGUAGE, DRAMA AND DEBATING': ['Tamil Language, Drama and Debating Society', 'Indian Language, Drama and Debating', 'TLDDS'],
  'DEBATING AND PUBLIC SPEAKING': ['Debate Club', 'Debating', 'Debate', 'Debate Society', 'Public Speaking', 'Debating and Public Speaking'],
  'CHINESE CULTURE AND LANGUAGE': ['Chinese Cultural Society', 'Chinese Culture and Language', 'Chinese Society'],
  'MALAY CULTURE AND LANGUAGE': ['Malay Cultural Society', 'Malay Culture and Language', 'Malay Society'],
  'INDIAN CULTURE AND LANGUAGE': ['Indian Cultural Society', 'Indian Culture and Language', 'Tamil Society'],
  'ENGLISH CULTURE AND LANGUAGE': ['English Literary Society', 'English Culture and Language', 'Literary Society'],
  'FOREIGN CULTURE AND LANGUAGE': ['Foreign Culture and Language'],
  'MEDIA RESOURCE LIBRARY': ['Library Club', 'Media Resource Library', 'Student Librarians', 'Library'],
  'SEPAKTAKRAW': ['Sepak Takraw', 'Sepaktakraw'], 'ROCKWALL CLIMBING': ['Rock Climbing', 'Rockwall Climbing', 'Climbing', 'Sport Climbing'],
  'ARTISTIC SWIMMING': ['Artistic Swimming', 'Synchronised Swimming', 'Synchronized Swimming'],
  'ANGKLUNG/KULINTANG ENSEMBLE': ['Angklung Ensemble', 'Angklung', 'Kulintang', 'Kulintang Ensemble'],
  'LION AND DRAGON DANCE': ['Lion Dance', 'Dragon Dance', 'Lion and Dragon Dance'], 'CHINESE DRUMS': ['Chinese Drums', 'Festive Drums', '24 Festive Drums'],
  'INTERACT CLUB': ['Interact Club', 'Interact'], 'FIRST AID': ['First Aid Club', 'First Aid'],
  'COMMUNITY SERVICE': ['Community Service Club', 'Community Service', 'Service Learning Club'],
  'OPERA/OPERATTA': ['Opera'], 'INFOCOMM': ['Infocomm'], 'AERO-MODELLING': ['Aeromodelling', 'Aero-modelling', 'Model Aircraft'],
  'SINGAPORE NATIONAL YOUTH ORCHESTRA': ['Singapore National Youth Orchestra', 'SNYO'], 'SINGAPORE NATIONAL YOUTH CHINESE ORCHESTRA': ['Singapore National Youth Chinese Orchestra', 'SNYCO'],
  'CHINESE CALLIGRAPHY AND BRUSH PAINTING': ['Chinese Calligraphy', 'Calligraphy', 'Chinese Brush Painting', 'Chinese Calligraphy and Brush Painting'],
  'HEALTH AND FITNESS': ['Health and Fitness', 'Fitness Club'], 'PHYSICAL SCIENCE': ['Physical Science', 'Science Club'], 'MATHEMATICS': ['Mathematics Club', 'Maths Club', 'Math Club'],
  'OUTDOOR ADVENTURE': ['Outdoor Adventure Club', 'Outdoor Adventure', 'ODAC', 'Outdoor Activities Club'],
  'FRISBEE': ['Ultimate Frisbee', 'Frisbee'], 'GUZHENG ENSEMBLE': ['Guzheng Ensemble', 'Guzheng'], 'POP AND JAZZ': ['Pop and Jazz', 'Jazz Band'],
  'CULTURAL DANCE': ['Cultural Dance', 'Ethnic Dance'], 'TOUCH RUGBY': ['Touch Rugby'], 'DIKIR BARAT': ['Dikir Barat'], 'IN-LINE SKATING': ['Inline Skating', 'In-line Skating', 'Rollerblading'],
  'DESIGN AND INNOVATION': ['Design and Innovation', 'Innovation Club', 'STEM Club'], 'ROBOTICS': ['Robotics', 'Robotics Club'], 'PHOTOGRAPHY': ['Photography', 'Photography Club', 'Photographic Society'],
}
// school names that came through the rule but mean something else (a school's own programme, or every CCA's leaders)
const NOT_ALIAS = new Set(['E2K SCIENCE', 'IJ YOUTH MISSION', 'CCA LEADERS'])
const SMALL = new Set(['and', 'of', 'or', 'the'])
const title = (s) => s.toLowerCase().replace(/\b[a-z][a-z']*/g, (w, i) => (i && SMALL.has(w) ? w : w[0].toUpperCase() + w.slice(1))).replace(/\bIct\b/, 'ICT')
const keyOf = (r) => { const g = r.cca_grouping_desc.toUpperCase(); return g in MERGE ? MERGE[g] : g }

const schools = new Map(), custom = new Map()
for (const r of rows) {
  const k = keyOf(r); if (!k) continue
  if (!schools.has(k)) schools.set(k, new Set()); schools.get(k).add(r.School_name)
  const c = r.cca_customized_name.toUpperCase().replace(/\s+/g, ' ')
  if (c && c.length > 2) { if (!custom.has(c)) custom.set(c, new Map()); const m = custom.get(c); if (!m.has(k)) m.set(k, new Set()); m.get(k).add(r.School_name) }
}
const nameOf = (k) => (SHOW[k] ?? [title(k)])[0]
const out = new Map([...schools].map(([k, s]) => [k, { name: nameOf(k), sig: s.size, aliases: new Set((SHOW[k] ?? []).slice(1)) }]))
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '')
const taken = new Map(); for (const [k, o] of out) for (const n of [o.name, ...o.aliases]) taken.set(norm(n), k)
let added = 0
for (const [c, m] of custom) {
  const total = [...m.values()].reduce((s, x) => s + x.size, 0); const [k, s] = [...m].sort((a, b) => b[1].size - a[1].size)[0]
  if (total < 2 || s.size / total < 0.8) continue // a name used by one school, or one that schools use for different CCAs
  if (/\b(SCHOOL|SEC|PRI|JC|INSTITUTION|CHS|ACS|SJI|RI|RGS|HCI|NYGH)\b/.test(c) || /\d{2,}/.test(c)) continue // school-specific
  if (NOT_ALIAS.has(c)) continue
  const n = norm(c); if (taken.has(n)) continue
  out.get(k).aliases.add(title(c)); taken.set(n, k); added++
}
const list = [...out.values()].map((o) => ({ name: o.name, sig: o.sig, aliases: [...o.aliases] })).sort((a, b) => b.sig - a.sig)
fs.writeFileSync(path.join(SG, 'ext/sg-cca.json'), JSON.stringify(list, null, 1))
console.log(list.length, 'CCAs,', added, 'school names added as other ways to say them')
console.log(list.map((o) => o.name + ' ' + o.sig + (o.aliases.length ? ' [' + o.aliases.join('/') + ']' : '')).join('\n'))
