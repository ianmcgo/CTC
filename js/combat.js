// Personal combat, Book 1 pages 30 to 47. Each side moves as one group, so there is one range between them.
import { getChart } from './library.js';

const SKILL_NAMES = { 'Automatic Pistol': 'Auto Pistol', 'Automatic Rifle': 'Auto Rifle', Submachinegun: 'SMG' };
const signed = text => Number(text.replace('−', '-').replace('–', '0'));
const cellOf = (chartId, row, column) => {
  const { cols, rows } = getChart(chartId);
  return rows.find(r => r[0] === row)?.[cols.indexOf(column)];
};

export const WEAPONS = getChart('weapon-prices').rows.map(r => r[0]).filter(name => getChart('weapons-table').rows.some(r => r[0] === name));
export const ARMORS = getChart('armor').rows.map(r => r[0]);
export const skillFor = weapon => SKILL_NAMES[weapon] ?? weapon;
export const weaponFor = skill => Object.keys(SKILL_NAMES).find(k => SKILL_NAMES[k] === skill) ?? (WEAPONS.includes(skill) ? skill : null);
const isGun = weapon => cellOf('weapons-table', weapon, 'Uses') === 'Dex';
const BURSTS = new Set(['Automatic Rifle', 'Submachinegun']);
const isLaser = weapon => weapon.startsWith('Laser');

/** Vacc suits count as cloth, battle dress as combat armor. */
const armorColumn = armor => ({ 'Vacc Suit': 'Cloth', 'Combat Armor': 'Combat', 'Battle Dress': 'Combat', Battle: 'Combat', None: 'Nothing', '': 'Nothing' }[armor] ?? armor);

/** Range bands from side to side. −1 stands for close range, where people touch. */
export const rangeName = bands => (bands < 0 ? 'Close' : bands === 0 ? 'Short' : bands <= 2 ? 'Medium' : bands <= 10 ? 'Long' : 'Very Long');
const START_BANDS = { Close: -1, Short: 0, Medium: 2, Long: 6, 'Very Long': 14 };

export function personFighter({ id, name, stats, now = stats, skills = {}, weapons = [], armor = '', npc = false }) {
  return { id, name, stats: [...stats], now: [...now], start: [...now], skills, npc, weapons: [...weapons, 'Hands'], armor, blows: now[2], blood: false, state: now.some(n => n <= 0) ? 'out' : 'up' };
}

export function animalFighter(animal, name) {
  const weapons = animal.weapon.split(' and ').map(text => {
    const [, plain, dm] = /^(?:As )?(.+?)(?: \+(\d+))?$/.exec(text);
    const kind = getChart('range-matrix').rows.find(r => r[0].toLowerCase() === plain.toLowerCase())[0];
    return { kind, dm: Number(dm ?? 0) };
  });
  const [, armor, armorDm] = /^(.+?)(?: \+(\d+))?$/.exec(animal.armor);
  return { name, animal: true, weapons, wounds: animal.wounds, hits: animal.hits, taken: 0, armor, armorDm: Number(armorDm ?? 0), state: 'up', skills: {}, flee: animal.flee.value };
}

export const up = side => side.filter(f => f.state === 'up');

export function statDm(weapon, fighter) {
  if (fighter.animal) return 0;
  const [, uses, required, below, advantage, bonus] = getChart('weapons-table').rows.find(r => r[0] === weapon);
  const value = fighter.start[uses === 'Dex' ? 1 : 0];
  return value < Number(required) ? signed(below) : value >= Number(advantage) ? signed(bonus) : 0;
}

/** The DM to hit with one weapon, or null when it cannot reach. */
export function hitDm(attacker, weapon, target, bands, { evading = false } = {}) {
  const kind = weapon.kind ?? weapon;
  const range = rangeName(bands);
  const reach = cellOf('range-matrix', kind, range);
  if (!reach || reach === 'no') return null;
  let dm = signed(reach) + signed(cellOf('weapons-matrix', kind, armorColumn(target.armor)) ?? '0') + (target.armorDm ?? 0) * -1 + (weapon.dm ?? 0);
  if (isLaser(kind) && target.armor === 'Ablat') dm += target.ablat ?? 0;
  if (!attacker.animal) {
    // Player characters have at least level 0 in every weapon. The book gives chance-met people level 1.
    dm += (attacker.npc ? 1 : attacker.skills[skillFor(kind)] ?? (kind === 'Hands' ? attacker.skills.Brawling ?? 0 : 0)) + statDm(kind, attacker);
    if (!isGun(kind) && attacker.blows <= 0) dm += signed(cellOf('weapons-table', kind, 'Weakened DM'));
  }
  if (!attacker.animal && !isGun(kind) && !target.animal) dm -= parry(target);
  if (evading) dm -= { Close: 1, Short: 1, Medium: 2 }[range] ?? 4;
  return dm;
}

