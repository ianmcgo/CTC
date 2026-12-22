// The solo game's pages. gm.js decides what happens, and this shows it.
import { escape } from './markup.js';
import { makeDice } from './dice.js';
import * as gm from './gm.js';
import { bestAttack, rangeName, up } from './combat.js';
import { makeTeam, TEAMS } from './recruit.js';
import { credits, skillText, upp } from './career.js';
import { makeSubsector, profile } from './worldgen.js';
import { inspect, STANDARD_SHIPS } from './shipyard.js';
import * as store from './store.js';
import { button, confirmThen, facts, go, newestFirst, plural, select } from './ui.js';

const dice = makeDice();

export function soloPage(view) {
  const { game } = store.read();
  if (!game) return startPage();
  if (game.mode === 'fight') return fightPage(game);
  if (game.mode === 'world' && view === 'shop') return shopPage(game);
  if (game.mode === 'world' && view === 'travel') return travelPage(game);
  return gamePage(game);
}

const save = (game, view = '') => {
  store.change(d => { d.game = game; });
  go(view ? `solo/${view}` : 'solo');
  scrollTo(0, 0);
};

/* Starting */

function startPage() {
  const data = store.read();
  const teams = newestFirst(data.teams).filter(t => t.members.length);
  const people = newestFirst(data.people).filter(c => !data.teams[c.team]);
  const FREE_TRADER = STANDARD_SHIPS.findIndex(s => s.type.startsWith('Free Trader'));
  return {
    title: 'Solo game',
    html: `<h1 class="rule">Solo Game</h1>
      <p class="hint">The app is the referee. It throws the dice and shows them, and everything works offline. Your saved characters are copied, so nothing that happens here changes them unless you ask.</p>
      <div class="settings">
        ${select('who', 'Who plays', [...teams.map(t => [`team-${t.id}`, t.title]), ...people.map(c => [`one-${c.id}`, `${c.name}, alone`]), ...TEAMS.map(t => [`new-${t.id}`, `New: ${t.title.toLowerCase()}`])])}
        ${select('map', 'Where', [...newestFirst(data.subsectors).filter(s => harbors(s).length).map(s => [s.id, s.title]), ['', 'A new subsector']])}
        ${select('ship', 'Ship', [['', 'None. Buy passage'], ['loan', 'A free trader, on a bank loan'], ...newestFirst(data.ships).filter(s => !inspect(s).problems.length).flatMap(s => [[`own-${s.id}`, `${s.name}, paid for`], [`owe-${s.id}`, `${s.name}, on a bank loan`]])])}
      </div>
      <p class="hint">A ship on a loan is hard to pay for, as it is in the book. Passengers and freight are loaded for you on each trip.</p>
      <p class="buttons">${button('start', 'Start')}</p>
      <section><h2>What the app decides for itself</h2><p>Fights, wounds, encounters, reactions, law, fares, freight, wages and loans follow the books. These parts are the app’s own:</p>
        <ul><li>The jobs, the scenes in them, and the throws they ask for. Without the skill a throw is at DM −2.</li>
        <li>In a fight each side moves as one group. Ammunition is not counted, and pursuers give up on 8+ each round you run.</li>
        <li>Pirates are settled in one throw instead of the full space combat rules.</li></ul></section>`,
    actions: {
      start() {
        const value = id => document.querySelector(`#${id}`).value;
        const [kind, ...rest] = value('who').split('-');
        const whoId = rest.join('-');
        let characters;
        if (kind === 'one') characters = [data.people[whoId]];
        else {
          const id = kind === 'team' ? whoId : store.saveTeam(makeTeam(whoId));
          const now = store.read();
          characters = now.teams[id].members.map(m => now.people[m.id]);
        }
        let sectorId = value('map');
        if (!sectorId) {
          let sector;
          do sector = makeSubsector(dice); while (!harbors(sector).length);
          sectorId = store.add('subsectors', sector);
        }
        const sector = store.read().subsectors[sectorId];
        const [how, ...shipRest] = value('ship').split('-');
        const ship = how === 'loan' ? { ...STANDARD_SHIPS[FREE_TRADER], name: 'Beggar’s Luck' } : how ? data.ships[shipRest.join('-')] : null;
        save(gm.newGame({ characters, sector, sectorId, hex: harbors(sector)[0].hex, ship, financed: how === 'loan' || how === 'owe' }));
      },
    },
  };
}

