// The Field Guide to the very small: the text of /field-guide and its 22 pages, one per world of the game (approved by the owner on 2 Dec 2026,
// carried over from drafts/draft-field-guide). Change the text HERE, then run `node packages/web/tools/field-guide.cjs` to write the pages again.
// Sizes follow the game exactly (packages/core/src/scoring.ts): world k+1 (picture slot k) is 1.7 x 10^-k m tall at the top and
// 1.7 x 10^-(k+1) m at the bottom, reached with 30k to 30k+29 points. Facts are from standard references (named in each entry's "how we
// know"); numbers are rounded on purpose. Plain words, short paragraphs, nothing about how answers are checked.

/** one entry: slot = the game's picture (public/assets/world/i<slot>.png), the size range in words, the points, and the text */
module.exports = [
  {
    slot: 0, slug: 'the-room', name: 'The Room', top: '1.7 metres', bottom: '17 centimetres', points: '0 to 29',
    seen: 'Your own eyes',
    lede: 'Start here. A quiet evening room, and you at normal size.',
    body: [
      ['What is here', [
        'Every dive in Minitude begins in an ordinary room, at an ordinary human height of 1.7 metres. Chairs, a lamp, a window, a shelf of books: nothing here needs explaining, and that is the point. This is the scale our bodies, our language and our sense of distance were made for.',
        'By the bottom of this world you are 17 centimetres tall, about the height of a pencil standing on its end, or a small bird. A chair seat is now a roof above you, and the gap under a door is a doorway of its own.',
      ]],
      ['How small is that?', [
        'Each world in the game is one power of ten: you leave it ten times smaller than you entered. Ten steps like this take you from your own height to a bacterium; twenty take you further than any experiment has looked. Our everyday intuition is good across a few powers of ten, from about a millimetre up to a few kilometres. The rest of this guide is about the many powers of ten below that.',
      ]],
      ['How we know', [
        'No instrument is needed here. A human eye can make out details of about a tenth of a millimetre at reading distance, so everything in this world, and the next three, can be seen directly.',
      ]],
    ],
  },
  {
    slot: 1, slug: 'the-bookshelf', name: 'The Bookshelf', top: '17 centimetres', bottom: '1.7 centimetres', points: '30 to 59',
    seen: 'Your own eyes',
    lede: 'Book spines stand like tall walls, with gold lettering on every one.',
    body: [
      ['What is here', [
        'At the size of a pencil, then a thumb, then a sugar cube, a shelf of books becomes a street of buildings. A spine 3 centimetres wide is now as broad as a house, and the gold letters of a title are signs taller than you.',
        'This is the world of small animals. A mouse is about 8 centimetres long without its tail, a sparrow about 15, a honeybee about 1.5. Everything they live with, from a stair step to a raindrop, is large to them in the way the room is large to you.',
      ]],
      ['How small is that?', [
        'By the bottom of this world you are 1.7 centimetres tall, about the width of a fingertip. A standard paperclip is 3 centimetres long, nearly twice your height. A grain of rice, about 6 millimetres long, would reach your waist.',
        'Being small changes how the world behaves. Air feels thicker, falls hurt less (an ant can drop from any height and walk away), and surface tension starts to matter: water clings and beads instead of splashing.',
      ]],
      ['How we know', [
        'Still the naked eye. You can read a book spine from across a room, and the paper fibres on its edge are only just at the limit of what you can see up close.',
      ]],
    ],
  },
  {
    slot: 2, slug: 'the-pile', name: 'The Pile', top: '1.7 centimetres', bottom: '1.7 millimetres', points: '60 to 89',
    seen: 'Your own eyes',
    lede: 'Each carpet tuft is a tower, and a crumb lies like a fallen log.',
    body: [
      ['What is here', [
        'Down at the floor, the carpet is a forest. A typical carpet pile is between half a centimetre and two and a half centimetres deep, so for most of this world the tufts stand taller than you. Each tuft is made of many twisted fibres, and the spaces between them hold crumbs, grit, hair and skin flakes.',
        'Small animals live here for real. Dust mites, about a quarter of a millimetre long, feed on shed skin in carpets and bedding. Springtails and the larvae of carpet beetles share the same little forest.',
      ]],
      ['How small is that?', [
        'By the bottom of this world you are 1.7 millimetres tall: about the size of a flea, or the thickness of a coin. A grain of table salt, about half a millimetre across, would come up to your knee. A crumb of bread is a boulder.',
      ]],
      ['How we know', [
        'The eye still works, though only just for the smallest things here. A magnifying glass, one of the oldest optical instruments, makes everything in this world easy to see. Lenses for reading were already in use in Italy in the late thirteenth century.',
      ]],
    ],
  },
  {
    slot: 3, slug: 'yarn-ropes', name: 'Yarn Ropes', top: '1.7 millimetres', bottom: '170 micrometres', points: '90 to 119',
    seen: 'Your own eyes',
    lede: 'Strands of yarn rise as thick twisted ropes. A dust ball rolls past.',
    body: [
      ['What is here', [
        'A strand of knitting yarn is a few millimetres thick. At this size it is a rope as thick as you are tall, and you can see that it is itself made of smaller twisted strands, which are made of fibres. This twisting, from fibre to strand to yarn, is what makes thread strong: friction between the fibres holds the whole together.',
        'Dust balls form when hair, fibres and lint tangle together and roll along a floor in the draught. At this size they are tumbleweeds as big as a car.',
      ]],
      ['How small is that?', [
        'You start this world as tall as a flea and finish it at 170 micrometres (thousandths of a millimetre). That is about twice the width of a human hair, which is between 50 and 100 micrometres across. A dust mite would now look you in the eye.',
      ]],
      ['How we know', [
        'Things this small are visible without help, but only as specks. The first great book of things seen through a microscope, Robert Hooke\'s Micrographia (1665), showed a flea, a louse and the point of a needle at this scale, and amazed its readers with how much detail was hiding there.',
      ]],
    ],
  },
  {
    slot: 4, slug: 'thread-forest', name: 'Thread Forest', top: '170 micrometres', bottom: '17 micrometres', points: '120 to 149',
    seen: 'Your own eyes, at the very limit',
    lede: 'Fabric fibres rise like cables. Specks of dust drift by like moons.',
    body: [
      ['What is here', [
        'Inside a piece of fabric, single fibres are the trees. A cotton fibre is about 12 to 20 micrometres wide; a fine wool fibre about 15 to 25; a polyester fibre about 10 to 20. Each one is a smooth or ridged cable, and they cross and wind around each other in every direction.',
        'Floating dust particles are the moons of this world. Much household dust is between 10 and 100 micrometres across: skin flakes, fibre fragments, pollen grains (often 20 to 50 micrometres) and bits of soil.',
      ]],
      ['How small is that?', [
        'At the top of this world you are twice the width of a hair. At the bottom you are 17 micrometres tall, about the size of a large pollen grain, and a little more than twice the width of a red blood cell.',
      ]],
      ['How we know', [
        'This is the edge of human sight. Under good light the eye can just make out a single hair or a speck of dust, about a tenth of a millimetre, at reading distance; anything much smaller blurs into its surroundings. Below this world, seeing needs a microscope.',
      ]],
    ],
  },
  {
    slot: 5, slug: 'droplet-world', name: 'Droplet World', top: '17 micrometres', bottom: '1.7 micrometres', points: '150 to 179',
    seen: 'The light microscope',
    lede: 'One drop of water, as big as a hill, with tiny life swimming inside.',
    body: [
      ['What is here', [
        'A single drop of pond water is a few millimetres across. At this size it is a hill of water, and it is full of life: single-celled algae, protists that swim with hair-like cilia, and the occasional rotifer, a tiny many-celled animal that sweeps food into its mouth with a crown of beating hairs.',
        'Your own body is built at this scale too. A red blood cell is about 7 to 8 micrometres across, and most human cells are between 10 and 30.',
      ]],
      ['How small is that?', [
        'You end this world at 1.7 micrometres, about the length of a typical bacterium. A red blood cell is now a disc four times your height.',
      ]],
      ['How we know', [
        'In the 1670s the Dutch draper Antonie van Leeuwenhoek ground tiny glass lenses that magnified more than two hundred times, and looked at drops of rain and pond water. In letters to the Royal Society in London he described "animalcules" swimming in them: the first time anyone had seen single-celled life.',
        'A light microscope cannot show details much smaller than about 0.2 micrometres, roughly half the wavelength of visible light. This limit, worked out by Ernst Abbe in 1873, is why the next world is the last one ordinary microscopes can reach.',
      ]],
    ],
  },
  {
    slot: 6, slug: 'bacteria-garden', name: 'Bacteria Garden', top: '1.7 micrometres', bottom: '170 nanometres', points: '180 to 209',
    seen: 'The light microscope',
    lede: 'Rod-shaped cells lie like logs, and whip-like tails wave through the water.',
    body: [
      ['What is here', [
        'Bacteria are the commonest living things on Earth. Many, like Escherichia coli from the human gut, are rods about 2 micrometres long and half a micrometre wide. Others are spheres, spirals or commas. A teaspoon of garden soil holds on the order of a billion of them.',
        'Many bacteria swim with flagella: thin whip-like tails, each driven at its base by a rotating motor made of proteins. The motor can spin at tens of thousands of turns per minute, and it was one of the first rotary motors found in nature.',
      ]],
      ['How small is that?', [
        'You start this world as tall as a bacterium and finish it at 170 nanometres (millionths of a millimetre). A flagellum is only about 20 nanometres thick, so even at the bottom of this world it is a cable much thinner than you, while being many times longer.',
      ]],
      ['How we know', [
        'Bacteria were first seen by van Leeuwenhoek in 1676, but their shapes only became clear with better lenses and with stains. In the 1880s Hans Christian Gram found a staining method, still used every day in hospitals, that sorts bacteria into two great groups by the structure of their walls.',
        'Flagella are too thin to see with ordinary light; they show up in light microscopes only when coated with stains that thicken them. This world is the edge of what light can show.',
      ]],
    ],
  },
  {
    slot: 7, slug: 'germ-reef', name: 'Germ Reef', top: '170 nanometres', bottom: '17 nanometres', points: '210 to 239',
    seen: 'The electron microscope',
    lede: 'Bacteria loom like islands. Viruses drift past like landers.',
    body: [
      ['What is here', [
        'Viruses live at this scale. A flu virus is a roughly round particle about 100 nanometres across, and so is the coronavirus behind COVID-19, studded with the spike proteins that gave it its name. A bacterium, two thousand nanometres long, is an island beside them.',
        'Some viruses that infect bacteria, called bacteriophages, look strangely like spacecraft: a geometric head holding their DNA, a hollow tail, and spindly legs that grip the bacterium\'s surface before the tail injects the DNA inside. The well-studied phage T4 is about 200 nanometres from head to foot.',
      ]],
      ['How small is that?', [
        'At the bottom of this world you are 17 nanometres tall, smaller than most viruses and about the size of a ribosome, the machine you will meet in the next world.',
      ]],
      ['How we know', [
        'Viruses are too small for light microscopes. In 1931 Ernst Ruska and Max Knoll built the first electron microscope, which uses a beam of electrons instead of light: electrons have far shorter wavelengths, so far finer details can be seen. The first pictures of a virus, the tobacco mosaic virus, were taken with one in 1939. Ruska shared the Nobel Prize in Physics in 1986.',
      ]],
    ],
  },
  {
    slot: 8, slug: 'protein-factory', name: 'Protein Factory', top: '17 nanometres', bottom: '1.7 nanometres', points: '240 to 269',
    seen: 'The electron microscope',
    lede: 'Ribosomes bob along a chain of beads, building proteins.',
    body: [
      ['What is here', [
        'Every living cell is crowded with molecular machines, and the ribosome is one of the most important. It reads a messenger RNA, a long chain copied from a gene, three letters at a time, and joins amino acids in the order it reads, building a protein. A bacterial ribosome is about 20 nanometres across; a human one about 25 to 30. A busy cell has millions of them.',
        'The proteins they make fold into shapes a few nanometres across. Haemoglobin, which carries oxygen in your blood, is about 5 nanometres wide; an antibody about 10 to 15 nanometres from tip to tip.',
      ]],
      ['How small is that?', [
        'You finish this world at 1.7 nanometres, a little less than the width of a DNA molecule. A single water molecule is about 0.3 nanometres across, so you are now only a few water molecules tall.',
      ]],
      ['How we know', [
        'The ribosome\'s detailed structure was worked out by X-ray crystallography, which earned Venkatraman Ramakrishnan, Thomas Steitz and Ada Yonath the Nobel Prize in Chemistry in 2009. Since about 2013, cryo-electron microscopy, in which molecules are frozen fast in thin ice and photographed with electrons, has shown thousands of these machines in near-atomic detail; it won the Nobel Prize in Chemistry in 2017.',
      ]],
    ],
  },
  {
    slot: 9, slug: 'dna-forest', name: 'DNA Forest', top: '1.7 nanometres', bottom: '170 picometres', points: '270 to 299',
    seen: 'X-ray diffraction',
    lede: 'Spiral towers with coloured rungs fill the horizon.',
    body: [
      ['What is here', [
        'DNA is a double helix: two long strands wound around each other, joined across the middle by pairs of bases, the letters A, T, G and C. The helix is about 2 nanometres wide and makes one full turn every 3.4 nanometres, with about ten base pairs in each turn, stacked 0.34 nanometres apart like the rungs of a twisted ladder.',
        'The helix is thin but astonishingly long. The DNA in one human cell, stretched out, would be about two metres long, folded into a nucleus a few micrometres wide.',
      ]],
      ['How small is that?', [
        'At the top of this world you are as tall as the helix is wide. At the bottom you are 170 picometres (thousandths of a nanometre): about the size of a single atom. One rung of the ladder is now twice your height.',
      ]],
      ['How we know', [
        'No microscope of the time could see DNA. Instead, a beam of X-rays was shone through fibres of it, and the way the rays scattered, recorded on film, revealed the repeating shape. The famous Photo 51, taken in 1952 by Raymond Gosling in Rosalind Franklin\'s laboratory at King\'s College London, showed the tell-tale X of a helix. James Watson and Francis Crick published the double helix model in 1953.',
      ]],
    ],
  },
  {
    slot: 10, slug: 'crystal-lattice', name: 'Crystal Lattice', top: '170 picometres', bottom: '17 picometres', points: '300 to 329',
    seen: 'The scanning tunnelling microscope',
    lede: 'As small as an atom. You stand on one, in a glowing grid.',
    body: [
      ['What is here', [
        'Atoms are a few tenths of a nanometre across: between about 60 and 500 picometres, depending on the element. In a crystal they sit in a regular grid. In table salt, sodium and chlorine atoms alternate in a cube pattern, about 280 picometres apart; that tiny cube, repeated trillions of times, is why salt grains are little cubes too.',
        'In a metal, the atoms stand in a lattice while some of their electrons wander freely between them. Those wandering electrons are why metals shine and carry electricity.',
      ]],
      ['How small is that?', [
        'You enter this world about as tall as one atom and leave it at 17 picometres, a tenth of that. A carbon atom is now a hill about ten times your height.',
      ]],
      ['How we know', [
        'In 1981 Gerd Binnig and Heinrich Rohrer at IBM in Zurich built the scanning tunnelling microscope. A needle sharpened to a single atom at its tip is held a hair\'s breadth above a surface, and a tiny electric current leaks across the gap; as the needle sweeps across, the current maps the bumps of individual atoms. It won them the Nobel Prize in Physics in 1986. In 1989 IBM scientists used one to spell the company\'s name with 35 xenon atoms.',
      ]],
    ],
  },
  {
    slot: 11, slug: 'electron-clouds', name: 'Electron Clouds', top: '17 picometres', bottom: '1.7 picometres', points: '330 to 359',
    seen: 'Measured, not seen',
    lede: 'Glowing lobes of probability float over a flat platform.',
    body: [
      ['What is here', [
        'An atom is a tiny heavy nucleus surrounded by electrons. But the electrons do not travel round it on neat orbits like planets. Quantum mechanics says an electron is spread out: we can only say how likely it is to be found at each place. Those likelihoods form clouds, called orbitals, with shapes that range from simple spheres to dumbbells and four-leaf lobes.',
        'The size of the simplest one, the hydrogen atom\'s, is set by the Bohr radius: about 53 picometres. That is three times your height at the top of this world, and thirty times your height at the bottom.',
      ]],
      ['How small is that?', [
        'You finish this world at 1.7 picometres. The electron itself has no size that anyone has ever measured: experiments treat it as a point, and show that if it has any size at all, it is far smaller than anything in this guide so far.',
      ]],
      ['How we know', [
        'Niels Bohr explained the light given off by hydrogen in 1913 with a model in which the electron could only sit at certain distances, the smallest being the radius now named after him. In 1926 Erwin Schrödinger\'s wave equation replaced the orbits with clouds, and its predictions have matched experiments ever since. Orbitals are calculated and measured through the light atoms absorb and give off, not photographed directly.',
      ]],
    ],
  },
  {
    slot: 12, slug: 'gamma-sea', name: 'Gamma Sea', top: '1.7 picometres', bottom: '170 femtometres', points: '360 to 389',
    seen: 'Measured, not seen',
    lede: 'Gamma rays from radioactive atoms have waves about as long as you are tall.',
    body: [
      ['What is here', [
        'Light is a wave, and its colour is set by the length of the wave. Visible light has wavelengths of about 400 to 700 nanometres. X-rays are about a thousand times shorter. Gamma rays, given off by atomic nuclei, are shorter still.',
        'One well-known source is caesium-137, a radioactive form of caesium with a half-life of about 30 years, used to check radiation instruments and, in the past, to treat cancer. Its decay gives off gamma rays with an energy of 662 kiloelectronvolts and a wavelength of about 1.9 picometres: about as long as you are tall at the top of this world.',
      ]],
      ['How small is that?', [
        'You end this world at 170 femtometres (thousandths of a picometre). A whole atom is now hundreds of times your height, and the nucleus at its centre is still too small to make out.',
      ]],
      ['How we know', [
        'Gamma rays were discovered by Paul Villard in 1900 while he studied radium. Their energy is measured with detectors that turn each ray into a pulse of light or electric charge whose size depends on the energy; the wavelength follows from the energy through one of the most tested relations in physics.',
      ]],
    ],
  },
  {
    slot: 13, slug: 'the-great-empty', name: 'The Great Empty', top: '170 femtometres', bottom: '17 femtometres', points: '390 to 419',
    seen: 'Measured, not seen',
    lede: 'Faint orbits sweep around a speck of a nucleus, far away.',
    body: [
      ['What is here', [
        'Almost nothing. An atom is mostly empty space: its electron clouds are tens of thousands of times wider than the nucleus at its centre. If a gold atom were a football stadium, its nucleus would be a small marble on the centre spot, and nearly all the atom\'s mass would be in that marble.',
        'In this world you are between the two sizes: far smaller than the atom around you, but still larger than the nucleus. All you would see is a vast, faint haze of electron cloud, with a speck of nucleus somewhere far away.',
      ]],
      ['How small is that?', [
        'You finish this world at 17 femtometres, about the width of the largest atomic nuclei, such as uranium\'s, which is around 15 femtometres across.',
      ]],
      ['How we know', [
        'Between 1909 and 1911, Hans Geiger and Ernest Marsden, working with Ernest Rutherford in Manchester, fired alpha particles at a sheet of gold foil only about a thousand atoms thick. Most went straight through, as if the foil were barely there. But about one in eight thousand bounced back. Rutherford said it was "as if you fired a fifteen-inch shell at a piece of tissue paper and it came back and hit you". In 1911 he explained it: all the atom\'s positive charge and nearly all its mass sit in a tiny, dense nucleus.',
      ]],
    ],
  },
  {
    slot: 14, slug: 'nucleus-city', name: 'Nucleus City', top: '17 femtometres', bottom: '1.7 femtometres', points: '420 to 449',
    seen: 'Measured, not seen',
    lede: 'A tight cluster of particles packs together like a city block.',
    body: [
      ['What is here', [
        'A nucleus is a tight cluster of protons and neutrons, held together by the strong nuclear force, which at these distances is far stronger than the electric push of the protons against each other. Nuclei range from a single proton (hydrogen) to more than two hundred particles packed into a ball about 15 femtometres across.',
        'Nuclear matter is the densest ordinary matter there is. A teaspoon of it would weigh about a billion tonnes. Neutron stars, the collapsed cores of large stars, are made of it: a whole star\'s worth of mass in a ball the size of a city.',
      ]],
      ['How small is that?', [
        'You enter this world as wide as a uranium nucleus and leave it at 1.7 femtometres: about the width of a single proton. A helium nucleus, two protons and two neutrons, is now about your height.',
      ]],
      ['How we know', [
        'In the 1950s Robert Hofstadter at Stanford fired fast electrons at nuclei and measured how they scattered. The pattern showed how the charge is spread inside a nucleus, and that the radius grows with the cube root of the number of particles: as if the protons and neutrons were packed marbles. He shared the Nobel Prize in Physics in 1961.',
      ]],
    ],
  },
  {
    slot: 15, slug: 'inside-the-proton', name: 'Inside the Proton', top: '1.7 femtometres', bottom: '0.17 femtometres', points: '450 to 479',
    seen: 'Measured, not seen',
    lede: 'Three quarks, tied together by glowing strings.',
    body: [
      ['What is here', [
        'A proton is not a solid ball. It holds three quarks, two "up" and one "down", inside a seething field of gluons, the carriers of the strong force. Its charge radius is about 0.84 femtometres.',
        'The strong force behaves strangely: it does not weaken as quarks move apart. Pull two quarks away from each other and the field between them stretches into a tube, like an elastic string, until there is enough energy in it to make new quarks instead. That is why nobody has ever seen a quark on its own.',
      ]],
      ['How small is that?', [
        'At the top of this world you are as tall as a proton. At the bottom you are a tenth of that, standing inside one, among the quarks.',
        'Most of a proton\'s mass does not come from its quarks at all, which weigh only about one percent of it. Nearly all of it is the energy of the moving quarks and gluons, turned into mass in the way Einstein\'s E = mc² describes.',
      ]],
      ['How we know', [
        'The proton\'s size is measured with electron scattering, and by the way it slightly shifts the energy levels of hydrogen. In 2010 a measurement using muonic hydrogen, in which a heavier cousin of the electron orbits the proton, gave a radius about four percent smaller than older results. The "proton radius puzzle" took a decade of new experiments to settle, and most now agree on the smaller value.',
      ]],
    ],
  },
  {
    slot: 16, slug: 'first-quarks', name: 'First Quarks', top: '0.17 femtometres', bottom: '0.017 femtometres', points: '480 to 509',
    seen: 'Measured, not seen',
    lede: 'Fast electrons bounce off tiny hard points inside a proton.',
    body: [
      ['What is here', [
        'If a proton were a smooth blob, fast particles fired into it would pass through with small nudges. In fact, some bounce off sharply, as if they hit small hard points inside. Those points are the quarks: as far as any experiment can tell, they have no size at all.',
        'Six kinds of quark are known, called up, down, strange, charm, bottom and top. Only the up and down quarks are found in ordinary matter; the others appear briefly in high-energy collisions and decay within a tiny fraction of a second.',
      ]],
      ['How small is that?', [
        'You finish this world at 0.017 femtometres, or 1.7 × 10⁻¹⁷ metres: a hundred times smaller than a proton. To see detail this fine, the probe has to carry great energy, because the smaller the detail, the shorter the wavelength needed.',
      ]],
      ['How we know', [
        'In 1968 physicists from SLAC and MIT used the new three-kilometre linear accelerator at Stanford to fire electrons at protons with energies up to about 20 billion electronvolts. The way they scattered showed point-like parts inside, which Richard Feynman called "partons" and which proved to be the quarks proposed a few years earlier by Murray Gell-Mann and George Zweig. Jerome Friedman, Henry Kendall and Richard Taylor shared the Nobel Prize in Physics in 1990.',
      ]],
    ],
  },
  {
    slot: 17, slug: 'short-reach', name: 'Short Reach', top: '1.7 × 10⁻¹⁷ metres', bottom: '1.7 × 10⁻¹⁸ metres', points: '510 to 539',
    seen: 'Measured, not seen',
    lede: 'The weak force reaches only about 1/700th of a proton.',
    body: [
      ['What is here', [
        'Nature has four known forces: gravity, electromagnetism, the strong force and the weak force. The weak force is the one that lets a neutron turn into a proton, which is how some radioactive atoms decay, and how the Sun begins turning hydrogen into helium. Without it the Sun would not shine.',
        'The weak force is carried by very heavy particles, the W and Z bosons, each nearly a hundred times heavier than a proton. Heavy carriers cannot travel far, so the weak force only acts across about 2.5 × 10⁻¹⁸ metres: roughly a seven-hundredth of a proton\'s width, and about your height in this world.',
      ]],
      ['How small is that?', [
        'You end this world at 1.7 × 10⁻¹⁸ metres, a thousand times smaller than a proton. At these sizes, all of everyday chemistry and biology are far above you, built from distances millions of times larger.',
      ]],
      ['How we know', [
        'The W and Z bosons were found at CERN in 1983, by the UA1 and UA2 experiments, using a collider that smashed protons into antiprotons. Carlo Rubbia and Simon van der Meer shared the Nobel Prize in Physics in 1984. The mass of the W boson, now measured to within about one part in ten thousand, fixes the range of the force.',
      ]],
    ],
  },
  {
    slot: 18, slug: 'ripple-sea', name: 'Ripple Sea', top: '1.7 × 10⁻¹⁸ metres', bottom: '1.7 × 10⁻¹⁹ metres', points: '540 to 569',
    seen: 'Measured, not seen',
    lede: 'A passing gravitational wave stretched LIGO\'s arms by about two of you.',
    body: [
      ['What is here', [
        'Einstein\'s general relativity predicted in 1916 that moving masses send out ripples in space itself: gravitational waves. As one passes, distances stretch a little in one direction and squeeze in the other, then swap, over and over.',
        'On 14 September 2015 a gravitational wave from two black holes merging about 1.3 billion light years away passed through the Earth. It changed the length of each four-kilometre arm of the LIGO detectors in the United States by about 4 × 10⁻¹⁸ metres: a few thousandths of the width of a proton, and about twice your height at the top of this world.',
      ]],
      ['How small is that?', [
        'You finish this world at 1.7 × 10⁻¹⁹ metres. The change LIGO measured, on an arm four kilometres long, is like measuring the distance to the nearest star to within the width of a human hair.',
      ]],
      ['How we know', [
        'LIGO splits a laser beam down two long arms at right angles and brings the beams back together. If the arms change length by even a tiny amount, the way the light waves overlap changes. Mirrors hung on special suspensions, a vacuum system among the largest on Earth and very careful noise reduction make the measurement possible. Rainer Weiss, Barry Barish and Kip Thorne shared the Nobel Prize in Physics in 2017.',
      ]],
    ],
  },
  {
    slot: 19, slug: 'collision-hall', name: 'Collision Hall', top: '1.7 × 10⁻¹⁹ metres', bottom: '1.7 × 10⁻²⁰ metres', points: '570 to 599',
    seen: 'Measured, not seen',
    lede: 'The LHC reaches this small. Quarks still show no parts inside.',
    body: [
      ['What is here', [
        'This is the smallest scale that experiments have explored. The Large Hadron Collider at CERN, a ring 27 kilometres round under the French and Swiss border, smashes protons together at a combined energy of 13.6 trillion electronvolts. The collisions briefly make particles that do not exist in everyday matter, including the Higgs boson, found there in 2012.',
        'Physicists use the collisions to ask whether quarks and electrons are made of smaller parts. If they were, the way particles scatter at the highest energies would change. So far nothing has: down to roughly the size of this world, quarks and electrons still behave like points.',
      ]],
      ['How small is that?', [
        'You end this world at 1.7 × 10⁻²⁰ metres. That is about one hundred thousandth of a proton\'s width, and the last place in this guide where any measurement has been made.',
      ]],
      ['How we know', [
        'The smaller a detail, the more energy it takes to probe it: the energy of a particle sets its wavelength, and a wave can only show details about as large as itself. That is why studying the smallest things takes the largest machines. The LHC first ran in 2008 and has run at 13.6 trillion electronvolts since 2022.',
      ]],
    ],
  },
  {
    slot: 20, slug: 'unexplored', name: 'Unexplored', top: '1.7 × 10⁻²⁰ metres', bottom: '1.7 × 10⁻³⁵ metres', points: '600 to 699',
    seen: 'No data: nothing has been measured here',
    lede: 'No experiment has looked this small. Nothing is known to exist here.',
    body: [
      ['What is here', [
        'Nobody knows. Below the smallest scale the LHC can reach lie fifteen more powers of ten before the Planck length, and no experiment has looked into any of them. That is a bigger stretch than the whole journey from your own height down to the inside of an atom.',
        'Physicists have ideas about what might be here. Theories that join the strong, weak and electromagnetic forces into one ("grand unification") suggest the three would become equally strong at around 10⁻³¹ or 10⁻³² metres. Some theories add tiny extra dimensions, curled up too small to notice. None of these has been tested.',
      ]],
      ['How small is that?', [
        'In the game this stretch is shown in dark pictures, because there is nothing honest to draw. You cross one power of ten every six or seven points, and the edging hints tell you when Planck Foam is getting closer.',
      ]],
      ['How we know', [
        'We do not. Reaching even the middle of this stretch directly would take collisions with energies about ten million times larger than the LHC\'s. What we can do is look for indirect traces: some unification theories predict that protons should decay, very slowly, and huge underground detectors such as Super-Kamiokande in Japan have watched enormous tanks of water for decades. No proton has been seen to decay; their lifetime is at least about 10³⁴ years.',
      ]],
    ],
  },
  {
    slot: 35, slug: 'planck-foam', name: 'Planck Foam', top: 'about 1.7 × 10⁻³⁵ metres', bottom: '', points: '700 and above',
    seen: 'Theory: the Planck length',
    lede: 'About the Planck length, where physicists expect today\'s theories to stop working.',
    body: [
      ['What is here', [
        'The Planck length is about 1.6 × 10⁻³⁵ metres. It is built from three of nature\'s basic constants: the speed of light, the strength of gravity and the quantum of action (Planck\'s constant). Max Planck noticed in 1899 that these combine into natural units of length, time and mass that do not depend on any human choice.',
        'At this scale, quantum mechanics and gravity should both matter at once, and our two best theories, which work beautifully apart, give answers that do not make sense together. In 1955 John Wheeler suggested that space itself might be a churning "quantum foam" here, with its very shape flickering. Whether that is true is unknown.',
      ]],
      ['How small is that?', [
        'If an atom were blown up to the size of the observable universe, a Planck length would be about as long as a football pitch. In the game you reach Planck Foam at 1.7 × 10⁻³⁵ metres, because you started at 1.7 metres and every step divides by ten; that is close to the true Planck length.',
        'Seven Mythic answers make exactly 700 points, the score that reaches it.',
      ]],
      ['How we know', [
        'We do not, yet. No experiment comes close to this scale; the Planck length comes from theory, as the place where a theory that joins quantum mechanics and gravity would be needed. Several candidates exist, including string theory and loop quantum gravity, but none has been confirmed. Minitude stops here because physics, as far as anyone knows, stops here too.',
      ]],
    ],
  },
]