/** The best skill a defender has with something to parry with. A rifle or carbine serves as a cudgel. */
function parry(target) {
  if (target.npc) return target.weapons.some(w => w !== 'Hands') ? 1 : 0;
  const tools = target.weapons.map(w => (['Rifle', 'Carbine'].includes(w) ? 'Cudgel' : w)).filter(w => w === 'Hands' || !isGun(w));
  return Math.max(0, ...tools.map(w => target.skills[w === 'Hands' ? 'Brawling' : skillFor(w)] ?? 0));
}

const diceOf = kind => parseInt(cellOf('range-matrix', kind, 'Wound'), 10);
const chance = needed => {
  let ways = 0;
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b >= needed) ways++;
  return ways / 36;
};

/** The weapon likely to do the most here. Returns { weapon, dm, value } or null. */
export function bestAttack(attacker, target, bands, options) {
  let best = null;
  for (const weapon of attacker.weapons) {
    const dm = hitDm(attacker, weapon, target, bands, options);
    if (dm === null) continue;
    const kind = weapon.kind ?? weapon;
    const value = chance(8 - dm) * (attacker.wounds ?? diceOf(kind) * 3.5) * (BURSTS.has(kind) ? 2 : 1);
    if (!best || value > best.value) best = { weapon, dm, value };
  }
  return best;
}

export function startFight(dice, { us, them, terrainDm = 0, surpriseDms = [0, 0], bands }) {
  const [ours, theirs] = [dice.one() + surpriseDms[0], dice.one() + surpriseDms[1]];
  const surprise = ours - theirs >= 3 ? 'us' : theirs - ours >= 3 ? 'them' : '';
  if (bands === undefined) {
    const roll = Math.min(13, Math.max(1, dice.two() + terrainDm));
    const range = getChart('encounter-range').rows.find(r => parseInt(r[0], 10) === roll)[1];
    bands = START_BANDS[range];
  }
  return { us, them, bands, surprise, round: 0, over: '', log: [] };
}

/** Wounds in dice. The first of a fight comes whole off one characteristic, then each die off the strongest. */
function woundPerson(target, dice, thrown) {
  const take = (i, points) => {
    const used = Math.min(points, target.now[i]);
    target.now[i] -= used;
    return points - used;
  };
  const strongest = () => target.now.indexOf(Math.max(...target.now));
  let parts = thrown;
  if (!target.blood) {
    target.blood = true;
    const left = take(Math.floor((dice.one() - 1) / 2), thrown.reduce((a, b) => a + b, 0));
    parts = left ? [left] : [];
  }
  for (let points of parts) while (points > 0 && target.now.some(n => n > 0)) points = take(strongest(), points);
  const zeros = target.now.filter(n => n === 0).length;
  target.state = zeros === 3 ? 'dead' : zeros ? 'out' : target.state;
}

function wound(target, dice, thrown) {
  if (!target.animal) { woundPerson(target, dice, thrown); return; }
  target.taken += thrown.reduce((a, b) => a + b, 0);
  target.state = target.taken >= target.hits[0] + target.hits[1] ? 'dead' : target.taken >= target.hits[0] ? 'out' : 'up';
}

const label = weapon => (weapon.kind ?? weapon).toLowerCase();

function attack(fight, attacker, side, dice, { evading, focus, results }) {
  const targets = up(side);
  if (!targets.length) return;
  const target = targets.find(t => t === focus) ?? targets[Math.floor(Math.random() * targets.length)];
  const best = bestAttack(attacker, target, fight.bands, { evading });
  if (!best) return;
  const kind = best.weapon.kind ?? best.weapon;
  if (!attacker.animal && !isGun(kind)) attacker.blows -= 1;
  const others = targets.filter(t => t !== target);
  const shots = BURSTS.has(kind)
    ? [[target, 0], [target, 0], ...(evading ? [] : others.slice(0, 2).map(t => [t, -3]))]
    : kind === 'Shotgun' ? [[target, 0], ...others.slice(0, 3).map(t => [t, 0])] : [[target, 0]];
  let hit = false;
  for (const [who, change] of shots) {
    const dm = who === target ? best.dm : hitDm(attacker, best.weapon, who, fight.bands, { evading });
    if (dice.two() + dm + change < 8) continue;
    hit = true;
    const thrown = attacker.animal ? [attacker.wounds] : Array.from({ length: diceOf(kind) }, () => dice.one());
    results.push({ who, thrown, text: `${attacker.name} hits ${who.name} with ${kind === 'Hands' ? 'bare hands' : `the ${label(best.weapon)}`} for ${thrown.reduce((a, b) => a + b, 0)}.`, laser: isLaser(kind) });
  }
  if (!hit) results.push({ text: `${attacker.name} misses ${target.name}.` });
}

