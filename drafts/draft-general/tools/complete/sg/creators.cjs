// Singapore's internet personalities (YouTubers, TikTok and Instagram creators, bloggers, streamers, podcasters, DJs) for
// "Name a famous Singaporean." and "Name a Singaporean singer, actor or actress.": most of them have no Wikidata item.
//   node creators.cjs     reads list-build/complete/sg/creators/ (wikisg.json and the ranking pages saved as .txt)
//                         and writes list-build/complete/sg/ext/sg-creators.json [{ name, aliases, src, big }]
// Sources: wiki.sg's people categories; the Singapore creator rankings and guides saved in creators/ (HypeAuditor, Tryklint,
// Koldigital, Halotech, Meltwater, AJ Marketing, Influo, Heepsy, vidIQ, Medialist); and the hand list below.
// A hand line ending in "?" is kept only if one of those sources names it too (name or handle). "!" marks the best known.
const fs = require('fs'), path = require('path')
const DIR = 'C:/Users/weibi/minitude/list-build/complete/sg/creators'
const OUT = 'C:/Users/weibi/minitude/list-build/complete/sg/ext/sg-creators.json'
const key = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '')

const HAND = `
Xiaxue|Wendy Cheng|Cheng Yan Yan !
Naomi Neo !
JianHao Tan|Jianhao|Tan Jian Hao !
Ryan Tan|Ryan Tan NOC !
Sylvia Chan|Sylvia Chan NOC !
Aiken Chia !
Dee Kosh|Darryl Koshy !
Preetipls|Preeti Nair !
Subhas Nair
mrbrown|Mr Brown|Lee Kin Mun !
Zermatt Neo !
Munah Bagharib|Munah !
Hirzi Zulkiflie|Hirzi !
Jade Rasif|DJ Jade Rasif !
Andrea Chong|Dreachong
Christabel Chua|Bellywellyjelly
Melissa Koh|Melissa Celestine Koh|Melissackoh
Mongchin Yeoh|Mongabong
Yoyo Cao
Rachel Wong
Debbie Soon
Willabelle Ong
Nicole Choo
Tammy Tay
Jamie Chua !
Kim Lim
Velda Tan
Rachel Lim
Dewy Choo|Choo Wen Xuan
Steven Lim
Ris Low
Amos Yee
Annette Lee
Ghib Ojisan
Chloe Ting
Sherrin and Yixi|Sherrin & Yixi|Sherrinandyixi
Dharni Ng|Dharni
Arian Teo
Spicyuuu
Cavin Chua Kar Shin|Cayydences|Caydences|Cavin Chua
Luke Chan|Lukeychan
Faris Samri
Joey Quek
Dorothy Soh|Dotzsoh
Dianna Lee|Cool Mum Dianna|Coolmumdianna
Farah Azra|Farah Azraa
Deborah Kwek|Deborah Kwek Gilbert
Mabel Kee
Supercatkei|Denise Teo
Sean Foo
Amandy
Luqmaan|Luqmanshii
Jaze Phua
Zaki Hussain
AimRun
Ian Thio
Darshen|Darshen Kuna
Daniel Ang|Daniel Food Diary
Seth Lui|Sethlui
Brad Lau|Ladyironchef|Lady Iron Chef
Lennard Yeong
Hannah Cheng-Bradshaw
Aimee Cheng-Bradshaw
Soh Pei Shi
Tristan Peh|Doctor Tristan Peh|Dr Tristan Peh
Rayner Teo
Adam Khoo
Loi Liang Yang
Kong Hee
Joseph Prince
Sneaky Sushii
Wukong|DJ Wukong|Alfy Ngor
The Swiftologist
Yung Raja
ShiGGa Shay
Jasmine Sokko
Tosh Rock|Tosh Zhang
Nathan Hartono
Benjamin Kheng
Fakkah Fuzz
Han Hui Hui
Roy Ngerng
Titus Low
Paul Foster
Peggie Neo
Eden Ang
Eunice Annabel
Mae Tan
Sonia Chew
Joakim Gomez
Kevin Lester|TheLionCityBoy
Kumar
Sharul Channa
Jinx Yeo
Glenn Yong
Hayley Woo
Jayley Woo
MiniMoochi|Minimoochi
Celine Leong|Moochi?
Mingweirocks|Daddy Ming?
Ryan Kwak?
Avi Dixit?
Keith Inks?
Joshua Alexius?
Vincent Sin?
Dr Hen Says|Dr Hen?
Draculin|Uwudracu?
Natalie Dau?
Mazhai Megan|Mazhaiii?
Kang Wei|8Foodlab?
Grace Glazee?
Winnie Tia|Winnietia?
Chloe L|Chloeabeth?
Janice Yoong?
Jeryl?
Akaei Ray?
Silvy Wang?
Danial Ron?
Kimberly Tham?
Cheryl Tay?
Jordan Chua|Legocrazee?
Dyce and Ce|Dyce?
DancingBacons?
Iskandar Rahman|Iskandarohyeah?
Bert and Lulu|Bert & Lulu?
Brandon Tan|BrandonTan91?
Rachel Ly?
Miyagi?
Bongqiuqiu|Qiu Qiu?
Nellie Lim?
Sheena Phua?
Lan Chen?
`
// people on wiki.sg who are known only for one news incident (private people), and pages that are not people
const NOT = new Set(['Htoo Ank Wai (Crying NDP guy)', 'Mossammad Sobikun Nahar', 'Phoon Chiu Yoke (Badge Lady)', 'Raymond (Dancing Singapore Man On TikTok)', 'Naomi Black (Baby N)', 'Parti Liyani', 'Kai Kai, Jia Jia & Le Le (Singapore Pandas)', 'Ms Puiyi (Malaysian Model)', 'Clicknetwork', 'Millennials of Singapore', 'Mothership (Singapore Online Publication)', 'Night Owl Cinematics (NOC)', 'Our Grandfather Story', 'Rice Media', 'TheSmartLocal (TSL) Media Group', 'Titan Digital Media', 'Wah!Banana', 'Happeepill Show'])
const DESCRIPTOR = /^(singapore(an)?\b.*|malaysian model|bling empire.*|mermaid girl|.*politician|.*businessman|.*businesswoman|.*billionaire|.*entrepreneur|.*influencer|.*youtuber|.*content creator|.*athlete|.*actress|.*actor|.*musician|.*dancer|.*dj|.*doctor|.*lawyer|.*activist|.*academic|.*designer|.*journalist|.*chef|.*cosplayer|.*entertainer|mister singapore|mr world singapore.*|miss singapore universe.*|ceo of grab|secretlab|ven\. .*|propertylimbrothers|flying dutchman|baby n|2wo|the smiling afro|sugaresque|ma yi duo|beow tan|ling xiao|blysk|nutz|kellykanez|lukeychan|tiffwithmi|irenedao|skl0)$/i

