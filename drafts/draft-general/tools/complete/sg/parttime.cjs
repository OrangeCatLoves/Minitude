// "Name a part-time job Singapore students do.": the part-time, holiday and gig jobs Singapore teenagers and students (secondary school,
// JC, poly, ITE, before and after NS) commonly take up. From the job guides of TheSmartLocal, Dollars and Sense, MoneySmart (Yahoo),
// SmileTutor, Indeed Singapore's student part-time listings and the SgPartTimeAgency Telegram channel (9 Dec 2026), checked by hand.
// Rarity is the order below, set by hand: the jobs most students have done or seen first (F&B, banquet, retail, promoter, tuition).
// The other names are the short forms players type ("banquet", "warehouse", "packing", "McDonald's").
//   node parttime.cjs     writes ext/sg-parttime.json
const fs = require('fs')
const OUT = 'C:/Users/weibi/minitude/list-build/complete/sg/ext/sg-parttime.json'
// name | other names
const LIST = `
F&B crew|F&B|F&B service crew|food and beverage|service crew|waiter|waitress|server|restaurant crew|restaurant server|cafe crew|F&B server|F&B staff|food server
Banquet server|banquet|banquet crew|banquet staff|banquet waiter|banquet waitress|banqueting|hotel banquet|banquet part time|banquet helper|event server
Retail assistant|retail|sales assistant|retail associate|shop assistant|sales associate|retail crew|salesperson|sales staff|retail sales|shop crew
Promoter|sales promoter|roadshow promoter|product promoter|roadshow|roadshow sales|booth promoter|promoting
Tuition teacher|tutor|private tutor|home tutor|tuition|tutoring|giving tuition|tuition tutor|online tutor
Cashier|cashiering|checkout cashier
Warehouse packer|warehouse|packer|packing|warehouse assistant|warehouse worker|warehouse crew|packing job|fulfilment packer|order packer
Event crew|events|event staff|event helper|event assistant|events crew|event part time
Fast food crew|McDonald's crew|McDonald's|KFC crew|fast food|burger crew|Burger King crew|Jollibee crew|fast food restaurant crew
Stocktake|stocktaking|stock take|stock taking|stock counter|stock count|inventory counter|inventory count|stock checker
Barista|coffee barista|cafe barista
Bubble tea crew|bubble tea|BBT crew|bubble tea maker|LiHO crew|KOI crew|Chicha San Chen crew|Mr Coconut crew|bubble tea staff
Usher|event usher|wedding usher|concert usher
Flyer distributor|flyers|flyering|distributing flyers|giving out flyers|leaflet distributor|flyer giver|flyer distribution
Kitchen helper|kitchen assistant|kitchen crew|kitchen hand|kitchen helper|commis|prep cook|food prep
Dishwasher|dishwashing|kitchen steward|steward|dish washer
Admin assistant|admin|administrative assistant|office assistant|clerk|admin clerk|temp admin
Data entry|data entry clerk|data entry assistant|data entry operator
Delivery rider|food delivery|food delivery rider|GrabFood rider|Grab rider|Foodpanda rider|foodpanda|Deliveroo rider|deliveroo|delivery|food rider
Survey interviewer|survey|surveyor|market research interviewer|survey taker|door to door survey|field interviewer|market survey
Swimming instructor|swim coach|swimming coach|swimming teacher|swim instructor|swim teacher
Lifeguard|life guard|pool lifeguard|beach lifeguard
Sports coach|coach|sports coach assistant|football coach|badminton coach|assistant coach|sports instructor
Babysitter|babysitting|nanny|child minder|childminder
Supermarket assistant|supermarket crew|NTUC crew|FairPrice crew|supermarket staff|Giant crew|Sheng Siong crew|cold storage crew
Convenience store crew|7-Eleven crew|7-Eleven|Cheers crew|convenience store assistant|7-11 crew
Theme park crew|Universal Studios crew|USS crew|attractions crew|ride operator|Adventure Cove crew|Sentosa crew|park crew
Cinema crew|GV crew|Golden Village crew|Shaw crew|Cathay crew|cinema usher|cinema staff|movie theatre crew
Bakery assistant|bakery crew|bakery|bakery staff|BreadTalk crew|bakery sales
Call centre agent|call centre|telemarketer|telemarketing|telesales|customer service officer|cold caller|customer service
Receptionist|front desk|front desk assistant|reception|front office assistant
Housekeeping|room attendant|hotel housekeeper|housekeeper|housekeeping attendant|chambermaid
Cleaner|cleaning|office cleaner|part time cleaner
Model|modelling|modeling|freelance model|runway model|fashion model|photoshoot model
Film extra|extra|background actor|drama extra|movie extra|acting extra|extras|background talent
Exam invigilator|invigilator|invigilating|exam invigilating
Relief teacher|MOE relief teacher|contract teacher|untrained teacher|relief teaching
Teaching assistant|tuition centre assistant|tuition assistant|class assistant|TA
Enrichment instructor|enrichment teacher|coding instructor|robotics instructor|art instructor|enrichment coach|STEM instructor
Camp facilitator|facilitator|outdoor facilitator|camp instructor|adventure facilitator|programme facilitator|camp trainer
Music teacher|piano teacher|guitar teacher|violin teacher|music tutor|music instructor
Dance instructor|dance teacher|dance coach
Brand ambassador|BA|temp brand ambassador
Photographer|event photographer|freelance photographer|wedding photographer
Photobooth crew|photobooth attendant|photo booth crew|photobooth operator
Emcee|MC|host|event host|event emcee
Mascot|mascot performer|mascot suit|costume character
Mystery shopper|mystery shopping|secret shopper
Crowd puller|crowd filler|audience member|studio audience|paid audience|seat filler
Ball picker|ball boy|ball girl|ball kid|ballboy|tennis ball picker|ball crew|golf ball picker
Merchandiser|shelf stacker|restocker|restocking|stocker|shelf packer|stock replenisher|replenishment crew
Hawker stall assistant|hawker assistant|stall assistant|hawker helper|drinks stall assistant|hawker|food stall assistant
Bartender|bar crew|bar staff|bar back|barback
Food sampler|product sampling|sampling crew|food sampling|sampling promoter|sampling
Video editor|video editing|freelance video editor|editor
Graphic designer|graphic design|freelance designer|designer
Social media assistant|social media|social media manager|social media intern|content moderator
Content creator|influencer|TikToker|YouTuber|UGC creator|streamer
Copywriter|freelance writer|writer|content writer|blogger
Translator|translation|interpreter
Library assistant|library|library helper|library crew
Lab assistant|lab intern|laboratory assistant|research assistant
Research study participant|research participant|study participant|paid study|psychology experiment|user testing|focus group
Game tester|QA tester|playtester|games tester
Pet sitter|pet sitting|cat sitter|pet care assistant|pet boarding
Dog walker|dog walking
Pet groomer assistant|pet grooming|grooming assistant|dog groomer
Car wash|car washer|car washing|car detailer|car grooming
Mover|moving|removalist|movers|moving helper|house mover
Delivery assistant|lorry attendant|driver's assistant|delivery helper|van assistant|lorry assistant
Courier|parcel delivery|parcel courier|last mile delivery|delivery driver
Logistics assistant|logistics|logistics crew|logistics helper
Hamper packer|hamper packing|gift packer|gift wrapper|gift wrapping
Florist assistant|florist|flower arranger|floral assistant
Stagehand|backstage crew|concert crew|stage crew|technical crew|roadie|set up crew|AV crew
Marshal|race marshal|event marshal|run marshal|traffic marshal|road marshal
Ticketing crew|ticket checker|ticketing|ticket scanner|ticketing assistant|box office
Golf caddie|caddie|caddy|golf caddy
Face painter|face painting|balloon sculptor|balloon artist|caricature artist|henna artist
Festive temp|Christmas temp|CNY temp|festive retail crew|Christmas crew|festive crew
Election official|polling agent|counting agent|election duty|polling station
Census interviewer|census|census enumerator|census officer
NDP crew|National Day Parade crew|NDP|parade crew
Sports event crew|sports crew|race crew|marathon crew|race pack collection crew
Gym assistant|gym front desk|fitness centre assistant|gym crew
Petrol station attendant|petrol kiosk crew|pump attendant|petrol station crew
Valet|valet parking|car jockey
Pharmacy assistant|pharmacy|Guardian crew|Watsons crew|retail pharmacy assistant
Optical assistant|optical retail|optician assistant
Phone shop crew|mobile phone retail|telco retail|Singtel retail|StarHub retail|M1 retail
`
const rows = LIST.trim().split('\n').map((l) => l.split('|').map((s) => s.trim()))
const out = rows.map(([name, ...aliases], i) => ({ name, aliases: [...new Set(aliases.filter((a) => a && a.toLowerCase() !== name.toLowerCase()))], sig: rows.length - i }))
fs.writeFileSync(OUT, JSON.stringify(out, null, 1))
console.log(out.length, 'part-time jobs')
