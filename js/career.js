// Character creation, Book 1 pages 8 to 15. A character is a plain object, so it can be saved at any step.
// `phase` says what comes next: service, term, skills, reenlist, muster, done or dead. When `choice` is set,
// a weapon or vehicle has to be named first.
import { getChart } from './library.js';

export const STATS = ['Strength', 'Dexterity', 'Endurance', 'Intelligence', 'Education', 'Social Standing'];
export const SERVICES = getChart('prior-service').cols.slice(1);
export const SKILL_TABLES = [
  { id: 'skills-personal', title: 'Personal Development' },
  { id: 'skills-service', title: 'Service Skills' },
  { id: 'skills-advanced', title: 'Advanced Education' },
  { id: 'skills-advanced-8', title: 'Advanced Education, Educ 8+', education: 8 },
];

const STAT_NAMES = { Stren: 0, Dext: 1, Endur: 2, Intel: 3, Educ: 4, Social: 5 };
const SKILL_NAMES = {
  'Fwd Obsvr': 'Forward Observer',
  'Jack-o-T': 'Jack of all Trades',
  Electronic: 'Electronics',
};
const weapons = getChart('blades-guns').rows;
export const CHOICES = {
  'Blade Cbt': weapons.filter(r => r[4] === 'Strength').map(r => r[0]),
  'Gun Cbt': weapons.filter(r => r[4] === 'Dexterity').map(r => r[0]),
  Vehicle: ['Wheeled Vehicle', 'Tracked Vehicle', 'Grav Vehicle', 'Helicopter', 'Propeller Aircraft', 'Jet Aircraft',
    'Small Watercraft', 'Large Watercraft', 'Hovercraft', 'Submersible'],
};
const PASSAGES = { 'Low Psg': 'Low Passage', 'Mid Psg': 'Middle Passage', 'High Psg': 'High Passage' };
export const PASSAGE_PRICES = { 'Low Passage': 1000, 'Middle Passage': 8000, 'High Passage': 10000 };
const FIRST_AGING_TERM = 4;

/** Reads "8+" as 8, and "Intel 8+" as { stat: 3, at: 8 }. A dash gives null. */
function need(service, row) {
  const table = getChart('prior-service');
  const cell = table.rows[row][table.cols.indexOf(service)];
  const match = /^(?:(\w+) )?(\d+)\+?$/.exec(cell);
  if (!match) return null;
  return match[1] ? { stat: STAT_NAMES[match[1]], at: Number(match[2]) } : Number(match[2]);
}

const row = { enlist: 0, enlistDm1: 1, enlistDm2: 2, draft: 3, survive: 4, surviveDm2: 5, commission: 6, commissionDm1: 7, promote: 8, promoteDm1: 9, reenlist: 10 };

const dm = (c, service, dmRow, value) => {
  const test = need(service, dmRow);
  return test && c.stats[test.stat] >= test.at ? value : 0;
};

/** The number to throw and the DM a character gets, for each of the career throws. */
export function odds(c, kind, service = c.service) {
  switch (kind) {
    case 'enlist': return { target: need(service, row.enlist), dm: dm(c, service, row.enlistDm1, 1) + dm(c, service, row.enlistDm2, 2) };
    case 'survive': return { target: need(service, row.survive), dm: dm(c, service, row.surviveDm2, 2) };
    case 'commission': return { target: need(service, row.commission), dm: dm(c, service, row.commissionDm1, 1) };
    case 'promote': return { target: need(service, row.promote), dm: dm(c, service, row.promoteDm1, 1) };
    case 'reenlist': return { target: need(service, row.reenlist), dm: 0 };
  }
}

/** Chance in percent of a 2D throw reaching a target. */
export function chance({ target, dm }) {
  let ways = 0;
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b + dm >= target) ways++;
  return Math.round(ways / 36 * 100);
}

const signed = n => (n < 0 ? `−${-n}` : `+${n}`);
const log = (c, text) => c.log.push({ term: c.terms, text });

function attempt(c, kind, name, dice, good, bad) {
  const { target, dm } = odds(c, kind);
  const thrown = dice.two();
  const total = thrown + dm;
  const success = total >= target;
  const sum = dm ? `${thrown} ${signed(dm)} = ${total}` : thrown;
  log(c, `${name} ${target}+: threw ${sum}. ${success ? good : bad}`);
  return { success, thrown };
}

