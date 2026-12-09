// Polytechnic diplomas: every full-time diploma and common entry programme of the five polytechnics for the 2027 intake, read by hand from
// MOE's "Courses offered in 2027 JAE" booklet (moe.gov.sg/media/240be16f-...pdf, Dec 2026) and checked against each polytechnic's own lists
// on data.gov.sg (NP 2026, TP 2026, NYP 2025-2026, SP 2024, RP 2019) and RP's sitemap. The booklet prints each course code one line ABOVE its
// name, so codes here come from the polytechnics' own lists where the course kept its name, and are left out otherwise.
// Rarity = about how many students are studying it now, added over the polytechnics that teach it: the full-time enrolment that NP (2025),
// TP (2026) and NYP (2026) publish per course on data.gov.sg. SP and RP publish no figures per course, and new courses have none yet: each of
// those counts as an average course (the mean of the known ones). So a course taught at more polytechnics, or to more students, is more common.
// (The booklet's entry scores were tried first and dropped: a big course admits weaker scores, which ranked Information Technology and Nursing low.)
//   node poly.cjs      writes list-build/complete/sg/ext/sg-poly.json
const fs = require('fs'), path = require('path')
const SG = 'C:/Users/weibi/minitude/list-build/complete/sg'
const G = path.join(SG, 'govsg')

