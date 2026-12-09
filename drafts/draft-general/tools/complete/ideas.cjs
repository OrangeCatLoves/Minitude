// Two suggested General questions (owner, 9 Dec 2026): "Name a payment method." and "Name a crime." Wikidata was measured first
// (probe4.cjs): its payment items are mostly cryptocoins and tickets and miss everyday ones (Venmo, Klarna, GrabPay); its crime items
// mix in things that are crimes only somewhere (abortion, heresy, alcoholism) and "crime in <country>" pages. So both are hand lists,
// in order of how well known they are (the order sets the rarity), each line "Name|other name|other name".
// KEPT by the owner on 9 Dec 2026 as General questions 319 and 320 (gems: Cowrie shells, Embracery; ideas/gems.json).
// Crime leaves out, for the owner to decide, sexual offences and atrocities (LEFT_OUT below, shown on the sheet).
//   node ideas.cjs      writes list-build/complete/ideas/<id>.json and the review sheet list-build/complete/ideas/index.html
const fs = require('fs'), path = require('path')
const OUT = 'C:/Users/weibi/minitude/list-build/complete/ideas'; fs.mkdirSync(OUT, { recursive: true })

const PAYMENT = `Cash|banknotes|notes|coins|hard cash|paper money
Credit card|credit
Debit card|debit|bank card|ATM card
Bank transfer|wire transfer|money transfer|electronic funds transfer|EFT|online transfer|online banking
Cheque|check|bank cheque|e-cheque
PayPal
Apple Pay
Google Pay|GPay|Google Wallet|Tez
Contactless payment|contactless|tap to pay|tap and go|NFC payment|payWave|tap card
Visa|Visa card
Mastercard|MasterCard card
QR code payment|QR payment|scan to pay|QR code|QR
Mobile payment|phone payment|pay by phone
Buy now, pay later|BNPL|buy now pay later|pay later
Cryptocurrency|crypto|cryptocurrencies
Bitcoin|BTC
Gift card|gift voucher|gift certificate
Voucher|coupon|vouchers
Cash on delivery|COD|collect on delivery
Direct debit|debit order|automatic payment|autopay
Digital wallet|e-wallet|ewallet|mobile wallet|electronic wallet
American Express|Amex
Alipay
WeChat Pay|WeChat|Weixin Pay
Samsung Pay|Samsung Wallet
Venmo
Cash App|Square Cash
Western Union
Instalment plan|installment|installments|instalments|installment plan|payment plan|hire purchase
Standing order|recurring payment
Prepaid card|stored-value card|stored value card|prepaid debit card|top-up card
Klarna
Afterpay|Clearpay
Zelle
Money order|postal money order
Traveller's cheque|traveler's check|travellers cheque|travelers cheques|traveller's cheques
Barter|bartering
Store credit|store card|store account
UnionPay|China UnionPay
Bank draft|banker's draft|demand draft|cashier's check|cashier's order
MoneyGram
Wise|TransferWise
Revolut
Stripe
Square
Amazon Pay
JCB
Discover|Discover card
Diners Club
Maestro
UPI|Unified Payments Interface
Paytm
PhonePe
Pix
M-Pesa|Mpesa
PayNow
NETS
GrabPay|Grab
Octopus card|Octopus
Oyster card|Oyster
EZ-Link|EZLink|EZ Link card
Suica
Ethereum|Ether|ETH
Dogecoin|Doge
Litecoin
Tether|USDT
Layaway|lay-by|layby
IOU|promissory note|I owe you
Letter of credit
Loyalty points|reward points|points|air miles|frequent flyer miles
Meal voucher|luncheon voucher|meal ticket|Ticket Restaurant
Food stamps|SNAP|EBT
Charge card
Fuel card
Interac|Interac e-Transfer
RuPay
Swish
Vipps
MobilePay
iDEAL
Bancontact
Bizum
Blik
Twint
Giropay
Sofort|Klarna Sofort
Trustly
Paysafecard
Skrill
Neteller
Payoneer
Apple Cash
Shop Pay
Meta Pay|Facebook Pay
Affirm
Sezzle
Zip|Zip Pay|Zip Money|Quadpay
Atome
Paidy
GCash
Maya|PayMaya
Touch 'n Go eWallet|Touch n Go|TNG|Touch 'n Go
DANA
OVO
GoPay
ShopeePay
LINE Pay
PayPay
Rakuten Pay
Kakao Pay|KakaoPay
Naver Pay
Toss
PayLah!|DBS PayLah|PayLah
TrueMoney
PromptPay
MoMo
ZaloPay
VNPay
Boost
DuitNow
FPX
QRIS
SGQR
PayMe
Mercado Pago
Boleto|boleto bancário
OXXO|OXXO Pay
SPEI
Nequi
Yape
Easypaisa
JazzCash
bKash
MTN Mobile Money|MTN MoMo
Airtel Money
Wave
Opay
Mobile money
Mada
Fawry
Qiwi
YooMoney|Yandex Money
Mir|Mir card
Elo
Hipercard
Verve
Carte Bancaire|CB
Dankort
EFTPOS
BPAY
PayID|Osko
Lydia
Satispay
Payconiq
Tikkie
Remitly
Xoom
WorldRemit
Ria|Ria Money Transfer
Hawala|hundi
Remittance|remittances
Konbini payment|convenience store payment|konbini
Carrier billing|phone bill|mobile billing|direct carrier billing|pay by phone bill
Pay by bank|open banking payment|account-to-account payment
Real-time payment|instant payment|FAST|Faster Payments|faster payment system
SEPA transfer|SEPA|SEPA Direct Debit|SEPA credit transfer
SWIFT|SWIFT transfer
ACH|ACH transfer|ACH payment
Fedwire
CHAPS
BACS
GIRO|giro|bank giro
Telegraphic transfer|TT
Escrow
Bill of exchange
Postal order
Virtual card|virtual credit card
Biometric payment|palm payment|face payment|pay by face|Amazon One
Smartwatch payment|wearable payment|pay by watch
Central bank digital currency|CBDC|digital yuan|e-CNY|digital euro
Stablecoin
USD Coin|USDC
XRP|Ripple
Solana
Bitcoin Cash
Monero
Lightning Network
Payroll deduction|salary deduction
Tab|running a tab|on account|on credit
Tokens|token|arcade token|token coin
Cowrie shells|cowries|shell money
Gold coins|gold|gold coin
T-money
Pasmo
ICOCA
Opal card|Opal
Myki
Clipper card|Clipper
MetroCard
OMNY
Presto card|Presto
Leap card
Navigo|Navigo pass
SmarTrip
Ventra
CharlieCard|Charlie Card
EasyCard|Youyou card
iPass
Rabbit card|Rabbit
SimplyGo`

