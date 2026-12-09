// Three more "For Singaporeans :)" questions (owner, 9 Dec 2026: "squeeze out another 3"), each a hand list in the order of how well
// known the answer is to Singaporeans (the order sets the rarity), "Name|other name|...":
//   sg-scheme    government schemes, grants and payouts. Checked against SupportGoWhere (supportgowhere.life.gov.sg, the government's
//                list of 216 schemes, sitemap saved in more/sgw-sitemap.xml), HDB's grants and priority schemes, CPF, IRAS reliefs,
//                and the one-off packages of the Budgets (Solidarity Payment, Majulah Package, SG60 Vouchers).
//   sg-campaign  national campaigns, movements and their slogans (NLB Infopedia's campaign articles: Speak Mandarin, Stop at Two,
//                Courtesy and Kindness, Keep Singapore Clean, Productivity Movement and Teamy the Bee, Total Defence, SGSecure).
//   sg-subject   school subjects, primary to JC and IB (SEAB's PSLE, N, O and A-Level syllabus lists, MOE's third languages and
//                applied subjects, and the old ones: Religious Knowledge, Technical Drawing, Commerce, Civics and Moral Education).
// Measured and left out: languages and dialects of Singapore (about 50).
//   node more3.cjs     writes ext/sg-scheme.json, ext/sg-campaign.json, ext/sg-subject.json
const fs = require('fs')
const EXT = 'C:/Users/weibi/minitude/list-build/complete/sg/ext/'

