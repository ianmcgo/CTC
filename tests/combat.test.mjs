import test from 'node:test';
import assert from 'node:assert/strict';
import { fixedDice, makeDice } from '../js/dice.js';
import * as combat from '../js/combat.js';
import { makeAnimal, TERRAINS } from '../js/encounters.js';

const person = (changes = {}) => combat.personFighter({ name: 'Ana', stats: [7, 7, 7], skills: {}, weapons: ['Rifle'], ...changes });

test('DMs to hit add up from the tables', () => {
  const cloth = person({ armor: 'Cloth', npc: true, weapons: [] });
  // Rifle: cloth −3, long −1, Dexterity 8 +1, skill 2.
  assert.equal(combat.hitDm(person({ stats: [7, 8, 7], skills: { Rifle: 2 } }), 'Rifle', cloth, 6), -1);
  assert.equal(combat.hitDm(person(), 'Rifle', cloth, 6, { evading: true }), -8);
  assert.equal(combat.hitDm(person(), 'Dagger', cloth, 6), null);
  // The broadsword of a weak fighter: Strength −4, nothing worn +5, short +3, less the parry of 1.
  assert.equal(combat.hitDm(person({ weapons: ['Broadsword'] }), 'Broadsword', person({ npc: true }), 0), 3);
  assert.equal(combat.hitDm(person({ skills: { SMG: 1 } }), 'Submachinegun', person({ weapons: [] }), 1), 9);
});

test('the first wound comes whole off one characteristic', () => {
  const target = person({ name: 'Bo', npc: true });
  const fight = combat.startFight(fixedDice([6, 1]), { us: [person()], them: [target], bands: 2 });
  assert.equal(fight.surprise, 'us');
  // Hit on 8, three dice, first blood on Dexterity.
  combat.fightRound(fight, fixedDice([12, 3, 3, 4, 3]));
  assert.deepEqual(target.now, [4, 0, 7]);
  assert.equal(target.state, 'out');
  assert.equal(fight.over, 'won');
  assert.deepEqual(combat.afterFight(target), { now: [5, 3, 7], serious: false });
});

test('two characteristics at zero is serious, three is death', () => {
  const hurt = person();
  Object.assign(hurt, { now: [0, 0, 5], state: 'out' });
  assert.deepEqual(combat.afterFight(hurt), { now: [1, 1, 5], serious: true });
});

test('fights between all sorts come to an end', () => {
  const dice = makeDice();
  const orders = ['stand', 'close', 'run', 'open', 'flee', 'evade'];
  for (let i = 0; i < 1500; i++) {
    const us = Array.from({ length: 1 + i % 5 }, (_, n) => person({ name: `P${n}`, weapons: [combat.WEAPONS[(i + n) % combat.WEAPONS.length]], armor: combat.ARMORS[i % 9] ?? '' }));
    const them = i % 2
      ? Array.from({ length: 1 + i % 7 }, (_, n) => person({ name: `N${n}`, npc: true, weapons: [combat.WEAPONS[(i * 3 + n) % combat.WEAPONS.length]] }))
      : [combat.animalFighter(makeAnimal(dice, ['Herbivore', 'Omnivore', 'Carnivore', 'Scavenger'][i / 2 % 4], TERRAINS[i % TERRAINS.length]), 'Beast')];
    const fight = combat.startFight(dice, { us, them, terrainDm: i % 5 - 2 });
    for (let round = 0; !fight.over && round < 400; round++) combat.fightRound(fight, dice, { order: i % 3 ? 'stand' : orders[round % 6] });
    assert.ok(fight.over, `fight ${i} never ended: ${JSON.stringify(fight.log.slice(-4))} ${fight.bands}`);
    for (const f of [...us, ...them]) if (!f.animal) assert.ok(f.now.every(n => n >= 0 && Number.isInteger(n)));
  }
});
