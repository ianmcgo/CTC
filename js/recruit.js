// Plays character creation by itself, for quick characters and whole teams.
import { makeDice, pick } from './dice.js';
import { getChart } from './library.js';
import * as career from './career.js';

const FIRST_NAMES = `Alexander Arlen Aram Brenn Cade Calla Casimir Corin Dace Dagny Darian Edric Elena Elias Emrys Esme Falk Garrick
  Greta Halden Helena Ilsa Ivor Jarek Jonas Juno Kael Karin Lars Lena Lucan Magnus Mara Marek Mira Nadia Niall Oren Orla Petra Piers
  Quill Rafe Reva Rolf Rowan Sabine Selim Sten Tamsin Tarn Thea Tobias Ulric Vera Viktor Wynn Yara Yuri Zane`.split(/\s+/);
const LAST_NAMES = `Aldane Ashdown Barrow Beck Calloway Carrick Corso Dain Darrow Devlin Draeger Dunmore Eckert Farrow Fenn Galt Garrison
  Hale Harrow Holt Ivers Jarrow Kestrel Korda Lanier Lockhart Marlowe Maddox Mercer Morrow Nash Novak Orlov Pell Pryce Quarrel Ransome Reyes
  Rourke Sable Sarkis Severn Stroud Tallis Thorne Tregarth Ullman Vance Varga Voss Ward Weller Winter Wolfe Yarrow Zeller`.split(/\s+/);

export const makeName = () => `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`;

/** The skill tables that can give a wanted skill to this character. */
function tablesWith(c, skills) {
  const wanted = new Set(skills.flatMap(s => [s, { Electronics: 'Electronic', 'Jack of all Trades': 'Jack-o-T' }[s]]));
  return career.openTables(c).filter(table => {
    const chart = getChart(table.id);
    const column = chart.cols.indexOf(c.service);
    return chart.rows.some(r => wanted.has(r[column]));
  });
}

function pickTable(c, skills) {
  const missing = skills.filter(s => !c.skills[s]);
  const useful = missing.length ? tablesWith(c, missing) : [];
  if (useful.length) return pick(useful).id;
  const [personal, ...others] = career.openTables(c);
  return (Math.random() < 0.2 ? personal : pick(others)).id;
}

/** A weapon the character is good with, more often one already known. */
function pickOption(c) {
  const options = career.choiceOptions(c);
  if (c.choice.kind === 'Vehicle') return pick(options);
  const known = options.filter(o => c.skills[o] || o.startsWith('Skill: '));
  if (known.length && Math.random() < 0.6) return pick(known);
  const chart = getChart('blades-guns');
  const value = c.stats[c.choice.kind === 'Blade Cbt' ? 0 : 1];
  const suited = chart.rows.filter(r => options.includes(r[0]) && value > parseInt(r[2], 10) && !r[0].startsWith('Laser')).map(r => r[0]);
  return pick(suited.length ? suited : options);
}

/** Plays every step that is left. */
export function finish(c, dice = makeDice(), { skills = [], terms = 1 + Math.ceil(Math.random() * 4) } = {}) {
  while (c.phase !== 'done' && c.phase !== 'dead') {
    if (c.choice) career.choose(c, pickOption(c), dice);
    else if (c.phase === 'service') career.enlist(c, bestService(c), dice);
    else if (c.phase === 'term') career.serveTerm(c, dice);
    else if (c.phase === 'skills') career.rollSkill(c, pickTable(c, skills), dice);
    else if (c.phase === 'reenlist') career.reenlist(c, c.terms < terms, dice);
    else career.rollMuster(c, career.mayRollCash(c) && Math.random() < 0.4 ? 'cash' : 'benefits', dice);
  }
  if (!c.name) c.name = makeName();
  return c;
}

/** One of the three services this character is most likely to get into and live through. */
function bestService(c) {
  const score = s => career.chance(career.odds(c, 'enlist', s)) * career.chance(career.odds(c, 'survive', s));
  return pick([...career.SERVICES].sort((a, b) => score(b) - score(a)).slice(0, 3));
}

/** A finished character. Throws away the ones who do not live, as the book does. */
export function makeCharacter({ service, skills = [], terms } = {}, dice = makeDice()) {
  for (;;) {
    const c = career.newCharacter(dice);
    if (service) career.enlist(c, service, dice);
    finish(c, dice, { skills, terms });
    if (c.phase === 'done' && c.terms > 0) return c;
  }
}

const post = (post, services, ...skills) => ({ post, services: services.split(' '), skills });

export const TEAMS = [
  { id: 'trader', title: 'Free trader crew', text: 'Pilot, engineer, medic, steward and gunner. Enough to fly a type A free trader.', posts: [
    post('Pilot', 'Merchants Navy', 'Pilot'), post('Engineer', 'Merchants Navy', 'Engineering'),
    post('Medic', 'Merchants Scouts', 'Medical'), post('Steward', 'Merchants', 'Steward'), post('Gunner', 'Navy Merchants', 'Gunnery')] },
  { id: 'scouts', title: 'Scout crew', text: 'Four explorers for a type S scout/courier.', posts: [
    post('Pilot', 'Scouts', 'Pilot'), post('Navigator', 'Scouts', 'Navigation'),
    post('Mechanic', 'Scouts', 'Mechanical'), post('Medic', 'Scouts', 'Medical')] },
  { id: 'mercenaries', title: 'Mercenary squad', text: 'A leader, a tactician, a medic and three troopers.', posts: [
    post('Leader', 'Army Marines', 'Leader'), post('Tactician', 'Army Marines', 'Tactics'), post('Medic', 'Army Marines', 'Medical'),
    post('Trooper', 'Army Marines'), post('Trooper', 'Army Marines'), post('Trooper', 'Army Marines')] },
  { id: 'rogues', title: 'Rogues', text: 'A pilot for the getaway, and three who know the streets.', posts: [
    post('Pilot', 'Scouts Merchants', 'Pilot'), post('Fixer', 'Other Merchants', 'Streetwise'),
    post('Forger', 'Other', 'Forgery'), post('Muscle', 'Other Marines', 'Brawling')] },
  { id: 'mixed', title: 'Mixed travellers', text: 'Four from any service, with a pilot among them.', posts: [
    post('Pilot', 'Scouts Navy Merchants', 'Pilot'), post('Traveller', career.SERVICES.join(' ')),
    post('Traveller', career.SERVICES.join(' ')), post('Traveller', career.SERVICES.join(' '))] },
];

/** Tries people until one has the skills the post needs. After many tries the skill is given, as page 13 allows. */
function fillPost({ services, skills }) {
  let c;
  for (let tries = 0; tries < 60; tries++) {
    c = makeCharacter({ service: pick(services), skills, terms: 2 + Math.floor(Math.random() * 4) });
    if (skills.every(s => c.skills[s])) return c;
  }
  for (const skill of skills) c.skills[skill] ??= 1;
  return c;
}

export function makeTeam(kindId) {
  const kind = TEAMS.find(t => t.id === kindId);
  const names = new Set();
  const members = kind.posts.map(p => {
    const character = fillPost(p);
    while (names.has(character.name)) character.name = makeName();
    names.add(character.name);
    return { post: p.post, character };
  });
  return { kind: kind.id, title: kind.title, members };
}