const SCHEME = `CDC Vouchers|CDC voucher|CDC vouchers scheme|Community Development Council vouchers
GST Voucher|GSTV|GST Voucher cash|GST vouchers
Baby Bonus|Baby Bonus cash gift|Baby Bonus Scheme
SkillsFuture Credit|SkillsFuture|SkillsFuture credits
CPF|Central Provident Fund
MediSave|Medisave account
MediShield Life|MediShield
Pioneer Generation Package|PG Package|Pioneer Generation|PGP
Merdeka Generation Package|MG Package|Merdeka Generation|MGP
Edusave|Edusave account|Edusave award|Edusave scholarship
CPF LIFE
Workfare|Workfare Income Supplement|WIS
Silver Support Scheme|Silver Support
ComCare|ComCare assistance
CHAS|Community Health Assist Scheme|CHAS card|CHAS Blue|CHAS Orange
Enhanced CPF Housing Grant|EHG|Enhanced Housing Grant
U-Save|U-Save rebate|U-Save rebates|utilities rebate
S&CC rebate|Service and Conservancy Charges rebate|S&CC rebates|conservancy rebate
Healthier SG
CareShield Life|CareShield
Medifund
Majulah Package
Assurance Package
SG60 Vouchers|SG60 voucher
Climate Vouchers|climate voucher
SG Culture Pass|Culture Pass
NS LifeSG Credits|NS credits|LifeSG credits
Child Development Account|CDA
Jobs Support Scheme|Jobs Support
Solidarity Payment
Care and Support Package
Cost-of-Living Special Payment|cost of living special payment|cost of living payment
SG Bonus|SG bonus hongbao|hongbao
Growth Dividend
Grow and Share Package|Growth and Share
Progressive Wage Model|PWM|progressive wage
Proximity Housing Grant|PHG
CPF Housing Grant|Family Grant|CPF Housing Grant for families
Singles Grant|CPF Housing Grant for singles
Step-Up CPF Housing Grant|Step-Up Grant
Lease Buyback Scheme|lease buyback|LBS
Silver Housing Bonus
Fresh Start Housing Scheme|Fresh Start
Parenthood Priority Scheme|PPS|Family and Parenthood Priority Scheme|FPPS
Married Child Priority Scheme|MCPS
Third Child Priority Scheme|TCPS
Senior Priority Scheme|SPS
Tenants' Priority Scheme|Tenants Priority Scheme
Staggered Downpayment Scheme
Deferred Income Assessment|DIA
Home Improvement Programme|HIP
Neighbourhood Renewal Programme|NRP
Lift Upgrading Programme|LUP
Selective En bloc Redevelopment Scheme|SERS|en bloc
Enhancement for Active Seniors|EASE
Public Rental Scheme|rental flat scheme|HDB rental
Joint Singles Scheme
Home Ownership Scheme|Home Ownership for the People Scheme
Retirement Sum Topping-Up Scheme|RSTU|CPF top-up|CPF cash top-up
Matched Retirement Savings Scheme|MRSS
Supplementary Retirement Scheme|SRS
Home Caregiving Grant|HCG
Caregivers Training Grant|CTG
Seniors' Mobility and Enabling Fund|Seniors Mobility and Enabling Fund|SMF
Senior Employment Credit
Jobs Growth Incentive|JGI
SkillsFuture Level-Up Programme|SkillsFuture Level-Up|SkillsFuture Mid-Career Credit
SkillsFuture Jobseeker Support|Jobseeker Support
SkillsFuture Work-Study Programme|Work-Study Programme|SkillsFuture Earn and Learn
SkillsFuture Study Award
Career Conversion Programme|CCP|Professional Conversion Programme|PCP
SGUnited Jobs and Skills Package|SGUnited Traineeships|SGUnited Jobs and Skills
Workfare Skills Support|WSS
Workfare Special Payment
Self-Employed Person Income Relief Scheme|SIRS
COVID-19 Support Grant|Covid Support Grant
Temporary Relief Fund|TRF
Courage Fund
Large Families Scheme|Large Family Scheme
Government-Paid Paternity Leave|paternity leave|GPPL
Government-Paid Maternity Leave|maternity leave|GPML
Shared Parental Leave
Infant and childcare subsidies|childcare subsidy|infant care subsidy|basic subsidy|additional subsidy
Kindergarten Fee Assistance Scheme|KiFAS
MOE Financial Assistance Scheme|MOE FAS|FAS
Independent School Bursary|ISB
Edusave Merit Bursary|EMB
Higher Education Bursary|government bursary|CDC/CCC bursary
MOE Tuition Grant|Tuition Grant
Post-Secondary Education Account|PSEA
UPLIFT|Uplifting Pupils in Life and Education
KidSTART
ComLink|ComLink+
Workfare Transport Concession|Workfare concession
Public Transport Voucher|PTV
Senior Citizen Concession Card|senior concession card|senior citizen card
Persons with Disabilities Concession Card|PWD concession card
Passion Card|PAssion Card|PAssion Silver Card
ActiveSG credits|ActiveSG credit|ActiveSG $100
Pioneer Generation Disability Assistance Scheme|PioneerDAS
ElderShield
Interim Disability Assistance Programme for the Elderly|IDAPE
ElderFund
Matched MediSave Scheme
MediSave Maternity Package
MediSave Grant for Newborns|MGN
Integrated Shield Plan|Integrated Shield|IP
Dependants' Protection Scheme|Dependants Protection Scheme|DPS
Home Protection Scheme|HPS
Medication Assistance Fund|MAF
Assistive Technology Fund|ATF
Special Needs Savings Scheme|SNSS
Grandparent Caregiver Relief|GCR
Working Mother's Child Relief|Working Mothers Child Relief|WMCR
Parenthood Tax Rebate|PTR
NSman Relief|NSman tax relief
Earned Income Relief
Qualifying Child Relief|QCR
Spouse Relief
Parent Relief
Personal income tax rebate|income tax rebate
Property tax rebate
GST Voucher MediSave|GSTV MediSave|GSTV-MediSave
Wage Credit Scheme|WCS
Productivity and Innovation Credit|PIC
Enterprise Development Grant|EDG
Productivity Solutions Grant|PSG
Market Readiness Assistance|MRA
Startup SG|Start-up SG
Enterprise Financing Scheme|EFS
Jobs Credit Scheme|Jobs Credit
Progressive Wage Credit Scheme|PWCS
Area Licensing Scheme|ALS
Off-Peak Car Scheme|off-peak car|weekend car|red plate car
Vehicular Emissions Scheme|VES|Carbon Emissions-based Vehicle Scheme|CEVS
EV Early Adoption Incentive|EEAI
Silver Generation Office|SGO
Lively Places Fund
Hospital to Work Transition Programme
Mid-Career Pathways Programme|MCPP
Graduate Industry Traineeships|GRIT
Tech Immersion and Placement Programme|TIPP
Silver Jobs|SilverJobs
Mobile Access for Seniors|MAS
DigitalAccess@Home|Digital Access at Home
Legal Aid Bureau|legal aid
Car Park Label Scheme
Special Needs Trust Company|SNTC
Disabled Persons Scheme
Family Care Scheme|FCS
Housing Subsidy Citizen Top-Up|Citizen Top-Up
Assistance Scheme for Second-Timers|ASSIST
Enabling Business Hub
Employment Support for Persons with Disabilities|Enabling Employment Credit|EEC
Take-a-Break|Take a Break
CareConnect?
Enabled Living Programme|ELP`