/** Good places to start: a decent port, people, and law that is not too harsh. Best first. */
const harbors = sector => sector.worlds.filter(w => 'ABC'.includes(w.starport) && w.population >= 4 && w.zone !== 'red' && w.law < 9)
  .sort((a, b) => a.starport.localeCompare(b.starport) || a.law - b.law);

/* The game */

const sign = n => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0');
function oddsText(c) {
  const { odds } = c;
  if (!odds) return c.hint;
  if (odds.stat) return `${odds.stat} ${odds.value} or less on 2D (${odds.percent}%)`;
  return `${c.skills.length ? `${c.skills.join(' or ')}. ` : ''}${odds.target}+${odds.dm ? `, DM ${sign(odds.dm)}` : ''} (${odds.percent}%)`;
}

const storyLines = entries => entries.map(l => `<p class="${l.kind ?? ''}">${escape(l.text)}</p>`).join('');

const header = (game, w) => `<h1 class="rule">${escape(w.name)}</h1>
  <p class="status"><strong>Day ${game.day}</strong> <span>${gm.money(game.cash)}</span> <a href="#/world/${game.sectorId}/${game.hex}">${profile(w)}</a> <a href="#/subsector/${game.sectorId}">Map</a></p>`;

function condition(p) {
  if (p.dead) return 'dead';
  if (p.healOn) return 'in hospital';
  if (p.serious) return 'badly hurt';
  return p.now.some((n, i) => n < p.stats[i]) ? 'wounded' : '';
}

const partyList = game => `<ul class="party">${game.party.map(p => `<li><strong class="${p.dead ? 'down' : ''}">${escape(p.name)}</strong> <span class="upp">${p.dead ? '' : gm.upp(p)}</span>
  <span class="excerpt">${[condition(p), p.weapons.map(x => x.toLowerCase()).join(', '), p.armor && p.armor.toLowerCase(), skillText(p)].filter(Boolean).map(escape).join('. ')}</span></li>`).join('')}</ul>`;

function gamePage(game) {
  const w = gm.worldOf(game, game.sector);
  const latest = game.log.filter(l => l.turn === game.turn);
  const { job } = game;
  const list = gm.choices(game, game.sector);
  const over = game.mode === 'over';
  return {
    title: 'Solo game',
    html: `${header(game, w)}
      <div class="story" aria-live="polite">${storyLines(latest)}</div>
      ${over ? '' : `<ul class="results">${list.map(c => `<li><button type="button" class="row" data-do="choose" data-id="${c.id}" ${c.off ? 'disabled' : ''}><strong>${escape(c.text)}</strong>
        ${oddsText(c) ? `<span class="excerpt">${escape(oddsText(c))}</span>` : ''}</button></li>`).join('')}</ul>`}
      ${job && !over ? `<section><h2>The job</h2><p>${escape(job.text)}</p>${facts([['Pays', job.patron ? `${gm.money(job.pay)} each` : `about ${gm.money(job.loot)}`], ['Before', `day ${job.until}`], ['Done', `${Math.min(job.step, 3)} of 3 parts`]])}</section>` : ''}
      <section><h2>The party</h2>${partyList(game)}</section>
      ${game.ship ? shipSection(game) : ''}
      <details class="contents past"><summary>The story so far</summary>${storyDays(game)}</details>
      <p class="buttons end">${button('keep', 'End, and update my characters', 'plain')}${button('end', 'End this game', 'plain')}</p>`,
    actions: {
      choose(target) {
        const { id } = target.dataset;
        if (id === 'shop' || id === 'travel') { go(`solo/${id}`); return; }
        save(gm.act(game, game.sector, id, dice));
      },
      end: target => confirmThen(target, 'Tap again to end it', () => { store.change(d => { d.game = null; }); go('play'); }),
      keep: target => confirmThen(target, 'Tap again to change them', () => { keepResults(game); go('people'); }),
    },
  };
}

function storyDays(game) {
  let day = 0;
  return game.log.map(l => {
    const mark = l.day === day ? '' : `<h3>Day ${l.day}</h3>`;
    day = l.day;
    return `${mark}<p class="${l.kind ?? ''}">${escape(l.text)}</p>`;
  }).join('');
}

