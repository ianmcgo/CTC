// People, patrons, animals and ships met by chance. Book 2 page 35 and Book 3 pages 24 to 37.
import { getChapter, getChart } from './library.js';
import { pick } from './dice.js';

const rowOf = (chartId, first) => getChart(chartId).rows.find(r => r[0] === String(first));
const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
const signed = text => Number(text.replace('−', '-')) || 0;
const blank = cell => !cell || cell === '–';

/** The outcome of dice written as in the books, such as 3D, 1D−5 or 1D+2. */
export function throwText(text, dice) {
  const match = /^(\d+)D([+−]\d+)?/.exec(text);
  return match ? dice.sum(Number(match[1])) + (match[2] ? signed(match[2]) : 0) : Number(text);
}

/** One reaction throw. A natural 2 or 12 stands as it is, and nothing else goes below 3. */
export function reaction(dice, dm = 0) {
  const natural = dice.two();
  const total = natural === 2 || natural === 12 ? natural : clamp(natural + dm, 3, 12);
  return { total, natural, text: rowOf('reactions', total)[1] };
}

/** An encounter throw of two dice read as tens and ones. */
export function randomPersons(dice, dm = 0) {
  const roll = dice.one() * 10 + dice.one();
  if (roll > 60) return { roll, type: 'Left for the referee' };
  const [, type, number, vehicle, weapons, armor] = rowOf('random-persons', roll);
  const group = { roll, type, count: throwText(number, dice), vehicle: vehicle === 'yes' };
  group.stats = [dice.two(), dice.two(), dice.two()];
  group.weapons = blank(weapons) ? '' : weapons;
  group.armor = blank(armor) ? '' : armor;
  if (group.weapons && type !== 'Tourists') {
    for (const column of [1, 2, 3]) {
      const extra = rowOf('additional-weapons', dice.one())[column];
      if (!blank(extra)) { group.extra = extra; break; }
    }
  }
  group.reaction = reaction(dice, dm);
  return group;
}

export function patron(dice, dm = 0) {
  const row = dice.one();
  const type = rowOf('patrons', row)[dice.one()];
  if (type === 'Rumor') return { type, rumor: makeRumor() };
  const result = reaction(dice, dm);
  return { type, reaction: result, hires: result.total >= 7, job: result.total >= 7 ? makeJob() : '' };
}

const SHIP_TYPES = { S: 'Scout/Courier (S)', A: 'Free Trader (A)', R: 'Subsidized Merchant (R)', M: 'Subsidized Liner (M)', Y: 'Yacht (Y)', C: 'Mercenary Cruiser (C)', T: 'Patrol Cruiser (T)' };

/** A throw for ships met near a world. `ship` is null when nobody is there. */
export function shipEncounter(dice, { starport = 'C', naval = false, scout = false } = {}) {
  const roll = dice.two() + (naval ? 2 : 0) + (scout ? 1 : 0);
  if (roll <= 5) return { roll, ship: null };
  const cell = rowOf('starship-encounters', roll)[1 + 'ABCDEX'.indexOf(starport)];
  if (blank(cell)) return { roll, ship: null };
  const met = { roll, ship: SHIP_TYPES[cell[0]], pirate: cell.includes('P') };
  if (cell.includes('*')) met.craft = rowOf('small-craft-encounters', dice.one() + (naval ? 1 : 0) - (scout ? 1 : 0))[1];
  return met;
}

/** Throw the law level or more to stay out of trouble. */
export function lawCheck(dice, law, dm = 0) {
  const roll = dice.two() + dm;
  return { roll, law, safe: roll >= law };
}

/* Animals */

export const TERRAINS = getChart('animal-terrain').rows.map(r => r[0]);
const SEAS = new Set(['Surface', 'Shallows', 'Depths', 'Bottom', 'Sea Cave', 'Sargasso']);
const attributeColumn = terrain => (SEAS.has(terrain) ? 'Sea' : ['Beach', 'Marsh', 'River', 'Swamp'].includes(terrain) ? terrain : 'Other');
const WEAPON_DM = { Carnivore: 8, Omnivore: 4, Herbivore: -3, Scavenger: 0 };
const ARMOR_DM = { Carnivore: -1, Scavenger: 1, Herbivore: 2, Omnivore: 0 };
const ATTRIBUTES = { A: 'Amphibious', F: 'Flying', S: 'Swimming', T: 'Triphibian' };