/** What the other side wants to do: close in if it only has blades, stand if its guns are at a good range. */
function theirMove(fight) {
  const [enemy] = up(fight.us);
  const value = bands => up(fight.them).reduce((sum, f) => sum + (bestAttack(f, enemy, bands)?.value ?? 0), 0);
  const here = value(fight.bands);
  const nearer = Math.max(...Array.from({ length: Math.min(6, fight.bands + 2) }, (_, i) => value(fight.bands - i)));
  if (here > 0 && here >= nearer * 0.7) return 'stand';
  return fight.bands > 2 && here === 0 ? 'run' : 'close';
}

const STEPS = { stand: 0, evade: 0, close: -1, run: -2, open: 1, flee: 2 };

/**
 * One round of 15 seconds. `order` is our move: stand, close, run, open, flee or evade. `focus` may name a target.
 * Running and evading leave no time to attack. All wounds land together at the end.
 */
export function fightRound(fight, dice, { order = 'stand', focus } = {}) {
  fight.round += 1;
  const say = text => fight.log.push({ round: fight.round, text: text[0].toUpperCase() + text.slice(1) });
  const free = fight.surprise;
  const ours = free === 'them' ? 'stand' : order;
  const theirs = free === 'us' ? 'stand' : theirMove(fight);
  const change = STEPS[ours] + STEPS[theirs];
  if (change) {
    const before = fight.bands;
    fight.bands = Math.max(-1, before < 0 && change > 0 ? Math.max(1, change) : before + change);
    // Coming to grips takes a move of its own after reaching short range.
    if (before > 0 && fight.bands < 0) fight.bands = 0;
    if (rangeName(before) !== rangeName(fight.bands)) say(`The range is now ${rangeName(fight.bands).toLowerCase()}.`);
  }
  for (const [side, move] of [[fight.us, ours], [fight.them, theirs]]) {
    if (['run', 'flee'].includes(move)) for (const f of up(side)) if (!f.animal) f.blows -= 1;
  }
  if (fight.bands > 20) { fight.over = 'escaped'; say('You are out of range and away.'); return fight; }

  const results = [];
  const fights = move => ['stand', 'close', 'open'].includes(move);
  if (free !== 'them' && fights(ours)) for (const f of up(fight.us)) attack(fight, f, fight.them, dice, { focus, evading: false, results });
  if (free !== 'us' && fights(theirs)) for (const f of up(fight.them)) attack(fight, f, fight.us, dice, { evading: ours === 'evade' && free !== 'them', results });
  for (const { who, thrown, text, laser } of results) {
    if (who?.state === 'dead') continue;
    say(text);
    if (!who) continue;
    const before = who.state;
    wound(who, dice, thrown);
    if (laser && who.armor === 'Ablat') who.ablat = (who.ablat ?? 0) + 1;
    if (who.state !== before) say(who.state === 'dead' ? `${who.name} is dead.` : `${who.name} is down.`);
  }
  fight.surprise = '';

  if (!up(fight.them).length) fight.over = 'won';
  else if (!up(fight.us).length) fight.over = 'lost';
  else if (up(fight.them).length <= fight.them.length * 0.75) {
    const losses = 1 - up(fight.them).length / fight.them.length;
    const animal = up(fight.them)[0].animal;
    if (animal ? dice.two() >= up(fight.them)[0].flee : dice.two() - (losses > 0.5 ? 2 : 0) < 7) {
      fight.over = 'fled';
      say(animal ? 'The rest run off.' : 'They lose their nerve and run.');
    }
  }
  // Pursuit is the app's own rule: they give up on 8+ for each round that you run.
  if (!fight.over && order === 'flee' && free !== 'them' && dice.two() >= 8) { fight.over = 'escaped'; say('They give up the chase.'); }
  return fight;
}

/** Where a person's characteristics stand after a fight, page 34. */
export function afterFight(fighter) {
  if (fighter.state === 'dead') return { now: [0, 0, 0], serious: true };
  const zeros = fighter.now.filter(n => n === 0).length;
  if (zeros >= 2) return { now: fighter.now.map(n => Math.max(1, n)), serious: true };
  return { now: fighter.now.map((n, i) => (n < fighter.start[i] ? Math.max(1, Math.floor((n + fighter.start[i]) / 2)) : n)), serious: false };
}
