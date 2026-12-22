// The offline game master for solo play. It knows the rules, keeps the calendar and the money, and offers choices.
// A game is a plain object. `choices` lists what can be done now and `act` does it. Nothing here touches the page.
import { getChart } from './library.js';
import { pick } from './dice.js';
import * as combat from './combat.js';
import * as meet from './encounters.js';
import { classes, digit, distance, profile, rowFor } from './worldgen.js';
import { inspect, monthlyCosts } from './shipyard.js';
import { ENDINGS, JOBS, SCENES, WORDS } from './data/scenes.js';

const MONTH = 28;
const LIVING = 400; // food and lodging for a month at the ordinary level, Book 3 page 19
const SEEN = 60; // lines of story kept
export const money = n => `Cr${Math.round(n).toLocaleString('en-US')}`;
const a = word => `${/^[aeiou]/i.test(word) ? 'an' : 'a'} ${word}`;
const people = count => (count === 1 ? 'one person' : `${count} people`);

/* Setting up */

const weaponPrice = name => Number(getChart('weapon-prices').rows.find(r => r[0] === name)[5]);
const armorPrice = name => Number(getChart('armor').rows.find(r => r[0] === name)[2]);

function firstWeapons(character) {
  const owned = character.items.map(combat.weaponFor).filter(Boolean);
  if (owned.length) return [...new Set(owned)];
  const known = Object.entries(character.skills).filter(([name]) => combat.weaponFor(name)).sort((x, y) => y[1] - x[1]).map(([name]) => combat.weaponFor(name));
  return known.filter(w => weaponPrice(w) <= 500).slice(0, 1).concat('Dagger').slice(0, 2);
}

/** Starts a game. The characters are copied, so the saved ones stay as they are. */
export function newGame({ characters, sector, sectorId, hex, ship = null, financed = false }) {
  const party = characters.map(c => ({
    id: c.id, name: c.name, stats: [...c.stats], now: c.stats.slice(0, 3), skills: { ...c.skills }, weapons: firstWeapons(c), armor: '', serious: false, dead: false,
  }));
  const game = { day: 1, turn: 0, sectorId, sector: structuredClone(sector), hex, party, cash: characters.reduce((sum, c) => sum + c.cash, 0), name: 0, missed: 0, mode: 'world', log: [], job: null, medkit: false, ship: null };
  if (ship) game.ship = { ...structuredClone(ship), financed, months: 0, damage: 0 };
  const w = sector.worlds.find(o => o.hex === hex);
  say(game, `${people(party.length)[0].toUpperCase()}${people(party.length).slice(1)}, ${money(game.cash)}${ship ? `, and a ship called ${ship.name}` : ''}. You stand in the starport of ${w.name}.`);
  return game;
}

function say(game, text, kind = '') {
  game.log.push({ day: game.day, turn: game.turn, text, kind });
  if (game.log.length > SEEN) game.log.splice(0, game.log.length - SEEN);
}

export const worldOf = (game, sector) => sector.worlds.find(w => w.hex === game.hex);
export const living = game => game.party.filter(p => !p.dead);
const awake = game => living(game).filter(p => p.now.every(n => n > 0) && !p.serious);

/** The best level in the party. Without the skill the throw is at −2, unless someone is a jack of all trades. */
export function skillDm(game, skills) {
  if (!skills.length) return 0;
  const levels = awake(game).flatMap(p => skills.map(s => p.skills[s]).filter(n => n !== undefined));
  if (levels.length) return Math.max(...levels);
  return awake(game).some(p => p.skills['Jack of all Trades'] !== undefined) ? 0 : -2;
}

const STAT_INDEX = { Strength: 0, Dexterity: 1, Endurance: 2 };

/** The chance that a choice works, in percent, with the DM and what must be thrown. */
export function choiceOdds(game, choice) {
  if (!choice.target && !choice.stat) return null;
  if (choice.stat) {
    // Throw the characteristic or less, with whoever is best at it.
    const value = Math.max(0, ...awake(game).map(p => p.now[STAT_INDEX[choice.stat]]));
    return { stat: choice.stat, value, percent: percent(roll => roll <= value) };
  }
  const dm = skillDm(game, choice.skills);
  return { target: choice.target, dm, percent: percent(roll => roll + dm >= choice.target) };
}
function percent(test) {
  let ways = 0;
  for (let x = 1; x <= 6; x++) for (let y = 1; y <= 6; y++) if (test(x + y)) ways++;
  return Math.round(ways / 36 * 100);
}

/* Time and money */

function pass(game, days) {
  for (let i = 0; i < days; i++) {
    game.day += 1;
    for (const p of living(game)) {
      if (p.healOn && game.day >= p.healOn) {
        p.now = p.stats.slice(0, 3);
        p.serious = false;
        delete p.healOn;
        say(game, `${p.name} is fit again.`);
      }
    }
    if ((game.day - 1) % MONTH === 0) monthEnd(game);
  }
}