const CRIME = `Murder
Theft|stealing
Robbery
Burglary|break-in|breaking and entering|housebreaking
Shoplifting|shop theft
Fraud
Assault|assault and battery
Drug trafficking|drug dealing|dealing drugs|drug smuggling|drug trade
Kidnapping|abduction
Arson
Vandalism
Scam|scamming|con|con artist
Bribery|bribe|bribes
Corruption
Money laundering
Smuggling|contraband
Hacking|computer hacking
Drunk driving|drink driving|DUI|DWI|driving under the influence|drunk-driving
Speeding
Terrorism
Identity theft
Tax evasion|tax fraud|tax dodging
Embezzlement|misappropriation
Blackmail
Extortion
Manslaughter
Homicide
Car theft|motor vehicle theft|grand theft auto|auto theft
Pickpocketing|pickpocket
Mugging
Trespassing|trespass
Forgery
Counterfeiting|counterfeit money|counterfeit
Cybercrime|cyber crime
Perjury|lying under oath
Treason
Espionage|spying
Hijacking|skyjacking|plane hijacking
Human trafficking
Piracy|sea piracy|pirate
Poaching
Stalking
Harassment
Hit and run|hit-and-run
Jaywalking
Littering
Graffiti
Carjacking
Phishing
Domestic violence|domestic abuse
Animal cruelty|animal abuse
Illegal gambling|gambling
Loan sharking|loansharking|loan shark|ah long
Insider trading
Bank robbery
Armed robbery
Assassination
Attempted murder
Copyright infringement|software piracy|online piracy|illegal downloading
Drug possession|possession of drugs
Drug use|drug abuse|taking drugs|drug consumption
Rioting|riot
Looting
Fare evasion|fare dodging
Illegal parking|parking violation
Running a red light|red light running
Reckless driving|dangerous driving
Public intoxication|public drunkenness|drunk and disorderly
Disorderly conduct|disturbing the peace|breach of the peace
Loitering
Defamation
Libel
Slander
Contempt of court
Obstruction of justice
Perverting the course of justice
Conspiracy|criminal conspiracy
Racketeering
Ponzi scheme|pyramid scheme
Credit card fraud
Insurance fraud
Wire fraud
Securities fraud
Election fraud|electoral fraud|vote rigging|voter fraud|ballot stuffing
Bigamy
Illegal immigration|illegal entry|illegal border crossing
Overstaying|overstay|visa overstay
Desertion
Mutiny
Sedition
Price fixing
Bootlegging
Moonshining
Selling counterfeit goods|counterfeit goods|knockoffs|fakes
Cyberbullying
Doxxing|doxing
Swatting
Ransomware|ransomware attack
DDoS attack|denial of service|denial-of-service attack
Road rage
Unlicensed driving|driving without a licence|driving without a license
Public urination
Indecent exposure|flashing
Prostitution|soliciting
Receiving stolen goods|handling stolen goods|fencing|possession of stolen property
Squatting
Criminal damage|property damage
Wildlife trafficking|animal smuggling|ivory trade
Illegal logging
Illegal dumping|fly-tipping
Environmental crime|pollution
Grave robbing|grave robbery
Art theft
Welfare fraud|benefit fraud|benefits fraud
Mail fraud
Cheque fraud|check fraud|cheque kiting|check kiting
Criminal breach of trust|CBT|breach of trust
Cheating
Ticket touting|scalping|ticket scalping
Hooliganism|football hooliganism
Organised crime|organized crime|mafia|gangsterism
Contract killing|murder for hire|hitman
Serial murder|serial killing
Poisoning
Patricide
Matricide
Fratricide
Regicide
Weapons possession|illegal possession of a weapon|illegal firearms|gun possession|carrying a concealed weapon
Arms trafficking|gun running|gunrunning|arms smuggling
False imprisonment
False report|false accusation|wasting police time|making a false report
Impersonation|impersonating a police officer|impersonating a public servant
Price gouging
Bid rigging
Market manipulation|pump and dump
Accounting fraud
Bankruptcy fraud
Mortgage fraud
Romance scam
Advance-fee scam|419 scam|Nigerian prince scam|advance fee fraud
SIM swap fraud|SIM swapping
Card skimming|skimming
Data theft
Industrial espionage|corporate espionage|trade secret theft
Illegal wiretapping|wiretapping
Battery
Aggravated assault
Criminal intimidation|intimidation|making threats|threatening
Unlawful assembly
Prison escape|jailbreak|escaping from prison|escape from custody
Harbouring a fugitive|harboring a fugitive
Aiding and abetting|abetment
Public nuisance
Witness tampering
Tampering with evidence|evidence tampering|destroying evidence
Jury tampering
Mayhem
Embracery
Barratry
Misprision of felony|misprision
Simony
Smurfing
Kiting
Joyriding
Drag racing|street racing|illegal street racing
Driving while using a phone|texting while driving|using a phone while driving
Seat belt violation|not wearing a seat belt
Customs fraud|evading customs duty
Cigarette smuggling|contraband cigarettes
Piracy of the airwaves|pirate radio
Cattle rustling|rustling|horse theft
Burglary of a vehicle|car break-in
Bicycle theft|bike theft
Package theft|porch piracy
Catalytic converter theft
Wage theft
Cryptojacking
Click fraud
Spamming|spam
Malware|spreading malware|writing viruses
Cyberstalking`

