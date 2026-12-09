// Recipes for build.cjs: one per General question (the pilot first). Wikidata ids:
//   Q2095 food, Q746549 dish, Q40050 drink, Q1316209 street food, Q8819010 Category:Street food, Q27504246 List of street foods,
//   Q177220 singer, Q5 human
const FOOD = ['Q2095', 'Q746549', 'Q40050', 'Q19861951']
// a prepared thing to eat or drink: dish, snack, dessert, sandwich, bread, pastry, drink, fast food, street food
const DISH = ['Q746549', 'Q749316', 'Q182940', 'Q28803', 'Q7802', 'Q637263', 'Q40050', 'Q81799', 'Q1316209', 'Q2095', 'Q19861951']
// never an answer to a dish question, even when also filed as a dish: ingredients, condiments, sauces, spices, fruit, vegetables, species
const NOT_DISH = ['Q25403900', 'Q10675206', 'Q2596997', 'Q178359', 'Q42527', 'Q1364', 'Q3314483', 'Q11004', 'Q16521', 'Q185217', 'Q12117', 'Q10990', 'Q192935', 'Q1056280']

module.exports = {
  // PILOT 3: a dish question
  'food-street-food': {
    id: 'food-street-food',
    classes: ['Q1316209'], subclasses: true,
    categories: ['Q8819010'], depth: 3,
    lists: ['Q27504246'],
    kind: DISH, notKind: NOT_DISH,
    skip: (n, d) => /^(street food|food|list of|cuisine of|finger food|hangover food|comfort food|junk food|fast food|snack food)$/i.test(n) || /^(street food|list of|cuisine of)/i.test(n)
      || /(sold by|served at|menu item|brand|company|restaurant chain|slang|manufactured by|basic tastes?|practice of|means by which|special recipe|video game|used as (a )?seasoning)|McDonald|Burger King|Wendy's|KFC|Taco Bell|Subway|Papa's/i.test(d ?? ''),
    checks: ['Hot dog', 'Satay', 'Roti prata', 'Chwee kueh', 'Char kway teow', 'Kaya toast', 'Bakso', 'Martabak', 'Siomay', 'Balut', 'Isaw', 'Kwek-kwek', 'Banh mi', 'Pho', 'Som tam', 'Moo ping', 'Jianbing', 'Stinky tofu', 'Takoyaki', 'Taiyaki', 'Tteokbokki', 'Hotteok', 'Pani puri', 'Vada pav', 'Kathi roll', 'Samosa', 'Chapli kebab', 'Doner kebab', 'Simit', 'Falafel', 'Shawarma', 'Koshari', 'Ful medames', 'Suya', 'Puff-puff', 'Kelewele', 'Bunny chow', 'Rolex', 'Mandazi', 'Mishkaki', 'Arepa', 'Taco', 'Elote', 'Tamale', 'Pupusa', 'Empanada', 'Choripan', 'Acaraje', 'Coxinha', 'Pastel', 'Anticucho', 'Churro', 'Crepe', 'Currywurst', 'Pierogi', 'Langos', 'Trdelnik', 'Poffertjes', 'Haggis pakora', 'Meat pie', 'Poutine'],
  },
  // PILOT 4: a people question
  'music-singer': {
    id: 'music-singer', person: true,
    // every kind of singer (pop, opera, playback, qawwali ...), rappers and singer-songwriters, as long as some Wikipedia has an article
    pattern: '{ ?o wdt:P279* wd:Q177220 . ?item wdt:P106 ?o . } UNION { VALUES ?o2 { wd:Q488205 wd:Q2252262 } ?item wdt:P106 ?o2 . } ?item wdt:P31 wd:Q5 .',
    checks: ['Michael Jackson', 'Sinatra', 'Taylor Swift', 'Lata Mangeshkar', 'Asha Bhosle', 'Arijit Singh', 'Nusrat Fateh Ali Khan', 'Umm Kulthum', 'Fairuz', 'Amr Diab', 'Teresa Teng', 'Jay Chou', 'JJ Lin', 'Stefanie Sun', 'Kit Chan', 'Dick Lee', 'Siti Nurhaliza', 'P. Ramlee', 'Agnez Mo', 'Rhoma Irama', 'Regine Velasquez', 'Lea Salonga', 'Sarah Geronimo', 'My Tam', 'Bird Thongchai', 'Misora Hibari', 'Utada Hikaru', 'IU', 'BoA', 'Fela Kuti', 'Burna Boy', 'Wizkid', 'Angelique Kidjo', 'Youssou N\'Dour', 'Miriam Makeba', 'Brenda Fassie', 'Oumou Sangare', 'Cesaria Evora', 'Diamond Platnumz', 'Celia Cruz', 'Juan Gabriel', 'Mercedes Sosa', 'Caetano Veloso', 'Anitta', 'Bad Bunny', 'Shakira', 'Edith Piaf', 'Alla Pugacheva', 'Tarkan', 'Googoosh', 'Ofra Haza', 'Kiri Te Kanawa', 'Yothu Yindi', 'Bob Marley', 'Rihanna'],
  },
}