function monthEnd(game) {
  if (!game.ship) {
    const cost = LIVING * living(game).length;
    game.cash = Math.max(0, game.cash - cost);
    say(game, `A month has gone by. Food and lodging cost ${money(cost)}.`, 'money');
    return;
  }
  const report = inspect(game.ship);
  const hired = hiredCrew(game, report);
  const cost = hired.reduce((sum, h) => sum + h.pay, 0) + (game.ship.financed ? report.payment * 1e6 : 0);
  if (!cost) return;
  if (game.cash >= cost) {
    game.cash -= cost;
    say(game, `Month end. ${game.ship.financed ? 'The bank and hired crew' : 'Hired crew'} cost ${money(cost)}.`, 'money');
  } else {
    game.missed += 1;
    say(game, `Month end, and you cannot pay the ${money(cost)} you owe. That makes ${game.missed} missed.`, 'bad');
  }
}

const POST_SKILLS = { Pilot: 'Pilot', Navigator: 'Navigation', Engineer: 'Engineering', Medic: 'Medical', Steward: 'Steward', Gunner: 'Gunnery' };

/** Posts nobody in the party can fill. Each person fills one. */
export function hiredCrew(game, report = inspect(game.ship)) {
  const free = new Set(living(game));
  const hired = [];
  const pay = Object.fromEntries(getChart('crew-salaries').rows.map(r => [r[0], Number(r[2].replace(/\D/g, ''))]));
  for (const [post, count] of report.crew) {
    if (!POST_SKILLS[post]) continue;
    for (let i = 0; i < count; i++) {
      const person = [...free].filter(p => p.skills[POST_SKILLS[post]] !== undefined).sort((x, y) => y.skills[POST_SKILLS[post]] - x.skills[POST_SKILLS[post]])[0];
      if (person) free.delete(person);
      else hired.push({ post, pay: pay[post] });
    }
  }
  return hired;
}

/* What can be done now */

const choice = (id, text, { hint = '', off = '' } = {}) => ({ id, text, hint: off || hint, off: Boolean(off) });

export function choices(game, sector) {
  if (game.mode === 'world') return worldChoices(game, sector);
  if (game.mode === 'offer') return [choice('accept', game.offer.patron ? 'Take the job' : 'Follow it up'), choice('decline', game.offer.patron ? 'Turn it down' : 'Leave it alone')];
  if (game.mode === 'met') return [
    choice('talk', 'Talk to them'), choice('leave', 'Walk away'), choice('attack', 'Attack them')];
  if (game.mode === 'beast') return [choice('stalk', 'Hunt it', { hint: 'Meat and hides can be sold' }), choice('leave', 'Leave it alone')];
  if (game.mode === 'scene') {
    return [...game.scene.choices.map((c, i) => {
      const cost = (c.skills ? 0 : c.win.cost) ?? 0;
      return { ...choice(`scene-${i}`, c.text, { off: cost > game.cash ? `You do not have ${money(cost)}` : '' }), odds: choiceOdds(game, c), skills: c.skills };
    }), choice('giveup', 'Give up the job')];
  }
  if (game.mode === 'pirates') return [
    { ...choice('outrun', 'Run for it'), odds: choiceOdds(game, runChoice(game)), skills: ['Pilot'] },
    { ...choice('shoot', 'Fight them off', { off: armed(game) ? '' : 'Your turrets have no weapons' }), odds: armed(game) ? choiceOdds(game, shootChoice(game)) : null, skills: ['Gunnery'] },
    choice('surrender', 'Let them take the money', { hint: 'They want half of what you have' })];
  return [];
}

function worldChoices(game, sector) {
  const w = worldOf(game, sector);
  const list = [];
  const { job } = game;
  const hurt = living(game).filter(p => p.now.some((n, i) => n < p.stats[i]));
  const fit = awake(game).length > 0;
  if (job) {
    if (job.hex === game.hex) list.push(choice('job', job.step ? 'Go on with the job' : 'Start on the job', { off: fit ? '' : 'Nobody is fit enough' }));
    else list.push(choice('travel', `Travel towards ${sector.worlds.find(o => o.hex === job.hex)?.name}`, { hint: 'The job is there' }));
  } else {
    list.push(choice('patron', 'Look for a patron', { hint: 'A week. Met on 5+ on 1D', off: w.population ? '' : 'Nobody lives here' }));
    list.push(choice('rumor', 'Ask around for rumors', { hint: 'A day', off: w.population ? '' : 'Nobody lives here' }));
  }
  list.push(choice('town', 'Walk about', { hint: 'A day. You may meet someone', off: fit ? '' : 'Nobody is fit enough' }));
  list.push(choice('hunt', 'Go out into the wild', { hint: 'Two days. You may meet animals', off: w.size && fit ? '' : w.size ? 'Nobody is fit enough' : 'An asteroid belt has no wild' }));
  if (hurt.length) {
    const serious = hurt.filter(p => p.serious && !p.healOn);
    if (game.medkit && hurt.some(p => !p.serious) && awake(game).some(p => p.skills.Medical >= 1)) list.push(choice('treat', 'Use the medical kit', { hint: 'Half an hour. Light wounds only' }));
    if (hurt.some(p => !p.serious || p.healOn)) list.push(choice('rest', 'Rest for three days', { hint: 'Light wounds heal' }));
    if (serious.length) {
      const bill = 1000 * serious.length;
      list.push(choice('hospital', 'Go to a hospital', { hint: `${money(bill)}. Takes 5D days`, off: !hasHospital(w) ? 'There is none on this world' : game.cash < bill ? `It costs ${money(bill)}` : '' }));
    }
  }
  list.push(choice('shop', 'Buy gear'));
  if (list[0].id !== 'travel') list.push(choice('travel', 'Travel to another world'));
  list.push(choice('work', 'Take ordinary work for a month', { hint: `${money(500)} each after living costs`, off: w.population && fit ? '' : 'There is none' }));
  return list;
}

