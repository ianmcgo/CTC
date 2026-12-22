// Worlds and subsectors, Book 3 pages 4 to 16. Worlds are plain objects whose digits are numbers.
import { getChart } from './library.js';
import { pick } from './dice.js';

const LETTERS = '0123456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // no I or O
export const digit = n => LETTERS[n] ?? '?';
export const COLUMNS = 8;
export const ROWS = 10;

const DIGITS = ['size', 'atmosphere', 'hydrographics', 'population', 'government', 'law'];

/** The row of a chart that starts with this digit, held inside the chart. */
export function rowFor(chartId, value) {
  const { rows } = getChart(chartId);
  return rows.find(r => r[0] === (typeof value === 'number' ? digit(value) : value)) ?? rows.at(-1);
}

export const profile = w => `${w.starport}${DIGITS.map(k => digit(w[k])).join('')}-${digit(w.tech)}`;

/** Reads a profile such as A788899-A. Returns null if it is not one. */
export function parseProfile(text) {
  const match = /^([A-EX])([0-9A])([0-9A-C])([0-9A])([0-9A])([0-9A-D])([0-9A-HJ-N])-?([0-9A-HJ-N])$/.exec(text.trim().toUpperCase());
  if (!match) return null;
  const [, starport, ...rest] = match;
  const values = rest.map(c => LETTERS.indexOf(c));
  return { starport, ...Object.fromEntries(DIGITS.map((k, i) => [k, values[i]])), tech: values[6] };
}

const techDm = w => {
  const { rows } = getChart('tech-dms');
  const keys = ['starport', ...DIGITS.slice(0, 5)];
  return keys.reduce((sum, key, i) => {
    const label = key === 'starport' ? w.starport : digit(w[key]);
    const cell = rows.find(r => r[0] === label)?.[i + 1] ?? '–';
    return sum + (cell === '–' ? 0 : Number(cell.replace('−', '-')));
  }, 0);
};

const SCOUT_DM = { A: -3, B: -2, C: -1 };

export function makeWorld(dice, name = makeWorldName()) {
  const present = (column, roll) => rowFor('system-contents', String(Math.max(2, roll)))[column] === 'yes';
  const atLeast0 = n => Math.max(0, n);
  const w = { name };
  w.starport = rowFor('system-contents', String(dice.two()))[1];
  const naval = present(2, dice.two());
  w.naval = naval && 'AB'.includes(w.starport);
  const scout = present(3, dice.two() + (SCOUT_DM[w.starport] ?? 0));
  w.scout = scout && !'EX'.includes(w.starport);
  w.gasGiant = present(4, dice.two());
  w.size = dice.two() - 2;
  w.atmosphere = w.size ? Math.min(12, atLeast0(dice.two() - 7 + w.size)) : 0;
  w.hydrographics = w.size ? Math.min(10, atLeast0(dice.two() - 7 + w.atmosphere - ([0, 1].includes(w.atmosphere) || w.atmosphere >= 10 ? 4 : 0))) : 0;
  w.population = dice.two() - 2;
  w.government = Math.min(13, atLeast0(dice.two() - 7 + w.population));
  w.law = atLeast0(dice.two() - 7 + w.government);
  w.tech = atLeast0(dice.one() + techDm(w));
  w.zone = '';
  return w;
}

const between = (n, low, high) => n >= low && n <= high;

export function classes(w) {
  const { size, atmosphere: air, hydrographics: water, population: people, government } = w;
  const found = [
    ['Agricultural', between(air, 4, 9) && between(water, 4, 8) && between(people, 5, 7)],
    ['Non-agricultural', air <= 3 && water <= 3 && people >= 6],
    ['Industrial', [0, 1, 2, 4, 7, 9].includes(air) && people >= 9],
    ['Non-industrial', people <= 6],
    ['Rich', [6, 8].includes(air) && between(people, 6, 8) && between(government, 4, 9)],
    ['Poor', between(air, 2, 5) && water <= 3],
    ['Water world', water === 10],
    ['Desert world', water === 0 && size > 0],
    ['Vacuum world', air === 0 && size > 0],
    ['Asteroid belt', size === 0],
    ['Ice-capped', air <= 1 && water >= 1],
  ];
  return found.filter(f => f[1]).map(f => f[0]);
}