// left out of "Name a crime" for now: the owner decides whether these belong in a light game
const LEFT_OUT = 'rape, sexual assault, molestation, outrage of modesty, child sexual abuse, child pornography, statutory rape, indecent assault, voyeurism, revenge porn, incest, bestiality, pimping, child abuse, child neglect, infanticide, genocide, war crime, crime against humanity, ethnic cleansing, torture, lynching, slavery, human sacrifice; and things that are crimes only in some countries: blasphemy, heresy, apostasy, adultery, sodomy, witchcraft, abortion, euthanasia'

const Q = [
  { id: 'misc-payment-method', category: 'Miscellaneous', gem: ['Cowrie shells', 'Small sea-snail shells used as money across Africa, Asia and the Pacific for thousands of years.'], prompt: 'Name a payment method.', rules: 'Any way of paying: kinds (cash, cheque, direct debit, buy now pay later, barter), card networks (Visa, UnionPay), wallets and payment apps anywhere in the world (PayPal, Alipay, GCash, Pix, M-Pesa), bank transfer systems (UPI, SEPA, PayNow), transit cards (EZ-Link, Octopus, Oyster) and cryptocurrencies used to pay (Bitcoin). Not currencies (dollar, yen: their own question), not banks.', list: PAYMENT, cuts: [12, 32, 70, 125, 185] },
  { id: 'misc-crime', category: 'Miscellaneous', gem: ['Embracery', 'The old crime of trying to bribe or sway a juror.'], prompt: 'Name a crime.', rules: 'An offence that is a crime in most countries: violent (murder, robbery), property (burglary, shoplifting), fraud and money (embezzlement, insider trading), online (phishing, hacking), traffic (drink driving, speeding), against the state or justice (treason, perjury), and old legal names (regicide, barratry). Not single events (a named heist), not punishments. Sexual offences and atrocities left out (owner to decide).', list: CRIME, cuts: [12, 30, 60, 100, 145] },
]