const hasHospital = w => w.population >= 4 && w.tech >= 5 && 'ABCD'.includes(w.starport);

/* Doing it */

export function act(game, sector, id, dice, extra) {
  game.turn += 1;
  const w = worldOf(game, sector);
  const [name, index] = id.split('-');
  const actions = {
    patron: () => findPatron(game, sector, dice),
    accept: () => acceptJob(game, sector),
    decline: () => { game.offer = null; game.mode = 'world'; say(game, 'You turn it down.'); },
    rumor: () => findRumor(game, sector, dice),
    town: () => walkAbout(game, w, dice),
    hunt: () => goWild(game, w, dice),
    rest: () => rest(game),
    treat: () => { for (const p of living(game)) if (!p.serious) { p.now = p.stats.slice(0, 3); delete p.healOn; } say(game, 'The medical kit does its work.'); },
    hospital: () => hospital(game, dice),
    work: () => { pass(game, MONTH); if (!game.ship) game.cash += LIVING * living(game).length; game.cash += 500 * awake(game).length; say(game, 'A month of ordinary work. It keeps you fed.', 'money'); },
    job: () => nextScene(game, w, dice),
    scene: () => sceneChoice(game, w, dice, game.scene.choices[Number(index)]),
    giveup: () => endJob(game, false, 'You give up the job.'),
    talk: () => talk(game, w, dice),
    leave: () => { game.met = null; game.beast = null; game.mode = 'world'; say(game, 'You go your own way.'); },
    attack: () => beginFight(game, w, dice, { group: game.met }),
    stalk: () => { const { beast } = game; game.beast = null; beginFight(game, w, dice, { beast }); },
    travel: () => {},
    go: () => travel(game, sector, dice, extra),
    outrun: () => pirateChoice(game, dice, runChoice(game), 'You are away before they can close.', 'They stay on your tail and put a hole in you.'),
    shoot: () => pirateChoice(game, dice, shootChoice(game), 'They break off, trailing gas.', 'They shoot better than you do.'),
    surrender: () => { const loss = Math.floor(game.cash / 2); game.cash -= loss; game.mode = 'world'; say(game, `They take ${money(loss)} and let you go.`, 'bad'); },
  };
  actions[name]?.();
  settle(game);
  return game;
}

/** Ends the game when nobody is left, and takes the ship when the bank has waited too long. */
function settle(game) {
  if (!living(game).length && game.mode !== 'over') {
    game.mode = 'over';
    say(game, 'Nobody is left. The story ends here.', 'bad');
  }
}

/* Patrons and jobs */

const fill = (text, words) => text.replace(/\{(\w+)\}/g, (_, key) => words[key]);

function makeJob(game, sector, patron) {
  const here = worldOf(game, sector);
  const reach = sector.worlds.filter(o => o.hex !== game.hex && distance(o.hex, game.hex) <= 2 && o.zone !== 'red' && o.population > 0 && o.starport !== 'X');
  const kind = pick(JOBS.filter(j => !j.away || (reach.length && patron)));
  const goal = kind.away ? pick(reach) : here;
  const words = { ...Object.fromEntries(Object.entries(WORDS).map(([key, list]) => [key, pick(list)])), world: goal.name };
  const scenes = kind.places.map(place => pick(SCENES.filter(s => s.place === place)).id);
  if (scenes[0] === scenes[1]) scenes[1] = pick(SCENES.filter(s => s.place === kind.places[1] && s.id !== scenes[0])).id;
  const pay = patron ? pick([1000, 2000, 3000, 5000]) * (kind.away ? 2 : 1) : 0;
  return {
    patron, text: fill(kind.text, words), done: fill(kind.done, words), hex: goal.hex, scenes, ending: pick(ENDINGS).id, step: 0, pay: Math.max(0, pay + pay * Math.min(3, game.name) / 10),
    expenses: kind.away ? 8000 * living(game).length : 0, until: game.day + (kind.away ? 70 : 35),
  };
}

function acceptJob(game, sector) {
  game.job = game.offer;
  game.offer = null;
  game.mode = 'world';
  const { job } = game;
  const away = job.hex === game.hex ? '' : ` It will take you to ${sector.worlds.find(o => o.hex === job.hex).name}, and the patron gives you ${money(job.expenses)} for the trip.`;
  game.cash += job.expenses;
  say(game, `${job.patron ? 'You take the job.' : 'You decide to follow it up.'}${away}`);
}

function findPatron(game, sector, dice) {
  const w = worldOf(game, sector);
  pass(game, 7);
  if (dice.one() < 5) { say(game, 'A week of asking in bars, hiring halls and hotel lobbies. Nobody has work for you.'); return; }
  const p = meet.patron(dice, Math.sign(game.name) - (w.population >= 9 ? 1 : 0));
  if (p.rumor) { offerRumor(game, sector); return; }
  const type = p.type.toLowerCase();
  if (!p.hires) { say(game, `You meet ${a(type)}. ${p.reaction.text}. They do not trust you with the job.`); return; }
  const job = makeJob(game, sector, type);
  game.offer = job;
  game.mode = 'offer';
  say(game, `You meet ${a(type)}. ${p.reaction.text}. “${job.text} I will pay ${money(job.pay)} to each of you. You have until day ${job.until}.”`, 'patron');
}