const P = {
  NYP: [['Applied Chemistry', 'C45'], ['Biomedical Science with Analytics', 'C25'], ['Biopharmaceutical & Chemical Engineering'], ['Common Science Programme', 'C27'], ['Food Science & Nutrition', 'C69'],
    ['Pharmaceutical Science', 'C65'], ['Architecture', 'C38'], ['Accountancy & Finance', 'C98'], ['Banking & Finance', 'C96'], ['Business Management', 'C94'], ['Common Business Programme', 'C34'],
    ['Food & Beverage Business', 'C46'], ['Hospitality & Tourism Management', 'C67'], ['Media & Communication Management', 'C93'], ['Sport & Wellness Management', 'C81'],
    ['Business & Financial Technology', 'C35'], ['Advanced & Digital Manufacturing', 'C62'], ['Aerospace Engineering', 'C26'], ['AI & Data Engineering', 'C31'], ['AI Robotics', 'C87'],
    ['Biomedical Engineering', 'C71'], ['Cloud Engineering', 'C75'], ['Common Business & Technology Programme', 'C24'], ['Common Engineering Programme', 'C42'], ['Electronic & Computer Engineering', 'C89'],
    ['Sustainability in Engineering with Business', 'C41'], ['Nursing'], ['Oral Health Therapy', 'C72'], ['Social Work', 'C47'], ['Applied AI & Analytics', 'C43'], ['Common ICT Programme', 'C36'],
    ['Computing', 'C85'], ['Cybersecurity & Digital Forensics', 'C54'], ['Game Development & Technology', 'C70'], ['Animation, Games & Visual Effects', 'C29'], ['Common Design & Media Programme', 'C28'],
    ['Communication & Motion Design', 'C30'], ['Experience Design', 'C32']],
  NP: [['Biomedical Science', 'N59'], ['Common Science Programme', 'N15'], ['Pharmaceutical Science', 'N73'], ['Chemical & Biomolecular Engineering', 'N56'], ['Environmental Science & Sustainability', 'N74'],
    ['Landscape Design & Horticulture', 'N57'], ['Hotel & Leisure Facilities Management', 'N40'], ['Accountancy', 'N51'], ['Arts Business Management', 'N91'], ['Banking & Finance', 'N53'], ['Business Studies', 'N45'],
    ['Common Business Programme', 'N97'], ['International Trade & Business', 'N85'], ['Real Estate Business'], ['Tourism & Resort Management'], ['Aerospace Engineering', 'N65'], ['Biomedical Engineering', 'N60'],
    ['Common Engineering Programme', 'N71'], ['Electrical Engineering', 'N43'], ['Electronic & Computer Engineering', 'N44'], ['Engineering Science', 'N93'], ['Mechanical Engineering', 'N41'],
    ['Mechatronics & Robotics', 'N50'], ['Nursing'], ['Optometry', 'N83'], ['Chinese Studies', 'N70'], ['Psychology & Community Development', 'N11'], ['Early Childhood Development & Education', 'N96'],
    ['Tamil Studies with Early Education', 'N95'], ['Applied AI & Analytics'], ['Common ICT Programme', 'N98'], ['Computing with Law', 'N16'], ['Cybersecurity & Digital Forensics', 'N94'],
    ['Information Technology', 'N54'], ['Offshore & Sustainable Engineering', 'N42'], ['Chinese Media & Communication', 'N88'], ['Common Media Programme', 'N14'], ['Design', 'N12'],
    ['Film, Sound & Video', 'N82'], ['Mass Communication', 'N67'], ['Stage & Live Events', 'N13']],
  RP: [['Applied Chemistry'], ['Biological Sciences'], ['Biomedical Science', 'R14'], ['Common Science Programme', 'R59'], ['Environmental & Marine Science'], ['Pharmaceutical Science', 'R22'],
    ['Sustainable Built Environment'], ['Business', 'R60'], ['Common Business Programme', 'R57'], ['Consumer Insights & Psychology'], ['Events & Project Management'], ['Hospitality & Tourism Management'],
    ['Hotel & Leisure Management'], ['Human Resource Management with Psychology', 'R52'], ['Restaurant & Culinary Management'], ['Aviation Management'], ['Business Process & Engineering Management'],
    ['Defence & Security Management'], ['Supply Chain Management', 'R21'], ['Aerospace Engineering', 'R40'], ['Common Engineering Programme', 'R42'], ['Electrical & Electronic Engineering'],
    ['Mobility & Robotic Systems'], ['Common Sports & Health Programme'], ['Integrated Community Care'], ['Sport Coaching'], ['Sport & Exercise Science'], ['Outdoor Education'], ['Mass Communication', 'R32'],
    ['Common Arts, Media & Design Programme'], ['Arts & Entertainment Production Management'], ['Digital Content Creation'], ['Design'], ['Sonic Arts', 'R24'], ['Applied AI & Analytics'],
    ['Common ICT Programme'], ['Cybersecurity & Digital Forensics'], ['Enterprise Cloud Computing & Management'], ['Financial Technology', 'R18'], ['Information Technology']],
  SP: [['Applied Chemistry', 'S64'], ['Biomedical Science'], ['Chemical & Biological Engineering', 'S70'], ['Common Science Programme', 'S28'], ['Food Science & Technology'], ['Perfumery & Cosmetic Science', 'S38'],
    ['Architecture', 'S66'], ['Landscape Architecture', 'S94'], ['Civil Engineering', 'S68'], ['Facilities Management', 'S95'], ['Integrated Events & Project Management', 'S50'], ['Accountancy', 'S75'],
    ['Banking & Finance', 'S76'], ['Business Administration', 'S71'], ['Common Business Programme', 'S31'], ['Human Resource Management with Psychology', 'S48'], ['Aeronautical Engineering', 'S88'],
    ['Aerospace Electronics', 'S90'], ['Common Engineering Programme', 'S40'], ['Computer Engineering', 'S53'], ['Electrical & Electronic Engineering'], ['Engineering with Business'], ['Mechanical Engineering', 'S91'],
    ['Mechatronics & Robotics', 'S73'], ['Optometry', 'S67'], ['Applied AI & Analytics', 'S30'], ['Common ICT Programme', 'S32'], ['Cybersecurity & Digital Forensics'], ['Computer Science'],
    ['Marine Engineering', 'S63'], ['Maritime Business', 'S74'], ['Interior Design', 'S89'], ['Media, Arts & Design', 'S29'], ['Nautical Studies']],
  TP: [['Chemical Engineering', 'T33'], ['Common Science Programme', 'T70'], ['Food, Nutrition & Culinary Science', 'T26'], ['Medical Biotechnology', 'T64'], ['Pharmaceutical Science', 'T25'], ['Veterinary Technology', 'T45'],
    ['Biomedical Engineering'], ['Architectural Technology & Building Services', 'T29'], ['Integrated Facility Management', 'T28'], ['Accountancy & Finance', 'T02'], ['Business', 'T10'], ['Common Business Programme', 'T01'],
    ['Culinary Arts & Management', 'T18'], ['Hospitality & Tourism Management', 'T08'], ['International Trade & Logistics'], ['Marketing', 'T67'], ['Aviation Management', 'T04'],
    ['Business Process & Systems Engineering', 'T43'], ['Communications & Media Management', 'T40'], ['Law & Management', 'T09'], ['Aerospace Electronics', 'T50'], ['Aerospace Engineering', 'T51'],
    ['Common Engineering Programme', 'T56'], ['Computer Engineering', 'T13'], ['Electrical & Electronic Engineering'], ['Mechatronics', 'T66'], ['Social Sciences in Gerontology', 'T53'], ['Psychology Studies', 'T48'],
    ['Early Childhood Development & Education', 'T68'], ['Applied Artificial Intelligence', 'T69'], ['Big Data & Analytics', 'T60'], ['Common ICT Programme', 'T63'], ['Cybersecurity & Digital Forensics', 'T62'],
    ['Immersive Media & Game Development', 'T58'], ['Information Technology', 'T30'], ['Fashion Management & Design', 'T20'], ['Common Design Programme'], ['Communication Design', 'T59'],
    ['Digital Film & Television', 'T23'], ['Interior Architecture & Design', 'T22'], ['Product Experience & Design', 'T35']],
}
// the names people use for a course, besides "Diploma in ..."
const ALIAS = {
  'Mass Communication': ['Mass Comm', 'Masscomm'], 'Information Technology': ['IT'], 'Biomedical Science': ['Biomed', 'Biomed Science', 'Biomedical Sciences'],
  'Human Resource Management with Psychology': ['HRM', 'Human Resource Management', 'HR'], 'Early Childhood Development & Education': ['Early Childhood', 'ECDE', 'Early Childhood Education'],
  'Accountancy': ['Accounting'], 'Veterinary Technology': ['Vet Tech', 'Veterinary Science'], 'Cybersecurity & Digital Forensics': ['Cybersecurity', 'Cyber Security', 'CSF'],
  'Financial Technology': ['FinTech'], 'Applied AI & Analytics': ['AI & Analytics', 'Applied Artificial Intelligence & Analytics'], 'Applied Artificial Intelligence': ['Applied AI'],
  'Food & Beverage Business': ['F&B Business'], 'Common ICT Programme': ['CICTP', 'Common Infocomm Technology Programme'], 'Common Engineering Programme': ['CEP'], 'Common Business Programme': ['CBP'],
  'Common Science Programme': ['CSP'], 'Aerospace Engineering': ['Aero Engineering', 'Aerospace'], 'Mechanical Engineering': ['Mech Eng'], 'Electrical & Electronic Engineering': ['EEE'],
  'Big Data & Analytics': ['Big Data'], 'Pharmaceutical Science': ['Pharm Sci', 'Pharmacy'], 'Business Studies': ['BS'], 'Film, Sound & Video': ['FSV'], 'Business Administration': ['Business Admin'],
  'Hospitality & Tourism Management': ['Hospitality', 'Tourism Management'], 'Animation, Games & Visual Effects': ['Animation', 'Visual Effects'], 'Game Development & Technology': ['Game Development'],
  'Chemical Engineering': ['Chem Eng'], 'Sport & Exercise Science': ['Sports Science', 'Sport Science', 'Exercise Science'], 'Interior Architecture & Design': ['Interior Architecture'],
  'Digital Film & Television': ['Film & Television', 'Film and TV'], 'Law & Management': ['Law'], 'Nautical Studies': ['Nautical'], 'Oral Health Therapy': ['Dental'],
}
const norm = (s) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]/g, '')

