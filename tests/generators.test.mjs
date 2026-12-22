import test from 'node:test';
import assert from 'node:assert/strict';
import { fixedDice, makeDice } from '../js/dice.js';
import { getChart } from '../js/library.js';
import * as world from '../js/worldgen.js';
import { blankDesign, inspect, STANDARD_SHIPS } from '../js/shipyard.js';
import * as meet from '../js/encounters.js';

test('Regina comes out of the book’s formulas as A788899-A', () => {
  // Starport, naval, scout, gas giant, size, atmosphere, hydrographics, population, government, law, tech.
  const regina = world.makeWorld(fixedDice([4, 8, 10, 3, 9, 8, 7, 10, 8, 7, 4]), 'Regina');
  assert.equal(world.profile(regina), 'A788899-A');
  assert.deepEqual([regina.naval, regina.scout, regina.gasGiant], [true, true, true]);
  assert.deepEqual(world.classes(regina), ['Rich']);
});

test('the book’s sample subsector line can be written', () => {
  const speer = { ...world.parseProfile('C432430-8'), name: 'Speer', hex: '0108', scout: true, zone: 'red', gasGiant: true };
  assert.equal(world.listing(speer), 'Speer 0108 C432430-8 S Non-industrial. Poor. R G');
  assert.equal(world.parseProfile('Q999999-9'), null);
});

test('asteroid belts have no air or water, and worlds stay inside the charts', () => {
  const dice = makeDice();
  for (let i = 0; i < 3000; i++) {
    const w = world.makeWorld(dice);
    if (!w.size) assert.equal(w.atmosphere + w.hydrographics, 0);
    assert.deepEqual(world.parseProfile(world.profile(w)), Object.fromEntries(['starport', 'size', 'atmosphere', 'hydrographics', 'population', 'government', 'law', 'tech'].map(k => [k, w[k]])));
    assert.ok(!w.naval || 'AB'.includes(w.starport));
  }
});

test('hex distances count parsecs', () => {
  for (const [a, b, parsecs] of [['0101', '0102', 1], ['0101', '0201', 1], ['0201', '0302', 1], ['0201', '0301', 1], ['0202', '0301', 2], ['0101', '0301', 2], ['0101', '0810', 13]]) {
    assert.equal(world.distance(a, b), parsecs, `${a} to ${b}`);
  }
});

test('routes join good starports and stay short', () => {
  for (let i = 0; i < 50; i++) {
    const map = world.makeSubsector(makeDice());
    for (const [a, b] of map.routes) assert.ok(world.distance(a, b) <= 4);
    assert.equal(new Set(map.worlds.map(w => w.name)).size, map.worlds.length);
  }
});

test('the standard ships match the book’s prices, performance and crews', () => {
  for (const ship of STANDARD_SHIPS) {
    const row = getChart('standard-ships').rows.find(r => r[0] === ship.type);
    const report = inspect(ship);
    assert.deepEqual(report.problems, [], ship.type);
    assert.deepEqual([report.jump, report.gs, report.crewCount, report.months], [row[2], row[3], row[11], row[13]].map(Number), ship.type);
    if (ship.remark) continue; // the mercenary cruiser's printed figures do not add up
    assert.equal(report.cost, Number(row[12]), ship.type);
    assert.equal(Math.floor(report.cargo), Number(row[10]), ship.type);
  }
});

test('bad ship designs are explained', () => {
  const says = (changes, text) => assert.match(inspect({ ...blankDesign(), ...changes }).problems.join(' '), text);
  says({ jumpDrive: 'C', maneuverDrive: 'C', plant: 'C', fuel: 90 }, /drive section/);
  says({ plant: 'A', maneuverDrive: 'B' }, /at least as high/);
  says({ fuel: 10 }, /full jump-1 needs 30/);
  says({ hardpoints: 3 }, /so 2 here/);
  says({ staterooms: 60 }, /Over the tonnage/);
});

test('the hijacker of the Regina example can be thrown', () => {
  // Type, attribute, size, two hits, weapon, armor, wounds, attack, flee, speed.
  const dice = fixedDice([6, 4, 8, 18, 11, 8, 3, 11, 4, 5, 6]);
  const animal = meet.makeAnimal(dice, 'Scavenger', 'Clear', { size: 7, atmosphere: 8 });
  assert.equal(`${animal.count} ${meet.animalName(animal)}, ${animal.weight} kg, ${animal.hits.join('/')}, ${animal.armor}, ${animal.wounds} ${animal.weapon}, ${meet.behaviorText(animal)}`,
    '1 Hijacker, 200 kg, 18/11, Jack, 11 Teeth, A5, F7, S2');
  assert.equal(dice.left.length, 0);
});

test('animal tables fill in for every terrain on any world', () => {
  const dice = makeDice();
  for (const terrain of meet.TERRAINS) {
    for (const [size, atmosphere] of [[0, 0], [3, 1], [5, 5], [8, 6], [10, 12]]) {
      for (const two of [true, false]) {
        const table = meet.animalTable(dice, terrain, { size, atmosphere }, two);
        assert.equal(table.rows.length, two ? 11 : 6);
        for (const row of table.rows) {
          if (row.event) continue;
          const numbers = [row.count, row.weight, ...row.hits, row.wounds, row.attack.value, row.flee.value, row.speed];
          assert.ok(numbers.every(n => Number.isInteger(n) && n >= 0) && row.wounds >= 1, JSON.stringify(row));
          assert.doesNotMatch(row.weapon + row.armor, /–|\(/);
        }
      }
    }
  }
});

test('people, patrons, ships and reactions follow their charts', () => {
  const group = meet.randomPersons(fixedDice([2, 1, 9, 7, 8, 6, 6, 3, 7]));
  assert.deepEqual([group.type, group.count, group.weapons, group.extra, group.reaction.total], ['Soldiers', 9, 'Rifles and bayonets', 'Revolver', 7]);
  assert.equal(meet.patron(fixedDice([1, 5, 6])).hires, false);
  assert.equal(meet.reaction(fixedDice([2]), 5).total, 2);
  assert.equal(meet.reaction(fixedDice([3]), -4).total, 3);
  assert.deepEqual(meet.shipEncounter(fixedDice([9, 6]), { starport: 'A' }), { roll: 9, ship: 'Subsidized Liner (M)', pirate: false, craft: '95-ton Shuttle' });
  assert.equal(meet.shipEncounter(fixedDice([8, 3]), { starport: 'C', scout: true }).craft, '30-ton Slow Boat');
  const dice = makeDice();
  for (let i = 0; i < 3000; i++) {
    meet.randomPersons(dice);
    meet.patron(dice);
    for (const starport of 'ABCDEX') meet.shipEncounter(dice, { starport, naval: 'AB'.includes(starport), scout: i % 2 === 0 });
  }
});