function findRumor(game, sector, dice) {
  pass(game, 1);
  if (dice.two() + skillDm(game, ['Streetwise']) >= 8) offerRumor(game, sector);
  else say(game, 'You hear a great deal about the weather.');
}

function offerRumor(game, sector) {
  const job = makeJob(game, sector, '');
  Object.assign(job, { loot: pick([2000, 4000, 6000, 10000]), until: game.day + 60 });
  game.offer = job;
  game.mode = 'offer';
  say(game, `You hear a rumor. ${job.text} Nobody is paying for it, but there is said to be money in it for whoever does.`, 'patron');
}

function endJob(game, success, text) {
  const { job } = game;
  if (!job) return;
  say(game, text);
  if (success) {
    const crew = living(game).length;
    const total = Math.round((job.loot ?? job.pay * crew) * (job.half ? 0.5 : 1) * (job.extra ? 1.5 : 1));
    const late = game.day > job.until && job.patron;
    const paid = late ? Math.round(total / 2) : total;
    game.cash += paid;
    game.name += 1;
    say(game, `${late ? 'You are late, and get half. ' : ''}${job.patron ? 'You are paid' : 'It is worth'} ${money(paid)}.`, 'good');
  } else game.name -= 1;
  game.job = null;
  game.scene = null;
  game.mode = 'world';
}

function nextScene(game, w, dice) {
  const { job } = game;
  if (job.step >= job.scenes.length + 1) { endJob(game, true, job.done); return; }
  pass(game, 1);
  const scene = job.step < job.scenes.length ? SCENES.find(s => s.id === job.scenes[job.step]) : ENDINGS.find(s => s.id === job.ending);
  // Deep copies, since the game is saved as text.
  game.scene = structuredClone(scene);
  game.mode = 'scene';
  say(game, scene.text, 'scene');
}

function sceneChoice(game, w, dice, picked) {
  const odds = choiceOdds(game, picked);
  let outcome = picked.win;
  let threw = '';
  if (odds) {
    const roll = dice.two();
    const good = odds.stat ? roll <= odds.value : roll + odds.dm >= odds.target;
    outcome = good ? picked.win : picked.lose;
    threw = odds.stat ? `Threw ${roll}, needing ${odds.value} or less. ` : `Threw ${roll}${odds.dm ? (odds.dm > 0 ? ` + ${odds.dm}` : ` − ${-odds.dm}`) : ''}, needing ${odds.target}+. `;
  }
  say(game, `${picked.text}.`, 'you');
  say(game, threw + outcome.say);
  apply(game, w, dice, outcome);
}

function apply(game, w, dice, o) {
  const { job } = game;
  if (o.cost) { const paid = Math.min(o.cost, game.cash); game.cash -= paid; if (paid) say(game, `That costs ${money(paid)}.`, 'money'); }
  if (o.gain) { game.cash += o.gain; say(game, `You are ${money(o.gain)} richer.`, 'money'); }
  if (o.half) job.half = true;
  if (o.extra) job.extra = true;
  if (o.hurt) hurtSomeone(game, dice, o.hurt);
  if (o.days) pass(game, o.days);
  if (o.sold) {
    const bribe = 2 * (job.loot ?? job.pay * living(game).length);
    game.cash += bribe;
    game.name -= 2;
    endJob(game, false, `They pay you ${money(bribe)} to have failed.`);
    return;
  }
  if (o.fail) { endJob(game, false, 'The job is over.'); if (o.honest) game.name += 2; return; }
  if (o.next) job.step += 1;
  if (o.law) lawTrouble(game, w, dice);
  if (o.fight && awake(game).length) { 
    const beast = o.fight === 'animal' && findBeast(w, dice, ['Carnivore', 'Omnivore']);
    if (beast) say(game, beastText(beast));
    beginFight(game, w, dice, beast ? { beast } : { type: o.fight, surprise: o.surprise });
    return;
  }
  if (o.stay) return;
  game.scene = null;
  game.mode = 'world';
  if (!awake(game).length) say(game, 'Nobody is fit to go on just now.', 'bad');
  else if (job.step > job.scenes.length) endJob(game, true, job.done);
}

function hurtSomeone(game, dice, count) {
  const victims = awake(game);
  if (!victims.length) return;
  const p = victims[Math.floor(Math.random() * victims.length)];
  const fighter = combat.personFighter(p);
  let points = dice.sum(count);
  say(game, `${p.name} takes ${points} points.`, 'bad');
  while (points-- > 0 && fighter.now.some(n => n > 0)) fighter.now[fighter.now.indexOf(Math.max(...fighter.now))] -= 1;
  if (fighter.now.every(n => n === 0)) fighter.state = 'dead';
  recover(game, p, fighter);
}

function recover(game, p, fighter) {
  const after = combat.afterFight({ ...fighter, start: p.now });
  if (fighter.state === 'dead') { p.dead = true; p.now = [0, 0, 0]; if (!fighter.told) say(game, `${p.name} is dead.`, 'bad'); return; }
  p.now = after.now;
  if (after.serious) { p.serious = true; delete p.healOn; say(game, `${p.name} is badly hurt and needs a hospital.`, 'bad'); }
}

/* On a world */