// students per course at NP, TP and NYP
const csv = (f) => { const t = fs.readFileSync(path.join(G, f), 'utf8'); const rows = []; let row = [], cur = '', q = false
  for (let i = 0; i < t.length; i++) { const ch = t[i]; if (q) { if (ch === '"') { if (t[i + 1] === '"') { cur += '"'; i++ } else q = false } else cur += ch } else if (ch === '"') q = true; else if (ch === ',') { row.push(cur); cur = '' } else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = '' } else cur += ch }
  if (cur || row.length) { row.push(cur); rows.push(row) }
  return rows.slice(1).filter((r) => r.length > 2).map((r) => Object.fromEntries(rows[0].map((k, i) => [k.trim(), (r[i] || '').trim()]))) }
const key = (s) => norm(s.replace(/&amp;/g, '&').replace(/^diploma in /i, ''))
const students = { NP: new Map(), TP: new Map(), NYP: new Map() }
const addTo = (m, k, n) => m.set(k, (m.get(k) || 0) + n)
for (const r of csv('d_9d5be2e6cabd1e7da5f95eaea69ab069.csv')) if (/full/i.test(r.Course_Type)) addTo(students.NP, key(r.Course_Name), +r.No_of_Students || 0)
for (const r of JSON.parse(fs.readFileSync(path.join(G, 'parsed/d_a80b1e965acfdaa1879001ca04dcd152.json'), 'utf8')).slice(1)) if (/full/i.test(r[2])) addTo(students.TP, key(r[3]), +r[5] || 0)
const nyp = csv('d_3dc5d66f052a46887107c52aaaba7b33.csv'); const last = nyp.map((r) => r.academic_year + r.semester).sort().pop()
for (const r of nyp) if (r.academic_year + r.semester === last) addTo(students.NYP, key(r.course_name), +r.enrolment || 0)
// renamed for 2027: last year's students are under the old name
const NOW = { 'AI Robotics': 'Robotics & Mechatronics', 'Computing': 'Information Technology', 'Experience Design': 'Experiential Product & Interior Design', 'Media & Communication Management': 'Mass Media Management',
  'Cloud Engineering': 'Infocomm & Media Engineering', 'Stage & Live Events': 'Media Post-Production' }