const TIER = ['Common', 'Uncommon', 'Rare', 'Exotic', 'Legendary', 'Mythic']
const key = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '')
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const rows = []
for (const q of Q) {
  const seen = new Map(), answers = []
  for (const line of q.list.split('\n').map((l) => l.trim()).filter(Boolean)) {
    const [name, ...aliases] = line.split('|').map((x) => x.trim())
    const clash = [name, ...aliases].find((n) => seen.has(key(n)))
    if (clash) { console.log(`  ${q.id}: "${name}" shares "${clash}" with "${seen.get(key(clash))}"; alias dropped`); }
    const own = [name, ...aliases].filter((n) => !seen.has(key(n)))
    if (!own.includes(name)) { console.log(`  ${q.id}: "${name}" already an answer: skipped`); continue }
    for (const n of own) seen.set(key(n), name)
    const i = answers.length, tier = q.cuts.findIndex((c) => i < c)
    answers.push({ name, aliases: own.filter((n) => n !== name), tier: tier < 0 ? 5 : tier, ...(name === q.gem[0] ? { gem: true } : {}) })
  }
  if (answers.find((a) => a.gem)?.tier !== 5) throw new Error(q.id + ': the gem must be a Mythic answer')
  fs.writeFileSync(path.join(OUT, q.id + '.json'), JSON.stringify({ id: q.id, category: q.category, general: true, prompt: q.prompt, rules: q.rules, answers }, null, 1))
  rows.push({ q, answers })
  console.log(q.id, answers.length, 'answers,', TIER.map((t, k) => `${t} ${answers.filter((a) => a.tier === k).length}`).join(', '))
}

