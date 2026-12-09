// "Name a traditional game Singaporean children played.": the kampong, playground, street and table games of Singapore childhoods, from
// the National Museum's old-school games sheet, Roots.sg ("Are You Game?"), Infopedia (five stones, kuti-kuti, chapteh), Little Day Out's
// fifteen old-school games and HealthHub's local games. Video games and modern toys do not count.
// Rarity is the order below, set by hand: the games almost every Singaporean names first.
//   node games.cjs      writes ext/sg-childhood-game.json
const fs = require('fs')
const OUT = 'C:/Users/weibi/minitude/list-build/complete/sg/ext/sg-childhood-game.json'
const LIST = `
Five Stones|Five Stone|Batu Seremban|Gor Ji|Jacks
Chapteh|Capteh|Chatek|Jianzi|Shuttlecock kicking
Zero Point|Zero Point Rope|Rubber Band Rope
Hopscotch|Aeroplane|Ting Ting|Teng Teng|Ketengteng
Marbles|Goli|Guli
Kuti-kuti|Kuti Kuti
Hide and Seek|Hide-and-seek
Police and Thief|Police and Thieves|Cops and Robbers
Catching|Tag|Catch
Gasing|Spinning Top|Top Spinning
Kite Flying|Layang-layang|Kite Fighting
Pick-up Sticks|Mikado
Congkak|Chongkak|Congklak
Scissors Paper Stone|Rock Paper Scissors|Paper Scissors Stone|Ji Gu Pa|Jigupa|Oh Som Pei
Eagle Catches Chicken|Lao Ying Zhua Xiao Ji|Dragon Tail
Hantam Bola|Hentam Bola|Hantam Ball
Galah Panjang|Galah
Snakes and Ladders
Chinese Checkers
Saidina
Carrom
Old Maid
Happy Family
Pepsi Cola 1, 2, 3|Pepsi Cola 123|Pepsi Cola One Two Three
One Two Three|One Two Three Stop|Statues|Red Light Green Light
What's the Time, Mr Wolf|What's the Time Mr Wolf|Mr Wolf
London Bridge|London Bridge Is Falling Down
Ice and Water|Freeze Tag
Tikam-tikam|Tikam
Flag Eraser|Eraser Game|Eraser Fighting|Country Erasers|Flag Erasers
Paper Fortune Teller|Fortune Teller|Cootie Catcher|Chatterbox
Cat's Cradle|String Game
Skipping|Skipping Rope|Jump Rope|Yeh-Yeh|Yeh Yeh
Chinese Chess|Xiangqi
Yo-yo|Yoyo
Captain Ball
Sepak Raga
Hula Hoop
Simon Says
Musical Chairs
Duck Duck Goose
Snap
Thumb War|Thumb Wrestling
Monkey in the Middle|Keep Away
`
const rows = LIST.trim().split('\n').map((l) => l.split('|').map((s) => s.trim()))
fs.writeFileSync(OUT, JSON.stringify(rows.map(([name, ...aliases], i) => ({ name, aliases, sig: rows.length - i })), null, 1))
console.log(rows.length, 'games')