const known = []
const studentsOf = (poly, name) => { const m = students[poly]; if (!m) return null; const n = m.get(key(name)) ?? (NOW[name] ? m.get(key(NOW[name])) : undefined); return n || null }
for (const [poly, list] of Object.entries(P)) for (const [name] of list) { const n = studentsOf(poly, name); if (n) known.push(n) }
const mean = Math.round(known.reduce((a, b) => a + b, 0) / known.length)
const courses = new Map()
for (const [poly, list] of Object.entries(P)) for (const [name] of list) {
  const k = norm(name); const o = courses.get(k) ?? { name, polys: [], students: 0, guessed: 0 }
  const n = studentsOf(poly, name); o.polys.push(poly + (n ? ' ' + n : ' ~')); o.students += n ?? mean; if (!n) o.guessed++; courses.set(k, o)
}
const out = [...courses.values()].map((o) => ({ name: o.name, sig: o.students, polys: o.polys, guessed: o.guessed, aliases: [...(ALIAS[o.name] ?? []), 'Diploma in ' + o.name] })).sort((a, b) => b.sig - a.sig)
fs.writeFileSync(path.join(SG, 'ext/sg-poly.json'), JSON.stringify(out, null, 1))
console.log(Object.values(P).reduce((s, l) => s + l.length, 0), 'courses,', out.length, 'names,', known.length, 'with published student numbers; an average course has', mean)
console.log(out.map((o) => `${o.sig} ${o.name} [${o.polys.join(', ')}]`).join('\n'))