export const upp = c => c.stats.map(n => n.toString(16).toUpperCase()).join('');

export function rankTitle(c) {
  if (!c.rank) return '';
  const ranks = getChart('ranks');
  return ranks.rows[c.rank - 1][ranks.cols.indexOf(c.service)];
}
const topRank = service => getChart('ranks').rows.filter(r => r[getChart('ranks').cols.indexOf(service)] !== '–').length;

export function nobleTitle(c) {
  const title = getChart('noble-titles').rows.find(r => Number(r[1]) === c.stats[5]);
  return title ? title[2] : '';
}

/** Yearly retirement pay. */
export function pension(c) {
  if (c.terms < 5 || c.service === 'Scouts' || c.service === 'Other') return 0;
  return 4000 + (c.terms - 5) * 2000;
}

export const skillTotal = c => Object.values(c.skills).reduce((a, b) => a + b, 0);
export const skillLimit = c => c.stats[3] + c.stats[4];

export function newCharacter(dice, { mercy = true } = {}) {
  const c = {
    name: '', stats: STATS.map(() => dice.two()), age: 18, service: null, drafted: false, rank: 0, terms: 0,
    skills: {}, cash: 0, items: [], ship: null, mercy, phase: 'service', choice: null, skillRolls: 0, musterRolls: 0, cashRolls: 0, log: [],
  };
  log(c, `Characteristics ${upp(c)}.`);
  return c;
}

function changeStat(c, stat, by) {
  const before = c.stats[stat];
  c.stats[stat] = Math.max(0, Math.min(15, before + by));
  return `${STATS[stat]} ${signed(by)}, now ${c.stats[stat]}`;
}

function addSkill(c, skill) {
  if (skillTotal(c) >= skillLimit(c)) {
    return `${skill} not gained. Skill levels may not pass Intelligence plus Education (${skillLimit(c)})`;
  }
  c.skills[skill] = (c.skills[skill] ?? 0) + 1;
  return `${skill}-${c.skills[skill]}`;
}

const AUTOMATIC = [
  ['Marines', 0, 'Cutlass'], ['Army', 0, 'Rifle'], ['Scouts', 0, 'Pilot'],
  ['Marines', 1, 'Revolver'], ['Army', 1, 'SMG'], ['Merchants', 4, 'Pilot'],
  ['Navy', 5, 'Social'], ['Navy', 6, 'Social'],
];

function automaticSkills(c) {
  for (const [service, rank, gain] of AUTOMATIC) {
    if (service !== c.service || rank !== c.rank) continue;
    log(c, `Automatic: ${gain === 'Social' ? changeStat(c, 5, 1) : addSkill(c, gain)}.`);
  }
}

export function enlist(c, service, dice) {
  c.service = service;
  const { success } = attempt(c, 'enlist', `Enlist in ${service}`, dice, 'Accepted.', 'Refused.');
  if (!success) {
    const thrown = dice.one();
    c.service = SERVICES[thrown - 1];
    c.drafted = true;
    log(c, `Draft: threw ${thrown}. Drafted into ${c.service}.`);
  }
  automaticSkills(c);
  c.phase = 'term';
}

/** Serves one term as far as the skills. */
export function serveTerm(c, dice) {
  c.terms++;
  const { success } = attempt(c, 'survive', 'Survival', dice, 'Survived.', c.mercy ? 'Injured, and discharged after two years.' : 'Died in service.');
  if (!success) {
    c.terms--;
    c.age += 2;
    if (c.mercy) musterOut(c); else c.phase = 'dead';
    return;
  }
  c.skillRolls = c.service === 'Scouts' || c.terms === 1 ? 2 : 1;
  if (need(c.service, row.commission)) {
    if (!c.rank && !(c.drafted && c.terms === 1)) {
      if (attempt(c, 'commission', 'Commission', dice, 'Commissioned.', 'Not this term.').success) promoteOne(c);
    }
    if (c.rank && c.rank < topRank(c.service)) {
      if (attempt(c, 'promote', 'Promotion', dice, 'Promoted.', 'Not this term.').success) promoteOne(c);
    }
  }
  c.phase = 'skills';
}

