// config.js — palette, room geometry and the clickable hotspots.
// One room, one frame: everything the keeper can touch is visible at once.
export const W = 1280, H = 720;

export const PAL = {
  ink: '#10151f', wall: '#2e3a47', wallDark: '#232e3a', wood: '#6b4a2f',
  woodDark: '#4c331f', woodLight: '#8a6238', brass: '#d9a441', brassDim: '#a87c2c',
  paper: '#e8dcc0', teal: '#2f6f6a', rust: '#a5502e', cream: '#f2e7cf',
  green: '#57c785', red: '#d95f4b', night: '#16283e', sea: '#1d4258',
};

// Hotspots: id, rect [x,y,w,h], label shown on hover.
export const HOTSPOTS = [
  { id: 'window',   rect: [70, 90, 230, 250],   label: 'Porthole window — storm outside' },
  { id: 'shelf',    rect: [330, 120, 210, 210], label: 'Shelf of shells and tide books' },
  { id: 'painting', rect: [575, 105, 190, 150], label: 'Painting of the old light' },
  { id: 'lantern',  rect: [820, 70, 90, 150],   label: 'Hanging lantern' },
  { id: 'coat',     rect: [915, 150, 80, 230],  label: "Keeper's coat on a peg" },
  { id: 'bells',    rect: [972, 95, 92, 120],  label: 'Signal bells by the door' },
  { id: 'door',     rect: [1045, 150, 205, 430],label: 'The door — three locks' },
  { id: 'desk',     rect: [300, 400, 330, 170], label: 'Desk with a locked drawer' },
  { id: 'musicbox', rect: [520, 345, 105, 60],  label: 'A brass music box' },
  { id: 'rug',      rect: [430, 572, 420, 34],  label: 'Woven rug' },
  { id: 'stove',    rect: [105, 420, 140, 160], label: 'Cold iron stove' },
  { id: 'keypad',   rect: [985, 300, 55, 95],   label: 'Keypad lock' },
  { id: 'dial',     rect: [1105, 300, 95, 95],  label: 'Symbol dial lock' },
  { id: 'padlock',  rect: [1048, 415, 70, 80],  label: 'Chain and padlock' },
];

export const ITEMS = {
  ironKey:  { name: 'Iron key',   icon: 'key',    tint: '#b9c4cc' },
  crank:    { name: 'Crank',icon: 'crank',  tint: '#d9a441' },
  note:     { name: 'Note', icon: 'note', tint: '#e8dcc0' },
  matches:  { name: 'Matchbox',   icon: 'match',  tint: '#a5502e' },
  brassKey: { name: 'Brass key',  icon: 'key',    tint: '#e8b64c' },
};

export const DIAL_SYMBOLS = ['moon', 'wave', 'lantern', 'star', 'anchor', 'gull'];
export const DIAL_ANSWER = ['moon', 'wave', 'lantern'];
export const KEYPAD_ANSWER = '435'; // gulls on the rail, bells, shells — all in plain sight