const CAMPAIGN = `Speak Mandarin Campaign|Speak Mandarin|Speak More Mandarin, Speak Less Dialect|Mandarin campaign
Stop at Two|Two is Enough|Girl or boy, two is enough|Stop at 2|Stop at Two campaign
National Courtesy Campaign|Courtesy Campaign|Make Courtesy Our Way of Life|Courtesy is our way of life
Singapore Kindness Movement|Kindness Movement|SKM|Singa|Singa the Lion|Singa the Kindness Lion|Singa the Courtesy Lion|kindness campaign
Speak Good English Movement|Speak Good English|SGEM
Keep Singapore Clean|Keep Singapore Clean campaign|Keep Singapore Clean and Pollution Free
Total Defence|Total Defence Day|Total Defence campaign
SGSecure|SG Secure|See something, say something
SG Clean|SGClean
Smart Nation|Smart Nation initiative
Have Three or More|Have three or more if you can afford it|Have Three
Graduate Mothers' Scheme|Graduate Mothers Scheme|Graduate Mother Scheme|Great Marriage Debate
Productivity Movement|Teamy|Teamy the Bee|Productivity campaign
Mozzie Wipeout|Do the Mozzie Wipeout|Block, Turn, Flip|dengue campaign
Anti-Spitting Campaign|anti-spitting|Don't spit
Use Your Hands Campaign|Use Your Hands
Clean and Green Singapore|Clean and Green|Clean & Green|Garden City|Garden City campaign|City in a Garden|City in Nature
Tree Planting Day|Tree Planting Campaign
National Steps Challenge|Steps Challenge
SG50|Jubilee year
SG60
Romancing Singapore
Dads for Life
SGUnited|SG United
Singapore Together
Forward Singapore|Forward SG
Our Singapore Conversation|OSC
Singapore 21|S21
Remaking Singapore
Say No to Drugs|anti-drug campaign|DrugFreeSG|Drug Free SG|Anti-Drug Abuse Campaign
Low Crime Doesn't Mean No Crime|low crime does not mean no crime
Don't Drink and Drive|anti-drink driving campaign|drink driving campaign
Bring Your Own Bag|BYO Bag|BYOBag|bring your own bag day
Say YES to Waste Less|Say Yes to Waste Less
Singapore Green Plan 2030|Green Plan|SG Green Plan|Singapore Green Plan
Trim and Fit|TAF|TAF club|Trim and Fit programme
National Healthy Lifestyle Campaign|Healthy Lifestyle campaign
National Smoking Control Campaign|anti-smoking campaign|I Quit|I Quit programme
War on Diabetes|war against diabetes
National Education|NE
Thinking Schools, Learning Nation|TSLN
Teach Less, Learn More|TLLM
Every School a Good School
Read! Singapore|Read Singapore
National Reading Movement
Kindness Day SG|Kindness Day
SG Cares|SGCares
Add, Check, Tell|ACT|Add Check Tell
Spot the Signs, Stop the Crimes|Spot the Signs
10-Litre Challenge|10 litre challenge|Water Wally
Bulan Bahasa|Malay Language Month
Tamil Language Festival|Tamil Language Month|Tamil Month
Get Active! Singapore|Get Active Singapore
Sports for Life
Year Towards Zero Waste|Zero Waste Masterplan|Zero Waste SG
Clean Rivers campaign|Singapore River clean-up|clean-up of the Singapore River
Anti-Littering Campaign|anti-littering|Keep Singapore Clean, Bin It
Road Safety Campaign|road safety
Eat With Your Family Day
Singapore Quality Class?
Majulah Singapura spirit?
I Love Singapore|I love SG`.split('\n').filter((l) => !l.includes('?')).join('\n')

