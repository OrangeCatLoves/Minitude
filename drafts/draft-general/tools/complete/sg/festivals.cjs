// "Name a festival or holiday celebrated in Singapore.": the eleven public holidays (Ministry of Manpower), the religious and cultural
// festivals of Singapore's Chinese, Malay, Indian, Eurasian and other communities, the national and school observance days, and the
// big yearly public festivals (Chingay, River Hongbao, the Night Festival, the Esplanade's Pesta Raya, Kalaa Utsavam and Huayi).
// Commercial days (Valentine's Day, Black Friday, 11.11) and other countries' holidays (Songkran, Thanksgiving) do not count.
// Rarity is the order below, set by hand: public holidays first, then the festivals most Singaporeans mark, then the smaller ones.
// (Wikipedia page views were tried and ranked Halloween and Christmas by the world's interest, not Singapore's.)
//   node festivals.cjs     writes ext/sg-festival.json
const fs = require('fs')
const OUT = 'C:/Users/weibi/minitude/list-build/complete/sg/ext/sg-festival.json'
// name | other names (best known first)
const LIST = `
Chinese New Year|Lunar New Year|Spring Festival|CNY|Chun Jie|Guo Nian
Hari Raya Puasa|Hari Raya|Raya|Eid al-Fitr|Hari Raya Aidilfitri|Aidilfitri|Eid|Lebaran
Deepavali|Diwali|Divali|Festival of Lights
Christmas|Christmas Day|Christmas Eve|Xmas
National Day|Singapore National Day|NDP|National Day Parade
Good Friday
Vesak Day|Vesak|Wesak|Buddha's Birthday|Buddha Day
Hari Raya Haji|Eid al-Adha|Hari Raya Aidiladha|Aidiladha|Hari Raya Korban|Bakri Eid
New Year's Day|New Year
Labour Day|May Day|International Workers' Day
Mid-Autumn Festival|Mooncake Festival|Lantern Festival|Zhongqiu
Dragon Boat Festival|Duanwu|Duan Wu|Rice Dumpling Festival|Dumpling Festival
Hungry Ghost Festival|Zhongyuan Festival|Seventh Month|Ghost Month|Ghost Festival
Qingming Festival|Qing Ming|Tomb Sweeping Day|Ching Ming
Thaipusam|Thaipoosam|Thai Pusam
Children's Day
Teachers' Day
Racial Harmony Day
Easter|Easter Sunday
Ramadan|Puasa|Bulan Puasa
Chingay|Chingay Parade
Pongal|Ponggal|Thai Pongal
Dongzhi|Winter Solstice Festival|Tang Yuan Festival|Dong Zhi
Halloween
Chap Goh Mei|Yuan Xiao|Yuanxiao|Shangyuan Festival
Total Defence Day
New Year's Eve|Countdown
Mother's Day
Father's Day
River Hongbao|River Hong Bao
Navaratri|Navarathri|Navratri
Thimithi|Theemithi|Fire-walking Festival|Firewalking Festival
Holi|Festival of Colours
Qixi Festival|Chinese Valentine's Day|Double Seventh
Nine Emperor Gods Festival|Nine Emperor Gods|Jiu Huang Ye
Jade Emperor's Birthday|Bai Ti Gong|Pai Ti Kong
Prophet Muhammad's Birthday|Maulidur Rasul|Mawlid|Maulid Nabi
Awal Muharram|Maal Hijrah|Islamic New Year|Hijri New Year
Singapore Food Festival
Singapore Night Festival|Night Festival
International Friendship Day
Youth Day
Tamil New Year|Puthandu
Vaisakhi|Baisakhi
Double Ninth Festival|Chung Yeung|Chongyang
Kitchen God Festival|Kitchen God's Day|Xiao Nian|Little New Year
Renri|Ren Ri|Human Day|Everyone's Birthday
Lent
Ash Wednesday
Palm Sunday
Isra Mi'raj|Israk Mikraj|Isra and Mi'raj
Nuzul Al-Quran|Nuzul Quran
Kusu Pilgrimage|Kusu Island Pilgrimage
i Light Singapore|i Light Marina Bay
Singapore Writers Festival
Singapore International Film Festival|SGIFF
Vinayagar Chathurthi|Ganesh Chaturthi|Vinayaka Chaturthi
Krishna Jayanthi|Janmashtami|Krishna Janmashtami
Maha Shivaratri|Mahashivratri|Shivaratri
Onam
Hanukkah|Chanukah
Guru Nanak Gurpurab|Guru Nanak Jayanti|Gurpurab
Panguni Uthiram
Masi Magam|Maasi Magam
Karthigai Deepam
All Souls' Day
Rosh Hashanah|Jewish New Year
Nowruz|Persian New Year|Navroz
Singapore International Festival of Arts|SIFA|Singapore Arts Festival
Pesta Raya
Kalaa Utsavam
Huayi Festival|Huayi
`
const rows = LIST.trim().split('\n').map((l) => l.split('|').map((s) => s.trim()))
const out = rows.map(([name, ...aliases], i) => ({ name, aliases, sig: rows.length - i }))
fs.writeFileSync(OUT, JSON.stringify(out, null, 1))
console.log(out.length, 'festivals')