const corpus = fs.readdirSync(DIR).filter((f) => f.endsWith('.txt')).map((f) => fs.readFileSync(path.join(DIR, f), 'utf8')).join('\n')
const wikisg = JSON.parse(fs.readFileSync(path.join(DIR, 'wikisg.json'), 'utf8'))
const corpusKey = key(corpus + '\n' + Object.keys(wikisg).join('\n'))

const out = new Map(), held = []
const put = (name, aliases, src, big) => {
  aliases = aliases.filter((a) => /^[ -~À-ɏ]+$/.test(a))
  const k = key(name); const o = out.get(k)
  if (o) { for (const a of aliases) if (!o.aliases.includes(a) && key(a) !== k) o.aliases.push(a); if (!o.src.includes(src)) o.src.push(src); o.big ||= big; return }
  out.set(k, { name, aliases: aliases.filter((a) => key(a) !== k), src: [src], big })
}
// wiki.sg: "Name (Other name)" or "Name (Singapore Influencer)"
const CREATOR_CATS = /Creator|Influenc|Internet|DJs|Artistes|Models|Pageant/
for (const [title, cats] of Object.entries(wikisg)) {
  if (NOT.has(title)) continue
  const m = /^(.+?)\s*\((.+)\)$/.exec(title)
  const name = m ? m[1] : title; const extra = m && !DESCRIPTOR.test(m[2].trim()) ? [m[2].trim()] : []
  put(name, extra, cats.some((c) => CREATOR_CATS.test(c)) ? 'wiki.sg (creator)' : 'wiki.sg', false)
}
for (const line of HAND.trim().split('\n')) {
  let l = line.trim(); const big = l.endsWith('!'); const unsure = l.endsWith('?'); l = l.replace(/\s*[!?]$/, '')
  const [name, ...aliases] = l.split('|').map((x) => x.trim())
  if (unsure && ![name, ...aliases].some((x) => key(x).length >= 4 && corpusKey.includes(key(x)))) { held.push(l); continue }
  put(name, aliases, unsure ? 'creator rankings' : 'hand list (creators)', big)
}
const list = [...out.values()].map((o) => ({ ...o, src: o.src.join(', ') }))
fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(list, null, 1))
console.log(list.length, 'people,', list.filter((o) => /creator|hand list|rankings/.test(o.src)).length, 'of them creators;', held.length, 'held back (no source names them):', held.join(' · '))