/** Reads a column of the sizes chart. (+6) means throw again and add 6, and another (+6) is thrown over. */
function sizesRow(dice, dm, column) {
  let row = rowOf('animal-sizes', clamp(dice.two() + dm, 1, 20));
  while (row[column] === '(+6)') row = rowOf('animal-sizes', clamp(dice.two() + dm + 6, 1, 20));
  return row;
}

function woundsFor(weapon, sizeChange, dice) {
  const kinds = weapon.replace(/ [+]\d/g, '').split(' and ');
  const name = kinds[0].replace(/^As /, '').toLowerCase();
  const base = getChart('range-matrix').rows.find(r => r[0].toLowerCase() === name)?.at(-1) ?? '2D';
  const count = parseInt(base, 10) + (sizeChange.endsWith('D') ? parseInt(sizeChange.replace('−', '-'), 10) : 0);
  const thrown = count > 0 ? dice.sum(count) : 1;
  return thrown * (sizeChange.startsWith('×') ? Number(sizeChange.slice(1)) : 1);
}

function behavior(cell, dice) {
  if (cell.startsWith('If')) return { value: 0, when: cell.toLowerCase() };
  const [formula, minimum] = cell.split(', minimum ');
  return { value: Math.max(Number(minimum ?? 0), throwText(formula, dice)) };
}

export function makeAnimal(dice, kind, terrain, { size = 8, atmosphere = 6 } = {}) {
  const [, , typeDm, sizeDm] = rowOf('animal-terrain', terrain);
  const cell = rowOf('animal-types', clamp(dice.two() + signed(typeDm), 0, 13))[getChart('animal-types').cols.indexOf(kind)];
  const [, type, number] = /^(.+?)(?: \((\d+D)\))?$/.exec(cell);
  const animal = { kind, terrain, type, count: number ? throwText(number, dice) : 1 };

  const attributeDm = (size >= 9 ? -1 : size <= 3 ? 2 : size <= 5 ? 1 : 0) + (atmosphere >= 8 ? 2 : atmosphere <= 5 ? -1 : 0);
  const column = getChart('animal-attributes').cols.indexOf(attributeColumn(terrain));
  const attribute = rowOf('animal-attributes', clamp(dice.two() + attributeDm, 2, 12))[column];
  const letter = blank(attribute) ? '' : attribute[0];
  // Nothing flies without air.
  animal.attribute = letter === 'F' && atmosphere <= 1 ? '' : ATTRIBUTES[letter] ?? '';
  const ownDm = animal.attribute ? signed(attribute.slice(1)) : 0;
  const dm = animal.attribute === 'Flying' ? ownDm : signed(sizeDm) + ownDm + (size >= 8 ? -1 : size <= 4 ? 1 : 0);

  const [, weight, hits, change] = sizesRow(dice, dm, 1);
  animal.weight = Number(weight);
  animal.hits = hits.split('/').map(h => throwText(h, dice));
  animal.weapon = sizesRow(dice, WEAPON_DM[kind], 4)[4];
  animal.armor = ['Flying', 'Triphibian'].includes(animal.attribute) ? 'None' : sizesRow(dice, ARMOR_DM[kind], 5)[5];
  if (blank(animal.armor)) animal.armor = 'None';
  animal.wounds = woundsFor(animal.weapon, change, dice);

  const [, , attacks, flees, speed] = rowOf('animal-characteristics', type);
  animal.attack = behavior(attacks, dice);
  animal.flee = behavior(flees, dice);
  animal.speed = behavior(speed, dice).value;
  return animal;
}

/** The book's sample events, from the rules text. */
const events = [...getChapter('animals').sections.find(s => s.id === 'animal-events').text.matchAll(/^- \*\*(.+?)\.\*\* (.+)$/gm)]
  .map(([, name, text]) => ({ name, text }));