function promoteOne(c) {
  c.rank++;
  c.skillRolls++;
  log(c, `Rank ${c.rank}, ${rankTitle(c)}.`);
  automaticSkills(c);
}

const cellFor = (c, chartId, line) => {
  const table = getChart(chartId);
  return table.rows[line - 1][table.cols.indexOf(c.service)];
};

/** The six (or seven) lines of a table for this character's service. */
export function tableFor(c, chartId) {
  const table = getChart(chartId);
  return table.rows.map(r => r[table.cols.indexOf(c.service)]);
}

const statGain = text => {
  const match = /^([+−]\d) (\w+)$/.exec(text);
  return match && { stat: STAT_NAMES[match[2]], by: Number(match[1].replace('−', '-')) };
};

export const openTables = c => SKILL_TABLES.filter(t => !t.education || c.stats[4] >= t.education);

export function rollSkill(c, tableId, dice) {
  const table = SKILL_TABLES.find(t => t.id === tableId);
  const thrown = dice.one();
  const gain = cellFor(c, tableId, thrown);
  c.skillRolls--;
  const stat = statGain(gain);
  const start = `${table.title}: threw ${thrown}.`;
  if (stat) log(c, `${start} ${changeStat(c, stat.stat, stat.by)}.`);
  else if (CHOICES[gain]) c.choice = { kind: gain, for: 'skill', start };
  else log(c, `${start} ${addSkill(c, SKILL_NAMES[gain] ?? gain)}.`);
  if (!c.choice) afterSkill(c, dice);
}

function afterSkill(c, dice) {
  if (c.skillRolls > 0) return;
  c.age += 4;
  if (c.terms >= FIRST_AGING_TERM) ageCharacter(c, dice);
  if (c.phase !== 'dead') c.phase = 'reenlist';
}

function ageCharacter(c, dice) {
  const column = c.terms < 8 ? 1 : c.terms < 12 ? 2 : 3;
  const parts = [];
  getChart('aging').rows.forEach((line, stat) => {
    const match = /^−(\d) \((\d)\+\)$/.exec(line[column]);
    if (!match) return;
    const thrown = dice.two();
    const safe = thrown >= Number(match[2]);
    parts.push(`${STATS[stat]} ${match[2]}+ threw ${thrown}${safe ? '' : `, ${changeStat(c, stat, -Number(match[1]))}`}`);
  });
  log(c, `Aging at ${c.age}: ${parts.join('; ')}.`);
  c.stats.forEach((value, stat) => {
    if (value > 0 || c.phase === 'dead') return;
    const thrown = dice.two();
    if (thrown >= 8) {
      c.stats[stat] = 1;
      log(c, `Aging crisis, 8+: threw ${thrown}. Survived with ${STATS[stat]} 1.`);
    } else {
      c.phase = 'dead';
      log(c, `Aging crisis, 8+: threw ${thrown}. Died of old age.`);
    }
  });
}

/** Names the weapon or vehicle that a skill or benefit asked for. `option` comes from choiceOptions. */
export function choose(c, option, dice) {
  const { kind, for: purpose, start } = c.choice;
  c.choice = null;
  if (purpose === 'skill') {
    log(c, `${start} ${addSkill(c, option)}.`);
    afterSkill(c, dice);
    return;
  }
  const skill = /^Skill: (.+)$/.exec(option);
  if (skill) log(c, `${start} ${addSkill(c, skill[1])}.`);
  else {
    c.items.push(option);
    log(c, `${start} ${option}.`);
  }
  c.weaponBenefits = [...(c.weaponBenefits ?? []), { kind, name: skill?.[1] ?? option }];
  afterMuster(c);
}

/** What may be named for the open choice. A repeated weapon benefit may be taken as skill instead. */
export function choiceOptions(c) {
  const { kind, for: purpose } = c.choice;
  const owned = purpose === 'benefit'
    ? [...new Set((c.weaponBenefits ?? []).filter(w => w.kind === kind).map(w => `Skill: ${w.name}`))]
    : [];
  return [...owned, ...CHOICES[kind]];
}

/** Whether the character may ask for another term. Seven is the most by choice. */
export const mayStay = c => c.terms < 7;