/** What a law level forbids, Book 3 page 11. */
export function forbidden(weapon, law) {
  const from = { 'Body Pistol': 1, 'Laser Carbine': 2, 'Laser Rifle': 2, 'Automatic Rifle': 3, Submachinegun: 4, 'Automatic Pistol': 5, Revolver: 5, Carbine: 6, Rifle: 6, Shotgun: 7,
    Cutlass: 8, Sword: 8, Broadsword: 8, Foil: 8, Halberd: 8, Pike: 8, Spear: 8 }[weapon] ?? 9;
  return law >= from;
}

function lawTrouble(game, w, dice) {
  const check = meet.lawCheck(dice, w.law, Math.max(0, skillDm(game, ['Admin'])));
  if (check.safe) { say(game, `Threw ${check.roll} against law level ${w.law}. The officers let you go.`); return; }
  const fine = 200 * Math.max(1, w.law);
  const paid = Math.min(fine, game.cash);
  game.cash -= paid;
  say(game, `Threw ${check.roll} against law level ${w.law}. They fine you ${money(fine)}${paid < fine ? ', and hold you a week when you cannot pay' : ''}.`, 'bad');
  if (paid < fine) pass(game, 7);
}

function walkAbout(game, w, dice) {
  pass(game, 1);
  const carried = living(game).flatMap(p => p.weapons).filter(x => forbidden(x, w.law));
  if (w.population && carried.length && !meet.lawCheck(dice, w.law).safe) {
    say(game, `An officer notices ${a(carried[0].toLowerCase())}, which is forbidden here.`);
    lawTrouble(game, w, dice);
    return;
  }
  if (!w.population || dice.one() < 5) { say(game, w.population ? 'A quiet day.' : 'There is nobody here but you.'); return; }
  const group = meet.randomPersons(dice, -(w.population >= 9 ? 1 : 0));
  if (!group.count) { say(game, 'Somebody watches you from across the street, and is gone when you look again.'); return; }
  group.count = Math.min(group.count, 12);
  game.met = group;
  say(game, `You meet ${group.count} ${group.type.toLowerCase()}${group.weapons ? `, with ${group.weapons.toLowerCase()}` : ''}. They seem ${group.reaction.text.split('.')[0].toLowerCase()}.`, 'scene');
  if (group.reaction.total === 2 && awake(game).length) { say(game, 'They attack at once.', 'bad'); beginFight(game, w, dice, { group }); return; }
  game.mode = 'met';
}

function talk(game, w, dice) {
  const group = game.met;
  const total = group.reaction.total + Math.max(0, skillDm(game, ['Streetwise', 'Admin', 'Leader']));
  const attackOn = { 3: 5, 4: 8, 5: 10 }[group.reaction.total];
  game.mode = 'world';
  if (attackOn && total < 8 && awake(game).length && dice.two() >= attackOn) { say(game, 'Talking makes it worse. They come at you.', 'bad'); beginFight(game, w, dice, { group }); return; }
  game.met = null;
  if (total >= 10) { game.name += 1; const gift = dice.one() * 50; game.cash += gift; say(game, `You get on well. They stand you a meal and pay a small debt of theirs in your favor, ${money(gift)}.`, 'good'); }
  else say(game, total >= 7 ? `They talk for a while. ${meet.makeRumor()}` : 'They have nothing to say to you.');
}

function goWild(game, w, dice) {
  pass(game, 2);
  if (dice.one() < 5) { say(game, 'Two days in open country. You see tracks, and nothing that made them.'); return; }
  const beast = findBeast(w, dice);
  say(game, `On the second day you are not alone. ${beastText(beast)}`, 'scene');
  // Herbivores think of fleeing first, all others of attacking.
  const wants = { attack: attacks(beast, awake(game).length, dice), flee: dice.two() >= (beast.flee.value || 9) };
  const does = (beast.kind === 'Herbivore' ? ['flee', 'attack'] : ['attack', 'flee']).find(what => wants[what]);
  if (does === 'attack') { say(game, 'It means to attack.', 'bad'); beginFight(game, w, dice, { beast }); return; }
  if (does === 'flee') { say(game, 'It is gone before you can raise a gun.'); return; }
  game.beast = beast;
  game.mode = 'beast';
}

function findBeast(w, dice, kinds = ['Carnivore', 'Omnivore', 'Scavenger', 'Herbivore', 'Herbivore']) {
  const beast = meet.makeAnimal(dice, pick(kinds), pick(Object.keys(WILD)), w);
  beast.count = Math.min(beast.count, 10);
  return beast;
}
const beastText = b => `${b.count} ${meet.animalName(b)}, ${b.weight.toLocaleString('en-US')} kg, in ${b.terrain.toLowerCase()} country.`;
const WILD = Object.fromEntries(['Clear', 'Prairie', 'Rough', 'Broken', 'Mountain', 'Forest', 'Jungle', 'Desert', 'Swamp'].map(name =>
  [name, Number(getChart('terrain-dms').rows.find(r => r[0].split(', ').includes(name))[1].replace('−', '-').replace('–', '0'))]));

/** Animals marked A0 attack for their own reasons: chasers when they are more, ambushers when they have surprise. */
function attacks(beast, ourCount, dice) {
  if (beast.attack.value) return dice.two() >= beast.attack.value;
  if (beast.attack.when === 'if more') return beast.count > ourCount;
  return beast.attack.when === 'if surprise' && dice.one() - dice.one() >= 3;
}