function suitableEvents(terrain, { size = 8, atmosphere = 6 } = {}) {
  const wet = SEAS.has(terrain) || terrain === 'River';
  return events.filter(({ name }) => ({
    Ravine: !wet, Quake: !wet && size > 0, 'Meteor shower': atmosphere === 0, Storm: atmosphere >= 2 && !['Cave', 'Sea Cave', 'Bottom', 'Depths'].includes(terrain),
  }[name] ?? true));
}

/** A table for one terrain of a world, with 2D lines (2 to 12) or 1D lines (1 to 6). */
export function animalTable(dice, terrain, world = {}, twoDice = true) {
  const rows = getChart('encounter-columns').rows.filter(r => !blank(r[twoDice ? 1 : 2])).map(r => {
    const kind = r[twoDice ? 1 : 2];
    return kind === 'Event' ? { roll: r[0], event: pick(suitableEvents(terrain, world)) } : { roll: r[0], ...makeAnimal(dice, kind, terrain, world) };
  });
  return { terrain, twoDice, rows };
}

export const animalName = a => `${a.attribute ? `${a.attribute} ` : ''}${a.type}${a.count === 1 ? '' : 's'}`;

const code = (letter, { value, when }) => `${letter}${value}${when ? ` ${when}` : ''}`;

/** What it does, in the order it is thrown: herbivores think of fleeing first. */
export function behaviorText(a) {
  const pair = [code('A', a.attack), code('F', a.flee)];
  return [...(a.kind === 'Herbivore' ? pair.reverse() : pair), `S${a.speed}`].join(', ');
}

/* Ideas for jobs and rumors. These are the app's own, since the book leaves them to the referee. */

const TASKS = [
  () => `Carry ${pick(GOODS)} to ${pick(PLACES)}`, () => `Steal ${pick(GOODS)} from ${pick(PLACES)}`,
  () => `Find ${pick(PEOPLE)}, last seen at ${pick(PLACES)}`, () => `Guard ${pick(PEOPLE)} on the way to ${pick(PLACES)}`,
  () => `Bring back ${pick(GOODS)} lost near ${pick(PLACES)}`, () => `Get ${pick(PEOPLE)} out of ${pick(PLACES)}`,
  () => `Learn what is going on at ${pick(PLACES)}`, () => `Deliver a warning to ${pick(PEOPLE)} at ${pick(PLACES)}`,
];
const GOODS = ['a sealed crate', 'a case of medical drugs', 'a stolen data tape', 'a crate of rifles', 'an old star chart', 'a frozen low passenger', 'a prototype power cell',
  'a set of forged papers', 'a caged animal', 'the payroll', 'a family heirloom', 'an unexploded missile'];
const PEOPLE = ['a missing prospector', 'a runaway heir', 'a retired naval officer', 'a frightened witness', 'a crooked customs clerk', 'a survey team', 'a union organizer',
  'an escaped prisoner', 'a scientist who quit', 'a rival trader', 'a ship’s engineer in debt', 'a local doctor'];
const PLACES = ['an abandoned mine', 'the starport warehouse district', 'a remote research station', 'a crashed ship in the hills', 'a company town', 'an orbiting hulk',
  'a prison camp', 'a walled estate', 'a village off the maps', 'the offices of a shipping line', 'a sealed ruin', 'the next world along'];
const TWISTS = ['Someone else was hired first and did not come back.', 'The patron is not who they say they are.', 'The authorities are already watching.', 'There are only three days to do it.',
  'The goods are not what the label says.', 'A rival crew wants the same thing.', 'The patron cannot pay until it is done.', 'The other side will pay double.', 'The place is guarded better than anyone said.',
  'Nobody must ever know.', 'The locals will help, for a price.', 'It is exactly as simple as it sounds.'];

const PAY = [500, 1000, 1000, 2000, 5000, 10000];
const makeJob = () => `${pick(TASKS)()}. Cr${pick(PAY).toLocaleString('en-US')} each. ${pick(TWISTS)}`;
export const makeRumor = () => pick([
  () => `They say ${pick(PEOPLE)} is hiding at ${pick(PLACES)}.`, () => `They say ${pick(GOODS)} was left behind at ${pick(PLACES)}.`,
  () => `They say nobody who goes to ${pick(PLACES)} comes back.`, () => `They say ${pick(PEOPLE)} is paying cash for ${pick(GOODS)}.`,
])();
