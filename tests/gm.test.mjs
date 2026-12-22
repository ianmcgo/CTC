import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDice } from '../js/dice.js';
import { makeTeam, TEAMS } from '../js/recruit.js';
import { makeSubsector } from '../js/worldgen.js';
import { STANDARD_SHIPS } from '../js/shipyard.js';
import { SCENES, ENDINGS } from '../js/data/scenes.js';
import { getChart } from '../js/library.js';
import * as gm from '../js/gm.js';

const dice = makeDice();
const any = list => list[Math.floor(Math.random() * list.length)];

test('scenes use real skills and real opponents, and always lead somewhere', () => {
  const people = new Set(getChart('random-persons').rows.map(r => r[1]));
  const skills = new Set();
  for (const scene of [...SCENES, ...ENDINGS]) {
    assert.ok(scene.choices.length >= 2, scene.id);
    for (const c of scene.choices) {
      for (const s of c.skills ?? []) skills.add(s);
      for (const o of [c.win, c.lose].filter(Boolean)) {
        assert.ok(o.say && (o.next || o.stay || o.fail || o.sold), `${scene.id}: ${c.text}`);
        if (o.fight && o.fight !== 'animal') assert.ok(people.has(o.fight), o.fight);
      }
    }
  }
  // Every skill in a scene must be one that characters can really have.
  const held = new Set();
  for (let i = 0; i < 150; i++) for (const t of TEAMS) for (const m of makeTeam(t.id).members) Object.keys(m.character.skills).forEach(s => held.add(s));
  for (const s of skills) assert.ok(held.has(s), `nobody ever has ${s}`);
});

test('hundreds of games play on without getting stuck', () => {
  const ends = { over: 0, jobs: 0, fights: 0 };
  for (let n = 0; n < 250; n++) {
    const sector = makeSubsector(dice);
    const start = sector.worlds.find(w => 'ABC'.includes(w.starport) && w.population > 3);
    if (!start) continue;
    let id = 0;
    const characters = makeTeam(any(TEAMS).id).members.map(m => ({ ...m.character, id: `p${id++}` }));
    const ship = n % 3 ? null : { ...STANDARD_SHIPS[n % 7], name: 'Test' };
    let game = gm.newGame({ characters, sector, sectorId: 's', hex: start.hex, ship, financed: n % 2 === 0 });
    for (let step = 0; step < 200 && game.mode !== 'over'; step++) {
      game = JSON.parse(JSON.stringify(game)); // as the browser saves it
      if (game.mode === 'fight') {
        ends.fights++;
        gm.fightOn(game, sector, dice, any(['stand', 'stand', 'close', 'flee', 'evade', 'open']));
        continue;
      }
      const open = gm.choices(game, sector).filter(c => !c.off && c.id !== 'shop');
      assert.ok(open.length, `stuck in ${game.mode}`);
      const next = any(open);
      const hadJob = game.job;
      if (next.id === 'travel') {
        const trips = gm.destinations(game, sector).filter(d => !d.closed);
        if (game.ship) assert.ok(trips.length === gm.destinations(game, sector).length, 'a ship can always leave');
        if (!trips.length) continue;
        const trip = any(trips);
        gm.act(game, sector, 'go', dice, { hex: trip.w.hex, way: any(trip.ways)[0] });
      } else gm.act(game, sector, next.id, dice);
      if (hadJob && !game.job && game.log.some(l => /You are paid|It is worth/.test(l.text))) ends.jobs++;
      assert.ok(Number.isFinite(game.cash) && game.cash >= 0, `cash ${game.cash} after ${next.id}`);
      assert.doesNotMatch(game.log.map(l => l.text).join(' '), /undefined|NaN|\[object|\{/);
      for (const p of game.party) assert.ok(p.now.every((v, i) => Number.isInteger(v) && v >= 0 && v <= p.stats[i]), JSON.stringify(p));
    }
    if (game.mode === 'over') ends.over++;
  }
  assert.ok(ends.jobs > 5 && ends.fights > 200, JSON.stringify(ends));
});

test('shops sell only what the world makes and allows', () => {
  const stock = gm.shopStock({ tech: 5, law: 5 });
  const names = stock.weapons.map(w => w.name);
  assert.ok(names.includes('Rifle') && names.includes('Shotgun') && !names.includes('Revolver') && !names.includes('Laser Rifle'));
  assert.deepEqual(stock.armor.map(x => x.name), ['Jack']);
  assert.equal(stock.medkit, 0);
});
