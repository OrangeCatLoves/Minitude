// "Name a typical holiday destination for Singaporeans.": the countries, cities, regions, islands and resorts Singaporeans commonly go
// to on holiday, near and far, including the trips by car, coach and ferry (Johor Bahru, Batam, Bintan, Malacca, Genting Highlands,
// Desaru) that a list of flights leaves out. Countries Singaporeans rarely visit for a holiday do not count.
// Rarity is the order below, set by hand from how many Singapore residents go: the destinations' own counts of visitors from Singapore
// (Malaysia, Indonesia, Japan's JNTO, Thailand, Korea, Taiwan, Hong Kong, Australia), YouTrip and Visa spending reports, Booking.com
// and Time Out's lists of where Singaporeans went in 2025 (Japan's Kansai first, China rising), and the Changi routes with most flights.
//   node travel.cjs     writes ext/sg-travel.json
const fs = require('fs')
const OUT = 'C:/Users/weibi/minitude/list-build/complete/sg/ext/sg-travel.json'
// name | other names
const LIST = `
Johor Bahru|JB|Johor|Johore Bahru
Malaysia|Msia
Japan|Nippon
Bangkok|BKK|Krung Thep
Tokyo
Thailand
Bali|Bali Island
Kuala Lumpur|KL
Seoul
Taiwan
Taipei
Hong Kong|HK
Batam|Batam Island
South Korea|Korea|Republic of Korea
Osaka
Bintan|Bintan Island|Lagoi
Indonesia
China
Malacca|Melaka
Penang|Georgetown|George Town|Penang Island
Genting Highlands|Genting|Resorts World Genting
Phuket
Vietnam|Viet Nam
Australia
Hokkaido|Sapporo
Kyoto
Shanghai
Ho Chi Minh City|Saigon|HCMC
Perth
Melbourne
Sydney
Europe
London
United Kingdom|UK|Britain|England
Paris
Switzerland|Swiss Alps
New Zealand|NZ
United States|USA|America|US
Dubai
Maldives|Male
France
Italy
Turkey|Türkiye
Desaru|Desaru Coast
Hanoi
Chiang Mai
Krabi|Ao Nang
Beijing
Macau|Macao
Jeju|Jeju Island|Jeju-do
Da Nang|Danang
Busan
Fukuoka
Hong Kong Disneyland|Disneyland Hong Kong
Okinawa
Philippines
Cebu
Boracay
Manila
Cameron Highlands|Cameron
Ipoh
Langkawi
Kota Kinabalu|KK|Sabah
Mount Kinabalu|Kinabalu
Redang|Pulau Redang|Redang Island
Tioman|Pulau Tioman|Tioman Island
Port Dickson|PD
Legoland Malaysia|Legoland
New York|New York City|NYC
Los Angeles|LA
Hawaii|Honolulu
Istanbul
Rome
Gold Coast
Queenstown
Auckland
Mecca|Makkah|Umrah|Hajj
India
Sri Lanka|Colombo
Spain
Germany
Iceland|Reykjavik
Disneyland|Disneyland California
Brisbane
Tasmania|Hobart
Barcelona
Venice
Canada
Nepal|Kathmandu
Chengdu
Chongqing
Lijiang
Hangzhou
Harbin
Mount Fuji|Fuji|Kawaguchiko
Nagoya
Niseko
Lapland|Rovaniemi
Egypt|Cairo|Pyramids
Mersing
Kuching|Sarawak
Jakarta
Bandung
Yogyakarta|Jogja|Jogjakarta
Lombok
Komodo|Komodo Island|Labuan Bajo
Surabaya
Medan|Lake Toba|Toba
Nusa Penida
Ubud
Seminyak
Kuta
Pattaya
Hua Hin
Koh Samui|Ko Samui|Samui
Chiang Rai
Hat Yai
Cambodia
Siem Reap|Angkor Wat|Angkor
Phnom Penh
Laos
Luang Prabang
Vientiane
Myanmar|Burma
Yangon|Rangoon
Bagan
Nha Trang
Phu Quoc
Hoi An
Ha Long Bay|Halong Bay
Sapa
Dalat|Da Lat
Chennai|Madras
Delhi|New Delhi
Mumbai|Bombay
Kerala
Goa
Bangalore|Bengaluru
Agra|Taj Mahal
Rajasthan|Jaipur
Bhutan
Cappadocia
Guangzhou
Shenzhen
Xiamen
Kunming|Yunnan
Guilin
Xi'an|Xian
Zhangjiajie
Jiuzhaigou
Tibet|Lhasa
Inner Mongolia
Mongolia|Ulaanbaatar
Hiroshima
Nara
Kobe
Hakone
Nagano|Hakuba
Kanazawa
Takayama|Shirakawa-go|Shirakawago
Kyushu
Taichung
Tainan
Kaohsiung
Hualien|Taroko|Taroko Gorge
Jiufen
Alishan
Sun Moon Lake
Kenting
Gyeongju
Adelaide
Darwin
Cairns|Great Barrier Reef
Uluru|Ayers Rock
Christchurch
Rotorua
Scotland|Edinburgh
Zurich
Interlaken|Jungfraujoch|Jungfrau
Lucerne
Zermatt
Florence
Milan
Amalfi Coast|Amalfi
Madrid
Portugal|Lisbon
Munich
Berlin
Austria|Vienna
Salzburg
Hallstatt
Netherlands|Holland|Amsterdam
Belgium|Brussels
Czech Republic|Czechia|Prague
Hungary|Budapest
Croatia|Dubrovnik
Greece|Athens
Santorini
Norway|Oslo
Tromsø|Tromso
Finland|Helsinki
Sweden|Stockholm
Denmark|Copenhagen
Ireland|Dublin
Russia|Moscow
San Francisco
Las Vegas|Vegas
Orlando|Walt Disney World|Disney World
Seattle
Vancouver
Toronto
Banff
Alaska
Mexico|Cancun
Peru|Machu Picchu|Cusco
Morocco|Marrakech
South Africa|Cape Town
Kenya|Safari|Maasai Mara
Tanzania|Zanzibar
Jordan|Petra
Israel|Jerusalem
Medina|Madinah
Saudi Arabia
Uzbekistan|Samarkand
Kazakhstan|Almaty
Georgia|Tbilisi
Fiji
Saipan
Guam
Palawan|El Nido|Coron
Siargao
Bohol
`
const rows = LIST.trim().split('\n').map((l) => l.split('|').map((s) => s.trim()))
const out = rows.map(([name, ...aliases], i) => ({ name, aliases: [...new Set(aliases.filter((a) => a && a.toLowerCase() !== name.toLowerCase()))], sig: rows.length - i }))
fs.writeFileSync(OUT, JSON.stringify(out, null, 1))
console.log(out.length, 'destinations')
