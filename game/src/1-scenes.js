// Harborlight Festival — scene definitions and the difference catalogue.
// Coordinates are normalised inside one picture panel (0..1 across, 0..1 down).
// The right-hand panel is painted with the listed difference ids switched on;
// the left-hand panel is painted with none of them. Every difference is a
// fair, designed change: a colour swap, a missing/extra object, a moved
// detail, a changed count or a changed pattern — never a single pixel.

export const DIFF = {
  lanternTeal:   { x: 0.335, y: 0.145, r: 0.058, label: 'a lantern changed colour' },
  lanternGone:   { x: 0.665, y: 0.118, r: 0.058, label: 'a lantern is missing' },
  buntingSwap:   { x: 0.500, y: 0.232, r: 0.055, label: 'a bunting flag changed colour' },
  gullExtra:     { x: 0.565, y: 0.085, r: 0.060, label: 'an extra gull appeared' },
  starExtra:     { x: 0.205, y: 0.065, r: 0.055, label: 'an extra star appeared' },
  cloudShift:    { x: 0.700, y: 0.075, r: 0.065, label: 'a cloud drifted' },
  clockHands:    { x: 0.075, y: 0.295, r: 0.058, label: 'the clock hands moved' },
  windowDark:    { x: 0.490, y: 0.385, r: 0.055, label: 'a harbour window went dark' },
  sailPatch:     { x: 0.235, y: 0.425, r: 0.062, label: 'the sail gained a patch' },
  sailStripe:    { x: 0.240, y: 0.522, r: 0.060, label: 'the sail stripe changed colour' },
  mastFlag:      { x: 0.295, y: 0.285, r: 0.055, label: 'the mast flag changed colour' },
  portholes:     { x: 0.735, y: 0.585, r: 0.060, label: 'a porthole is missing' },
  boatName:      { x: 0.665, y: 0.620, r: 0.058, label: 'the boat stripe changed colour' },
  buoyColour:    { x: 0.530, y: 0.625, r: 0.055, label: 'the buoy changed colour' },
  reflection:    { x: 0.335, y: 0.638, r: 0.058, label: 'a lantern reflection vanished' },
  lighthouseBand:{ x: 0.905, y: 0.365, r: 0.058, label: 'a lighthouse band changed colour' },
  lighthouseLamp:{ x: 0.905, y: 0.205, r: 0.058, label: 'the lighthouse lamp went out' },
  awningLeft:    { x: 0.180, y: 0.715, r: 0.062, label: 'the left awning changed colour' },
  awningMid:     { x: 0.510, y: 0.715, r: 0.062, label: 'the middle awning changed pattern' },
  awningRight:   { x: 0.830, y: 0.715, r: 0.062, label: 'the right awning changed colour' },
  signIcon:      { x: 0.510, y: 0.800, r: 0.058, label: 'the stall sign changed' },
  fishCount:     { x: 0.150, y: 0.855, r: 0.062, label: 'a fish is missing from the crate' },
  fruitColour:   { x: 0.435, y: 0.835, r: 0.060, label: 'the fruit changed colour' },
  jarColour:     { x: 0.800, y: 0.848, r: 0.058, label: 'a jar changed colour' },
  catColour:     { x: 0.345, y: 0.905, r: 0.060, label: 'the harbour cat changed colour' },
  crabExtra:     { x: 0.650, y: 0.945, r: 0.058, label: 'a crab appeared on the dock' },
  barrelGone:    { x: 0.055, y: 0.935, r: 0.058, label: 'a barrel is missing' },
  ropeCoil:      { x: 0.955, y: 0.930, r: 0.058, label: 'the rope coil changed colour' },
  lampGlow:      { x: 0.335, y: 0.660, r: 0.056, label: 'a dock lamp went out' },
  crateStack:    { x: 0.670, y: 0.880, r: 0.058, label: 'a crate is missing from the stack' },
};