function rest(game) {
  pass(game, 3);
  for (const p of living(game)) if (!p.serious) p.now = p.stats.slice(0, 3);
  say(game, 'Three days of rest.');
}

function hospital(game, dice) {
  for (const p of living(game).filter(o => o.serious && !o.healOn)) {
    const days = dice.sum(5);
    game.cash -= 1000;
    p.healOn = game.day + days;
    say(game, `${p.name} will be in the hospital for ${days} days.`);
  }
  const last = Math.max(...living(game).map(p => p.healOn ?? 0));
  pass(game, last - game.day);
}

/* Fights */

function beginFight(game, w, dice, { group, type, beast, surprise }) {
  if (!awake(game).length) { game.met = null; game.scene = null; game.mode = 'world'; return; }
  const us = awake(game).map(p => combat.personFighter(p));
  let them;
  let title;
  let terrainDm = -4; // a town
  let theirDm = 0;
  if (beast) {
    title = `${beast.count} ${meet.animalName(beast)}`;
    them = Array.from({ length: beast.count }, (_, i) => combat.animalFighter(beast, beast.count === 1 ? `the ${beast.type.toLowerCase()}` : `${beast.type.toLowerCase()} ${i + 1}`));
    terrainDm = WILD[beast.terrain];
    theirDm = beast.type === 'Pouncer' ? 1 : 0;
  } else {
    const chart = getChart('random-persons').rows.find(r => r[1] === (group?.type ?? type));
    const made = group ?? { type, count: meet.throwText(chart[2], dice), weapons: chart[4] === '–' ? '' : chart[4], armor: chart[5] === '–' ? '' : chart[5], stats: [dice.two(), dice.two(), dice.two()] };
    // Jobs are meant to be survivable, so nobody sends more than one and a half times your number.
    const count = group ? made.count : Math.max(1, Math.min(made.count, Math.ceil(us.length * 1.5)));
    title = `${count} ${made.type.toLowerCase()}`;
    const weapons = weaponList(made.weapons);
    const one = made.type.replace(/s$/, '').toLowerCase();
    them = Array.from({ length: count }, (_, i) => combat.personFighter({ name: count === 1 ? `the ${one}` : `${one} ${i + 1}`, stats: made.stats, npc: true,
      weapons: weapons.length > 1 && !made.weapons.startsWith('Rifles') ? [weapons[i % weapons.length]] : weapons, armor: made.armor }));
    if (made.extra) them[0].weapons.unshift(made.extra === 'Auto rifle' ? 'Automatic Rifle' : made.extra === 'Laser rifle' ? 'Laser Rifle' : made.extra);
    if (/troops|Soldiers|Marines|Police/.test(made.type)) theirDm = 1;
  }
  const ourDm = (skillDm(game, ['Leader']) >= 1 ? 1 : 0) + (skillDm(game, ['Tactics']) >= 1 ? 1 : 0);
  game.fight = { ...combat.startFight(dice, { us, them, terrainDm, surpriseDms: [ourDm, theirDm] }), title, animal: Boolean(beast), weight: beast?.weight ?? 0 };
  if (surprise) game.fight.surprise = 'us';
  game.met = null;
  game.mode = 'fight';
  say(game, `A fight at ${combat.rangeName(game.fight.bands).toLowerCase()} range.${{ us: ' You have surprise.', them: ' They have surprise.' }[game.fight.surprise] ?? ''}`, 'scene');
}

/** Turns “Swords and pistols” into weapon names. */
function weaponList(text) {
  return text.split(' and ').map(word => {
    const name = word.trim().toLowerCase().replace(/^automatic pistols$|^pistols$/, 'automatic pistol').replace(/cutlasses$/, 'cutlass').replace(/([^s])s$/, '$1');
    return combat.WEAPONS.find(w => w.toLowerCase() === name);
  }).filter(Boolean);
}

export function fightOn(game, sector, dice, order) {
  const { fight } = game;
  if (fight.over) return;
  game.turn += 1;
  combat.fightRound(fight, dice, { order });
  if (!fight.over) return;
  const w = worldOf(game, sector);
  const losing = fight.over === 'lost';
  const leftBehind = losing || fight.over === 'escaped';
  for (const f of fight.us) {
    const p = game.party.find(o => o.id === f.id);
    f.told = f.state === 'dead'; // the fight's own log has said so
    // Animals finish the fallen, and people mostly rob them.
    if (f.state === 'out' && leftBehind && dice.two() < (fight.animal ? 7 : 4)) f.state = 'dead';
    recover(game, p, f);
  }
  const down = fight.them.filter(f => f.state !== 'up').length;
  if (fight.over === 'won' || fight.over === 'fled') {
    say(game, fight.over === 'fled' ? 'You win. They run for it.' : 'You win.', 'good');
    if (!fight.animal && down) {
      const loot = dice.sum(down) * 10;
      game.cash += loot;
      say(game, `The fallen had ${money(loot)} on them.`, 'money');
    }
    if (fight.animal && down && w.population) {
      const meat = Math.ceil(fight.weight * down * dice.one() * 0.05);
      game.cash += meat;
      say(game, `Meat and hides bring ${money(meat)}.`, 'money');
    }
  } else if (losing) {
    if (living(game).length && fight.animal) say(game, 'You wake up, much later.', 'bad');
    else if (living(game).length) {
      const loss = Math.floor(game.cash / 2);
      game.cash -= loss;
      say(game, `You wake with your pockets empty. They took ${money(loss)}.`, 'bad');
    }
  } else say(game, 'You get away.');
  const inJob = Boolean(game.scene);
  game.fight = null;
  game.scene = null;
  game.mode = 'world';
  if (inJob && game.job) {
    if (losing) endJob(game, false, 'The job is lost.');
    else if (fight.over === 'escaped') { game.job.step = Math.max(0, game.job.step - 1); say(game, 'You will have to try another way.'); }
    else if (game.job.step > game.job.scenes.length) endJob(game, true, game.job.done);
  }
  if (living(game).length && !awake(game).length) { pass(game, 1); say(game, `Someone finds you and brings you to ${w.name} starport.`); }
  settle(game);
}