function shipSection(game) {
  const r = inspect(game.ship);
  const hired = gm.hiredCrew(game, r);
  return `<section><h2>${escape(game.ship.name)}</h2>${facts([['Type', game.ship.type || `${game.ship.tons} tons`], ['Jump', r.jump],
    ['Hired crew', hired.length ? `${hired.map(h => h.post.toLowerCase()).join(', ')}, ${gm.money(hired.reduce((s, h) => s + h.pay, 0))} a month` : 'none'],
    game.ship.financed && ['Bank', `${gm.money(r.payment * 1e6)} a month${game.missed ? `, ${game.missed} missed` : ''}`]])}</section>`;
}

/** Writes the game's end back to the saved characters: shares of the money, gear, and who died. */
function keepResults(game) {
  const alive = gm.living(game);
  store.change(d => {
    for (const p of game.party) {
      const c = d.people[p.id];
      if (!c) continue;
      if (p.dead) {
        c.notes = `${c.notes ? `${c.notes}\n` : ''}Killed in a solo game before day ${game.day}.`;
        c.cash = 0;
      } else {
        c.cash = Math.floor(game.cash / alive.length);
        for (const item of [...p.weapons, p.armor].filter(Boolean)) if (!c.items.includes(item)) c.items.push(item);
      }
    }
    d.game = null;
  });
}

/* Fights */

const ORDERS = [
  ['stand', 'Stand and fight', 'Attack from here'],
  ['close', 'Move closer', 'One band nearer, and attack'],
  ['run', 'Run at them', 'Two bands nearer, no attack'],
  ['open', 'Fall back', 'One band further, and attack'],
  ['evade', 'Take cover and dodge', 'No attack. They are at −1 to −4'],
  ['flee', 'Run away', 'They give up on 8+. The fallen stay behind'],
];

function fightPage(game) {
  const w = gm.worldOf(game, game.sector);
  const { fight } = game;
  const [enemy] = up(fight.them);
  const [friend] = up(fight.us);
  const plan = (f, target) => {
    if (f.state !== 'up') return { dead: 'dead', out: 'down' }[f.state];
    const best = target && bestAttack(f, target, fight.bands);
    if (!best) return 'cannot reach';
    return `${(best.weapon.kind ?? best.weapon).toLowerCase()}, hits on ${Math.max(2, 8 - best.dm)}+`;
  };
  const line = (f, target) => `<li><strong class="${f.state === 'up' ? '' : 'down'}">${escape(f.name[0].toUpperCase() + f.name.slice(1))}</strong>
    <span class="upp">${f.animal ? `${Math.max(0, f.hits[0] + f.hits[1] - f.taken)} hits` : upp({ stats: f.now })}</span><span class="excerpt">${plan(f, target)}</span></li>`;
  const recent = fight.log.filter(l => l.round === fight.round);
  return {
    title: 'Fight',
    html: `<h1 class="rule">${escape(fight.title[0].toUpperCase() + fight.title.slice(1))}</h1>
      <p class="status"><strong>${rangeName(fight.bands)} range</strong> <span>${fight.bands > 0 ? `about ${fight.bands * 25} m` : fight.bands ? 'hand to hand' : 'within 5 m'}</span> <span>Round ${fight.round + 1}</span> <span>${escape(w.name)}</span></p>
      <div class="story" aria-live="polite">${storyLines(fight.round ? recent : game.log.filter(l => l.turn === game.turn))}${fight.surprise === 'them' ? '<p>They get a round before you can act.</p>' : ''}</div>
      <ul class="results">${ORDERS.map(([id, text, hint]) => `<li><button type="button" class="row" data-do="order" data-id="${id}"><strong>${text}</strong><span class="excerpt">${hint}</span></button></li>`).join('')}</ul>
      <div class="sides"><section><h2>Your side</h2><ul class="party">${fight.us.map(f => line(f, enemy)).join('')}</ul></section>
        <section><h2>Their side</h2><ul class="party">${fight.them.map(f => line(f, friend)).join('')}</ul></section></div>
      <p><a href="#/rules/combat">Combat rules</a></p>`,
    actions: {
      order(target) {
        const last = fight.round;
        gm.fightOn(game, game.sector, dice, target.dataset.id);
        // The last round's blows go into the story, so they can be read after the fight closes.
        if (!game.fight) {
          const blows = fight.log.filter(l => l.round > last).map(l => ({ day: game.day, turn: game.turn, text: l.text, kind: '' }));
          const at = game.log.findIndex(l => l.turn === game.turn);
          game.log.splice(at < 0 ? game.log.length : at, 0, ...blows);
        }
        save(game);
      },
    },
  };
}

