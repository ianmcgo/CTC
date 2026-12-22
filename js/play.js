// The Play page: chance meetings at the place where the travellers are.
import { escape } from './markup.js';
import { makeDice } from './dice.js';
import * as meet from './encounters.js';
import { profile } from './worldgen.js';
import { money, worldOf } from './gm.js';
import { findWorld, lawText, makeTable, tableLine, tableMaker } from './worlds.js';
import { STANDARD_SHIPS } from './shipyard.js';
import * as store from './store.js';
import { button, facts, go, newestFirst, plural, select } from './ui.js';

const dice = makeDice();
const KEPT = 30; // how many results stay on the page

const reactionText = r => `${r.text} (threw ${r.total})`;
const statText = stats => stats.map(n => n.toString(16).toUpperCase()).join('');

/** Everything the page can throw. Each takes the world, if there is one, and a DM, and returns [title, html]. */
const THROWS = {
  people(world, dm) {
    const g = meet.randomPersons(dice, dm);
    if (!g.count) return ['Someone unusual', 'The table leaves this one to the referee. Try a patron, or somebody the travellers know.'];
    return [`${g.count} ${g.type.toLowerCase()}`, facts([
      ['Strength, Dexterity, Endurance', statText(g.stats)],
      ['Weapons', g.weapons ? g.weapons.toLowerCase() : 'none'],
      g.extra && ['One of them also has', g.extra.toLowerCase()],
      ['Armor', g.armor ? g.armor.toLowerCase() : 'none'],
      ['Vehicle', g.vehicle ? 'yes' : 'no'],
      ['Reaction', reactionText(g.reaction)],
      world?.law && ['Forbidden here', lawText(world.law)],
    ])];
  },
  patron(world, dm) {
    const p = meet.patron(dice, dm);
    if (p.rumor) return ['A rumor', escape(p.rumor)];
    return [`Patron: ${p.type.toLowerCase()}`, `${facts([['Reaction', reactionText(p.reaction)]])}<p>${p.hires ? escape(p.job) : 'They do not offer the job.'}</p>`];
  },
  rumor: () => ['A rumor', escape(meet.makeRumor())],
  reaction: (world, dm) => ['Reaction', reactionText(meet.reaction(dice, dm))],
  ship(world) {
    const s = meet.shipEncounter(dice, world ?? {});
    if (!s.ship) return ['No ship', `Threw ${s.roll}. Space is empty.`];
    const index = STANDARD_SHIPS.findIndex(d => d.type === s.ship);
    return [s.pirate ? 'Pirates' : 'A ship', `<a href="#/standard/${index}">${s.ship}</a>${s.pirate ? ', flown by pirates' : ''}.${s.craft ? ` A small craft is met too: ${s.craft}.` : ''}`];
  },
  law(world) {
    const c = meet.lawCheck(dice, world?.law ?? 5);
    return ['The law', `Threw ${c.roll} against law level ${c.law}. ${c.safe ? 'The officers let you go.' : 'You are stopped, and may be arrested.'}`];
  },
};

export function playPage() {
  const data = store.read();
  const world = data.here ? findWorld(data, ...data.here.split('/')) : null;
  const places = [
    ...newestFirst(data.worlds).map(w => [w.id, w.name]),
    ...newestFirst(data.subsectors).flatMap(s => [...s.worlds].sort((a, b) => a.name.localeCompare(b.name)).map(w => [`${s.id}/${w.hex}`, `${w.name}, ${s.title}`])),
  ];
  const loose = newestFirst(data.animals).filter(t => t.world === (world ? data.here : ''));
  return {
    title: 'Play',
    html: `<h1 class="rule">Play</h1>
      <section class="solo"><h2>Solo game</h2><p>${data.game ? `Day ${data.game.day} at ${escape(worldOf(data.game, data.game.sector).name)}, with ${money(data.game.cash)}.` : 'The app is your referee. It finds the patrons, runs the fights and keeps the books, with no connection needed.'}</p>
        <p class="buttons"><a class="button" href="#/solo">${data.game ? 'Go on playing' : 'Start a solo game'}</a></p></section>
      <h2 class="part">Throw an encounter</h2>
      <div class="settings">${select('here', 'Where you are', [['', 'Any world'], ...places], world ? data.here : '')}
        ${select('dm', 'Reaction DM', [-3, -2, -1, 0, 1, 2, 3, 4].map(n => [n, n > 0 ? `+${n}` : String(n).replace('-', '−')]), 0)}</div>
      <p class="hint">${world ? `<a href="#/world/${data.here}">${escape(world.name)}</a> ${profile(world)}. Its starport, bases, law and population count in the throws.` : `Without a world, ships use a class C starport and the law level is 5. ${places.length ? '' : '<a href="#/worlds">Make a map</a>'}`}</p>
      <div class="buttons throws">${[['people', 'Random people'], ['patron', 'Patron'], ['rumor', 'Rumor'], ['reaction', 'Reaction'], ['ship', 'Ship in space'], ['law', 'Law officers']]
        .map(([kind, label]) => `<button type="button" class="plain" data-do="meet" data-kind="${kind}">${label}</button>`).join('')}</div>
      <div class="log" aria-live="polite">${data.log.map((l, i) => `<article class="${i ? '' : 'newest'}"><h2>${l.title}</h2>${l.place ? `<p class="post">${escape(l.place)}</p>` : ''}<div>${l.html}</div></article>`).join('')
        || '<p class="hint">Results show here, newest first.</p>'}</div>
      ${data.log.length ? `<p class="buttons">${button('clear', `Clear ${plural(data.log.length, 'result')}`, 'plain')}</p>` : ''}
      <section><h2>Animals</h2>${tableMaker()}${loose.length ? `<ul class="results">${loose.map(tableLine).join('')}</ul>` : ''}</section>
      <section><h2>When to throw</h2><ul>
        <li>People: 1D once a day, met on 5+. <a href="#/rules/encounters/random-people">Random persons</a></li>
        <li>Patrons: 1D after a week of looking, met on 5+. <a href="#/rules/encounters/patron-rules">Patrons</a></li>
        <li>Animals: 1D twice a day in the wild, met on 5+. <a href="#/rules/animals/animal-meet">Meeting animals</a></li>
        <li>Ships: when you enter or leave a system. <a href="#/rules/ship-encounters/ship-encounter">Starship encounters</a></li></ul></section>`,
    ready(root) {
      root.querySelector('#here').addEventListener('change', e => { store.change(d => { d.here = e.target.value; }); go('play'); });
      const dm = root.querySelector('#dm');
      dm.value = sessionStorage.getItem('dm') ?? '0';
      dm.addEventListener('change', () => sessionStorage.setItem('dm', dm.value));
    },
    actions: {
      meet(target) {
        const { kind } = target.dataset;
        const dm = Number(document.querySelector('#dm').value) - (world?.population >= 9 ? 1 : 0);
        const [title, html] = THROWS[kind](world, dm);
        store.change(d => { d.log = [{ title, html, place: world?.name ?? '' }, ...d.log].slice(0, KEPT); });
        const at = scrollY;
        go('play');
        scrollTo(0, at);
        document.querySelector(`[data-kind="${kind}"]`).focus({ preventScroll: true });
      },
      clear: () => { store.change(d => { d.log = []; }); go('play'); },
      table: () => go(`animals/${makeTable(world, world ? data.here : '')}`),
    },
  };
}