export function reenlist(c, wantsToStay, dice) {
  const { target } = odds(c, 'reenlist');
  const thrown = dice.two();
  const say = text => log(c, `Reenlistment ${target}+: threw ${thrown}. ${text}`);
  if (thrown === 12) {
    say('Must serve another term.');
    c.phase = 'term';
  } else if (wantsToStay && mayStay(c) && thrown >= target) {
    say('Accepted.');
    c.phase = 'term';
  } else {
    say(wantsToStay && mayStay(c) ? 'Refused.' : 'Left the service.');
    musterOut(c);
  }
}

function musterOut(c) {
  c.musterRolls = c.terms + (c.rank ? Math.ceil(c.rank / 2) : 0);
  c.phase = c.musterRolls ? 'muster' : 'done';
}

export const mayRollCash = c => c.cashRolls < 3;

/** One mustering out roll on the 'cash' or the 'benefits' table. */
export function rollMuster(c, table, dice) {
  c.musterRolls--;
  const dm = table === 'cash' ? (c.skills.Gambling ? 1 : 0) : (c.rank >= 5 ? 1 : 0);
  const thrown = dice.one();
  const gain = cellFor(c, table, thrown + dm);
  const start = `${table === 'cash' ? 'Cash' : 'Benefits'}: threw ${thrown}${dm ? ` +1 = ${thrown + 1}` : ''}.`;
  if (table === 'cash') {
    c.cashRolls++;
    c.cash += Number(gain);
    log(c, `${start} ${credits(Number(gain))}.`);
  } else if (gain === 'Blade' || gain === 'Gun') {
    c.choice = { kind: `${gain} Cbt`, for: 'benefit', start };
    return;
  } else log(c, `${start} ${benefit(c, gain)}.`);
  afterMuster(c);
}

function benefit(c, gain) {
  const stat = statGain(gain);
  if (stat) return changeStat(c, stat.stat, stat.by);
  if (PASSAGES[gain]) {
    c.items.push(PASSAGES[gain]);
    return PASSAGES[gain];
  }
  if (gain === 'Travellers’') {
    if (c.items.includes('Travellers’ Aid Society member')) return 'Already a member of the Travellers’ Aid Society';
    c.items.push('Travellers’ Aid Society member');
    return 'Membership in the Travellers’ Aid Society';
  }
  if (gain === 'Scout Ship') {
    if (c.ship) return 'Already has a scout ship';
    c.ship = { type: 'S', name: 'Type S scout/courier', note: 'On loan from the Scout Service' };
    return 'Type S scout/courier on loan';
  }
  if (gain === 'Free Trader') {
    if (!c.ship) c.ship = { type: 'A', name: 'Type A free trader', yearsOwing: 40, age: 0 };
    else if (c.ship.yearsOwing > 0) {
      c.ship.yearsOwing -= 10;
      c.ship.age += 10;
    } else return 'The ship is already paid for';
    return c.ship.yearsOwing ? `Type A free trader, ${c.ship.yearsOwing} years of payments left` : 'Type A free trader, paid for';
  }
  return 'Nothing';
}

function afterMuster(c) {
  if (c.musterRolls === 0) c.phase = 'done';
}

export const credits = n => `Cr${n.toLocaleString('en-US')}`;

/** Sells one passage at 90% of its price. */
export function sellPassage(c, passage) {
  c.items.splice(c.items.indexOf(passage), 1);
  c.cash += PASSAGE_PRICES[passage] * 0.9;
}

export function shipText(ship) {
  if (ship.type !== 'A') return `${ship.name}. ${ship.note}`;
  const owing = ship.yearsOwing ? `${ship.yearsOwing} years of payments left` : 'paid for';
  return `${ship.name}, ${ship.age ? `${ship.age} years old` : 'new'}, ${owing}`;
}

/** The first line of the book's format, such as "Ex-army Captain". */
export function careerText(c) {
  if (!c.service) return 'Civilian';
  const service = { Navy: 'navy', Marines: 'marine', Army: 'army', Scouts: 'scout', Merchants: 'merchant', Other: 'other' }[c.service];
  const start = c.phase === 'dead' ? 'Late' : c.terms >= 5 ? 'Retired' : 'Ex-';
  const prefix = start === 'Ex-' ? `Ex-${service}` : `${start} ${service}`;
  return `${prefix} ${rankTitle(c)}`.trim();
}

export const skillText = c => Object.entries(c.skills)
  .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  .map(([name, level]) => `${name}-${level}`).join(', ');