/* Shopping */

/** What this world sells: weapons and armor of its tech level that the law allows. */
export function shopStock(w) {
  const techOf = name => Number(getChart('weapon-tech').rows.find(r => r[0].split(', ').includes(name))?.[1] ?? 0);
  return {
    weapons: combat.WEAPONS.filter(name => name !== 'Bayonet' && techOf(name) <= w.tech && !forbidden(name, w.law)).map(name => ({ name, price: weaponPrice(name) + (name.startsWith('Laser') ? (name === 'Laser Rifle' ? 1500 : 1000) : 0) })),
    armor: getChart('armor').rows.filter(r => Number(r[1]) <= w.tech && !['Combat Armor', 'Battle Dress'].includes(r[0])).map(r => ({ name: r[0], price: armorPrice(r[0]) })),
    medkit: w.tech >= 7 ? 1000 : 0,
  };
}

export function buy(game, w, personId, name) {
  game.turn += 1;
  const stock = shopStock(w);
  const p = game.party.find(o => o.id === personId);
  const weapon = stock.weapons.find(i => i.name === name);
  const armor = stock.armor.find(i => i.name === name);
  const price = (weapon ?? armor)?.price ?? (name === 'medkit' ? stock.medkit : 0);
  if (!price || price > game.cash) return false;
  if (weapon && !p.weapons.includes(name)) p.weapons.push(name);
  else if (armor) p.armor = name;
  else if (name === 'medkit') game.medkit = true;
  else return false;
  game.cash -= price;
  say(game, name === 'medkit' ? `You buy a medical kit for ${money(price)}.` : `${p.name} buys ${name.toLowerCase()} for ${money(price)}.`, 'money');
  return true;
}

export const dropWeapon = (game, personId, name) => {
  const p = game.party.find(o => o.id === personId);
  p.weapons = p.weapons.filter(x => x !== name);
};

/* Travel */

const fuelPrice = w => ({ A: 500, B: 500, C: 100, D: 100 }[w.starport] ?? 0);

/** Every world in reach with what the trip would cost. */
export function destinations(game, sector) {
  const from = worldOf(game, sector);
  const report = game.ship && inspect(game.ship);
  const reach = game.ship ? report.jump : 2;
  return sector.worlds.filter(o => o.hex !== game.hex).map(w => ({ w, parsecs: distance(w.hex, game.hex) })).filter(d => d.parsecs <= reach)
    .sort((x, y) => x.parsecs - y.parsecs || x.w.name.localeCompare(y.w.name))
    .map(({ w, parsecs }) => {
      const crew = living(game).length;
      if (!game.ship) {
        const closed = from.starport === 'X' ? 'No ships call at this world' : w.starport === 'X' || w.zone === 'red' ? 'No ship will take you there' : '';
        return { w, parsecs, closed, ways: [['middle', 'Middle passage', 8000 * crew], ['low', 'Low berths. Throw 5+ to live', 1000 * crew], ['working', 'Work your passage', 0]] };
      }
      const tons = 10 * report.power / 2 + Math.ceil(0.1 * game.ship.tons * parsecs);
      // Without a port that sells fuel, skim it. Where there is none to skim, a passing ship sells some dearly.
      const canSkim = from.gasGiant || from.hydrographics > 0;
      const price = fuelPrice(from) || (canSkim ? 0 : 1000);
      const cost = tons * price + 2000 * game.ship.staterooms;
      return { w, parsecs, closed: '', ways: [['ship', fuelPrice(from) ? 'Fuel up and jump' : canSkim ? 'Skim fuel, then jump' : 'Buy fuel from a passing ship, then jump', cost]] };
    });
}

/** Throws a formula from the cargo or passenger chart, never below 0. */
const throwFormula = (text, dice) => {
  if (text === '–') return 0;
  const [first, sign, second] = text.split(/([−+])/);
  const value = part => (part.endsWith('D') ? dice.sum(parseInt(part, 10)) : Number(part));
  return Math.max(0, value(first) + (sign ? (sign === '+' ? 1 : -1) * value(second) : 0));
};

