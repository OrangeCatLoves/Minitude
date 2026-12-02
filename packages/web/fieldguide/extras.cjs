// Extra parts of the Field Guide draft: the hub page's text, and a short table per world of real things near that size (rounded,
// typical values from standard references). Keyed by the world's picture slot.

exports.hub = {
  title: 'A field guide to the very small',
  lede: 'Minitude shrinks you from human height to the Planck length, the smallest distance physics can talk about. This guide walks the same road, one world at a time, and tells you what is really down there and how we know.',
  intro: [
    'Each world in the game is one power of ten. You enter it at one size and leave it ten times smaller. Twenty such steps take you from 1.7 metres, the height of an adult, to 0.000 000 000 000 000 000 017 metres, the smallest scale any experiment has explored. After that come fifteen more powers of ten that nobody has seen into at all, and then the Planck length.',
    'Along the way the tools change. For the first five worlds your own eyes are enough. Then come the light microscope, the electron microscope, X-ray diffraction and the scanning tunnelling microscope, each one opening a few more powers of ten. Below the size of an atom nothing can be seen in the everyday sense: sizes are measured by firing particles at things and watching how they bounce, and the smaller the detail, the more energy it takes, which is why the deepest worlds need the largest machines on Earth.',
    'Every entry gives the size range of the world, what lives or exists at that size, a few real things to compare it with, and the experiment or instrument that tells us. The pictures are the ones you see in the game. Each one carries an honesty label in the game, so you always know whether a world was seen, measured, or is only theory.',
  ],
  scale: [
    ['metre (m)', 'about one long step'],
    ['centimetre (cm)', 'a hundredth of a metre: about the width of a pea'],
    ['millimetre (mm)', 'a thousandth of a metre: a grain of sand'],
    ['micrometre (µm)', 'a millionth of a metre: a bacterium is one or two'],
    ['nanometre (nm)', 'a billionth of a metre: a few atoms side by side'],
    ['picometre (pm)', 'a thousandth of a nanometre: an atom is about 100 to 300'],
    ['femtometre (fm)', 'a thousandth of a picometre: a proton is about 1.7 across'],
  ],
}

/** real things near each world's size: [thing, size] */
exports.compare = {
  0: [['An adult person', 'about 1.7 m tall'], ['A dining chair seat', 'about 45 cm high'], ['A house cat', 'about 25 cm at the shoulder'], ['A pencil', 'about 17 cm long']],
  1: [['A paperback book', 'about 18 cm tall'], ['A house mouse', 'about 8 cm, without its tail'], ['A standard paperclip', 'about 3 cm long'], ['A honeybee', 'about 1.5 cm long']],
  2: [['A thick carpet pile', 'about 1 to 2.5 cm deep'], ['A coin', 'about 1.5 to 2 mm thick'], ['A flea', 'about 1.5 to 3 mm long'], ['A grain of table salt', 'about 0.3 to 0.5 mm across']],
  3: [['A strand of knitting yarn', 'about 2 to 5 mm thick'], ['A dust mite', 'about 0.25 mm long'], ['The tip of a sewing needle', 'about 0.2 mm across'], ['A human hair', 'about 0.05 to 0.1 mm wide']],
  4: [['A human hair', 'about 70 µm wide'], ['A cotton fibre', 'about 12 to 20 µm wide'], ['A grain of pollen', 'often 20 to 50 µm across'], ['A red blood cell', 'about 7 to 8 µm across']],
  5: [['A paramecium (a swimming protist)', 'about 100 to 300 µm long'], ['A typical human cell', 'about 10 to 30 µm across'], ['A red blood cell', 'about 7 to 8 µm across'], ['An E. coli bacterium', 'about 2 µm long']],
  6: [['An E. coli bacterium', 'about 2 µm long, 0.5 µm wide'], ['A mitochondrion (a cell\'s power plant)', 'about 0.5 to 1 µm across'], ['The finest detail a light microscope shows', 'about 0.2 µm'], ['A bacterial flagellum', 'about 20 nm thick']],
  7: [['Bacteriophage T4', 'about 200 nm from head to foot'], ['A flu virus', 'about 100 nm across'], ['A coronavirus particle', 'about 60 to 140 nm across'], ['A bacterial ribosome', 'about 20 nm across']],
  8: [['A human ribosome', 'about 25 to 30 nm across'], ['An antibody', 'about 10 to 15 nm tip to tip'], ['A haemoglobin molecule', 'about 5 nm across'], ['A DNA double helix', 'about 2 nm wide']],
  9: [['One turn of the DNA helix', 'about 3.4 nm long'], ['A DNA double helix', 'about 2 nm wide'], ['The gap between DNA base pairs', 'about 0.34 nm'], ['A water molecule', 'about 0.3 nm across']],
  10: [['The distance between sodium and chlorine in salt', 'about 280 pm'], ['A carbon atom', 'about 150 pm across'], ['A hydrogen atom', 'about 100 pm across'], ['A helium atom', 'about 60 pm across']],
  11: [['The Bohr radius (hydrogen\'s electron cloud)', 'about 53 pm'], ['A helium atom\'s radius', 'about 31 pm'], ['The wavelength of a gamma ray from caesium-137', 'about 1.9 pm']],
  12: [['The wavelength of a gamma ray from caesium-137', 'about 1.9 pm'], ['The wavelength of a gamma ray from cobalt-60', 'about 1 pm'], ['The width of a uranium nucleus', 'about 15 fm']],
  13: [['A gold atom', 'about 290 pm across (290,000 fm)'], ['A gold nucleus', 'about 14 fm across'], ['A uranium nucleus', 'about 15 fm across']],
  14: [['A uranium nucleus', 'about 15 fm across'], ['An iron nucleus', 'about 9 fm across'], ['A helium nucleus', 'about 3.4 fm across'], ['A proton', 'about 1.7 fm across']],
  15: [['A proton', 'charge radius about 0.84 fm'], ['A neutron', 'about the same size as a proton'], ['The range of the strong force between protons', 'about 1 to 3 fm']],
  16: [['The detail resolved by SLAC in 1968', 'roughly 0.1 fm'], ['A quark', 'no measured size: a point, as far as we know'], ['An electron', 'no measured size: a point, as far as we know']],
  17: [['The range of the weak force', 'about 2.5 × 10⁻¹⁸ m'], ['A proton, for comparison', 'about 1.7 × 10⁻¹⁵ m across']],
  18: [['LIGO\'s arm change from the first gravitational wave', 'about 4 × 10⁻¹⁸ m'], ['LIGO\'s arms', '4 km long']],
  19: [['The scale probed by the LHC', 'roughly 10⁻¹⁹ to 10⁻²⁰ m'], ['The LHC\'s ring', '27 km round'], ['The collision energy', '13.6 TeV']],
  20: [['Where the three forces may unite (theory)', 'roughly 10⁻³¹ to 10⁻³² m'], ['The proton\'s lifetime, if it decays at all', 'at least about 10³⁴ years']],
  35: [['The Planck length', 'about 1.6 × 10⁻³⁵ m'], ['Planck Foam in the game', 'about 1.7 × 10⁻³⁵ m']],
}