/** One line for a subsector list, in the book's order. */
export const listing = w => [w.name, w.hex, profile(w), w.naval && 'N', w.scout && 'S', ...classes(w).map(c => `${c}.`),
  { red: 'R', amber: 'A' }[w.zone], w.gasGiant && 'G'].filter(Boolean).join(' ');

/** Hours from the surface to the safe jump distance of 100 diameters, at a steady acceleration in Gs. */
export const hoursToJump = (size, gs) => 2 * Math.sqrt(size * 1.6e6 * 100 / (gs * 10)) / 3600;

export const hexName = (col, row) => String(col).padStart(2, '0') + String(row).padStart(2, '0');

/** Parsecs between two hexes. Even columns sit half a hex lower. */
export function distance(a, b) {
  const cube = hex => {
    const q = Number(hex.slice(0, 2)) - 1;
    const r = Number(hex.slice(2)) - 1 - (q - (q & 1)) / 2;
    return [q, r, -q - r];
  };
  const [from, to] = [cube(a), cube(b)];
  return Math.max(...from.map((n, i) => Math.abs(n - to[i])));
}

/**
 * The book leaves travel zones to the referee. This suggests some, so a new map is ready to use:
 * 2D, DM +2 without a starport and +1 with no government, rival governments or harsh law. 12 is amber, 13+ red.
 */
function suggestZone(w, dice) {
  const risk = dice.two() + (w.starport === 'X' ? 2 : 0) + ([0, 7].includes(w.government) || w.law >= 9 ? 1 : 0);
  return risk >= 13 ? 'red' : risk === 12 ? 'amber' : '';
}

/** Suggested communication routes: the shortest links that join the good starports, none over four parsecs. */
export function suggestRoutes(worlds) {
  const ports = worlds.filter(w => 'AB'.includes(w.starport) && w.zone !== 'red');
  const group = new Map(ports.map(w => [w.hex, w.hex]));
  const links = ports.flatMap((a, i) => ports.slice(i + 1).map(b => [a.hex, b.hex, distance(a.hex, b.hex)]))
    .filter(l => l[2] <= 4).sort((a, b) => a[2] - b[2]);
  const routes = [];
  for (const [a, b] of links) {
    const [from, to] = [group.get(a), group.get(b)];
    if (from === to) continue;
    for (const [hex, g] of group) if (g === to) group.set(hex, from);
    routes.push([a, b]);
  }
  return routes;
}

export function makeSubsector(dice, { dm = 0, title = makeWorldName() } = {}) {
  const worlds = [];
  const names = new Set();
  for (let col = 1; col <= COLUMNS; col++) {
    for (let row = 1; row <= ROWS; row++) {
      if (dice.one() + dm < 4) continue;
      let name = makeWorldName();
      while (names.has(name)) name = makeWorldName();
      names.add(name);
      const w = { ...makeWorld(dice, name), hex: hexName(col, row) };
      w.zone = suggestZone(w, dice);
      worlds.push(w);
    }
  }
  return { title, worlds, routes: suggestRoutes(worlds) };
}

const STARTS = 'Ab Al An Ar Bal Bel Bor Cal Cor Dar Del Dor El En Er Fal Far Gal Gar Hal Hel Il In Jan Jor Kal Kel Kor Lan Lor Mal Mar Mir Nar Nor Ol Or Pal Per Ral Ren Ros Sal Ser Sol Tal Tar Tor Ul Ur Val Ver Vor Wil Yor Zan Zel'.split(' ');
const MIDDLES = ['a', 'e', 'i', 'o', 'u', 'an', 'en', 'is', 'or', 'ar', '', '', ''];
const ENDS = 'a on is us ia ent ax en or os an ix ar e um ell ane eth ith ora ude oss ine'.split(' ');
const vowel = c => 'aeiou'.includes(c);

export function makeWorldName() {
  const middle = pick(MIDDLES);
  let end = pick(ENDS);
  if (middle && vowel(middle.at(-1)) && vowel(end[0])) end = pick(['l', 'r', 'n', 's', 'd', 'th', 'v']) + end;
  const name = pick(STARTS) + middle + end;
  return name.length <= 8 ? name : makeWorldName();
}