/** Loads what the ship can carry to a world, Book 2 page 11, and gives the money it brings. */
function loadUp(game, from, to, report, dice) {
  const techDm = from.tech - to.tech;
  const lots = [];
  const cargoDm = (to.population <= 4 ? -4 : to.population >= 8 ? 1 : 0) + techDm;
  const [, major, minor, incidental] = rowFor('cargo', Math.min(10, from.population));
  for (const [formula, size, open] of [[major, 10, !to.zone], [minor, 5, to.zone !== 'red'], [incidental, 1, to.zone !== 'red']]) {
    if (!open || formula === '–') continue;
    const count = Math.max(0, throwFormula(formula, dice) + cargoDm);
    for (let i = 0; i < count; i++) lots.push(dice.one() * size);
  }
  let room = Math.floor(report.cargo);
  let tons = 0;
  for (const lot of lots.sort((x, y) => y - x)) if (lot <= room) { room -= lot; tons += lot; }

  const peopleDm = (to.population <= 4 ? -3 : to.population >= 8 ? 3 : 0) + (to.zone === 'red' ? -12 : to.zone === 'amber' ? -6 : 0) + techDm;
  const [, high, middle, low] = rowFor('passengers', Math.min(10, from.population));
  const hiredCount = hiredCrew(game, report).length;
  let cabins = Math.max(0, game.ship.staterooms - living(game).length - hiredCount);
  const wanting = formula => (formula === '–' ? 0 : Math.max(0, throwFormula(formula, dice) + peopleDm));
  const highs = Math.min(cabins, wanting(high), living(game).some(p => p.skills.Steward !== undefined) || report.crew.some(c => c[0] === 'Steward') ? 99 : 0);
  cabins -= highs;
  const middles = to.zone === 'red' ? 0 : Math.min(cabins, wanting(middle));
  const lows = to.zone === 'red' ? 0 : Math.min(game.ship.lowBerths, wanting(low));
  return { tons, highs, middles, lows, income: tons * 1000 + highs * 10000 + middles * 8000 + lows * 1000 };
}

function travel(game, sector, dice, { hex, way }) {
  const from = worldOf(game, sector);
  const trip = destinations(game, sector).find(d => d.w.hex === hex);
  const [kind, , cost] = trip.ways.find(x => x[0] === way);
  const report = game.ship && inspect(game.ship);
  const load = game.ship ? loadUp(game, from, trip.w, report, dice) : null;
  const short = cost > game.cash + (load?.income ?? 0);
  if (short && !game.ship) { say(game, 'You cannot pay for the trip.', 'bad'); return; }
  if (load) {
    game.cash = Math.max(0, game.cash + load.income - cost);
    say(game, `You load ${load.tons} tons of freight and ${load.highs + load.middles + load.lows} passengers for ${money(load.income)}. Fuel and supplies cost ${money(cost)}.`, 'money');
    if (short) { game.missed += 1; say(game, 'You leave without paying the whole bill. That counts as a missed payment.', 'bad'); }
  } else if (cost) { game.cash -= cost; say(game, `You pay ${money(cost)} for the trip.`, 'money'); }
  if (kind === 'working' && dice.two() + Math.max(...['Steward', 'Engineering', 'Medical', 'Pilot', 'Navigation', 'Gunnery', 'Mechanical'].map(s => skillDm(game, [s]))) < 7) {
    pass(game, 7);
    say(game, 'You spend a week on the docks. No captain needs you.');
    return;
  }
  pass(game, 7);
  game.hex = hex;
  say(game, `A week in jump. You come out at ${trip.w.name}, ${profile(trip.w)}${classes(trip.w).length ? `. ${classes(trip.w).join(', ')}` : ''}.`, 'scene');
  if (kind === 'low') {
    const medic = awake(game).some(p => p.skills.Medical >= 2) ? 1 : 0;
    for (const p of living(game)) {
      if (dice.two() + medic + (p.stats[2] <= 6 ? -1 : 0) < 5) { p.dead = true; say(game, `${p.name} does not wake from the low berth.`, 'bad'); }
    }
  }
  if (!game.ship) return;
  if (game.missed && dice.two() + game.missed >= 12) {
    say(game, `Agents of the bank are waiting on the ramp. They take ${game.ship.name}.`, 'bad');
    game.ship = null;
    game.missed = 0;
    return;
  }
  const met = meet.shipEncounter(dice, trip.w);
  if (!met.ship) return;
  say(game, `On the way in you meet ${a(met.ship.replace(/ \(.\)$/, '').toLowerCase())}${met.pirate ? '. It does not answer, and it is closing.' : ', which wishes you a safe landing.'}`);
  if (met.pirate) game.mode = 'pirates';
}

/* Trouble in space is settled in one throw. The full rules are in the library under Space Combat. */
const armed = game => game.ship.turrets.some(t => t?.weapons.some(Boolean));
const runChoice = game => ({ skills: ['Pilot'], target: 9 - Math.min(3, inspect(game.ship).gs - 1) });
const shootChoice = game => ({ skills: ['Gunnery'], target: 9 - Math.min(3, game.ship.turrets.flatMap(t => t?.weapons.filter(Boolean) ?? []).length - 1) });

function pirateChoice(game, dice, what, good, bad) {
  const odds = choiceOdds(game, what);
  const roll = dice.two();
  const won = roll + odds.dm >= odds.target;
  say(game, `Threw ${roll}, DM ${odds.dm}, needing ${odds.target}+. ${won ? good : bad}`, won ? 'good' : 'bad');
  game.mode = 'world';
  if (won) return;
  const repair = Math.min(game.cash, dice.two() * 5000);
  game.cash -= repair;
  say(game, `They take what they want and leave. Repairs cost ${money(repair)}.`, 'bad');
  hurtSomeone(game, dice, 2);
}

export const upp = p => p.now.map(digit).join('');