/* Shop and travel */

const back = '<p class="buttons end"><a class="button plain" href="#/solo">Back to the game</a></p>';

function shopPage(game) {
  const w = gm.worldOf(game, game.sector);
  const stock = gm.shopStock(w);
  const buyers = gm.living(game);
  const item = i => `<li><button type="button" class="row" data-do="buy" data-name="${i.name}" ${i.price > game.cash ? 'disabled' : ''}><strong>${i.name}</strong><span class="where">${credits(i.price)}</span></button></li>`;
  return {
    title: 'Buy gear',
    html: `${header(game, w)}
      <p class="hint">Tech level ${w.tech}, law level ${w.law}. Only what is made and allowed here is for sale.</p>
      <div class="story" aria-live="polite">${storyLines(game.log.filter(l => l.turn === game.turn && l.kind === 'money').slice(-1))}</div>
      ${select('buyer', 'Buy for', buyers.map(p => [p.id, `${p.name}. ${[...p.weapons, p.armor].filter(Boolean).join(', ')}`]), sessionStorage.getItem('buyer') ?? '')}
      ${stock.medkit && !game.medkit ? `<section><h2>For everyone</h2><ul class="results"><li><button type="button" class="row" data-do="buy" data-name="medkit" ${stock.medkit > game.cash ? 'disabled' : ''}><strong>Medical kit</strong><span class="where">${credits(stock.medkit)}</span><span class="excerpt">With medical-1, light wounds heal in half an hour</span></button></li></ul></section>` : ''}
      <section><h2>Armor</h2>${stock.armor.length ? `<ul class="results">${stock.armor.map(item).join('')}</ul>` : '<p>None is made here.</p>'}</section>
      <section><h2>Weapons</h2>${stock.weapons.length ? `<ul class="results">${stock.weapons.map(item).join('')}</ul>` : '<p>None may be sold here.</p>'}
        <p><a href="#/chart/weapons-matrix">Weapons against armor</a></p></section>${back}`,
    ready: root => root.querySelector('#buyer').addEventListener('change', e => sessionStorage.setItem('buyer', e.target.value)),
    actions: {
      buy(target) {
        gm.buy(game, w, document.querySelector('#buyer').value, target.dataset.name);
        save(game, 'shop');
      },
    },
  };
}

function travelPage(game) {
  const w = gm.worldOf(game, game.sector);
  const trips = gm.destinations(game, game.sector);
  return {
    title: 'Travel',
    html: `${header(game, w)}
      <p class="hint">Every jump takes a week. ${game.ship ? 'Freight and passengers are loaded for you and paid in advance.' : `Prices are for ${plural(gm.living(game).length, 'person', 'people')}. Ships from here go up to two parsecs.`}</p>
      ${trips.length ? trips.map(t => `<section class="card"><h2>${escape(t.w.name)}</h2>
        <p><span class="upp">${profile(t.w)}</span> ${plural(t.parsecs, 'parsec')}${t.w.zone ? `, ${t.w.zone} zone` : ''}${game.job?.hex === t.w.hex ? '. <strong>The job is here</strong>' : ''}</p>
        ${t.closed ? `<p class="hint">${t.closed}.</p>` : `<p class="buttons">${t.ways.map(([way, text, cost]) => `<button type="button" class="plain" data-do="go" data-hex="${t.w.hex}" data-way="${way}" ${!game.ship && cost > game.cash ? 'disabled' : ''}>${text}${cost ? `, ${gm.money(cost)}` : ''}</button>`).join('')}</p>`}</section>`).join('')
        : '<p>No world is in reach from here.</p>'}${back}`,
    actions: { go: target => save(gm.act(game, game.sector, 'go', dice, { hex: target.dataset.hex, way: target.dataset.way })) },
  };
}
