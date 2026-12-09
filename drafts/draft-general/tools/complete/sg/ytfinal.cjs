// "Name a Singaporean YouTuber.": the creators kept after checking each by hand: the channel must be theirs, and they must be
// Singaporean or Singapore-based and known for their own YouTube channel. Singers, rappers, DJs and actors who also have a channel are
// answers to the other questions, not this one; brands, news, broadcasters, government, schools and churches are left out.
// Where the names came from: people/yt-candidates.json (hand list, Wikipedia, Wikidata, wiki.sg), people/yt-lists.json (HypeAuditor's
// Singapore lists by category, youtubers.me's top 1,000 Singapore channels, Wikidata's YouTube channel IDs; ytlists.cjs), YouTube's own
// channel search for about 190 Singapore topics and 260 names (ytdiscover.cjs, people/yt-discover.json; ytreview.cjs prints what it
// found for each name), and the creators named by Feedspot, TheSmartLocal and other lists. KEEP gives each creator's channel handle;
// UNSURE lists channels whose owner could not be placed from their name and description: kept only if their about page says Singapore.
// Rarity: the average of two ranks: subscribers (which big channels with viewers abroad inflate) and how widely Singapore sources know
// them (a Wikipedia article, wiki.sg, the hand list's best known "!", creator rankings).
//   node ytfinal.cjs      writes ext/sg-youtuber.json
const fs = require('fs')
const D = 'C:/Users/weibi/minitude/list-build/complete/sg/'
const cand = Object.fromEntries(JSON.parse(fs.readFileSync(D + 'people/yt-candidates.json', 'utf8')).map((c) => [c.name, c]))
// answer | other names | candidate whose channel counts (when not the same) | subscribers when the search did not find the channel
const KEEP = `
Night Owl Cinematics|NOC|Night Owl
Ryan Tan|Ryan Tan NOC||Night Owl Cinematics
Sylvia Chan|Sylvia Chan NOC|Sylvia NOC||Night Owl Cinematics
Wah!Banana|Wah Banana
Ministry of Funny
Clicknetwork|Click Network
SGAG
TheSmartLocal|TSL|The Smart Local
Our Grandfather Story|OGS||485000
The Woke Salaryman
JianHao Tan|Jianhao|Tan Jian Hao|Jianhao Tan
Sherrin and Yixi|Sherrinandyixi|Sherrin & Yixi||5200000
Mingweirocks|Ming Wei|Mingwei Rocks
MiniMoochi|Celine Leong|Mini Moochi
Dharni|Dharni Ng|Dharni Ng
Doctor Tristan Peh|Dr Tristan Peh|Tristan Peh
Zermatt Neo
DancingBacons|Dancing Bacons
Rayner Teo
Dong ASMR
Loi Liang Yang
Peggie Neo
Avi Dixit|What the Fish
BrandonTan91|Brandon Tan|Brandon Tan
Sneaky Sushii
TiffwithMi|Tiffanie and Michy Lim|Tiffany and Michy|Tiffwithmi
Ridhwan Azman
Jamie Chua
Naomi Neo
Jaze Phua
Ghib Ojisan
Sean Foo
The Swiftologist|Swiftologist
Steven Lim
Xiaxue|Wendy Cheng
Arian Teo
Jestinna Kuan
Spicyuuu
Eden Ang
Munah and Hirzi|MunahHirzi|Munah & Hirzi|Munah and Hirzi
Munah Bagharib|Munah
Hirzi Zulkiflie|Hirzi
Ministry of Funny
Graceglazee|Grace Glazee|Grace Glazee
Mongabong|Mongchin Yeoh|Mong Chin|Mongchin Yeoh
Debbie Soon
Overkill Singapore|Overkill||147000
Tosh Rock|Tosh Zhang
Aiken Chia
AimRun|Aim Run
Umehara Keiji
Michelle Chong|The Michelle Chong Channel
Supercatkei|Denise Teo
Annette Lee
mrbrown|Mr Brown|mrbrownshow|Lee Kin Mun
Jordan Chua
Darshen|Darshen Kuna|Darshen K|Darshen Kuna
Willabelle Ong
Mabel Kee
Luke Chan|Lukeychan
Preetipls|Preeti Nair
Eunice Annabel|Eunice Annabel Lim
Melissa Koh|Melissa Celestine Koh
Chow Jia Hui
Xenia Tan
Karyn Wong
Saffron Sharpe
Dr Wealth
IreneDAO|Irene Zhao|IreneDAO
Zaki Hussain
Seth Lui|SETHLUI
Adam Khoo|@AdamKhoo
Dewy Choo|@dewychoo_
Bert and Lulu|Bert & Lulu|Bertandlulu|@bertandlulu
Crystabel Tan|@CrystabelTan
Andy Yong|Andy Yong Films|@andyyongfilms
SPEISHI|Soh Pei Shi|Speishi|@speishi
Sanghavi and Senthil|Sanghavi & Senthil|@SanghaviandSenthil
Shawneydepp|Shawney Depp|Shawne Koh|@shawneydepp
Butterworks|@Butterworks
The Meatmen|Meatmen|The Meatmen Channel|themeatmen|@themeatmensg
KitchenTigress|Kitchen Tigress|Mack Lim|@kitchentigress
Trev and Abbey|Trevmonki|Trev & Abbey|Trev Tham|@TrevandAbbey
Georgia Caney|@GeorgiaCaney
The BenZi Project|BenZi Project|@TheBenZiProject
SG Bearded Aquarist|@SGBeardedAquarist
Miss Tam Chiak|Misstamchiak|Maureen Ow|@Misstamchiak
Lisa's Adulting in Singapore|@LisaAdultinginSingapore
crinacle|Crin|@crin
Jebbey Family|Jebbey|@jebbey
Certified Rascals|@CertifiedRascals
The Backstage Bunch|Backstage Bunch|@TheBackstageBunch
Dear Straight People|@DearStraightPeople
Kelvin Learns Investing|@KelvinLearnsInvesting
BenRanAway|Ben Ran Away|@BenRanAway
Outcasts|Outcasts SG|@outcastssg
1M65|Loo Cheng Chuan|@1m65
Aram Pan|Singapore360|@arampan
Marcus and Gladys|Sim and Bay|Simandbay|@simandbay
Nicole Chang Min|@nicolechangmin
Bencercise|@Bencercise
Karen Foo|Study With Britney|Britney|@StudyWithBritney
Tim Talks Money|@timtalksmoney
Felyn Tan|@imfelyn
Jeremy Tan|Jeremy Tan Magic|@jeremytanmagic
NCHProductions|NCH Productions|@NCHProductions
LoneWolfHBS|@LoneWolfHBS
Teoh Yi Chie|Parka Blogs|Teoh on Tech|@teohyc
Kelvin Seet|@KSeet
musselsg|Mussel SG|@musselsg
Yan Kay Kay|@yankaykay
Rachell Tan|pxdkitty|@pxdkitty
nelsontyc|Nelson Tan|@nelsontyc
Nyen Gao|Nyen|@NyenGao
MyIndianLyf|@Myindianlyf
JulianTechTM|Julian Tech|@JulianTechTM
The Cosplay Chronicles|@TheCosplayChronicles
Keith James Chua|@KeithJamesChua
Wordweed|@wordweed
Nicole Alexa Choo|Nicole Choo|@Nicolealexachoo
Food League SG|Food League|@FoodleagueSg
Zakirah Zainal|@ZakirahZainal
Simply Suba|Simply Suba Vlogs|@simplysuba
Ali Eats|@alieats
Josh Tan|TheAstuteParent|The Astute Parent|@joshconsultancy
TheCommonFolks SG|The Common Folks|TheCommonFolks|@thecommonfolkssg
Rayston Heem|@RaystonHeem
Nalla Iruku|@NallaIruku2023
Georgene Loh|Haus by G|@HausByG
Jeanette's World|Jeanette|@JeanettesWorld
Nerisha's Vlog|Nerisha's Vlog in Singapore|@NerishasVlog
Demi Zhuang|@DemiZhuang
The Financial Coconut|@TheFinancialCoconutTFC
Eric Chiew|@savvyericchiew
Swizzyinsg|Swizzy in SG|@Swizzyinsg
Daren Yoong|@DarenYoong
Jasper Tan|@vilecorpses88
Kaizer Ho|@KaizerHo
Joey Choy|@JoeyChoy
Fellow Neighbour|@fellowneighbour
Greg's Big Eats|Gregory Leow|@GregoryLeow
SuperDuper Heng|@superduperheng
Yah Lah But|Yah Lah But Podcast|@YahLahBut
The Genesis Family|Genesis Family|@TheGenesisFamily
Chicken Genius Singapore|Chicken Genius|@ChickenGeniusSingapore
The Fifth Person|Fifth Person|@TheFifthPersonChannel
Max Chernov|@maxchernov
The Daily Ketchup|The Daily Ketchup Podcast|Daily Ketchup|@thedailyketchuppodcast
Uncover65|Uncover 65|@uncoversixtyfive
Z-Axis Dance Crew|Z-Axis|@zaxisdancecrew
Mummy's Masala|@mummysmasala
Legocraze|@LegocrazeZ
The Habits Doctor|@thehabitsdoctor
KellysKomedy|Kelly's Komedy|@kellyskomedy
KG Living in SG|@kglivinginsg-2530
Inno Mom in SG|@innomominsgbyashathaj202
ieatishootipost|Leslie Tay|@ieatishootipost
The Lee Family|@famileesg
Cool Mum Dianna|Dianna Lee|@coolmumdianna
Shuba Vlogs|@ShubasVlogs
Sylvia in Singapore|@sylvialovesg
Typicalben|Benjamin Toh|Typical Ben|@typicalben
Chloe Lim|@ChloeLim
Ethan and Jason|Ethan & Jason|@EthanJason-hj1kp
`
// kept only when the channel's own page gives Singapore as its country (ytcountry.cjs checks them). Left out by hand although their page says
// Singapore, because nothing shows a Singapore creator behind them (clip farms, AI or faceless channels, no description): Mechanic Mike,
// Kboy Outdoors, KnightLife, JERRYMiM, Sketchie, Lilac Cho, toripu, John Lu Talk Stock, Dan Politics, Drifter D. Left out because the page
// says another country: im_siowei (Malaysia), SuperPrincessjo and Vijay and Vaishu (India), Wong Pang Zhen (Malaysia), Leovannn, Jochevan,
// Eviday, Nixify, Olive's Branch; or none: DribletX, Dicson Teck, Gibbon Travelogue, HongisBored.
const UNSURE = `
im_siowei|Siowei|@im_siowei
SuperPrincessjo|Super Princess Jo|@SuperPrincessjo
Vijay and Vaishu|Vijay & Vaishu|@VijayandVaishu
SwimtoFly|Swim to Fly|@Swimtofly
JemiDove|Jemima Loke|@JemiDove
Wong Pang Zhen|@WongPangZhen
LateZ Animations|LateZ|@LateZAnimations
It's Ivan|@AllatonceIvan
Charissahoo|Charissa Hoo|@Charissahoo
Leovannn|@Leovannn
YDCB|YDCB Games|@YDCB
DribletX|@DribletX
Dicson Teck|@DicsonTeck
Olive's Branch|@OlivesBranch
MrPianoMinion|@MrPianoMinion
katyj98|@katyj98
NoPengoo|@nopengoo
Super Vinz|@SuperVinz
Lucas Wong|@LucasWongYT
Daryl and Daniel|Daryl & Daniel|@DarylandDaniel
Big Big Belly|@bigbigbelly
MoveWithHua|@Xu3huiii
tigermiyaw|@tigermiyaw
Simplyx Remae|@simplyxremae7169
ireneblchua|Irene Chua|@ireneblchua
Bracer Jack|@BracerJack
sabyloves|Saby|@sabyloves
The Travel Intern|@thetravelintern
Zacky The Pianist|@ZackyThePianist
Falbere|@FalbereChan
Typical Lion|@typicallion
Jochevan|@Jochevan
Eviday|@Evitaeviday
Nixify|@Nixify8
Gibbon Travelogue|@gibbontravelogue
HongisBored|Hong is Bored|@HongisBored
Shawn Iskandar|@ShawnIskandar
Nini Jiang|ninijiang|@ninijiang
jyeoms|@jyeoms
`
// every channel seen: YouTube's channel search (people/yt-discover.json, with the country from its about page), HypeAuditor's lists
const disc = JSON.parse(fs.readFileSync(D + 'people/yt-discover.json', 'utf8'))
const lists = JSON.parse(fs.readFileSync(D + 'people/yt-lists.json', 'utf8'))
const loose = (x) => String(x ?? '').toLowerCase().replace(/^@/, '').replace(/[^a-z0-9]/g, '')
const byHandle = new Map(), byTitle = new Map()
for (const x of Object.values(disc.ch)) {
  const o = { title: x.title, handle: x.handle, subs: x.subs, country: disc.country[x.id] ?? null }
  if (x.handle && !(byHandle.get(loose(x.handle))?.subs > o.subs)) byHandle.set(loose(x.handle), o) // copycats differ only in punctuation
  const t = loose(x.title); if (!byTitle.has(t) || byTitle.get(t).subs < o.subs) byTitle.set(t, o)
}
for (const x of lists) {
  const o = { title: x.name, handle: x.handle ? '@' + x.handle : null, subs: x.subs, country: null }
  if (x.handle && !byHandle.has(loose(x.handle))) byHandle.set(loose(x.handle), o)
  const t = loose(x.name); if (x.subs && (!byTitle.has(t) || byTitle.get(t).subs < o.subs)) byTitle.set(t, o)
}
const ranked = new Set(lists.filter((x) => x.src.some((s) => /HypeAuditor|youtubers\.me/.test(s))).map((x) => loose(x.name)))
const out = [], seen = new Set()
const take = (line, unsure) => {
  const parts = line.split('|'); const handle = parts.find((p) => p.startsWith('@')); const [name, ...rest] = parts.filter((p) => !p.startsWith('@'))
  if (seen.has(name)) return
  let subs = Number(rest.at(-1)) || 0; if (subs) rest.pop()
  const via = rest.length >= 2 && rest.at(-2) === '' ? rest.splice(-2, 2)[1] : null
  let ch = handle ? byHandle.get(loose(handle)) : null
  if (!ch && handle) { ch = byTitle.get(loose(name)) ?? null; if (ch) console.log('  ', handle, 'not seen; by name:', ch.title, ch.handle) }
  if (unsure && ch?.country !== 'Singapore') { console.log('  left out (country ' + (ch?.country ?? 'not checked') + '):', name); return }
  const src = cand[via ?? name] ?? cand[rest.at(-1)] ?? Object.values(cand).find((c) => [c.name, ...c.aliases].includes(name))
  if (!subs) subs = ch?.subs ?? src?.subs ?? byTitle.get(loose(name))?.subs ?? 0
  if (!subs) { console.log('  no channel for', name); return }
  seen.add(name)
  out.push({ name, aliases: rest.filter((a) => a && a !== name && !/^\d+$/.test(a)), sig: subs, channel: ch?.handle ?? src?.handle ?? src?.channel ?? null, ranked: ranked.has(loose(name)) || ranked.has(loose(ch?.title)) })
}
for (const line of KEEP.trim().split('\n')) take(line, false)
for (const line of UNSURE.trim().split('\n')) take(line, true)
const big = new Set(fs.readFileSync(__dirname + '/creators.cjs', 'utf8').split('\n').filter((l) => /!\s*$/.test(l)).flatMap((l) => l.replace(/!\s*$/, '').split('|').map((x) => x.trim())))
for (const n of ['Night Owl Cinematics', 'Munah and Hirzi', 'Dharni', 'Ghib Ojisan']) big.add(n)
const wiki = new Set(['Night Owl Cinematics', 'Ryan Tan', 'JianHao Tan', 'Ghib Ojisan', 'The Swiftologist', 'Michelle Chong', 'Annette Lee', 'Sean Foo', 'mrbrown', 'Xiaxue', 'Wah!Banana', 'Sylvia Chan'])
for (const o of out) {
  const c = cand[o.name] ?? {}, src = c.src ?? ''
  o.fame = (big.has(o.name) || o.aliases.some((a) => big.has(a)) ? 4 : 0) + (wiki.has(o.name) ? 2 : 0) + (/wiki.sg/.test(src) ? 1 : 0) + (/hand list/.test(src) ? 1 : 0) + (/rankings/.test(src) || o.ranked ? 1 : 0)
}
const rank = (k) => { const r = {}; [...out].sort((a, b) => b[k] - a[k]).forEach((o, i) => (r[o.name] = i)); return r }
const rs = rank('sig'), rf = rank('fame')
for (const o of out) { o.subs = o.sig; o.sig = Math.round((1000 - (rs[o.name] + rf[o.name]) / 2) * 1e7) + o.subs }
out.sort((a, b) => b.sig - a.sig)
fs.writeFileSync(D + 'ext/sg-youtuber.json', JSON.stringify(out, null, 1))
for (const o of out) console.log(String(o.subs).padStart(9), o.fame, o.name, o.aliases.length ? '(' + o.aliases.join(', ') + ')' : '')
console.log(out.length, 'YouTubers')
