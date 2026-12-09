// "For Singaporeans :)": the best-known answers of each question, best known first, typed by hand (8 Dec 2026).
// They are always in the list and decide the Common and Uncommon answers; "Name|other way|other way" gives other ways to write it.
// The long tail comes from the sources (build.cjs).
const L = (s) => s.trim().split('\n').map((x) => x.trim()).filter(Boolean)
module.exports = {
  'sg-road': L(`Orchard Road|Orchard Rd
Pan Island Expressway|PIE
Bukit Timah Road|Bukit Timah Rd|Bt Timah Rd
Central Expressway|CTE
Ayer Rajah Expressway|AYE
East Coast Parkway|ECP
Serangoon Road
Jalan Besar
North Bridge Road
South Bridge Road
Beach Road
Victoria Street
Arab Street
Thomson Road
Upper Thomson Road
Holland Road
Dunearn Road
East Coast Road
Changi Road
Geylang Road
Shenton Way
Robinson Road
Cecil Street
Nicoll Highway
Bukit Timah Expressway|BKE
Kranji Expressway|KJE
Seletar Expressway|SLE
Tampines Expressway|TPE
Kallang-Paya Lebar Expressway|KPE
Marina Coastal Expressway|MCE
North-South Corridor|NSC
Ang Mo Kio Avenue 3|Ang Mo Kio Ave 3|AMK Ave 3
Lorong 1 Toa Payoh|Lor 1 Toa Payoh
Joo Chiat Road
Tanjong Katong Road
Marine Parade Road
Mountbatten Road
Stamford Road
Bras Basah Road
Bencoolen Street
Rochor Road
Balestier Road
MacPherson Road
Sims Avenue
Paya Lebar Road
Upper Serangoon Road
Yio Chu Kang Road
Sembawang Road
Woodlands Road
Choa Chu Kang Road
Upper Bukit Timah Road
Clementi Road
Commonwealth Avenue
Alexandra Road
Telok Blangah Road
Havelock Road
Outram Road
Tanjong Pagar Road
Neil Road
Club Street
Ann Siang Road
Keong Saik Road
Amoy Street
Telok Ayer Street
Pagoda Street
Temple Street
Smith Street
Mosque Street
Haji Lane
Bussorah Street
Kandahar Street
Dunlop Street
Race Course Road
Scotts Road
Tanglin Road
Napier Road
Grange Road
River Valley Road
Kim Seng Road
Lornie Road
Adam Road
Farrer Road
Holland Avenue
West Coast Road
Pasir Panjang Road
Kent Ridge Road
Jurong East Street 13
Boon Lay Way
Jurong West Avenue 1
Upper Changi Road
Tampines Avenue 1
Loyang Avenue
Pasir Ris Drive 1
Punggol Road
Hougang Avenue 1
Lorong Ah Soo
Keppel Road
Lavender Street
Kitchener Road
Rangoon Road
Owen Road
Whampoa Drive
Bishan Street 11
Sin Ming Avenue
Mandai Road
Lim Chu Kang Road
Neo Tiew Road
Tuas South Avenue 1
Old Upper Thomson Road
Lentor Avenue
Margaret Drive
Dover Road
Buona Vista Road
Tiong Bahru Road
Eng Hoon Street
Seng Poh Road
Moh Guan Terrace
Yong Siak Street`),
  'sg-neighbourhood': L(`Ang Mo Kio|AMK
Bedok
Tampines
Toa Payoh|TPY
Jurong East
Jurong West
Woodlands
Yishun
Bishan
Punggol
Sengkang
Hougang
Serangoon
Pasir Ris
Clementi
Queenstown
Bukit Batok
Bukit Panjang
Bukit Merah
Bukit Timah
Choa Chu Kang|CCK
Geylang
Kallang
Marine Parade
Sembawang
Tiong Bahru
Holland Village|Holland V
Katong
Joo Chiat
Chinatown
Little India
Kampong Glam|Kampong Gelam
Bugis
Tanjong Pagar
Novena
Orchard
Tengah
Bidadari
Dover
Buona Vista
Changi
Pasir Panjang
Marsiling
Simei
Tai Seng
Paya Lebar
Eunos
Kembangan
Siglap
Upper Thomson
Seletar
Lim Chu Kang
Kranji
Mandai
Boon Lay
Pioneer
Tuas
Telok Blangah
Redhill
Commonwealth
Ghim Moh
Farrer Park
Balestier
Whampoa
Potong Pasir
MacPherson
Aljunied
Bendemeer
Lavender
Rochor
Outram
Raffles Place
Marina Bay
Downtown Core
Sentosa
Punggol Point
Yio Chu Kang
Lentor
Thomson
Bukit Gombak
Teck Whye
Yew Tee
Keat Hong
Fernvale
Anchorvale
Compassvale
Rivervale
Buangkok
Kovan
Lorong Chuan
Braddell
Bartley
Upper Bukit Timah
Hillview
Sixth Avenue
Kent Ridge
West Coast
Admiralty
Canberra
Khatib
Chong Pang
Nee Soon
Kampong Bahru
Everton Park
Duxton
Bras Basah
Dhoby Ghaut
River Valley
Newton
Tanglin
Holland
Mountbatten
Geylang Serai
Kaki Bukit
Ubi
Loyang
Pulau Ubin`),
  'sg-mrt': L(`Dhoby Ghaut
City Hall
Raffles Place
Orchard
Jurong East
Bishan
Ang Mo Kio
Tampines
Paya Lebar
Bugis
Outram Park
HarbourFront|Harbourfront
Serangoon
Buona Vista
Woodlands
Changi Airport
Marina Bay
Botanic Gardens
Little India
Chinatown
Somerset
Novena
Toa Payoh
Clementi
Boon Lay
Pasir Ris
Punggol
Sengkang
Expo
Bayfront
Tanjong Pagar
Newton
Yishun
Bedok
Eunos
Kembangan
Simei
Tanah Merah
Aljunied
Kallang
Lavender
Redhill
Queenstown
Commonwealth
Dover
Lakeside
Chinese Garden
Pioneer
Joo Koon
Tuas Link
Tiong Bahru
Tanjong Katong
Marine Parade
Bayshore
Stevens
Caldecott
Upper Thomson
Mayflower
Bright Hill
Springleaf
Lentor
Woodlands North
Gardens by the Bay
Shenton Way
Maxwell
Great World
Havelock
Orchard Boulevard
Napier
Promenade
Esplanade
Nicoll Highway
Stadium
Mountbatten
Dakota
MacPherson
Tai Seng
Bartley
Lorong Chuan
Marymount
Farrer Road
Holland Village
one-north|One North
Kent Ridge
Haw Par Villa
Pasir Panjang
Labrador Park
Telok Blangah
Bukit Panjang
Cashew
Hillview
Beauty World
King Albert Park
Sixth Avenue
Tan Kah Kee
Stevens
Rochor
Jalan Besar
Bendemeer
Geylang Bahru
Mattar
Ubi
Kaki Bukit
Bedok North
Bedok Reservoir
Tampines West
Tampines East
Upper Changi
Fort Canning
Bencoolen
Downtown
Telok Ayer
Bukit Batok
Bukit Gombak
Choa Chu Kang
Yew Tee
Kranji
Marsiling
Admiralty
Sembawang
Canberra
Khatib
Yio Chu Kang
Braddell
Farrer Park
Boon Keng
Potong Pasir
Woodleigh
Hougang
Kovan
Buangkok
Punggol Coast
Clarke Quay
Sengkang LRT|Compassvale
Fernvale
Senja
Ten Mile Junction
Teck Whye
Keat Hong`),
  'sg-bus-service': L(`14
190
2
7
10
12
36
51
65
105
170
174
851
858
960
961
16
21
32
33
48
52
53
54
56
57
63
66
67
70
75
77
80
85
88
96
97
100
106
111
123
124
143
147
151
153
154
156
162
166
167
171
175
182
183
185
186
195
196
197
198
502
518
700
850
853
854
857
859
868
900
911
912
913
950
963
965
966
969
972
973
975
982
985
NR1
NR2
NR5
CT18
CT8`),
  'sg-hawker-centre': L(`Maxwell Food Centre|Maxwell
Lau Pa Sat|Telok Ayer Market
Old Airport Road Food Centre|Old Airport Road
Tekka Centre|Tekka Market|Tekka
Chomp Chomp Food Centre|Chomp Chomp
Newton Food Centre|Newton Circus
Tiong Bahru Market
Amoy Street Food Centre
Hong Lim Market & Food Centre|Hong Lim Food Centre
Chinatown Complex Food Centre|Chinatown Complex
Golden Mile Food Centre
Adam Road Food Centre
East Coast Lagoon Food Village
Ghim Moh Market
ABC Brickworks Market & Food Centre|ABC Brickworks
Albert Centre
Zion Riverside Food Centre
Whampoa Makan Place
Tampines Round Market & Food Centre|Tampines Round Market
Geylang Serai Market
Changi Village Hawker Centre|Changi Village Food Centre
Bukit Timah Market & Food Centre|Bukit Timah Market
People's Park Food Centre
Satay by the Bay
Makansutra Gluttons Bay|Gluttons Bay
Seah Im Food Centre
Berseh Food Centre
Redhill Food Centre
Marine Parade Central Market & Food Centre
Bedok Interchange Hawker Centre
Yuhua Village Market & Food Centre
Toa Payoh Lorong 8 Market & Food Centre
Ayer Rajah Food Centre
Margaret Drive Hawker Centre
Kovan Market & Food Centre|Kovan Market
Dunman Food Centre
Haig Road Market & Food Centre
Holland Village Market & Food Centre
Jurong West 505 Market & Food Centre
Pasir Panjang Food Centre
Bendemeer Market & Food Centre
Beo Crescent Market
Commonwealth Crescent Market
Mei Ling Market & Food Centre
Our Tampines Hub Hawker Centre
Kampung Admiralty Hawker Centre
Pek Kio Market & Food Centre
Clementi 448 Market & Food Centre
Yishun Park Hawker Centre
Fernvale Hawker Centre & Market
Bukit Merah View Market & Food Centre
Hougang 105 Hainanese Village Centre
Kopitiam
Koufu
Food Republic
Foodfare
Kimly`),
  'sg-food': L(`Chicken rice|Hainanese chicken rice
Laksa
Char kway teow|Char kuey teow|Fried kway teow
Chilli crab
Satay
Nasi lemak
Roti prata|Prata
Bak chor mee|Minced meat noodles
Hokkien mee|Hokkien prawn mee
Kaya toast
Carrot cake|Chai tow kway|Fried carrot cake
Bak kut teh
Fish head curry
Oyster omelette|Orh luak
Wanton mee|Wonton mee
Mee goreng
Mee rebus
Mee siam
Lor mee
Popiah
Rojak
Chwee kueh
Ice kachang|Ais kacang
Chendol|Cendol
Teh tarik
Kopi
Milo dinosaur
Bandung
Black pepper crab
Prawn noodles|Hae mee
Fishball noodles
Yong tau foo
Economic rice|Cai png|Economy rice
Duck rice
Kway chap
Nasi padang
Nasi briyani|Biryani|Briyani
Murtabak
Thosai|Dosa
Tau huay|Beancurd
Ondeh ondeh|Onde onde
Kueh lapis
Ang ku kueh
Soon kueh
Png kueh
Kueh salat
Kueh dadar
Pulut hitam
Bubur cha cha
Orh nee|Yam paste
Goreng pisang|Banana fritters
Curry puff
Epok epok
Otah|Otak otak
Ngoh hiang|Lor bak
Sambal stingray|Barbecued stingray
Cereal prawns
Salted egg chicken
Har cheong gai|Prawn paste chicken
Kopi O
Teh O
Teh C
Kopi C
Sugarcane juice
Barley water|Barley
Chin chow|Grass jelly drink
Soya bean milk|Soy milk
Lime juice
Singapore Sling
Kueh pie tee|Pie tee
Ayam buah keluak
Babi pongteh
Chap chye
Katong laksa
Mee pok
Ban mian
Fish soup|Sliced fish soup
Frog porridge
Claypot rice
Fish bee hoon|Sliced fish bee hoon
Chee cheong fun
Hor fun
Beef kway teow
Mee hoon kueh
Ice cream sandwich|Potong ice cream|Ice cream potong
Egg tart
Pineapple tart
Love letters|Kueh kapit
Bak kwa
Kueh bangkit
Ah balling|Tang yuan
Putu piring
Kueh tutu
Muah chee
Min jiang kueh|Apom balik
Roti john
Mee soto
Soto ayam
Lontong
Ayam penyet
Sup kambing|Mutton soup
Indian rojak
Vadai
Putu mayam
Idli
Chapati
Naan
Tandoori chicken
Mee kuah
Maggi goreng
Nasi goreng
Char siew rice|Char siu rice
Roast pork|Siew yoke
Teochew porridge
Fried bee hoon
White carrot cake
Black carrot cake
Satay bee hoon
Curry chicken noodles|Curry mee
Curry chicken
Beef rendang|Rendang
Sayur lodeh
Gado gado
Tahu goreng
Keropok|Prawn crackers
Kueh kosui
Kueh talam
Seri muka|Kueh seri muka
Kueh kochi
Abacus seeds|Suan pan zi
Yusheng|Yu sheng|Lo hei
Pen cai
Nian gao
Mooncake
Bak chang|Zongzi|Rice dumpling
Kueh bahulu
Kueh rose|Kuih rose
Agar agar
Durian puff
Salted egg yolk fish skin
Kopi peng
Teh halia
Teh peng
Kaya
Durian
Sambal kangkong
Fried Hokkien mee
Hainanese curry rice
Pig's organ soup
Kueh lopes
Chai tow kway
Nasi kandar
Prawn mee soup
Fried oyster
Tau suan
Cheng tng
Red bean soup
Green bean soup
Sago gula melaka
Bubur terigu
Pengat
Kacang puteh
Muruku
Kueh koci
Ondeh-ondeh cake
Milo
Michael Jackson
Sirap bandung
Sirap
Teh tarik halia
Bubble tea`),
  'sg-mall': L(`ION Orchard|ION
VivoCity|Vivo City
Jurong Point
Plaza Singapura|Plaza Sing|PS
Ngee Ann City|Takashimaya
Paragon
Raffles City
Suntec City|Suntec
Bugis Junction
Bugis+|Bugis Plus
Marina Square
Funan
Lucky Plaza
Far East Plaza
Peninsula Plaza
Sim Lim Square
Mustafa Centre|Mustafa
Tampines Mall
Century Square
Tampines 1|Tampines One
Causeway Point
Northpoint City|Northpoint
NEX|Nex
Westgate
JEM|Jem
IMM
Jewel Changi Airport|Jewel
Waterway Point
Compass One|Compass Point
Bedok Mall
313@Somerset|313 Somerset
Orchard Central
The Shoppes at Marina Bay Sands|Shoppes at Marina Bay Sands|MBS Shoppes
Wisma Atria
Great World|Great World City
Square 2
United Square
Novena Square|Velocity
Junction 8
AMK Hub
Hougang Mall
Heartland Mall
Bukit Panjang Plaza
Hillion Mall
Lot One
West Mall
Clementi Mall
The Star Vista|Star Vista
Tiong Bahru Plaza
HarbourFront Centre
Parkway Parade
i12 Katong
City Square Mall
Thomson Plaza
Paya Lebar Square
Paya Lebar Quarter|PLQ
SingPost Centre
Kallang Wave Mall
Leisure Park Kallang
Golden Mile Complex
People's Park Complex
Chinatown Point
Tekka Place
Cineleisure Orchard|Cineleisure
Shaw House
Forum The Shopping Mall|Forum
Tanglin Mall
Palais Renaissance
Mandarin Gallery
Isetan Scotts
Capitol Singapore|Capitol Piazza
Duo Galleria
Raffles Holland V
Holland Village Shopping Centre
Sun Plaza
White Sands
Downtown East
Loyang Point
Eastpoint Mall
Changi City Point
Our Tampines Hub
Waterway Point
Seletar Mall|The Seletar Mall
Rivervale Mall
Punggol Plaza
Oasis Terraces
Yishun 10
Wisteria Mall
Sembawang Shopping Centre
Sun Plaza
Woodlands Mall
Woodlands North Plaza
Admiralty Place
Bukit Timah Plaza
Beauty World Centre
Beauty World Plaza
Greenwich V
Toa Payoh HDB Hub|HDB Hub
Balestier Plaza
Shaw Plaza
Zhongshan Mall
Velocity@Novena Square
Queensway Shopping Centre
Anchorpoint
Alexandra Retail Centre
Gek Poh Shopping Centre
Pioneer Mall
Taman Jurong Shopping Centre
Big Box
Jcube|JCube
Jurong East Entertainment Centre
West Coast Plaza
Clementi Arcade
Holland Road Shopping Centre
Coronation Shopping Plaza
myVillage|myVillage at Serangoon Garden
Heartbeat@Bedok
Bedok Point
Parkway Centre
Katong Shopping Centre
Joo Chiat Complex
Roxy Square
Siglap Centre
City Plaza
Tanjong Katong Complex
Golden Shoe
Raffles Xchange
Republic Plaza
Clifford Centre
Far East Square
China Square Central
Hong Lim Complex
Pearl's Centre
OG
Tangs|Tang Plaza
Robinsons
Orchard Gateway
Orchard Plaza
Orchard Towers
Concorde Shopping Centre
Midpoint Orchard
Specialists' Shopping Centre
Centrepoint|The Centrepoint
Orchard Point
Far East Shopping Centre
Liat Towers
Scotts Square
Tanglin Shopping Centre
Delfi Orchard
Pacific Plaza
Peninsula Shopping Centre
Excelsior Shopping Centre
Bras Basah Complex
Burlington Square
Parco Bugis Junction
Bugis Village
Bugis Street
Sunshine Plaza
Fortune Centre
Albert Complex
Paradiz Centre
Selegie Centre
Peace Centre
Plaza Singapura
Dhoby Xchange
The Cathay
Park Mall
Stamford House
CHIJMES
Esplanade Mall
Millenia Walk
South Beach
Marina Bay Link Mall
Raffles Arcade
Clarke Quay Central
The Central
Riverside Point
UE Square
Robertson Walk
Valley Point
Great World City
Tiong Bahru Plaza
Alexandra Central
VivoCity`),
  'sg-school': L(`Raffles Institution|RI
National University of Singapore|NUS
Nanyang Technological University|NTU
Singapore Management University|SMU
Hwa Chong Institution|HCI
Anglo-Chinese School|ACS
Raffles Girls' School|RGS
Nanyang Girls' High School|NYGH
Singapore Polytechnic|SP
Ngee Ann Polytechnic|NP
Temasek Polytechnic|TP
Nanyang Polytechnic|NYP
Republic Polytechnic|RP
ITE College Central|ITE
Singapore University of Technology and Design|SUTD
Singapore Institute of Technology|SIT
Singapore University of Social Sciences|SUSS
LASALLE College of the Arts|LASALLE
Nanyang Academy of Fine Arts|NAFA
School of the Arts|SOTA
Singapore Sports School
NUS High School of Mathematics and Science|NUS High
Dunman High School|DHS
River Valley High School|RVHS
Victoria School|VS
Victoria Junior College|VJC
National Junior College|NJC
Temasek Junior College|TJC
Anglo-Chinese Junior College|ACJC
Saint Andrew's Junior College|SAJC|St Andrew's Junior College
Catholic Junior College|CJC
Jurong Pioneer Junior College|JPJC
Yishun Innova Junior College|YIJC
Eunoia Junior College|EJC
Millennia Institute|MI
Nanyang Junior College|NYJC
Tampines Meridian Junior College|TMJC
Anderson Serangoon Junior College|ASRJC
Methodist Girls' School|MGS
Singapore Chinese Girls' School|SCGS
CHIJ Saint Nicholas Girls' School|SNGS|CHIJ St Nicholas
Cedar Girls' Secondary School|Cedar Girls
Crescent Girls' School|Crescent
Saint Joseph's Institution|SJI|St Joseph's Institution
Maris Stella High School|Maris Stella
Catholic High School|CHS
Chung Cheng High School (Main)|Chung Cheng High
Dunman Secondary School
Nan Hua High School
Nan Chiau High School
Raffles Primary School
Nanyang Primary School
Henry Park Primary School
Rosyth School
Tao Nan School
Ai Tong School
Red Swastika School
Pei Hwa Presbyterian Primary School
Catholic High School (Primary)
Anglo-Chinese School (Junior)|ACS Junior
Anglo-Chinese School (Primary)|ACS Primary
Anglo-Chinese School (Independent)|ACS(I)|ACSI
Anglo-Chinese School (Barker Road)|ACS Barker
Saint Hilda's Primary School|St Hilda's Primary
Saint Joseph's Institution Junior|SJI Junior
Kong Hwa School
Maha Bodhi School
Singapore American School|SAS
United World College of South East Asia|UWC|UWCSEA
Tanglin Trust School
Dulwich College Singapore|Dulwich
Stamford American International School|Stamford American
Canadian International School|CIS
Overseas Family School
Australian International School
German European School Singapore
Lycée Français de Singapour
ISS International School
Hollandse School
Swiss School in Singapore
Japanese School Singapore
Global Indian International School|GIIS
Chinese International School
Nexus International School
Invictus International School
ITE College East
ITE College West
Kaplan Higher Education Academy|Kaplan
PSB Academy
Management Development Institute of Singapore|MDIS
James Cook University Singapore|JCU
Curtin Singapore
SIM Global Education|SIM
Raffles Design Institute
Shatec
Singapore Raffles Music College
Republic of Singapore Air Force School
Saint Patrick's School|St Patrick's
Saint Gabriel's Secondary School|St Gabriel's
Saint Andrew's Secondary School|St Andrew's
Montfort Secondary School|Montfort
Bartley Secondary School
Swiss Cottage Secondary School
Presbyterian High School
Ngee Ann Secondary School
Tanjong Katong Girls' School|TKGS
Tanjong Katong Secondary School
Fairfield Methodist School
Paya Lebar Methodist Girls' School|PLMGS
Geylang Methodist School
Kuo Chuan Presbyterian
Bukit Panjang Government High School|BPGHS
Queensway Secondary School
Northland Secondary School
Woodlands Secondary School
Yishun Secondary School
Ang Mo Kio Secondary School
Bishan Park Secondary School
Peirce Secondary School
Whitley Secondary School
Zhonghua Secondary School
Xinmin Secondary School
Serangoon Secondary School
Pasir Ris Secondary School
Tampines Secondary School
Bedok South Secondary School
Clementi Town Secondary School
Jurong Secondary School
Boon Lay Secondary School
Commonwealth Secondary School
Hong Kah Secondary School
Northbrooks Secondary School
Greendale Secondary School
Edgefield Secondary School
Punggol Secondary School
Compassvale Secondary School
Sengkang Secondary School
Seng Kang Secondary School
Hougang Secondary School
Holy Innocents' High School|HIHS
CHIJ Katong Convent
CHIJ Secondary (Toa Payoh)
Kranji Secondary School
Admiralty Secondary School
Marsiling Secondary School
Fuhua Secondary School
Yuan Ching Secondary School
Westwood Secondary School
Unity Secondary School
Spectra Secondary School
Assumption Pathway School
Crest Secondary School
NorthLight School
Pathlight School
Tanglin Secondary School`),
  'sg-park': L(`Gardens by the Bay
Singapore Botanic Gardens|Botanic Gardens|Botanical Gardens
East Coast Park|ECP
MacRitchie Reservoir Park|MacRitchie|MacRitchie Reservoir
Bishan-Ang Mo Kio Park|Bishan Park|Bishan-AMK Park
Sungei Buloh Wetland Reserve|Sungei Buloh
Bukit Timah Nature Reserve|Bukit Timah Hill
Fort Canning Park|Fort Canning
West Coast Park
Pasir Ris Park
Punggol Waterway Park
Jurong Lake Gardens
Chinese Garden
Japanese Garden
Labrador Nature Reserve|Labrador Park
Mount Faber Park|Mount Faber
Kent Ridge Park
HortPark
Southern Ridges
Henderson Waves
Telok Blangah Hill Park
Coney Island Park|Coney Island
Lower Peirce Reservoir Park
Upper Peirce Reservoir Park
Central Catchment Nature Reserve
Chek Jawa Wetlands|Chek Jawa
Pulau Ubin
Bukit Batok Nature Park
Little Guilin|Bukit Batok Town Park
Hindhede Nature Park
Dairy Farm Nature Park
Windsor Nature Park
Thomson Nature Park
Rail Corridor
Kallang Riverside Park
Marina Barrage
Merlion Park
Esplanade Park
Padang
Hong Lim Park
Tanjong Pagar Park
Changi Beach Park
Changi Point Coastal Walk|Changi Boardwalk
Sembawang Park
Admiralty Park
Woodlands Waterfront Park
Kranji Marshes
Mandai Mangrove and Mudflat|Mandai Mangrove
Tampines Eco Green
Bedok Reservoir Park
Pasir Ris Town Park
Toa Payoh Town Park
Yishun Park
Sengkang Riverside Park
Punggol Point Park
Lorong Halus Wetland
Pandan Reservoir
Jurong Central Park
Clementi Woods Park
Kent Vale
Labrador Park
Bay East Garden
Marina Bay Sands Skypark
Mount Emily Park
Istana Park
Telok Ayer Park
Pearl's Hill City Park
Duxton Plain Park
Fort Siloso
Siloso Beach
Palawan Beach
Tanjong Beach
Sentosa
Kampung Admiralty
Berlayer Creek
Alexandra Arch
Forest Walk
Canopy Walk
Hort Park
Rifle Range Nature Park
Bukit Gombak Park
Choa Chu Kang Park
Zhenghua Nature Park
Bukit Panjang Park
Springleaf Nature Park
Seletar Aerospace Park
Punggol Waterway
Coney Island
Sungei Serangoon Park
Lorong Halus
Pasir Ris Mangrove Boardwalk
Labrador Nature Reserve
Pulau Ubin
Chestnut Nature Park
Mandai
Kranji Countryside`),
  'sg-condo': L(`The Sail @ Marina Bay|The Sail
Reflections at Keppel Bay|Reflections
d'Leedon
The Interlace|Interlace
Marina One Residences|Marina One
Wallich Residence
Costa Del Sol
Mandarin Gardens
Laguna Park
Bayshore Park
Waterfront Waves
Watertown
Treasure at Tampines
Parc Esta
The Florence Residences
Normanton Park
Kent Ridge Hill Residences
Riverfront Residences
Jadescape
Stirling Residences
Amber Park
Seaside Residences
Ardmore Park
Nassim Park Residences
Leedon Residence
Boulevard Vue
Martin Modern
Sky Habitat
Sky Vue
SkySuites@Anson
Gramercy Park
Cuscaden Reserve
Hundred Trees
Lakeville
Lake Grande
Twin Fountains
The Pinnacle Collection
Marina Bay Residences
Marina Bay Suites
One Shenton
V on Shenton
The Clift
Lumiere
Altez
Icon
Bishan Loft
Sky Green
Thomson Three
Thomson Impressions
Thomson Grand
Botanique at Bartley
Bartley Residences
The Venue Residences
Kovan Melody
Riversails
Rivertrees Residences
A Treasure Trove
Bellewaters
Bellewoods
The Topiary
Watergardens at Canberra
Parc Canberra
Northpark Residences
North Park Residences
Northoaks
Woodsvale
Woodgrove Condo
Sembawang Hills
Seletar Hills
Serangoon Gardens
Braddell Heights
Chuan Park
Goodwood Hill
Bukit Timah Hill
Clementi Park
Parc Clematis
Twin Vew
Le Quest
Hillview Regency
The Hillford
Hillion Residences
The Tembusu
The Trilinq
Twin Fountains
Caribbean at Keppel Bay
Corals at Keppel Bay
Keppel Bay
The Coast at Sentosa Cove
Sentosa Cove
Seascape
Turquoise
The Oceanfront
Cape Royale
Duo Residences
South Beach Residences
Pinetree Hill
Avenue South Residence
One Pearl Bank
Pearl Bank Apartments
Golden Mile Tower
People's Park Complex
Pandan Valley
Faber Hills
Mayfair Park
Thomson Hills
Chancery Hill
Raffles Park
Jurong Garden
Faber Garden
Sunset Way
Kew Drive
Opera Estate
Frankel Estate
Siglap Estate
Telok Kurau
Lorong K
Grandview Park
The Sea View
Silversea
Marine Blue
Amber Gardens
One Amber
Coastline Residences
The Esta
Parkwood Collection
Meyer Mansion
Meyerhouse
8 Saint Thomas|8 St Thomas
Eden
Les Maisons Nassim
Park Nova
Klimt Cairnhill
Cairnhill Nine
Scotts Square
St Regis Residences
Ritz-Carlton Residences
Four Seasons Park
Tomlinson Heights
Ardmore II
The Marq on Paterson Hill
Paterson Suites
Orchard Residences
Reignwood Hamilton Scotts
Hamilton Scotts
Le Nouvel Ardmore
Boulevard 88
Grange Infinite
The Glyndebourne
Newton Suites
Kopar at Newton
Pullman Residences
Fourth Avenue Residences
Midtown Modern
Midtown Bay
The M
Irwell Hill Residences
Piccadilly Grand
Liv @ MB
Tenet
Tengah Garden Residences
Lentor Modern
Lentor Hills Residences
Hillock Green
Lentor Mansion
Grand Dunman
Pasir Ris 8
Sceneca Residence
The Continuum
The Myst
J'den
Tembusu Grand
The Reserve Residences
Bagnall Haus
Sora
The LakeGarden Residences
Lake Life
Lakeside`),
  'sg-worship': L(`Thian Hock Keng Temple|Thian Hock Keng
Sultan Mosque|Masjid Sultan
Sri Mariamman Temple
Saint Andrew's Cathedral|St Andrew's Cathedral
Buddha Tooth Relic Temple
Cathedral of the Good Shepherd
Kong Meng San Phor Kark See Monastery|Kong Meng San|Bright Hill Temple
Lian Shan Shuang Lin Monastery|Siong Lim Temple|Shuang Lin Monastery
Sri Veeramakaliamman Temple
Sri Srinivasa Perumal Temple
Kwan Im Thong Hood Cho Temple|Waterloo Street Kwan Im Temple
Masjid Jamae|Jamae Mosque|Chulia Mosque
Masjid Hajjah Fatimah|Hajjah Fatimah Mosque
Armenian Church|Armenian Church of Saint Gregory the Illuminator
Maghain Aboth Synagogue
Chesed-El Synagogue
Central Sikh Temple|Gurdwara Sahib
Sakya Muni Buddha Gaya Temple|Temple of a Thousand Lights|Temple of 1000 Lights
Leong San See Temple|Leong San See
Burmese Buddhist Temple
Wat Ananda Metyarama Thai Buddhist Temple|Wat Ananda
Novena Church|Church of Saint Alphonsus|St Alphonsus Church
Church of Saint Teresa|St Teresa's Church
Church of Saints Peter and Paul
Saint Joseph's Church|St Joseph's Church
Church of the Sacred Heart
Wesley Methodist Church
Telok Ayer Chinese Methodist Church
Prinsep Street Presbyterian Church
Orchard Road Presbyterian Church
City Harvest Church
New Creation Church
Faith Community Baptist Church|FCBC
Lighthouse Evangelism
Cornerstone Community Church
Trinity Christian Centre
Bethesda Bedok-Tampines Church
Sri Thendayuthapani Temple|Chettiar Temple|Tank Road Temple
Sri Sivan Temple
Sri Krishnan Temple
Sri Layan Sithi Vinayagar Temple
Sri Senpaga Vinayagar Temple
Sri Thandayuthapani Temple
Sri Vadapathira Kaliamman Temple
Sri Ruthra Kaliamman Temple
Sri Murugan Hill Temple
Hindu Temple
Masjid Abdul Gafoor|Abdul Gafoor Mosque
Masjid Malabar|Malabar Mosque
Masjid Darul Aman
Masjid Al-Falah
Masjid Ba'alwie
Masjid Khadijah
Masjid Assyakirin
Masjid An-Nahdhah
Masjid Al-Islah
Masjid Kassim
Masjid Omar Kampung Melaka|Omar Kampong Melaka Mosque
Masjid Moulana Mohamed Ali
Masjid Al-Abrar
Masjid Temenggong Daeng Ibrahim
Masjid Haji Muhammad Salleh
Tan Si Chong Su
Hong San See
Thekchen Choling
Tua Pek Kong Temple
Kusu Island Tua Pek Kong Temple
Siang Cho Keong Temple
Yueh Hai Ching Temple|Wak Hai Cheng Bio
Fuk Tak Chi Temple
Hock Teck See Temple
Kim Lan Beo Temple
Loyang Tua Pek Kong Temple
Kwan Im Tng Temple
Poh Ern Shih Temple
Mangala Vihara
Palelai Buddhist Temple
Singapore Buddhist Lodge
Foo Hai Ch'an Monastery
Golden Pagoda Buddhist Temple
Ang Chee Sia Ong Temple
Kong Chow Wui Koon
Sian Chay Ee Hood Kuan
Tou Mu Kung Temple
Goh Chor Tua Pek Kong
Church of Our Lady of Lourdes
Church of Our Lady Star of the Sea
Church of the Holy Family
Church of Saint Ignatius
Church of the Risen Christ
Church of the Holy Spirit
Church of Saint Michael
Church of Saint Bernadette
Church of the Blessed Sacrament
Church of Divine Mercy
Church of the Nativity of the Blessed Virgin Mary
Saint Francis Xavier Church
Saint Anne's Church
Christ Church
Saint George's Church|St George's Church
Saint Matthew's Church
Saint John's Chapel
Saint Paul's Church
Kampong Kapor Methodist Church
Paya Lebar Methodist Church
Barker Road Methodist Church
Fairfield Methodist Church
Bethesda Chapel
Covenant Evangelical Free Church
Mount Carmel Bible-Presbyterian Church
Life Bible-Presbyterian Church
Church of Singapore
Victory Family Centre
Heart of God Church
Abundant Grace Community Church
Hope Church
Grace Assembly of God
Saint Margaret's Chapel
Bahá'í Centre
Zoroastrian House
Jain Temple
Gurdwara Sahib Silat Road|Silat Road Gurdwara
Gurdwara Sahib Yishun
Khalsa Dharmak Sabha
Sri Guru Singh Sabha
Ramakrishna Mission
Sri Lankaramaya Buddhist Temple
Sri Siva Durga Temple
Sri Arasakesari Sivan Temple
Holy Tree Sri Balasubramaniar Temple
Sri Manmatha Karuneshvarar Temple
Sri Mariamman Temple Tampines`),
  'sg-hotel': L(`Raffles Hotel|Raffles Singapore
Marina Bay Sands|MBS
The Fullerton Hotel|Fullerton Hotel|Fullerton
Shangri-La Singapore|Shangri-La Hotel
Mandarin Oriental Singapore|Mandarin Oriental
The Ritz-Carlton Millenia|Ritz-Carlton
Pan Pacific Singapore|Pan Pacific
Capella Singapore|Capella
Goodwood Park Hotel|Goodwood Park
Grand Hyatt Singapore|Grand Hyatt
Hotel 81
Fragrance Hotel
Swissôtel The Stamford|Swissotel The Stamford|Swissotel
Fairmont Singapore|Fairmont
Conrad Centennial Singapore|Conrad
Marina Mandarin
Parkroyal Collection Pickering|Parkroyal on Pickering
Carlton Hotel
York Hotel
Orchard Hotel
Hilton Singapore Orchard|Hilton
Four Seasons Hotel Singapore|Four Seasons
Regent Singapore|Regent
InterContinental Singapore|InterContinental
The St. Regis Singapore|St Regis
W Singapore Sentosa Cove|W Singapore
Equarius Hotel
Hard Rock Hotel Singapore|Hard Rock Hotel
Crockfords Tower
Festive Hotel
Hotel Michael
Village Hotel
Oasia Hotel
Hotel Boss
Peninsula Excelsior Hotel
Furama RiverFront|Furama
Concorde Hotel
Holiday Inn
Ibis
Novotel
M Hotel
Amara Singapore|Amara
Andaz Singapore|Andaz
JW Marriott Singapore South Beach|JW Marriott
Sofitel Singapore City Centre|Sofitel
Sofitel Singapore Sentosa
The Capitol Kempinski|Kempinski
Mandarin Orchard|Meritus Mandarin
Singapore Marriott Tang Plaza|Marriott Tang Plaza
Sheraton Towers
Grand Copthorne Waterfront|Copthorne
Orchard Rendezvous
Hotel Jen
Hotel Grand Central
Hotel Royal
Ascott Raffles Place
Duxton Reserve
The Warehouse Hotel
Six Senses Duxton
Six Senses Maxwell
Hotel Indigo
The Clan Hotel
Naumi Hotel
Wanderlust
Hotel G
Lyf Funan
Yotel
Ibis Budget
Aqueen Hotel
Champion Hotel
Value Hotel
Hotel Clover
Siloso Beach Resort
Amara Sanctuary Resort Sentosa
Shangri-La Rasa Sentosa|Rasa Sentosa
Resorts World Sentosa
Capri by Fraser
Fraser Suites
Oakwood Premier
Park Hotel Clarke Quay
Paradox Singapore Merchant Court|Merchant Court
Novotel Clarke Quay
Carlton City Hotel
Holiday Inn Express
Crowne Plaza Changi Airport|Crowne Plaza
Changi Village Hotel
Aerotel
Jurong East Hotel
Genting Hotel Jurong
Days Hotel
Grand Park City Hall
Grand Park Orchard
Peninsula Hotel
Hotel Miramar
River View Hotel
Hotel Nostalgia
Royal Plaza on Scotts
Pan Pacific Orchard
Parkroyal on Beach Road
Parkroyal on Kitchener Road
Mercure
Pullman Singapore Orchard
Momentus Hotel Alexandra
Mondrian Singapore Duxton
21 Carpenter
Raffles Sentosa
Mandai Rainforest Resort`),
  'sg-island': L(`Sentosa|Pulau Blakang Mati
Pulau Ubin|Ubin
Pulau Tekong|Tekong
Saint John's Island|St John's Island|Pulau Sakijang Bendera
Kusu Island|Pulau Tembakul
Lazarus Island|Pulau Sakijang Pelepah
Sisters' Islands|Pulau Subar Laut|Pulau Subar Darat
Pulau Hantu
Jurong Island
Pulau Brani
Pulau Semakau|Semakau
Pedra Branca|Pulau Batu Puteh|Horsburgh Lighthouse
Coney Island|Pulau Serangoon
Pulau Bukom
Pulau Sudong
Raffles Lighthouse|Pulau Satumu
Pulau Seringat
Pulau Senang
Pulau Pawai
Pulau Ketam
Pulau Sekudu|Frog Island
Pulau Tekong Kechil
Pulau Seletar
Pulau Punggol Barat
Pulau Punggol Timor
Pulau Ubin Kecil
Pulau Biola
Pulau Jong
Pulau Hantu Besar
Pulau Hantu Kecil
Pulau Salu
Pulau Merlimau
Pulau Ayer Chawan
Pulau Ayer Merbau
Pulau Pesek
Pulau Sakra
Pulau Seraya
Pulau Busing
Pulau Bukom Kechil
Pulau Damar Laut
Pulau Keppel
Pulau Renget
Pulau Unum
Singapore Island|Pulau Ujong|Mainland Singapore`),
  'sg-landmark': L(`Merlion|Merlion Park
Marina Bay Sands|MBS
Gardens by the Bay
Supertree Grove|Supertrees
Singapore Flyer
Esplanade|Esplanade – Theatres on the Bay|Durian
Raffles Hotel
Singapore Zoo
Night Safari
River Wonders|River Safari
Bird Paradise|Jurong Bird Park
Universal Studios Singapore|USS
S.E.A. Aquarium|SEA Aquarium
Sentosa
Haw Par Villa
National Gallery Singapore
National Museum of Singapore
ArtScience Museum
Asian Civilisations Museum
Peranakan Museum
Singapore Botanic Gardens|Botanic Gardens
Jewel Changi Airport|Jewel|Rain Vortex
Clarke Quay
Boat Quay
Chinatown
Little India
Kampong Glam
Fort Canning Park|Fort Canning
Henderson Waves
Mount Faber
Singapore Cable Car
Old Supreme Court Building
Former City Hall
Victoria Theatre and Concert Hall
Fullerton Hotel
Cavenagh Bridge
Helix Bridge
Changi Chapel and Museum
Kranji War Memorial
Civilian War Memorial|Chopsticks
Padang
Istana
Parliament House
CHIJMES
Raffles' Landing Site
Sultan Mosque
Thian Hock Keng Temple
Buddha Tooth Relic Temple
Sri Mariamman Temple
Pulau Ubin
Chek Jawa
TreeTop Walk|MacRitchie TreeTop Walk
Southern Ridges
Bukit Timah Hill
Sungei Buloh Wetland Reserve
Science Centre Singapore|Science Centre
Snow City
Singapore Discovery Centre
Mandai Wildlife Reserve|Mandai
Wild Wild Wet
Adventure Cove Waterpark
Marina Barrage
Dragon Playground
Orchard Road
Lau Pa Sat
Merlion Sentosa
Siloso Beach
Fort Siloso
Images of Singapore
Madame Tussauds Singapore
Skyline Luge Sentosa|Luge
Wings of Time
Trick Eye Museum
Cloud Forest
Flower Dome
OCBC Skyway
Marina Bay Sands SkyPark|SkyPark
Lion City
National Library
Sri Veeramakaliamman Temple
Tekka Centre
Arab Street
Haji Lane
Kampong Lorong Buangkok
Changi Airport
Tiong Bahru
Peranakan Houses|Koon Seng Road
Singapore River
Raffles Place
Esplanade Park
Anderson Bridge
Elgin Bridge
Dalhousie Obelisk
Tan Kim Seng Fountain
Lim Bo Seng Memorial
Cenotaph
Raffles Statue
Sir Stamford Raffles Statue
Battlebox|Fort Canning Bunker
Reflections at Bukit Chandu
Former Ford Factory
Labrador Battery
Johore Battery
Kusu Island
Singapore Sports Hub
National Stadium
Kallang Wave
Singapore Indoor Stadium
Red Dot Design Museum
Singapore Art Museum
Children's Museum Singapore
NUS Museum
Malay Heritage Centre
Indian Heritage Centre
Chinatown Heritage Centre
Sun Yat Sen Nanyang Memorial Hall
Eurasian Heritage Gallery
Singapore Coins and Notes Museum
Singapore Philatelic Museum
Army Museum of Singapore
Republic of Singapore Navy Museum
Air Force Museum
Changi Museum
Fort Siloso Skywalk
Mount Faber Peak
Alexandra Arch
Hortpark
Japanese Garden
Chinese Garden
Jurong Lake Gardens
Pinnacle@Duxton|Pinnacle at Duxton
The Interlace
Golden Mile Complex
People's Park Complex
Haw Par Villa Ten Courts of Hell
Kranji Countryside
Lorong Halus
Coney Island`),
  'sg-famous-person': L(`Lee Kuan Yew|LKY
Lee Hsien Loong|LHL
Goh Chok Tong
Lawrence Wong
Tharman Shanmugaratnam|Tharman
Halimah Yacob
Yusof Ishak|Yusof bin Ishak
S. R. Nathan|SR Nathan
Ong Teng Cheong
Benjamin Sheares
Wee Kim Wee
Devan Nair|C. V. Devan Nair
David Marshall
Lim Bo Seng
Joseph Schooling
JJ Lin|Wayne Lim
Stefanie Sun|Sun Yanzi
Fann Wong
Zoe Tay
Gurmit Singh
Jack Neo
Kit Chan
Tan Kah Kee
Lee Kong Chian
Goh Keng Swee
S. Rajaratnam|Sinnathamby Rajaratnam
Toh Chin Chye
Lim Kim San
Hon Sui Sen
Eu Tong Sen
Tan Tock Seng
Lim Boon Keng
Song Ong Siang
Sim Wong Hoo
Ho Ching
Kwa Geok Choo
Li Nanxing
Christopher Lee
Tay Ping Hui
Rui En
Jeanette Aw
Taufik Batisah
Dick Lee
Kumar
Fandi Ahmad
Ikhsan Fandi
Loh Kean Yew
Feng Tianwei
Yip Pin Xiu
Shanti Pereira
Pritam Singh
Chan Chun Sing
Ong Ye Kung
Vivian Balakrishnan
K. Shanmugam|Shanmugam
Heng Swee Keat
Teo Chee Hean
Chiam See Tong
J. B. Jeyaretnam|JBJ
Low Thia Khiang
Sylvia Lim
Tan Cheng Bock
Lim Swee Say
George Yeo
Tommy Koh
Kishore Mahbubani
Edwin Thumboo
Catherine Lim
Kuo Pao Kun
Liu Kang
Georgette Chen
Cheong Soo Pieng
Chen Wen Hsi
Tan Swie Hian
Ang Peng Siong
Tan Howe Liang
Patricia Chan
Fandi Ahmad
Quah Kim Song
Nathan Hartono
Sezairi
Hady Mirza
Tabitha Nauser
Joanna Dong
Shigga Shay
Benjamin Kheng
Annette Lee
Xiaxue
Dee Kosh? 
Ryan Tan? 
Aloysius Pang
Mark Lee
Henry Thia
Kym Ng
Quan Yi Fong
Pierre Png
Rebecca Lim
Chen Hanwei
Rayson Tan
Desmond Tan
Elvin Ng
Qi Yuwu
Ann Kok
Sharon Au
Moses Lim
Jack Neo
Royston Tan
Eric Khoo
Anthony Chen
Glen Goei
Ken Kwek
Kelvin Tong
Olivia Ong
Tanya Chua
A-Do
JJ Lin
Mavis Hee
Kelly Poon
Joi Chua
Tay Kewei
Jacintha Abisheganaden
Corrinne May
Inch Chua
Gentle Bones
Charlie Lim
The Sam Willows
Ming Bridges
Hossan Leong
Kumar
Siti Khalijah
Kit Chan
Ivan Heng
Lim Kay Tong
Pierre Png
Chin Han
Gemma Chan
Kevin Kwan
Tan Kheng Hua
Ross Butler
Constance Lau? 
Kenneth Tsang? 
Lai Chun Seng? 
Victor Kwok? `),
  // the three that replaced sg-celebrity (9 Dec 2026): the best known first; the rest comes from Wikipedia, Wikidata and the Star Awards
  'sg-singer': L(`JJ Lin|Lin Junjie|Wayne Lim
Stefanie Sun|Sun Yanzi
Kit Chan
Tanya Chua|Cai Jianya
Taufik Batisah
Dick Lee
Nathan Hartono
Joi Chua
Mavis Hee
Kelly Poon
Hady Mirza
Benjamin Kheng
Joanna Dong
Tay Kewei
Corrinne May
Olivia Ong
Sezairi|Sezairi Sezali
Gentle Bones|Joel Tan
Charlie Lim
ShiGGa Shay|Shigga Shay
Ramli Sarip
Rahimah Rahim
Anita Sarawak
Jacintha Abisheganaden|Jacintha
Inch Chua
Linying
Tabitha Nauser
Narelle Kheng
Jasmine Sokko
Shabir`),
  'sg-actor': L(`Gurmit Singh
Chen Hanwei
Christopher Lee
Li Nanxing
Pierre Png
Jack Neo
Mark Lee
Qi Yuwu
Tay Ping Hui
Desmond Tan
Romeo Tan
Elvin Ng
Aloysius Pang
Chew Chor Meng
Shaun Chen
Zheng Geping
Edmund Chen
Huang Yiliang
Henry Thia
Moses Lim
Thomas Ong
Ian Fang
Rayson Tan
Terence Cao
Bryan Wong
Joshua Tan
Tosh Zhang
Wang Weiliang
Lim Kay Tong
Chin Han`),
  'sg-actress': L(`Zoe Tay
Fann Wong
Jeanette Aw
Rui En
Rebecca Lim
Joanne Peh
Felicia Chin
Huang Biren
Xiang Yun
Chen Liping
Kym Ng
Jesseca Liu
Carrie Wong
Paige Chua
Ann Kok
Pan Lingling
Yvonne Lim
Tan Kheng Hua
Michelle Chong
Quan Yi Fong
Julie Tan
Vivian Lai
Jacelyn Tay
Chantalle Ng
Aileen Tan
Hong Huifang
Ivy Lee
Priscelia Chan
Constance Song
Fiona Xie`),
  'sg-celebrity': L(`JJ Lin|Wayne Lim
Stefanie Sun|Sun Yanzi
Fann Wong
Zoe Tay
Gurmit Singh
Kit Chan
Taufik Batisah
Dick Lee
Li Nanxing
Christopher Lee
Tay Ping Hui
Rui En
Jeanette Aw
Kumar
Nathan Hartono
Tanya Chua
A-Do
Mavis Hee
Kelly Poon
Joi Chua
Tay Kewei
Joanna Dong
Sezairi
Hady Mirza
Tabitha Nauser
Shigga Shay
Benjamin Kheng
Annette Lee
Aloysius Pang
Mark Lee
Henry Thia
Kym Ng
Quan Yi Fong
Pierre Png
Rebecca Lim
Chen Hanwei
Rayson Tan
Desmond Tan
Elvin Ng
Qi Yuwu
Ann Kok
Moses Lim
Jack Neo
Olivia Ong
Corrinne May
Inch Chua
Gentle Bones
Charlie Lim
Ming Bridges
Hossan Leong
Siti Khalijah
Ivan Heng
Lim Kay Tong
Chin Han
Tan Kheng Hua
Jacintha Abisheganaden
Lin Junjie? 
Huang Yiliang
Edmund Chen
Xiang Yun
Huang Biren
Chew Chor Meng
Ian Fang
Carrie Wong
Felicia Chin
Romeo Tan
Jesseca Liu
Shaun Chen
Paige Chua
Julie Tan
Joshua Tan
Tosh Zhang
Maxi Lim
Noah Yap
Wang Weiliang? 
Jasmine Sim? 
Hong Ling? 
Chen Liping
Pan Lingling
Yvonne Lim
Vivian Lai? 
Priscelia Chan? 
Jacelyn Tay
Thomas Ong
Zheng Geping
Huang Wenyong? 
Terence Cao
Bryan Wong
Dasmond Koh
Lee Teng? 
Guo Liang? 
Fauzi Laily? 
Ramli Sarip
Najip Ali
Rahimah Rahim
Sharifah Aini
Anita Sarawak
Tila Tequila
Gentle Bones|Joel Tan
Linying? 
Yung Raja? 
ShiGGa Shay
Akeem Jahat? 
Aisyah Aziz? 
Narelle Kheng
Jasmine Sokko
Jon Chua? 
Benjamin Kheng
Cheryl Wee? 
Hirzi Zulkiflie? 
Munah Bagharib? 
Michelle Chong? 
Wang Lei? 
Patricia Mok? 
Chua En Lai? 
Kumar
Dennis Chew? 
Gurmit Singh`),
  'sg-politician': L(`Lee Kuan Yew|LKY
Lee Hsien Loong|LHL
Goh Chok Tong
Lawrence Wong
Tharman Shanmugaratnam|Tharman
Halimah Yacob
Pritam Singh
Chan Chun Sing
Ong Ye Kung
Vivian Balakrishnan
K. Shanmugam|Shanmugam
Heng Swee Keat
Teo Chee Hean
Chiam See Tong
J. B. Jeyaretnam|JBJ
Low Thia Khiang
Sylvia Lim
Tan Cheng Bock
Goh Keng Swee
S. Rajaratnam
Toh Chin Chye
Lim Kim San
David Marshall
Lim Yew Hock
Devan Nair
Yusof Ishak
S. R. Nathan
Ong Teng Cheong
Wee Kim Wee
Benjamin Sheares
George Yeo
Lim Swee Say
Grace Fu
Josephine Teo
Indranee Rajah
Masagos Zulkifli
Desmond Lee
Gan Kim Yong
Edwin Tong
Chee Hong Tat
Ng Eng Hen
Khaw Boon Wan
Wong Kan Seng
S. Jayakumar
Yaacob Ibrahim
Mah Bow Tan
Lim Hng Kiang
Raymond Lim
Vivian Balakrishnan
Tan Chuan-Jin
Seah Kian Peng
Jamus Lim
He Ting Ru
Leon Perera
Raeesah Khan
Dennis Tan
Gerald Giam
Faisal Manap
Lee Li Lian
Png Eng Huat
Chee Soon Juan
Paul Tambyah
Lim Tean
Kenneth Jeyaretnam
Tan Jee Say
Lee Hsien Yang
Nicole Seah
Steve Chia
Lina Chiam
Low Yen Ling
Tin Pei Ling
Sim Ann
Amy Khor
Janil Puthucheary
Baey Yam Keng
Alvin Tan
Murali Pillai
Rahayu Mahzam
Sun Xueling
Zaqy Mohamad
Maliki Osman
Faishal Ibrahim
Koh Poh Koon
Tan See Leng
Ng Chee Meng
S. Iswaran|Iswaran
Lui Tuck Yew
Yeo Cheow Tong
Ahmad Mattar
Othman Wok
E. W. Barker
Hon Sui Sen
Ong Pang Boon
Jek Yeun Thong
Lee Khoon Choy
Ong Eng Guan
Lim Chin Siong
Fong Swee Suan
Chan Choy Siong
Tony Tan|Tony Tan Keng Yam|Tan Keng Yam
Goh Chok Tong
Lee Boon Yang
Wong Kan Seng
Harpreet Singh? 
Ng Kok Song
Tan Kin Lian
Ong Ye Kung`),
  'sg-athlete': L(`Joseph Schooling
Loh Kean Yew
Feng Tianwei
Yip Pin Xiu
Shanti Pereira|Veronica Shanti Pereira
Fandi Ahmad
Ikhsan Fandi
Tan Howe Liang
Ang Peng Siong
Patricia Chan
Quah Kim Song
Quah Ting Wen
Quah Zheng Wen
Li Jiawei
Theresa Goh
Jessica Tan? 
Martina Veloso
Kimberly Lim
Cecilia Low? 
Ryan Lo? 
Amita Berthier
Kiria Tikanah
Yeo Jia Min
Jessica Tan? 
Mark Chay
Tao Li
Ronald Susilo
Gao Ning
Wang Yuegu
Yu Mengyu
Lim Wei Wen? 
Noh Alam Shah
Aleksandar Đurić|Aleksandar Duric
Indra Sahdan Daud
Hariss Harun
Baihakki Khaizan
Shahril Ishak
Safuwan Baharudin
Hassan Sunny
Lionel Lewis
V. Sundramoorthy|Sundram
Malek Awab
Terry Pathmanathan
Dollah Kassim
Song Ui-young
Faris Ramli
Irfan Fandi
Shawal Anuar
Izwan Mahbud
Tan Bee Wan?
Chee Swee Lee
C. Kunalan
Mok Ying Ren
Soh Rui Yong
Marc Louis? 
Tan Zhong Yi? 
Ashley Liew
Jasmine Ser
Ho Wah Toon? 
Lee Wung Yew? 
Kong Kum Wah?
Peter Gilchrist
Cheong Jun Hoong
Freida Lim? 
Jonathan Chan
Clement Lim? 
Daniel Teo? 
Yeo Jia Min
Terry Yeo? 
Gloria Low? 
Tan Yi Ting? 
Lim Swee Hock? 
Teo Shun Xie
Abel Lim? 
Chua Xin Hui? 
Jonathan Chan
Choo Yi Xuan? `),
  'sg-tv': L(`Phua Chu Kang Pte Ltd|Phua Chu Kang|PCK
The Little Nyonya
Under One Roof
Growing Up
Triple Nine
The Unbeatables
Tanglin
Masters of the Sea
Kopitiam
Police & Thief
Happy Belly? 
The Guest People
The Awakening
Return of the Condor Heroes
Legend of the Condor Heroes? 
The Price of Peace
The Golden Path
On the Fringe
Breakout
Love Me Not? 
Mind Game? 
Kinship
The Dream Makers? 
The Journey? 
Mata Mata
Code of Law
Lion Mums
Heartlands? 
Fighting Spiders
My Lucky Charm? 
You Can Be an Angel Too|You Can Be An Angel
C.L.I.F.
Crime Watch|Crimewatch
Live On Air? 
Don't Forget the Lyrics? 
Who Wants to Be a Millionaire? 
Singapore Idol
Project SuperStar
Campus SuperStar
Star Search
Star Awards
Gurmit's World
Under One Roof
Spin-Off
Sabo? 
The Noose
The Ra Ra Show?
Jalan Jalan Cari Makan?
Makan Places? 
Food Source? 
Rated R? 
Ah Ma's Kitchen? 
Moments of Magic? 
Tak Takut Tak Bersalah? 
The Pupil? 
Fixing Fixers? 
Polo Boys? 
Daddy at Home? 
Fiery Passion?
The Little Prince?
Joys of Life
Hero? 
Gifted? 
Yes We Can? 
Unriddle? 
118? 
126?
Here We Meet Again
Old Is Gold
Mind Matters? 
My Guardian Angels
The Generation Gap? 
Peace & Prosperity? 
Body of Evidence? 
A Million Dollar Dream? 
The Sheng Siong Show
Nightwatch? 
Kampong Ties? 
Singapore Rewind? 
Fresh Takes? 
Under the Banyan Tree? 
Kakak?
Masters of Comedy? 
The Daily Dose?
Black Rose? 
Kids United? 
Doctors? 
Truth Be Told? 
Mr. Midnight? 
Tiger Mum? 
Your Hand in Mine? 
Yesterday Once More? 
The Lead? 
The Peak? 
Wonderful Life? 
The Truth Seekers? 
The Legend of Brothers? 
Unforgettable? 
Soup of Life? 
Taxi Taxi? 
Under the Gun? 
Comedy Night? 
The Steel?`),
  'sg-film': L(`Ah Boys to Men
Money No Enough
I Not Stupid
Ilo Ilo
12 Storeys
Forever Fever
Mee Pok Man
Army Daze
Homerun
Ah Boys to Men 2
Ah Boys to Men 3: Frogmen|Ah Boys to Men 3
Ah Girls Go Army
Long Long Time Ago
The Lion Men
Lion Men: Ultimate Showdown
Ah Long Pte Ltd
Phua Chu Kang The Movie
That Girl in Pinafore
Ah Boys to Men 4
Wonder Boy
Pop Aye
881
12 Lotus
Singapore Dreaming
Be with Me
My Magic
Tatsumi
A Land Imagined
Wet Season
Ramen Teh
Zombiepura
Afterimages?
Taxi! Taxi!
Recipe? 
Apprentice
Sandcastle? 
The Maid? 
Rubbers? 
Talking Cock The Movie
Bugis Street
Medium Rare
Eating Air
Chicken Rice War
One Leg Kicking
Money No Enough 2
I Not Stupid Too
Just Follow Law
Where Got Ghost
Homecoming? 
We Not Naughty
Already Famous
Everybody's Business
Lucky Star? 
Unlucky Plaza
7 Letters|Seven Letters
Hentak Kaki
1965
Shirkers
The Wedding Diary? 
Young & Fabulous
Take 2? 
The Diam Diam Era
Number 1? 
Precious is the Night? 
The Kite? 
Tiger Stripes?
Mama Rudy? 
Glimpse?
The Teenage Textbook Movie
Moving House? 
Haze? 
Pinkie? 
Sons of the Neon Night?
Stranger Eyes
Tiong Bahru Social Club
Ajoomma
Glasshouse? 
Revenge of the Pontianak
Our Sister Mambo
Love Child?
3688
Pulang? 
Imperfect? 
A Month of Hungry Ghosts
Snakeskin? 
The Breaking Ice
Ballad of a Small Player?
Bus Stop?
Neighbours?
Liang Po Po: The Movie|Liang Po Po
Rice Rhapsody
Singapore Sling?
The Leap Years
Kallang Roar
Gone Shopping
Love Matters? 
Being Human? `),
  'sg-company': L(`Singapore Airlines|SIA
DBS Bank|DBS
OCBC Bank|OCBC
UOB|United Overseas Bank
Singtel
Grab
Shopee
Sea Limited|Sea
Razer
Creative Technology|Creative
Ya Kun Kaya Toast|Ya Kun
Charles & Keith
Tiger Beer
FairPrice|NTUC FairPrice
Sheng Siong
Changi Airport Group
Temasek Holdings|Temasek
GIC
CapitaLand
Keppel Corporation|Keppel
Sembcorp
SATS
ComfortDelGro
SBS Transit
SMRT
StarHub
M1
Mediacorp
SPH Media|Singapore Press Holdings|SPH
Singapore Post|SingPost
Wilmar International|Wilmar
Olam
Jardine Cycle & Carriage
Genting Singapore
City Developments|CDL
UOL Group
Far East Organization
Frasers Property
Hong Leong Group
Breadtalk|BreadTalk
Old Chang Kee
Bengawan Solo
Toast Box
Killiney Kopitiam
Jumbo Seafood
Crystal Jade
Paradise Group
Tiger Balm|Haw Par
Eu Yan Sang
Bee Cheng Hiang
Irvins|Irvins Salted Egg
Khong Guan
Yeo's
F&N|Fraser and Neave
Pokka
Prima Flour
Ayam Brand?
Love, Bonito|Love Bonito
Pedro
Beyond the Vines
In Good Company
Benjamin Barker
Lazada
Carousell
PropertyGuru
Trax
Ninja Van
Secretlab
Ryde
Gojek?
TADA
Foodpanda?
Courts
Harvey Norman?
Challenger
Popular Bookstore|Popular
Kinokuniya?
Mustafa
Robinsons
Tangs|CK Tang
Metro
Isetan?
OSIM
TWG Tea|TWG
Bacha Coffee?
Muji?
Giant
Cold Storage
Guardian
Watsons?
Unity Pharmacy
Raffles Medical Group|Raffles Medical
Parkway Pantai|Parkway
Great Eastern
NTUC Income|Income
AIA?
Prudential?
Singlife
PSA International|PSA
Neptune Orient Lines|NOL
Pacific International Lines|PIL
ST Engineering
Venture Corporation
Flex?
Hyflux
Yangzijiang Shipbuilding
Sembcorp Marine
Seatrium
Mapletree
Ascendas
Keppel Land
GuocoLand
Wing Tai
Ho Bee Land
Fragrance Group
Hotel 81
Banyan Tree
Pan Pacific Hotels Group
Scoot
Jetstar Asia
SilkAir
Tiger Airways
Changi Airlines?
Grab
Foodpanda
Deliveroo
GrabFood
Kopitiam
Koufu
Food Republic
Jollibean
Mr Bean
Polar Puffs & Cakes|Polar
Swee Heng
Four Leaves
Prima Deli
Rich & Good
Bakerzin
Awfully Chocolate
Udders
Birds of Paradise
Tiong Bahru Bakery
PrimaTaste
Hock Hua?
Sakae Sushi
Astons
Collin's
Saizeriya?
Pastamania
Jack's Place
Swensen's?
Fish & Co
4Fingers?
Stuff'd
Encik Tan
Ah Mah Homemade Cake?
Hey Kee?
Ajinomoto?
Lee Kum Kee?
Woodlands Sterling?
Asia Pacific Breweries|APB
Heineken Asia Pacific
Archipelago Brewery
Brewerkz
Singapore Pools
Singapore Turf Club
Sentosa Development Corporation
Resorts World Sentosa
Marina Bay Sands
Mandai Wildlife Group
Wildlife Reserves Singapore
Golden Village|GV
Shaw Organisation|Shaw Brothers
Cathay Organisation|Cathay
Eng Wah?
Filmgarde
MediaCorp
SPH
Straits Times?
Singapore Exchange|SGX
Temasek
GIC
EDB?
Sembawang Shipyard
Keppel Shipyard
Jurong Shipyard
Singapore Technologies
ST Kinetics
Chartered Semiconductor
Avago?
Broadcom
Trek 2000
Aztech
Hi-P
Creative
Razer
Secretlab
Lazada
Zalora?
Love Bonito
Charles & Keith
Pedro`),
  'sg-singlish': L(`lah|la
leh
lor
meh
sia
liao
hor
mah
can or not
shiok
kiasu
kiasi
paiseh|paisay
bojio|bo jio
chope
sian|sien
alamak
walao|wah lau|walau|wah lau eh
makan
atas
cheem|chim
blur
catch no ball
steady pom pi pi|steady
jialat
kaypoh
lepak
sabo
siam
chiong
buay tahan|bo tahan
gostan
agak agak|agaration
abuden
chio
ang moh|angmoh
ah beng
ah lian
kena
ho seh liao|ho seh
act blur
die die must try
liddat|like that
dunno
can
cannot
also can
onz
swee
tahan
tapau|dabao|ta pau
kampong spirit
aiyoh
aiyah
orh
kan cheong
bodoh
kacau
gahmen
sotong
siao|xiao
buaya
gila
jiak
botak
bao toh
kopitiam
mata
encik
shack
kopi
teh
uncle
auntie|aunty
chim
pang seh|pangseh
lobang
ownself check ownself
sibei
song bo
tok kong
heng
suay
ang pow|ang bao|hongbao
huat
huat ah
lo hei
chim
kiam siap|kiam
kaki
jiak zua
tolong
habis
balik kampung
boleh
tak boleh
lagi
sayang
mampus
chope seat
blur like sotong
pek chek
buay song
geh geh
sian half
chui
cock
cock up
shiok sendiri
see how
how?
on
off
anyhow
anyhowly
bobian
bo bian
bo liao
bo chup
bo hiao
bo lui
lui
kiam chye
ha ji
kiao
lim kopi
rabak
lansi
action
eye power
ownself
got
got or not
is it
issit
izzit
nehmind|never mind
nvm
one
one kind
same same
already
last time
next time
then
so
also
ah
ar
eh
oi
wah
wah piang
piang
paktor
kopi money
NS
siam
kancheong spider
blur sotong
chope
aiseh
alamak
boh pian
cheena
cheapskate
chop chop
eat snake
fly aeroplane
goondu
hantam
jaga
jalan jalan
kelong
lim peh
ma kan
macam
makan
malu
nonsense
outstation
pengsan
relak|relax lah
saman
sabo king
shiok
siam
tak boleh tahan
terror
tio
tumpang
ulu
wayang
yaya papaya
zhun
zai`),
  'sg-kopi-order': [], // generated in build.cjs
  'sg-restaurant': L(`Jumbo Seafood
Long Beach Seafood|Long Beach
No Signboard Seafood|No Signboard
Din Tai Fung
Swee Choon Tim Sum|Swee Choon
Ya Kun Kaya Toast|Ya Kun
Killiney Kopitiam|Killiney
Song Fa Bak Kut Teh|Song Fa
Tian Tian Hainanese Chicken Rice|Tian Tian
Hill Street Tai Hwa Pork Noodle|Tai Hwa
Liao Fan Hawker Chan|Hawker Chan
Komala Vilas
Banana Leaf Apolo
Zam Zam
Candlenut
Odette
Les Amis
Burnt Ends
Jaan
Waku Ghin
Shang Palace
Peach Garden
Crystal Jade
Imperial Treasure
Paradise Dynasty
Putien
Sakae Sushi
Astons
Collin's
Saizeriya
Pastamania
Jack's Place
Swensen's
McDonald's
KFC
Burger King
MOS Burger
Old Chang Kee
Toast Box
Wee Nam Kee
Boon Tong Kee
Chatterbox
Lau Pa Sat
Spago
CÉ LA VI|Ce La Vi
Lavo
Black Tap
Hai Di Lao|Haidilao
Tim Ho Wan
Ippudo
Ichiban Sushi
Genki Sushi
Sushi Express
Sushi Tei
Marugame Udon
Pepper Lunch
Fish & Co
Pizza Hut
Domino's
Starbucks
The Coffee Bean & Tea Leaf|Coffee Bean
Tiong Bahru Bakery
PS.Cafe
Wild Honey
Common Man Coffee Roasters
Cedele
Brotzeit
Gordon Ramsay Bread Street Kitchen
Lawry's
Morton's
Ku Dé Ta
Fat Cow
Mellben Seafood
Keng Eng Kee Seafood|KEK
Ah Orh Seafood
Red House Seafood
Palm Beach Seafood
Two Chefs Eating Place
Sin Hoi Sai
JB Ah Meng
New Ubin Seafood
Ponggol Nasi Lemak
Selera Rasa
The Coconut Club
Hjh Maimunah
Warong Nasi Pariaman
Rumah Makan Minang
Islamic Restaurant
Victory Restaurant
Singapore Zam Zam
Muthu's Curry
Samy's Curry
Gayatri Restaurant
Murugan Idli Shop
Anjappar
Thohirah
Al-Azhar
Prata House
Mr Prata
Springleaf Prata Place
Casuarina Curry
Sungei Road Laksa
328 Katong Laksa
Janggut Laksa
Ng Ah Sio Bak Kut Teh
Founder Bak Kut Teh
Outram Park Fried Kway Teow
Nam Sing Hokkien Fried Mee
Geylang Lor 9 Fresh Frog Porridge
Lian He Ben Ji Claypot Rice
Hong Kong Soya Sauce Chicken Rice and Noodle
Chin Chin Eating House
Yet Con
Loy Kee
Boon Tong Kee
Five Star Hainanese Chicken Rice
Chicken House
Sin Kee
Ah Tai Hainanese Chicken Rice
Coffee Hive
Heap Seng Leong
Chin Mee Chin Confectionery
Tong Ah Eating House
Nanyang Old Coffee
Good Morning Nanyang Cafe
Kok Sen
Keng Eng Kee
Spize
Al-Ameen
Jalan Kayu Prata
Lim Chee Guan
Bee Cheng Hiang
Mei Heong Yuen Dessert
Ah Chew Desserts
Dessert First
Udders
Birds of Paradise
Island Creamery
Merry Men?
Wheeler's Yard
Joo Chiat Kim Choo
Kim Choo Kueh Chang
Rumah Bebe
Guan Hoe Soon
Blue Ginger
True Blue Cuisine
Violet Oon
National Kitchen by Violet Oon
House of Peranakan Petit
Chilli Padi Nonya Restaurant
Candlenut
Peramakan
Ivins Peranakan
Indocafe
The Peranakan`),
  'sg-food-chain': L(`McDonald's|McDonalds
KFC
Old Chang Kee
Ya Kun Kaya Toast|Ya Kun
Toast Box
Killiney Kopitiam|Killiney
BreadTalk
Mr Bean
Polar Puffs & Cakes|Polar
Jollibean
Koi|KOI Thé
LiHO
Gong Cha
Chicha San Chen
Each A Cup
Mr Coconut
Subway
Burger King
Jollibee
Popeyes
Texas Chicken
Long John Silver's
4Fingers
Pezzo
Swensen's
Saizeriya
Astons
Fish & Co
Sakae Sushi
Genki Sushi
Sushi Express
Starbucks
The Coffee Bean & Tea Leaf|Coffee Bean
Kopitiam
Koufu
Food Republic
Foodfare
Kimly
Encik Tan
Stuff'd
Wingstop
Shake Shack
Five Guys
Crystal Jade
Din Tai Fung
Paradise Dynasty
Tim Ho Wan
Putien
MOS Burger
Yoshinoya
Ajisen Ramen
Ippudo
Marugame Udon
Pepper Lunch
Pizza Hut
Domino's
Canadian 2 for 1 Pizza|Canadian Pizza
Pastamania
Jack's Place
Sushi Tei
Watami
Old Street Bak Kut Teh
Founder Bak Kut Teh
Song Fa Bak Kut Teh
Mei Heong Yuen Dessert
Udders
Ben & Jerry's
Llaollao
Yole
Tiong Bahru Bakery
Paris Baguette
Four Leaves
Prima Deli
Swee Heng
Bengawan Solo
Rich & Good Cake Shop
Bakerzin
Awfully Chocolate
Délifrance|Delifrance
Cedele
Toast Box
Fun Toast
Wang Cafe
Coffee Hive
Kopi & Tarts
Hockhua Tonic?
Boost Juice
Sushiro
Hai Di Lao|Haidilao
Beauty in the Pot
Sukiya
Ichiban Sushi
Itacho Sushi
Pepper Lunch
Seoul Garden
Collin's
Jack's Place
Kenny Rogers Roasters
Carl's Jr.|Carl's Jr
A&W
Arnold's Fried Chicken
Lola's Cafe?
Nando's
Tori-Q
Old Chang Kee
Mr Teh Tarik
Kopi Kenangan
Luckin Coffee
Flash Coffee
Tea Pulse?
Playmade
R&B Tea
Xing Fu Tang
Tiger Sugar
The Alley
Chagee
Heytea
Mixue
Sharetea
Yi Fang
Partea
Tealive
Koi
Mr Bean
Soya Pod?
Ah Chew Desserts
Dessert Bowl?
Mixue
BBQ Chicken?
Bonchon
4Fingers
Chir Chir
Ajumma's?
Seoul Garden
Manhattan Fish Market
Fish & Co
Thai Express
Nakhon Kitchen
Sanook Kitchen
Pho Street
Saboten
Tonkichi
Ramen Keisuke|Keisuke
Menya Musashi
Ippudo
Ichiran?
Kagurazaka?
Sushi Express
Sakae Sushi
Genki
Pizza Maru?
Collin's
Astons
Botak Jones
Fish Tales? `),
  'sg-bird': L(`Javan myna
Common myna
House crow
Asian koel
Olive-backed sunbird
Yellow-vented bulbul
Oriental magpie-robin
Pink-necked green pigeon
Spotted dove
Zebra dove
Rock dove|Pigeon|Feral pigeon
Collared kingfisher
White-throated kingfisher
Black-naped oriole
Common iora
Asian glossy starling
Oriental pied hornbill|Hornbill
Red junglefowl
White-bellied sea eagle
Brahminy kite
Grey heron
Little egret
Crimson sunbird
Coppersmith barbet
Long-tailed parakeet
Red-breasted parakeet
Asian palm swift
Pacific swallow
Common tailorbird
Scarlet-backed flowerpecker
Straw-headed bulbul
Blue-throated bee-eater
Stork-billed kingfisher
Purple heron
Changeable hawk-eagle
White-breasted waterhen
Common kingfisher
Black-crowned night heron
Striated heron
Lesser whistling duck
Yellow-bellied prinia
Ashy tailorbird
Pied fantail|Malaysian pied fantail
Large-billed crow
Tanimbar corella|Corella
Sulphur-crested cockatoo
Rose-ringed parakeet
Blue-crowned hanging parrot
Barn swallow
Germain's swiftlet
Oriental honey buzzard
Grey-headed fish eagle
Black kite
Peregrine falcon
Buffy fish owl
Spotted wood owl
Sunda scops owl
Collared scops owl
Barn owl
Large-tailed nightjar
Savanna nightjar
Greater coucal
Lesser coucal
Plaintive cuckoo
Banded woodpecker
Laced woodpecker
Common flameback
Sunda pygmy woodpecker
Lineated barbet
Red-whiskered bulbul
Olive-winged bulbul
Cream-vented bulbul
Black-headed munia
Scaly-breasted munia
White-headed munia
Java sparrow
Eurasian tree sparrow
Paddyfield pipit
Baya weaver
Black-winged starling
Philippine glossy starling
White-crested laughingthrush
Hill myna
Ruby-cheeked sunbird
Brown-throated sunbird
Little spiderhunter
Orange-bellied flowerpecker
Dark-necked tailorbird
Arctic warbler
Asian brown flycatcher
Blue-tailed bee-eater
Dollarbird
Hooded pitta
Mangrove pitta
Blue-winged pitta
Common sandpiper
Whimbrel
Pacific golden plover
Little tern
Black-naped tern
Whiskered tern
Great egret
Intermediate egret
Cattle egret
Chinese pond heron
Malayan night heron
Cinnamon bittern
Yellow bittern
Red-wattled lapwing
Slaty-breasted rail
Buff-banded rail
Red-legged crake
Ruddy-breasted crake
White-browed crake
Grey-headed swamphen|Purple swamphen
Common moorhen
Little grebe
Wandering whistling duck
Mallard
Racket-tailed treepie
Greater racket-tailed drongo
Ashy drongo
Crow-billed drongo
Black drongo
Pin-striped tit-babbler
Abbott's babbler
Short-tailed babbler
Common hill myna
Emerald dove
Red-crowned barbet
Blue-eared barbet
Grey-rumped treeswift
Silver-rumped spinetail
Oriental dwarf kingfisher
Ruddy kingfisher
Black-capped kingfisher
Chestnut-bellied malkoha
Red-billed malkoha
Violet cuckoo
Asian emerald cuckoo
Square-tailed drongo-cuckoo
Indian cuckoo
Grey-capped pygmy woodpecker
Rufous woodpecker
Crested serpent eagle
Black baza
Jerdon's baza
Crested goshawk
Japanese sparrowhawk
Osprey
Eastern marsh harrier
Pied harrier
Grey wagtail
Eastern yellow wagtail
Siberian blue robin
Orange-headed thrush
Tiger shrike
Brown shrike
Long-tailed shrike
Black-and-red broadbill
Ferruginous babbler
Chestnut-winged babbler
Greater green leafbird
Lesser green leafbird
Blue-winged leafbird
Asian fairy-bluebird
Mugimaki flycatcher
Blue-and-white flycatcher
Ferruginous flycatcher
Yellow-rumped flycatcher
Narcissus flycatcher
Verditer flycatcher
Little bronze cuckoo
Javan pond heron
Black bittern
Great-billed heron
Milky stork
Lesser adjutant
Painted stork
Oriental darter
Little cormorant
Great crested tern
Brown booby
Christmas Island frigatebird
Lesser frigatebird
Common redshank
Marsh sandpiper
Terek sandpiper
Curlew sandpiper
Red-necked stint
Long-toed stint
Rufous-necked stint
Lesser sand plover
Greater sand plover
Malaysian plover
Kentish plover
Grey plover
Bar-tailed godwit
Black-tailed godwit
Eurasian curlew
Far Eastern curlew
Asian dowitcher
Ruddy turnstone
Sanderling
Ruff
Pintail snipe
Common snipe
Swinhoe's snipe
Greater painted-snipe
Oriental pratincole
Barred buttonquail
King quail|Blue-breasted quail
Green imperial pigeon
Jambu fruit dove
Thick-billed green pigeon
Little green pigeon
Cinnamon-headed green pigeon
Red turtle dove
Eurasian collared dove`),
  'sg-animal': L(`Otter|Smooth-coated otter
Long-tailed macaque|Macaque|Monkey
Wild boar
Sunda pangolin|Pangolin
Common palm civet|Civet cat|Musang
Malayan water monitor|Monitor lizard|Water monitor
Reticulated python|Python
King cobra
Equatorial spitting cobra|Black spitting cobra|Cobra
Plantain squirrel|Squirrel
Sunda colugo|Colugo|Flying lemur
Lesser mouse-deer|Mousedeer
Sambar deer
Saltwater crocodile|Estuarine crocodile|Crocodile
Dugong
Hawksbill turtle
Green turtle
Raffles' banded langur|Banded leaf monkey
Sunda slow loris|Slow loris
Large flying fox|Flying fox
Horseshoe crab|Mangrove horseshoe crab
Mudskipper
Fiddler crab
Archerfish
Changeable lizard
Green crested lizard
Common house gecko|House gecko|Cicak|Gecko
Tokay gecko
Common sun skink
Paradise tree snake
Wagler's pit viper
Asian toad|Common Asian toad
Banded bullfrog
Atlas moth
Common birdwing
Giant African land snail
Red-eared slider
Malayan box turtle
Black-bearded flying dragon|Flying dragon
Oriental whip snake
Dog-faced water snake
Banded krait
Malayan krait
Gold-ringed cat snake|Mangrove snake
Banded sea krait
Clouded monitor
Indo-Pacific humpback dolphin|Dolphin
Lesser dog-faced fruit bat
Common tree shrew|Treeshrew
Slender squirrel
Red-cheeked flying squirrel
Malayan porcupine|Porcupine
Leopard cat
Sunda sambar?
Common rat|Rat|Brown rat
House mouse|Mouse
Asian house shrew|Shrew
Cockroach|American cockroach
Mosquito|Aedes mosquito
Weaver ant|Red ant|Kerengga
Termite
Dragonfly|Common scarlet
Damselfly
Common Mormon
Plain tiger
Lime butterfly
Tawny coster
Malay lacewing
Common grass yellow
Peacock pansy
Leaf insect
Stick insect
Praying mantis
Cicada
Firefly
Stingless bee
Asian giant hornet?
Giant forest scorpion|Scorpion
Golden orb weaver|Spider
Huntsman spider
Jumping spider
Centipede
Millipede
Earthworm
Leech
Jellyfish
Sea cucumber
Sea star|Starfish
Knobbly sea star
Feather star
Sea anemone
Giant clam
Coral
Nudibranch
Octopus
Cuttlefish
Squid
Blue-spotted stingray|Stingray
Clownfish
Pufferfish
Seahorse
Mangrove crab
Mud crab
Hermit crab
Shrimp
Mantis shrimp
Snapping shrimp
Barnacle
Oyster
Mussel
Cockle
Sea urchin
Spotted wood owl?
Stray cat|Cat
Stray dog|Dog`),
  'sg-plant': L(`Rain tree
Angsana
Tembusu
Durian
Banana
Coconut|Coconut palm
Bougainvillea
Orchid
Vanda Miss Joaquim|Miss Joaquim|Singapore orchid
Frangipani
Hibiscus
Ixora
Rambutan
Mangosteen
Jackfruit
Pandan
Lemongrass
Curry leaf
Sea apple|Jambu air|Rose apple
Mangrove
Nipah palm|Nipa palm
Simpoh air
Pitcher plant
Rubber tree|Para rubber tree
Banyan|Banyan tree
Fig|Strangling fig
Flame of the forest|Flame tree
Yellow flame
Trumpet tree|Tabebuia
Sea almond|Ketapang
Casuarina
Oil palm
Traveller's palm
Sealing wax palm|Lipstick palm
Heliconia
Torch ginger
Chilli
Kangkong|Water spinach
Lady's finger|Okra
Bitter gourd
Chye sim|Choy sum
Kailan
Bok choy
Lime|Calamansi
Papaya
Mango
Guava
Starfruit
Chiku|Sapodilla
Soursop
Pomelo
Longan
Lychee
Dragon fruit
Cempedak
Duku|Langsat
Rambai
Salak|Snake fruit
Buah keluak|Kepayang
Tapioca|Cassava
Sweet potato
Yam|Taro
Ginger
Turmeric
Galangal
Laksa leaf|Vietnamese coriander
Kaffir lime|Limau purut
Betel|Sirih
Sugarcane
Bamboo
Lotus
Water lily
Water hyacinth
Mimosa|Touch-me-not
Lalang
Morning glory
Sunflower
Rose
Jasmine
Marigold
Periwinkle|Madagascar periwinkle
Allamanda
Bird's nest fern
Staghorn fern
Tiger orchid
Money plant
Snake plant
Monstera
Pong pong tree|Pong pong
Sea hibiscus|Baru baru
Saga tree|Red saga
Cannonball tree
Rain tree
African tulip tree
Yellow rain tree?
Golden shower|Indian laburnum
Pink mempat
Tembusu
Jelutong
Seraya
Meranti
Kapok
Shorea
Dipterocarp
Pulai
Mahang
Nutmeg
Clove
Pepper|Black pepper
Gambier
Cinnamon
Belimbing|Bilimbi
Pandanus|Screw pine
Rattan
Fishtail palm
Royal palm
Bottle palm
Pinang|Areca palm|Betel nut palm
Sago palm
Weeping willow?
Bodhi tree|Sacred fig
Neem?
Moringa|Drumstick tree
Noni
Bunga raya
Butterfly pea|Blue pea flower|Bunga telang
Sweet basil|Basil
Mint
Spinach
Long bean
Brinjal|Eggplant
Cucumber
Tomato
Lettuce`),
  'sg-constituency': L(`Aljunied GRC|Aljunied
Hougang SMC|Hougang
Potong Pasir SMC|Potong Pasir
Ang Mo Kio GRC|Ang Mo Kio
Tanjong Pagar GRC|Tanjong Pagar
Marine Parade GRC|Marine Parade
East Coast GRC|East Coast
Sengkang GRC|Sengkang
Pasir Ris-Punggol GRC|Pasir Ris-Punggol
Tampines GRC|Tampines
West Coast GRC|West Coast
Jurong GRC|Jurong
Holland-Bukit Timah GRC|Holland-Bukit Timah
Bishan-Toa Payoh GRC|Bishan-Toa Payoh
Chua Chu Kang GRC|Chua Chu Kang
Nee Soon GRC|Nee Soon
Sembawang GRC|Sembawang
Marsiling-Yew Tee GRC|Marsiling-Yew Tee
Jalan Besar GRC|Jalan Besar
Bukit Panjang SMC|Bukit Panjang
Bukit Batok SMC|Bukit Batok
Hong Kah North SMC|Hong Kah North
Kebun Baru SMC|Kebun Baru
MacPherson SMC|MacPherson
Marymount SMC|Marymount
Mountbatten SMC|Mountbatten
Pioneer SMC|Pioneer
Punggol West SMC|Punggol West
Radin Mas SMC|Radin Mas
Yio Chu Kang SMC|Yio Chu Kang
Yuhua SMC|Yuhua
Anson
Cairnhill
Kampong Glam
Kampong Ubi
Joo Chiat
Whampoa
Bukit Merah
Queenstown
Tanglin
Kreta Ayer
Telok Ayer
Rochor
Moulmein
Cheng San GRC|Cheng San
Eunos GRC|Eunos
Hong Kah GRC|Hong Kah
Aljunied
Thomson
Toa Payoh
Bras Basah
Crawford
Havelock
Kallang
Geylang Serai
Paya Lebar
Changi
Bedok
Siglap
Punggol
Ulu Pandan
Bukit Timah
Jurong
Boon Lay
Pasir Panjang
Kim Seng
Delta
Leng Kee
Stamford
Farrer Park
Tiong Bahru
Kampong Kembangan
Mountbatten
Braddell Heights
Fengshan
Punggol East
Sengkang West
Joo Chiat
Tampines Changkat SMC|Tampines Changkat
Jalan Kayu SMC|Jalan Kayu
Bukit Gombak SMC|Bukit Gombak
Pasir Ris-Changi GRC|Pasir Ris-Changi
Punggol GRC
Marine Parade-Braddell Heights GRC
West Coast-Jurong West GRC
Sembawang West SMC|Sembawang West
Queenstown SMC`),
  'sg-agency': L(`Housing & Development Board|Housing and Development Board|HDB
Central Provident Fund Board|CPF Board|CPF
Land Transport Authority|LTA
Urban Redevelopment Authority|URA
National Environment Agency|NEA
National Parks Board|NParks
PUB|Public Utilities Board
Ministry of Education|MOE
Ministry of Health|MOH
Ministry of Defence|MINDEF
Ministry of Home Affairs|MHA
Inland Revenue Authority of Singapore|IRAS
Immigration & Checkpoints Authority|Immigration and Checkpoints Authority|ICA
Singapore Police Force|SPF|Police
Singapore Civil Defence Force|SCDF
Singapore Armed Forces|SAF
Monetary Authority of Singapore|MAS
Economic Development Board|EDB
Singapore Tourism Board|STB
Infocomm Media Development Authority|IMDA
Civil Aviation Authority of Singapore|CAAS
Maritime and Port Authority of Singapore|MPA
JTC Corporation|JTC|Jurong Town Corporation
Singapore Land Authority|SLA
National Library Board|NLB
National Heritage Board|NHB
Sport Singapore|SportSG
People's Association|PA
Majlis Ugama Islam Singapura|MUIS
Health Promotion Board|HPB
Accounting and Corporate Regulatory Authority|ACRA
Corrupt Practices Investigation Bureau|CPIB
Ministry of Manpower|MOM
Ministry of Foreign Affairs|MFA
Ministry of Social and Family Development|MSF
Ministry of Culture, Community and Youth|MCCY
Ministry of National Development|MND
Ministry of Transport|MOT
Ministry of Trade and Industry|MTI
Ministry of Finance|MOF
Ministry of Law|MinLaw
Ministry of Digital Development and Information|MDDI
Ministry of Communications and Information|MCI
Ministry of Sustainability and the Environment|MSE
Prime Minister's Office|PMO
Government Technology Agency|GovTech
Cyber Security Agency of Singapore|CSA
Singapore Food Agency|SFA
Health Sciences Authority|HSA
Agency for Science, Technology and Research|A*STAR
National Research Foundation|NRF
SkillsFuture Singapore|SSG
Workforce Singapore|WSG
Enterprise Singapore|EnterpriseSG
Competition and Consumer Commission of Singapore|CCCS
Council for Estate Agencies|CEA
Building and Construction Authority|BCA
Energy Market Authority|EMA
National Arts Council|NAC
Singapore Prison Service|SPS
Central Narcotics Bureau|CNB
Agri-Food and Veterinary Authority|AVA
Elections Department|ELD
Public Service Commission|PSC
Public Service Division|PSD
Attorney-General's Chambers|AGC
Supreme Court of Singapore|Supreme Court
State Courts
Family Justice Courts
Istana
Parliament of Singapore|Parliament
Auditor-General's Office|AGO
Singapore Customs|Customs
Ministry of Social Affairs?
Institute of Technical Education|ITE
Early Childhood Development Agency|ECDA
Singapore Examinations and Assessment Board|SEAB
Hotels Licensing Board
Casino Regulatory Authority|CRA
Gambling Regulatory Authority|GRA
Personal Data Protection Commission|PDPC
Intellectual Property Office of Singapore|IPOS
Singapore Standards Council?
Housing Board
Mindef
Singapore Pools?
Temasek Holdings?
GIC?
Sentosa Development Corporation|SDC
Science Centre Board
Singapore Botanic Gardens?
National Council of Social Service|NCSS
Defence Science and Technology Agency|DSTA
Home Team Science and Technology Agency|HTX
Singapore Cooperation Programme?
Majlis Pusat?
Singapore Land Transport?
Traffic Police
Gurkha Contingent
Internal Security Department|ISD
Security and Intelligence Division|SID
Republic of Singapore Navy|RSN|Navy
Republic of Singapore Air Force|RSAF|Air Force
Singapore Army|Army
Police Coast Guard|PCG
Singapore Mint?
Statistics Singapore|SingStat|Department of Statistics
Meteorological Service Singapore|MSS
National Climate Change Secretariat|NCCS
Smart Nation and Digital Government Office|SNDGO
Strategy Group?
Majulah? `),
  'sg-media': L(`The Straits Times|Straits Times|ST
Lianhe Zaobao|Zaobao
Berita Harian
Tamil Murasu
The New Paper|TNP
TODAY|Today
Shin Min Daily News|Shin Min
Lianhe Wanbao|Wanbao
The Business Times|Business Times|BT
CNA|Channel NewsAsia|Channel News Asia
Mothership
Channel 5
Channel 8
Channel U
Suria
Vasantham
okto
987FM|98.7FM|987
Class 95|Class 95FM
Gold 905|Gold 90.5FM
Kiss92
ONE FM 91.3|One FM
Money FM 89.3|Money FM
Capital 958|Capital 95.8FM
YES 933|YES 93.3FM
Love 972|Love 97.2FM
Warna 942|Warna 94.2FM
Ria 897|Ria 89.7FM
Oli 968|Oli 96.8FM
Symphony 924|Symphony 92.4FM
CNA938|938NOW|938LIVE
Power 98|Power 98FM
UFM 100.3|UFM1003
8world
Mediacorp
meWATCH|Toggle
Rice Media
The Smart Local|TSL
Seedly
Her World
Female
8 Days
Young Parents
Simply Her
Harper's Bazaar Singapore
The Peak
Men's Folio
Tatler Singapore
Vogue Singapore
Lifestyle Asia
Time Out Singapore
Honeycombers
SAYS?
Must Share News
Vulcan Post
Tech in Asia
e27
AsiaOne
Yahoo Singapore?
Today Online
The Independent Singapore
New Naratif
The Online Citizen|TOC
Kopi
Wake Up Singapore
Eighteen Chefs?
Zaobao.sg
Berita Mediacorp
Seithi
Thinkchina
Singapore Business Review
The Edge Singapore|The Edge
Hardwarezone|HWZ
Stomp
SPH Radio
Radio 100.3?
HOT FM91.3?
Lush 99.5
Radio Heart?
Arts Central
Central
Channel i
MediaWorks?
StarHub TV
Singtel TV|mio TV
Hub Sports?
Mediacorp TV12?
TCS?
SBC|Singapore Broadcasting Corporation
RTS|Radio Television Singapore
Rediffusion
Malaya Tribune
Singapore Free Press
Nanyang Siang Pau
Sin Chew Jit Poh
Utusan Melayu
Singapore Herald
New Nation
Singapore Monitor
Streats
My Paper
Friday Weekly
Juniors?
Thumbs Up
Thumbs Up Junior
The Straits Times Student?
ST Junior?
Little Red Dot? `),
  'sg-building': L(`Marina Bay Sands
Guoco Tower|Tanjong Pagar Centre
One Raffles Place|OUB Centre
UOB Plaza
Republic Plaza
Capital Tower
Marina Bay Financial Centre|MBFC
Asia Square
CapitaSpring
The Sail @ Marina Bay|The Sail
Esplanade|Esplanade Theatres on the Bay
National Library Building|National Library
Parkroyal on Pickering
Pinnacle@Duxton
Golden Mile Complex
People's Park Complex
The Interlace
Jewel Changi Airport|Jewel
Changi Airport Terminal 1
Suntec City
Raffles City
Fullerton Building|The Fullerton Hotel
Old Supreme Court Building
Former City Hall
Capitol Building
CHIJMES
Lau Pa Sat
Victoria Concert Hall
Parliament House
Istana
Ocean Financial Centre
Singapore Land Tower
Shaw Towers
One Fullerton
Marina One
South Beach
DUO
Gateway|The Gateway
Pan Pacific
Raffles Hotel
Goodwood Park Hotel
Ngee Ann City
ION Orchard
Wisma Atria
Paragon
Tangs|Tang Plaza
Mandarin Orchard
Orchard Towers
Lucky Plaza
Far East Plaza
Specialists' Shopping Centre
Singapore Flyer
National Stadium
Singapore Indoor Stadium
Kallang Theatre
Victoria Theatre
Old Hill Street Police Station|MICA Building
Central Fire Station
Former Ford Factory
Tanjong Pagar Railway Station
Supreme Court
Parliament
Esplanade
ArtScience Museum
Marina Bay Cruise Centre
Singapore Cruise Centre
Changi Airport Control Tower
Sky Habitat
SkyVille@Dawson
Reflections at Keppel Bay
d'Leedon
Wallich Residence
Hotel 81
Fu Lu Shou Complex
Sim Lim Tower
Peace Centre
Bras Basah Complex
Rochor Centre
Tekka Centre
Chinatown Complex
Pearl Bank Apartments
Shenton House
International Plaza
AXA Tower
Robinson 77
Frasers Tower
One George Street
Six Battery Road
Straits Trading Building
Clifford Pier
Customs House
Maybank Tower
OCBC Centre
Hong Leong Building
Prudential Tower
Singapore Post Centre|SingPost Centre
Keppel Bay Tower
HarbourFront Tower
Mapletree Business City
Fusionopolis
Biopolis
One-North
Nanyang Technological University
Learning Hub|The Hive
School of the Arts
National Gallery Singapore
Asian Civilisations Museum
Singapore Art Museum
Old Parliament House|The Arts House
Victoria Memorial Hall
Masonic Hall?
Cathay Building
Stamford House
Raffles Library?
Eu Tong Sen Building?
Red Dot Traffic Building
Alkaff Mansion
House of Tan Yeok Nee
Sun Yat Sen Villa
Command House
Eden Hall
Istana Kampong Glam
Gedung Kuning
Sultan Mosque
Maxwell Chambers
Former Kallang Airport
Jurong Town Hall
Toa Payoh Town Centre
Singapore Conference Hall
Trade Union House
Lee Kong Chian Reference Library
Gardens by the Bay Cloud Forest
Flower Dome
Changi Jurassic Mile?
The Pinnacle
The Clift
V on Shenton
Altez
Icon
Skysuites@Anson
Sky Vue
Marina Bay Residences
Marina Bay Suites
One Shenton
Lumiere`),
  'sg-bridge': L(`Helix Bridge|The Helix Bridge|Double Helix Bridge
Cavenagh Bridge
Anderson Bridge
Elgin Bridge
Coleman Bridge
Esplanade Bridge
Henderson Waves
Alexandra Arch
Jubilee Bridge
Benjamin Sheares Bridge
Merdeka Bridge
Read Bridge
Ord Bridge
Clemenceau Bridge
Pulau Saigon Bridge
Alkaff Bridge
Robertson Bridge
Jiak Kim Bridge
Johor–Singapore Causeway|Causeway|The Causeway
Malaysia–Singapore Second Link|Second Link|Tuas Second Link
Keppel Viaduct
Bukit Timah Railway Bridge
Sentosa Boardwalk
Sentosa Gateway Bridge
Marina Bay Link?
Kallang Bridge
Crawford Bridge
Victoria Bridge
Ganges Bridge?
Lower Seletar Bridge
Upper Seletar?
Punggol Waterway Bridge
Kelong Bridge
Lorong Halus Bridge
Sungei Buloh bridge?
Sengkang Riverside bridge?
Marina Barrage?
Pulau Ubin Jetty?
Jurong Island Causeway
Jurong Island Highway
Tuas Viaduct
Woodlands Causeway?
Nicoll Highway Bridge?
Kallang Paya Lebar Expressway?
Stadium Bridge?
Singapore River bridges?
Forest Walk
Canopy Bridge|Canopy Walk
TreeTop Walk
Hindhede bridge?
Labrador bridge?
Pasir Ris bridge?
Pandan Reservoir bridge?
Ulu Pandan Bridge?
Alexandra Road flyover?
Kranji Bridge?
Bukit Timah Expressway viaduct?
Rochor Canal Road?
Marina Coastal Expressway? `),
  'sg-hospital-clinic': L(`Singapore General Hospital|SGH
Tan Tock Seng Hospital|TTSH
National University Hospital|NUH
Changi General Hospital|CGH
KK Women's and Children's Hospital|KKH|KK Hospital
Khoo Teck Puat Hospital|KTPH
Ng Teng Fong General Hospital|NTFGH|Ng Teng Fong
Sengkang General Hospital|SKH
Alexandra Hospital
Institute of Mental Health|IMH|Woodbridge Hospital
Mount Elizabeth Hospital|Mount Elizabeth
Mount Elizabeth Novena Hospital
Gleneagles Hospital|Gleneagles
Raffles Hospital
Mount Alvernia Hospital|Mount Alvernia
Thomson Medical Centre|Thomson Medical
Parkway East Hospital
Farrer Park Hospital
Woodlands Health Campus|Woodlands Hospital
National Heart Centre Singapore|NHCS
National Cancer Centre Singapore|NCCS
National Skin Centre|NSC
Singapore National Eye Centre|SNEC
National Neuroscience Institute|NNI
National Dental Centre Singapore|NDCS
National University Cancer Institute
National University Heart Centre
Bright Vision Hospital
St Andrew's Community Hospital
St Luke's Hospital
Ren Ci Hospital
Ang Mo Kio Thye Hua Kwan Hospital
Jurong Community Hospital
Yishun Community Hospital
Outram Community Hospital
Sengkang Community Hospital
Kwong Wai Shiu Hospital
Assisi Hospice
Dover Park Hospice
HCA Hospice
Ang Mo Kio Polyclinic
Bedok Polyclinic
Bukit Batok Polyclinic
Bukit Merah Polyclinic
Choa Chu Kang Polyclinic
Clementi Polyclinic
Geylang Polyclinic
Hougang Polyclinic
Jurong Polyclinic
Marine Parade Polyclinic
Outram Polyclinic
Pasir Ris Polyclinic
Punggol Polyclinic
Queenstown Polyclinic
Sengkang Polyclinic
Tampines Polyclinic
Toa Payoh Polyclinic
Woodlands Polyclinic
Yishun Polyclinic
Bukit Panjang Polyclinic
Pioneer Polyclinic
Kallang Polyclinic
Eunos Polyclinic
Raffles Medical
Parkway Shenton
Healthway Medical
Fullerton Health
OneCare Medical
Minmed?
Shenton Medical Group?
Thomson Wellth Clinic?
Doctor Anywhere?
Kandang Kerbau Hospital
Middleton Hospital
Communicable Disease Centre|CDC
National Centre for Infectious Diseases|NCID
Trafalgar Home?
Toa Payoh Hospital
Thomson Road Hospital?
Changi Hospital
Johns Hopkins Singapore?
Concord International Hospital
Mount Elizabeth Orchard`),
  'sg-preschool': L(`PCF Sparkletots|Sparkletots|PCF
My First Skool|MFS
NTUC First Campus
Little Footprints Preschool|Little Footprints
Skool4Kidz
E-Bridge Pre-School|E-Bridge
MindChamps
Kinderland
Learning Vision
Busy Bees
Pat's Schoolhouse
Mulberry Learning
Odyssey The Global Preschool|Odyssey
The Little Skool-House|Little Skool-House
Cherie Hearts
Brighton Montessori
Kiddy Palace
Agape Little Uni|Agape
Star Learners
Children's Cove
Bright Path?
Maple Bear
Eton House|EtonHouse
Josiah Montessori
White Lodge
Chiltern House
The Caterpillar's Cove
Carpe Diem
Global Eduhub?
Appleland Montessori
Iyad Perdaus
Ar-Rahman?
Montessori for Children?
Nurture Pods?
The Orchard?
MOE Kindergarten|MK
Greenland Childcare?
Little Seeds Preschool
Lorna Whiston Preschool|Lorna Whiston
Tots Campus?
Bambini?
Kidz Meadow
Kinder World?
Kids' Haven?
Hello Kids?
Little Paddington?
Pinetree?
Ichiban Montessori
Mindchamps Preschool
Learning Horizon?
Sunflower? `),
  'sg-writer-artist': L(`Catherine Lim
Edwin Thumboo
Arthur Yap
Alfian Sa'at
Kuo Pao Kun
Haresh Sharma
Tan Swie Hian
Sonny Liew
Balli Kaur Jaswal
Jeremy Tiang
Amanda Lee Koe
Cyril Wong
Boey Kim Cheng
Goh Poh Seng
Philip Jeyaretnam
Suchen Christine Lim
Meira Chand
Ovidia Yu
Felix Cheong
Gwee Li Sui
Kevin Kwan
Kirpal Singh
Robert Yeo
Lee Tzu Pheng
Stella Kon
Russell Heng?
Dick Lee
Liu Kang
Georgette Chen
Cheong Soo Pieng
Chen Wen Hsi
Chen Chong Swee
Lim Hak Tai
Chua Mia Tee
Latiff Mohidin
Thomas Yeo
Anthony Poon
Han Sai Por
Ng Eng Teng
Kim Lim
Tang Da Wu
Lee Wen
Amanda Heng
Suzann Victor
Jimmy Ong
Ho Tzu Nyen
Heman Chong
Charles Lim
Ming Wong
Zai Kuning
Jane Lee
Chua Ek Kay
Tay Bak Koi
Ong Kim Seng
Lim Tze Peng
Wu Guanzhong?
Teo Eng Seng
Brother Joseph McNally|Joseph McNally
Jaafar Latiff
Abdul Ghani Hamid
Iskandar Jalil
Lee Hsien Loong?
Neil Humphreys?
Tan Tarn How
Eleanor Wong
Jean Tay
Joel Tan
Verena Tay
Daren Shiau
Alvin Pang
Toh Hsien Min
Yong Shu Hoong
Grace Chia
Tania De Rozario
Pooja Nansi
Joshua Ip
Jason Erik Lundberg
O Thiam Chin
Wena Poon
Kenneth Lyen?
Hwee Hwee Tan
Rex Shelley
Gopal Baratham
Lee Kok Liang?
Goh Sin Tub
Stella Kon
Ivy Singh-Lim?
Josephine Chia
Shamini Flint
Adeline Foo
Emily Lim
Jessie Wee?
Mohamed Latiff Mohamed
Isa Kamari
Masuri S. N.
Suratman Markasan
Rama Kannabiran
Elangovan
Wong Meng Voon
Yeng Pway Ngon
Chia Hwee Pheng? `),
  'sg-musician-band': L(`Dick Lee
The Sam Willows
Gentle Bones
Charlie Lim
Shigga Shay
JJ Lin
Stefanie Sun
Kit Chan
Tanya Chua
A-Do
Typewriter
Electrico
The Observatory
Concave Scream
The Quarterbacks
Caracal
Wormrot
Rudimental?
Force Vomit
Humpback Oak
Plainsunset
Anechoic
B-Quartet
The Pinholes
Astreal
Cheating Sons
Sobs
Subsonic Eye
Disco Hue
Linying
Yung Raja
Jasmine Sokko
Mae?
Inch Chua
Corrinne May
Jacintha
Ming Bridges
Taufik Batisah
Sezairi
Hady Mirza
Nathan Hartono
Joanna Dong
Benjamin Kheng
Narelle Kheng
Ramli Sarip
Sweet Charity
The Crescendos
The Quests
The Thunderbirds
The Trailers
The Silver Strings
Naomi and the Boys
Tokyo Square
Matilda
The Unwanted
Kopi Kat Klan?
Dim Sum Dollies
Singapore Symphony Orchestra|SSO
Singapore Chinese Orchestra|SCO
Metropolitan Festival Orchestra
Phoon Yew Tien
Kelly Tang
Leong Yoon Pin
Zubir Said
Ahmad Jaafar
Iskandar Ismail
Jeremy Monteiro
Kevin Mathews
Don Richmond
Jimmy Ye?
Hugh Harrison
Dr. Stefanie?
Evan Low?
Kumar
Tabitha Nauser
Aisyah Aziz
ShiGGa Shay
Akeem Jahat
Fariz Jabba
Mediacorp?
Gentle Bones
LEW?
Yaw?
Bittymacbeth
Shye
Sobs
Tim De Cotta
Rriley
Haneri?
Ffion
Brian Yap?
Ling Kai
Wolf? `),
  'sg-river': L(`Singapore River
Kallang River
Rochor River
Geylang River
Sungei Buloh
Sungei Seletar|Seletar River
Sungei Punggol|Punggol River
Sungei Serangoon|Serangoon River
Sungei Kranji|Kranji River
Sungei Pandan|Pandan River
Sungei Ulu Pandan|Ulu Pandan Canal
Sungei Whampoa|Whampoa River
Sungei Bedok|Bedok River
Sungei Tampines
Sungei Api Api
Sungei Kadut
Sungei Pang Sua
Sungei Mandai
Sungei Jurong|Jurong River
Stamford Canal
Alexandra Canal
Rochor Canal
Bukit Timah Canal
MacRitchie Reservoir|MacRitchie
Upper Seletar Reservoir
Lower Seletar Reservoir
Upper Peirce Reservoir
Lower Peirce Reservoir
Bedok Reservoir
Pandan Reservoir
Kranji Reservoir
Jurong Lake
Marina Reservoir|Marina Bay
Punggol Reservoir
Serangoon Reservoir
Tengeh Reservoir
Poyan Reservoir
Murai Reservoir
Sarimbun Reservoir
Pengerang?
Sungei Simpang
Sungei Khatib Bongsu
Sungei Pinang
Sungei Loyang
Sungei Changi
Sungei Blukar
Sungei Tengah
Sungei Gedong
Sungei Sarimbun
Sungei Lim Chu Kang
Sungei Peng Siang
Sungei Jelutong
Sungei Mandai Besar
Sungei Mandai Kechil
Sungei Pandan Kechil
Sungei Ulu Sembawang
Sungei Sembawang
Sungei Kangkar
Sungei Pasir Ris
Sungei Tampines
Sungei Selarang
Sungei Siglap|Siglap Canal
Sungei Kallang
Sungei Rochor
Sungei Whampoa
Sungei Bajau
Sungei Batu Puteh
Sungei Ubin?
Sungei Puaka
Sungei Mamam
Punggol Waterway
Pang Sua Canal
Kolam Ayer
Jurong Lake Gardens
Chinese Garden lake? `),
  'sg-footballer': L(`Fandi Ahmad
Ikhsan Fandi
Irfan Fandi
Noh Alam Shah
Aleksandar Đurić|Aleksandar Duric
Indra Sahdan Daud
Hariss Harun
Baihakki Khaizan
Shahril Ishak
Safuwan Baharudin
Hassan Sunny
Lionel Lewis
V. Sundramoorthy|Sundram
Malek Awab
Dollah Kassim
Quah Kim Song
Song Ui-young
Faris Ramli
Shawal Anuar
Izwan Mahbud
Terry Pathmanathan
Nazri Nasir
Lim Tong Hai
David Lee? 
Abbas Saad? 
Steven Tan?
Daniel Bennett? 
Mustafic Fahrudin|Fahrudin Mustafić
Shi Jiayi? 
Qiu Li? 
Agu Casmir? 
Khairul Amri
Hafiz Abu Sujad? 
Zulfahmi Arifin? 
Anumanthan Kumar? 
Adam Swandi? 
Gabriel Quak? 
Christopher van Huizen? 
Safirul Sulaiman? 
Hamy Syahin? 
Ilhan Fandi? 
Jacob Mahler? 
Kyoga Nakamura? 
Lionel Tan? 
Shakir Hamzah? 
Amirul Adli? 
Zharfan Rohaizad? 
Syazwan Buhari? 
Shahdan Sulaiman
Madhu Mohana? 
Jordan Webb? 
Zaiful Nizam? 
Rhysh Roshan?
Mahmud?
Majid Ariff? 
Mohammed Noor Ali? 
Kadir Yahaya? 
R. Suriamurthi? 
Razali Saad? 
Hasnim Haron?
Rafi Ali? 
Kumar Nayar?
Nasir Jalil? 
Borhan Abu Samah? 
Rhys?
Tay Peng Kee? `),
  'sg-primary-school': [], // the MOE list leads
  'sg-secondary-school': [],
  'sg-bar': L(`Long Bar
Zouk
Atlas
Manhattan
28 HongKong Street
Jigger & Pony
Native
Smoke & Mirrors
Level 33
CÉ LA VI|Ce La Vi
1-Altitude
Harry's
Brewerkz
Ku Dé Ta
Marquee
Attica
Tanjong Beach Club
Café del Mar
Potato Head
Employees Only
Operation Dagger
Sago House
Nutmeg & Clove
The Old Man
Republic Bar
Bar Stories
Tippling Club
Barbary Coast
The Elephant Room
Gibson
Spago Bar & Lounge
Lantern
Mr Stork
Kinki
Lavo
Bang Bang
Club Kyo
Marquee
F Club
Canvas
Hero's
Wala Wala
Brewerkz
Little Island Brewing
Level Up?
Prince of Wales
The Penny Black
Molly Malone's
Muddy Murphy's
Harry's Bar
Chupitos
Tuff Club?
Phuture
Kilo Lounge
Headquarters
Tuff?
Club Street Social
Ah Sam Cold Drink Stall
Analogue
Hopscotch
Fura
Idlewild
Cat Bite Club
Coa?
The Cufflink Club
Origin Bar
Manhattan Bar
D.Bespoke
Crackerjack
Neon Pigeon
The Dempsey Cookhouse?
Red Dot Brewhouse
Archipelago Brewery
Druggists
Smith Street Taps
Beer Market
Holland Village?
Wine Connection
Clarke Quay? `),
  'sg-ns-slang': L(`Encik
Tekan
Chao keng
Siam
Keng
Arrow
Sabo
Stand by bed|Standby bed
Book in
Book out
Wayang
Chiong
Kiwi
Garang
Blur king
Lao jiao
Recruit
BMT
Tekong
POP|Passing out parade
IPPT
SOC
RSO
RSI
MO
ORD
ROD
Outfield
Field pack
Admin time
Lights out
Fall in
Area cleaning
Spark
Stun
Saikang|Sai kang
Sua ku
Kena
Confinement
Extra duty
Smoke
Agar agar
Ah boy
Bunk
Cookhouse
Cadet
COS
CDS
Siam duty
Keng king
Chao recruit
Pek chek
Mata
Stand down
Stand easy
Tiger
Garang guni?
NSF
NSman|NSmen
Reservist|ICT
In-camp training
Mono intake
OCS
SISPEC|Specialist
Sergeant|Sgt
3SG|Third sergeant
2SG
1SG
SSG
MSG
CFC
LCP
PTE
REC
2LT
LTA
CPT
MAJ
LTC
COL
Regimental Sergeant Major|RSM
Company Sergeant Major|CSM
Platoon commander|PC
Platoon sergeant|PS
Section commander|Sect comd
OC|Officer commanding
CO|Commanding officer
Bunk inspection
Kit inspection
Area
Fire picket
Guard duty
Prowler
Sentry
Turnout
Tekong ferry?
SAR 21
M16
Smoke grenade
Live firing
Range
Field camp
Fieldcamp
Route march
Topo
Navex
SOC run
Cross country?
Push up
Change parade
Muster parade
Roll call
Last parade
White horse
Wolf
Chao geng
Bo chap
Bo pian
Pai kia?
Swee
Steady
Can or not
Ownself check ownself
Sabo king
Prowl
Recce
Tikam
Sotong
Admin
Liao
Kiwi shoe polish?
Number 4|No. 4|Smart 4
Number 3|No. 3
PT kit
Admin T
Helmet
LBV
SBO
Groundsheet
Mess tin
Water parade
Hydrate
MC
Excuse RMJ
Excuse boots
Light duty
LD
Status
Excuse
Medical officer
RMJ
Pink IC
Green IC?
11B|SAF 11B
NS pay?
Enlistment
Enlist
CMPB
Pre-enlistment
PES
PES A
PES B
PES E
Vocation
Infantry
Armour
Artillery
Guards
Commando
Signals
Combat engineers
Navy
RSAF
Police NS
SCDF NS
Nee Soon Camp?
Pulau Tekong
Changi Naval Base?
Mandai Hill Camp?
Pasir Laba Camp
SAFTI
SAFTI MI
Kranji Camp
Maju Camp
Sungei Gedong Camp
Khatib Camp
Selarang Camp
Clementi Camp
Bedok Camp
Jurong Camp
Hendon Camp
Ladang Camp
Tengah Air Base
Sembawang Air Base
Paya Lebar Air Base
Changi Air Base
Chao keng king
Wah lau
Siao
Ah beng`),
  'sg-acronym': L(`HDB|Housing & Development Board
CPF|Central Provident Fund
MRT|Mass Rapid Transit
LRT|Light Rail Transit
ERP|Electronic Road Pricing
COE|Certificate of Entitlement
BTO|Build-to-Order
PSLE|Primary School Leaving Examination
NS|National Service
NSF|Full-time National Serviceman
ORD|Operationally Ready Date
PIE|Pan Island Expressway
CTE|Central Expressway
AYE|Ayer Rajah Expressway
ECP|East Coast Parkway
BKE|Bukit Timah Expressway
KJE|Kranji Expressway
SLE|Seletar Expressway
TPE|Tampines Expressway
KPE|Kallang–Paya Lebar Expressway
MCE|Marina Coastal Expressway
NSC|North–South Corridor
NEL|North East Line
NSL|North South Line
EWL|East West Line
CCL|Circle Line
DTL|Downtown Line
TEL|Thomson–East Coast Line
CRL|Cross Island Line
JRL|Jurong Region Line
SMRT
SBS|SBS Transit
LTA|Land Transport Authority
URA|Urban Redevelopment Authority
NEA|National Environment Agency
PUB|Public Utilities Board
MOE|Ministry of Education
MOH|Ministry of Health
MINDEF|Ministry of Defence
SAF|Singapore Armed Forces
SPF|Singapore Police Force
SCDF|Singapore Civil Defence Force
IRAS|Inland Revenue Authority of Singapore
ICA|Immigration & Checkpoints Authority
MAS|Monetary Authority of Singapore
EDB|Economic Development Board
STB|Singapore Tourism Board
IMDA|Infocomm Media Development Authority
CAAS|Civil Aviation Authority of Singapore
MPA|Maritime and Port Authority
JTC|JTC Corporation
SLA|Singapore Land Authority
NLB|National Library Board
NHB|National Heritage Board
PA|People's Association
MUIS|Majlis Ugama Islam Singapura
HPB|Health Promotion Board
ACRA|Accounting and Corporate Regulatory Authority
CPIB|Corrupt Practices Investigation Bureau
MOM|Ministry of Manpower
MFA|Ministry of Foreign Affairs
MSF|Ministry of Social and Family Development
PMO|Prime Minister's Office
PAP|People's Action Party
WP|Workers' Party
SDP|Singapore Democratic Party
PSP|Progress Singapore Party
NSP|National Solidarity Party
SPP|Singapore People's Party
RP|Reform Party
GRC|Group Representation Constituency
SMC|Single Member Constituency
NCMP|Non-Constituency Member of Parliament
NMP|Nominated Member of Parliament
MP|Member of Parliament
PM|Prime Minister
DPM|Deputy Prime Minister
CDC|Community Development Council
CC|Community Club
RC|Residents' Committee
NTUC|National Trades Union Congress
SGH|Singapore General Hospital
TTSH|Tan Tock Seng Hospital
NUH|National University Hospital
KKH|KK Women's and Children's Hospital
CGH|Changi General Hospital
IMH|Institute of Mental Health
NUS|National University of Singapore
NTU|Nanyang Technological University
SMU|Singapore Management University
SUTD|Singapore University of Technology and Design
SIT|Singapore Institute of Technology
SUSS|Singapore University of Social Sciences
SIM|Singapore Institute of Management
ITE|Institute of Technical Education
SP|Singapore Polytechnic
NP|Ngee Ann Polytechnic
TP|Temasek Polytechnic
NYP|Nanyang Polytechnic
RI|Raffles Institution
RGS|Raffles Girls' School
HCI|Hwa Chong Institution
ACS|Anglo-Chinese School
ACJC|Anglo-Chinese Junior College
NJC|National Junior College
VJC|Victoria Junior College
TJC|Temasek Junior College
SAJC|Saint Andrew's Junior College
CJC|Catholic Junior College
NYJC|Nanyang Junior College
EJC|Eunoia Junior College
MI|Millennia Institute
SJI|Saint Joseph's Institution
MGS|Methodist Girls' School
SCGS|Singapore Chinese Girls' School
NYGH|Nanyang Girls' High School
SOTA|School of the Arts
DSA|Direct School Admission
IP|Integrated Programme
GEP|Gifted Education Programme
O Level|O Levels|GCE O Level
A Level|A Levels|GCE A Level
N Level|N Levels|GCE N Level
CCA|Co-curricular activity
SEAB|Singapore Examinations and Assessment Board
PTM|Parent-Teacher Meeting
PE|Physical Education
CME|Civics and Moral Education
CCE|Character and Citizenship Education
NAPFA|National Physical Fitness Award
IPPT|Individual Physical Proficiency Test
BMT|Basic Military Training
OCS|Officer Cadet School
SISPEC|Specialist Cadet School
ICT|In-Camp Training
PES|Physical Employment Standard
CMPB|Central Manpower Base
RSM|Regimental Sergeant Major
MC|Medical certificate
NRIC|National Registration Identity Card|IC
FIN|Foreign Identification Number
EP|Employment Pass
S Pass
WP|Work Permit
PR|Permanent Resident
SPR|Singapore Permanent Resident
EC|Executive Condominium
DBSS|Design, Build and Sell Scheme
SERS|Selective En bloc Redevelopment Scheme
MOP|Minimum Occupation Period
HIP|Home Improvement Programme
LUP|Lift Upgrading Programme
NRP|Neighbourhood Renewal Programme
GST|Goods and Services Tax
CDC vouchers
SG50
SG60
NDP|National Day Parade
NDR|National Day Rally
GE|General Election
PE|Presidential Election
SAFRA
NSmen
MBS|Marina Bay Sands
RWS|Resorts World Sentosa
USS|Universal Studios Singapore
ECP|East Coast Park
CBD|Central Business District
AMK|Ang Mo Kio
CCK|Choa Chu Kang
TPY|Toa Payoh
JE|Jurong East
JW|Jurong West
BB|Bukit Batok
BP|Bukit Panjang
SBS|Singapore Bus Services
TIBS|Trans-Island Bus Services
EZ-Link|EZLink
SimplyGo
NETS
PayNow
PayLah
DBS|Development Bank of Singapore
OCBC|Oversea-Chinese Banking Corporation
UOB|United Overseas Bank
POSB|Post Office Savings Bank
SIA|Singapore Airlines
SGX|Singapore Exchange
SPH|Singapore Press Holdings
ST|The Straits Times
CNA|Channel NewsAsia
TNP|The New Paper
SPCA|Society for the Prevention of Cruelty to Animals
AVS|Animal & Veterinary Service
SFA|Singapore Food Agency
HSA|Health Sciences Authority
CHAS|Community Health Assist Scheme
MSHL|MediShield Life
MediSave
CPF LIFE
OA|Ordinary Account
SA|Special Account
MA|MediSave Account
RA|Retirement Account
SRS|Supplementary Retirement Scheme
TTSH
KTPH|Khoo Teck Puat Hospital
NTFGH|Ng Teng Fong General Hospital
SKH|Sengkang General Hospital
NCID|National Centre for Infectious Diseases
DORSCON|Disease Outbreak Response System Condition
SG Clean?
TraceTogether|TT
SafeEntry
PSI|Pollutant Standards Index
NParks|National Parks Board
SDC|Sentosa Development Corporation
WRS|Wildlife Reserves Singapore
GV|Golden Village
SSO|Singapore Symphony Orchestra
SCO|Singapore Chinese Orchestra
SEA Games|Southeast Asian Games
SAA?
FAS|Football Association of Singapore
SPL|Singapore Premier League
S.League|S-League
MSO?
LKY|Lee Kuan Yew
LHL|Lee Hsien Loong
GCT|Goh Chok Tong
JBJ|J. B. Jeyaretnam
PCK|Phua Chu Kang
YTF?
CPF Board
AGO?
PSA|PSA International
SATS
CAG|Changi Airport Group
T1|Terminal 1
T2|Terminal 2
T3|Terminal 3
T4|Terminal 4
JB|Johor Bahru
KL|Kuala Lumpur
RTS|Johor Bahru–Singapore Rapid Transit System
KTM|Keretapi Tanah Melayu
TP|Traffic Police
OBS|Outward Bound Singapore
NYAA|National Youth Achievement Award
CIP|Community Involvement Programme
VIA|Values in Action
SYF|Singapore Youth Festival
NE|National Education
TDC?
HAB? `),
  'sg-museum': L(`National Museum of Singapore
National Gallery Singapore
ArtScience Museum
Asian Civilisations Museum|ACM
Peranakan Museum
Singapore Art Museum|SAM
Science Centre Singapore|Science Centre
Red Dot Design Museum
Children's Museum Singapore
NUS Museum
Lee Kong Chian Natural History Museum
Malay Heritage Centre
Indian Heritage Centre
Chinatown Heritage Centre
Sun Yat Sen Nanyang Memorial Hall
Eurasian Heritage Gallery
Singapore Coins and Notes Museum
Singapore Philatelic Museum
Army Museum of Singapore
Republic of Singapore Navy Museum|Navy Museum
Air Force Museum|RSAF Museum
Changi Chapel and Museum|Changi Museum
Battlebox
Reflections at Bukit Chandu
Former Ford Factory
Images of Singapore Live
Madame Tussauds Singapore
Trick Eye Museum
Museum of Ice Cream
Singapore Pinacothèque de Paris?
Singapore City Gallery|URA City Gallery
Fort Siloso
Mint Museum of Toys
Gillman Barracks
STPI|Singapore Tyler Print Institute
Singapore Discovery Centre
Police Heritage Centre
Civil Defence Heritage Gallery
Singapore Maritime Gallery
Changi Airport Heritage?
Baba House|NUS Baba House
Intan|The Intan
Cathay Gallery
Singapore Musical Box Museum
Fuk Tak Chi Museum
Buddha Tooth Relic Museum
Singapore Sports Museum
Singapore Mint?
Hua Song Museum
MINT Museum of Toys
Changi Experience Studio
Museum of Contemporary Arts?
Singapore Science Centre Observatory?
ION Art
Esplanade?
Haw Par Villa
Hell Museum
Asian Film Archive
National Archives of Singapore
Lee Kong Chian Reference Library?
Our Museum@Taman Jurong
Kranji War Memorial?
Singapore Chinese Cultural Centre
Former Command House?
Singapore Navy Museum
Changi Murals?
Live Turtle and Tortoise Museum
Vintage Cameras Museum
Art Science Museum
Singapore Railway Museum?
Peranakan Tiles Gallery? `),
  'sg-sports-venue': L(`National Stadium
Singapore Indoor Stadium
Singapore Sports Hub|Sports Hub
Jalan Besar Stadium
Bishan Stadium
OCBC Arena
OCBC Aquatic Centre
Kallang Wave Mall?
Choa Chu Kang Stadium
Jurong East Stadium
Jurong West Stadium
Toa Payoh Stadium
Clementi Stadium
Bedok Stadium
Hougang Stadium
Yishun Stadium
Woodlands Stadium
Serangoon Stadium
Queenstown Stadium
Kallang Tennis Centre
Our Tampines Hub|OTH
Tampines Hub
Jalan Besar Swimming Complex
Toa Payoh Swimming Complex
Ang Mo Kio Swimming Complex
Bishan Swimming Complex
Jurong East Swimming Complex
Jurong West Swimming Complex
Clementi Swimming Complex
Pasir Ris Swimming Complex
Tampines Swimming Complex
Bedok Swimming Complex
Hougang Swimming Complex
Yishun Swimming Complex
Woodlands Swimming Complex
Sengkang Swimming Complex
Delta Swimming Complex
Katong Swimming Complex
Queenstown Swimming Complex
Bukit Batok Swimming Complex
Choa Chu Kang Swimming Complex
Kallang Basin Swimming Complex
Toa Payoh Sports Hall
Singapore Turf Club|Kranji Racecourse
Marina Bay Street Circuit|Marina Bay Circuit
Marina Bay Golf Course
Sentosa Golf Club
Laguna National Golf Club
Tanah Merah Country Club
Singapore Island Country Club|SICC
Keppel Club
Raffles Country Club
Orchid Country Club
Seletar Country Club
Warren Golf Club
Changi Golf Club
Jurong Country Club
National Service Resort & Country Club|NSRCC
Singapore Polo Club
Singapore Cricket Club
Singapore Recreation Club
Padang
Kallang Theatre?
Kallang Football Hub
Bukit Gombak Stadium
Yio Chu Kang Stadium
Sengkang Sports Centre
Heartbeat@Bedok
Kallang Cricket Field
Farrer Park Field
Singapore Swimming Club
Tanglin Club
Chinese Swimming Club
Orchid Bowl?
Superbowl?
Kallang Ice World
The Rink
Snow City
Wild Wild Wet
Kallang Squash Centre
Tampines Bowl?
Bowling?
OCBC Arena Hall 1?
Zhenghua?
Bukit Timah Saddle Club
Gallop Stable?
Singapore Shooting Association?
Safra Yishun
Safra Toa Payoh
Safra Tampines
Safra Jurong
Safra Punggol
Safra Mount Faber
Khoo Teck Puat Hospital? `),
}