export const SCENES = [
  {
    id: 'dawn', name: '1 · Dawn Harbour', sub: 'First light over the stalls',
    time: 150, hints: 3,
    sky: ['#ffd9a0', '#ff9e7d', '#7ec8e3'], sea: ['#2e8fb8', '#166b8f'], dock: '#8a5a3b',
    sun: '#fff3b0', sunY: 0.20, stars: 0, rain: 0, fireworks: 0, fog: 0.12,
    sign: 'FISH', awnings: ['#e4572e', '#f2b705', '#2a9d8f'],
    diffs: ['mastFlag', 'sailPatch', 'buoyColour', 'catColour', 'fishCount'],
  },
  {
    id: 'lanterns', name: '2 · Lantern Market', sub: 'Every stall lit for the festival',
    time: 150, hints: 3,
    sky: ['#2b1055', '#7597de', '#f7a072'], sea: ['#1d4e89', '#12355e'], dock: '#6e452a',
    sun: '#ffe8c9', sunY: 0.13, stars: 26, rain: 0, fireworks: 0, fog: 0,
    sign: 'TEA', awnings: ['#c9184a', '#ff8500', '#4361ee'],
    diffs: ['lanternTeal', 'gullExtra', 'awningMid', 'jarColour', 'barrelGone', 'windowDark'],
  },
  {
    id: 'rain', name: '3 · Rainy Pier', sub: 'Puddles, umbrellas and wet rope',
    time: 165, hints: 3,
    sky: ['#5b7a99', '#8fb0c9', '#c7d8e4'], sea: ['#38618c', '#24486b'], dock: '#5d4030',
    sun: '#e8f1f8', sunY: 0.11, stars: 0, rain: 1, fireworks: 0, fog: 0.25,
    sign: 'SOUP', awnings: ['#38618c', '#e0a458', '#5f8d4e'],
    diffs: ['cloudShift', 'clockHands', 'sailStripe', 'lampGlow', 'fruitColour', 'ropeCoil', 'portholes'],
  },
  {
    id: 'fireworks', name: '4 · Firework Festival', sub: 'The whole harbour looks up',
    time: 165, hints: 2,
    sky: ['#0b1035', '#27356e', '#7b2d8b'], sea: ['#173a6b', '#0d2450'], dock: '#54331f',
    sun: '#f4f1de', sunY: 0.12, stars: 40, rain: 0, fireworks: 3, fog: 0,
    sign: 'CAKE', awnings: ['#ef476f', '#ffd166', '#06d6a0'],
    diffs: ['lanternGone', 'buntingSwap', 'starExtra', 'lighthouseBand', 'signIcon', 'crabExtra', 'reflection'],
  },
  {
    id: 'fishmarket', name: '5 · Fish Market Morning', sub: 'Crates, cats and the day catch',
    time: 180, hints: 2,
    sky: ['#a8e6cf', '#dcedc1', '#ffd3b6'], sea: ['#1f9aaa', '#14707e'], dock: '#7c4f2e',
    sun: '#fff7ae', sunY: 0.16, stars: 0, rain: 0, fireworks: 0, fog: 0.08,
    sign: 'FISH', awnings: ['#118ab2', '#ef476f', '#ffd166'],
    diffs: ['gullExtra', 'windowDark', 'boatName', 'awningLeft', 'fishCount', 'catColour', 'crateStack', 'buoyColour'],
  },
  {
    id: 'lighthouse', name: '6 · Lighthouse Night Finale', sub: 'The grand Harborlight closing show',
    time: 195, hints: 2,
    sky: ['#070b2a', '#1c2a5e', '#5b2a86'], sea: ['#122f5e', '#0a1f45'], dock: '#4c2e1c',
    sun: '#fdf6d8', sunY: 0.12, stars: 55, rain: 0, fireworks: 4, fog: 0.05,
    sign: 'LIGHT', awnings: ['#ff5d8f', '#ffb703', '#00b4d8'],
    diffs: ['lanternTeal', 'lanternGone', 'mastFlag', 'lighthouseLamp', 'sailPatch', 'awningRight', 'jarColour', 'crabExtra', 'reflection'],
  },
];

export const TOTAL_DIFFS = SCENES.reduce((n, s) => n + s.diffs.length, 0);