// kept by the owner (9 Dec 2026) in the General set: merge.cjs copies them into final/ with the 16 country-letter questions
fs.writeFileSync(path.join(OUT, 'gems.json'), JSON.stringify({ gems: Q.map((q) => ({ question_id: q.id, answer: q.gem[0], description: q.gem[1] })) }, null, 1))
const card = (r) => `<section><h2><span>${esc(r.q.prompt)}</span><span class="n"><b>${r.answers.length}</b> answers</span></h2>
<p class="rules">${esc(r.q.rules)}</p>
<p class="small">Rarity: ${TIER.map((t, k) => `${t} ${r.answers.filter((a) => a.tier === k).length}`).join(' · ')}</p>
${TIER.map((t, k) => `<p class="eg"><b class="t${k}">${t}:</b> ${r.answers.filter((a) => a.tier === k).map((a) => esc(a.name) + (a.aliases.length ? ` <span class="al">(${esc(a.aliases.join(', '))})</span>` : '')).join(' · ')}</p>`).join('\n')}
${r.q.id === 'misc-crime' ? `<p class="eg left"><b>Left out, your call:</b> ${esc(LEFT_OUT)}</p>` : ''}
<p class="pick"><label><input type="radio" name="p-${r.q.id}" value="keep" checked> Keep</label> <label><input type="radio" name="p-${r.q.id}" value="drop"> Drop</label> <input class="note" data-q="${r.q.id}" placeholder="Notes: answers to add, move or remove" size="70"></p></section>`
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Two new General questions: payment method, crime</title><meta name="viewport" content="width=device-width, initial-scale=1">
<style>body{font:15px/1.55 system-ui,sans-serif;background:#f6f5f2;margin:0;color:#222}main{max-width:1050px;margin:auto;padding:24px}
section{background:#fff;border-radius:10px;padding:14px 20px;margin:14px 0;box-shadow:0 1px 3px #0002}h2{font-size:19px;margin:0 0 4px;display:flex;gap:10px;align-items:baseline}
.n{margin-left:auto;font-size:15px;color:#555}.n b{color:#000;font-size:18px}.rules{margin:2px 0}.small{font-size:13px;color:#555}.eg{font-size:14px;margin:8px 0}.al{color:#888;font-size:12px}
.t0{color:#555}.t1{color:#2e7d32}.t2{color:#1565c0}.t3{color:#6a1b9a}.t4{color:#e65100}.t5{color:#ad1457}.left{background:#fff4e5;padding:6px 10px;border-radius:6px}button{font-size:15px;padding:6px 14px}</style></head><body><main>
<h1>Two new General questions, drafted</h1>
<p>Draft, 9 December 2026. Hand lists, in order of how well known each answer is (the order sets the rarity); the grey names in brackets are other ways of writing the same answer, accepted at once. Wikidata was measured first and was too noisy for either (cryptocoins and tickets for payments; "crime in Country X" pages and things that are crimes only somewhere for crimes). Overlaps: cryptocurrencies with "Name a cryptocurrency" (111), and currencies are left out of payment methods because they have their own question.</p>
<p><button id="copy">Copy my notes</button> <span id="done"></span></p>
${rows.map(card).join('\n')}
<script>document.getElementById('copy').onclick=()=>{const t=[...document.querySelectorAll('section')].map(s=>{const q=s.querySelector('.note').dataset.q;const p=s.querySelector('input[type=radio]:checked').value;const n=s.querySelector('.note').value;return q+': '+p+(n?' - '+n:'')}).join('\\n');navigator.clipboard.writeText(t);document.getElementById('done').textContent='Copied'}</script>
</main></body></html>`
fs.writeFileSync(path.join(OUT, 'index.html'), html)
console.log('sheet ->', path.join(OUT, 'index.html'))