const SUBJECT = `English|English Language|EL
Mathematics|Math|Maths|E Math|E Maths|Elementary Mathematics
Science
Chinese|Chinese Language|CL|Mother Tongue|Mother Tongue Language|MTL
Malay|Malay Language|ML|Bahasa Melayu
Tamil|Tamil Language|TL
Physics|Pure Physics
Chemistry|Pure Chemistry|Chem
Biology|Pure Biology|Bio
Additional Mathematics|A Math|A Maths|Add Math|Add Maths
Geography|Geog
History
Social Studies|SS
Literature|English Literature|Literature in English|Lit
Combined Science|Science (Physics, Chemistry)|Science (Chemistry, Biology)|Science (Physics, Biology)
Combined Humanities|Humans|Humanities
Physical Education|PE
Art|Art and Design
Music
Character and Citizenship Education|CCE|Civics and Moral Education|CME|Civics|Moral Education|Good Citizens
General Paper|GP
Economics|Econs
Project Work|PW
Higher Chinese|Higher Chinese Language|HCL
Higher Malay|Higher Malay Language
Higher Tamil|Higher Tamil Language
Principles of Accounts|POA|Principles of Accounting|Accounting
Design and Technology|D&T|DNT
Food and Nutrition|F&N|Home Economics|Home Econs|Nutrition and Food Science|NFS
Computing|Computer Science
Further Mathematics|Further Maths|FM
Foundation Mathematics|Foundation Math|Foundation Maths
Foundation Science
Foundation Chinese|Foundation Mother Tongue|Foundation Malay|Foundation Tamil
Health Education|Health Ed
Knowledge and Inquiry|KI
Chinese Language and Literature|CLL
Literature in Chinese|Chinese Literature
Malay Language and Literature
Literature in Malay|Malay Literature
Tamil Language and Literature
Literature in Tamil|Tamil Literature
China Studies in English|China Studies
China Studies in Chinese
Theatre Studies and Drama|Drama|Theatre Studies
Management of Business|MOB
Computer Applications|CPA
Exercise and Sports Science|Exercise Science
Electronics
Biotechnology
Business Studies|Business
Elements of Business Skills|EBS
Mobile Robotics|Robotics
Retail Operations
Smart Electrical Technology
Programme for Active Learning|PAL
Form Teacher Guidance Period|FTGP
Education and Career Guidance|ECG
Cyber Wellness
Sexuality Education
Basic Chinese|Chinese B|CLB
Basic Malay|Malay B
Basic Tamil|Tamil B
Malay Special Programme|MSP
Chinese Special Programme|CSP
Translation|Translation (Chinese)
Japanese|Japanese Language
French|French Language
German|German Language
Arabic|Arabic Language
Bahasa Indonesia|Indonesian
Spanish
Hindi
Bengali
Gujarati
Punjabi
Urdu
Thai
Burmese
Theory of Knowledge|TOK
Extended Essay|EE
Creativity, Activity, Service|CAS
Environmental Systems and Societies
Psychology
Philosophy
Religious Knowledge|RK
Bible Knowledge
Buddhist Studies
Confucian Ethics
Islamic Religious Knowledge
Hindu Studies
Sikh Studies
Technical Drawing|TD
Technical Studies|woodwork|metalwork
Commerce`

const write = (file, list) => {
  const rows = list.trim().split('\n').map((l) => l.split('|').map((s) => s.trim())).filter((r) => r[0])
  const out = rows.map(([name, ...aliases], i) => ({ name, aliases: [...new Set(aliases.filter((a) => a && a.toLowerCase() !== name.toLowerCase()))], sig: rows.length - i }))
  fs.writeFileSync(EXT + file, JSON.stringify(out, null, 1)); console.log(file, out.length)
}
write('sg-scheme.json', SCHEME.split('\n').filter((l) => !l.includes('?')).join('\n'))
write('sg-campaign.json', CAMPAIGN)
write('sg-subject.json', SUBJECT)
