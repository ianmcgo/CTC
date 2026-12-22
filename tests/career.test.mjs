import test from 'node:test';
import assert from 'node:assert/strict';
import { fixedDice, makeDice } from '../js/dice.js';
import * as career from '../js/career.js';
import { finish, makeCharacter, makeTeam, TEAMS } from '../js/recruit.js';

test('the book’s example, Alexander Lascelles Jamison, comes out the same', () => {
  // Book 1, pages 26 and 27, throw by throw. The example gives gun combat for a 4 on the service skills
  // table, but the printed table has it at 6, so those two throws are 6 here.
  const dice = fixedDice([
    6, 8, 8, 12, 8, 9,
    5, // enlistment
    11, 7, 10, 1, 5, 2, 5, 7, // term 1: survival, commission, promotion, four skills, reenlistment
    3, 12, 3, 6, 6, // term 2
    9, 8, 5, 10, // term 3
    7, 12, 5, 6, 12, 7, 9, 7, // term 4: with aging before reenlistment
    7, 10, 5, 3, 9, 6, 11, 3, // term 5
    4, 5, 6, 2, 6, 6, 6, // mustering out
  ]);
  const c = career.newCharacter(dice);
  assert.equal(career.upp(c), '688C89');
  career.enlist(c, 'Merchants', dice);
  assert.equal(c.drafted, false);
  const terms = [
    [['skills-personal'], ['skills-personal', 'Dagger'], ['skills-service'], ['skills-service']],
    [['skills-personal'], ['skills-service', 'Body Pistol']],
    [['skills-service']],
    [['skills-personal', 'Cutlass'], ['skills-service', 'SMG']],
    [['skills-advanced-8'], ['skills-advanced']],
  ];
  for (const rolls of terms) {
    career.serveTerm(c, dice);
    assert.equal(c.skillRolls, rolls.length);
    for (const [table, weapon] of rolls) {
      career.rollSkill(c, table, dice);
      if (weapon) career.choose(c, weapon, dice);
    }
    career.reenlist(c, true, dice);
  }
  assert.equal(career.rankTitle(c), 'Captain');
  assert.equal(c.musterRolls, 8);
  c.musterRolls = 7; // the example takes seven rolls, though rank 5 earns eight
  for (const table of ['cash', ...Array(6).fill('benefits')]) career.rollMuster(c, table, dice);
  assert.equal(c.phase, 'done');
  assert.equal(dice.left.length, 0);
  assert.equal(career.upp(c), '779C99');
  assert.equal(c.age, 38);
  assert.deepEqual(c.skills, { Dagger: 1, 'Vacc Suit': 1, Electronics: 3, 'Body Pistol': 1, Cutlass: 1, SMG: 1, Pilot: 2 });
  assert.equal(c.ship.yearsOwing, 10);
  // The example names a middle passage for one benefits throw. The printed table gives a low passage.
  assert.deepEqual(c.items, ['Low Passage']);
  assert.equal(c.cash + career.pension(c), 24000);
  c.items = ['Middle Passage'];
  career.sellPassage(c, 'Middle Passage');
  assert.equal(c.cash + career.pension(c), 31200);
});

test('a draftee has no commission throw in the first term', () => {
  const dice = fixedDice([7, 7, 7, 7, 7, 7, 2, 3, 8]);
  const c = career.newCharacter(dice);
  career.enlist(c, 'Navy', dice);
  assert.equal(c.service, 'Army');
  assert.equal(c.skills.Rifle, 1);
  career.serveTerm(c, dice);
  assert.equal(c.rank, 0);
  assert.equal(c.skillRolls, 2);
});

test('a failed survival throw kills, or injures under the optional rule', () => {
  const start = [7, 7, 7, 7, 7, 7, 12, 2];
  for (const [mercy, phase, age] of [[false, 'dead', 20], [true, 'done', 20]]) {
    const dice = fixedDice(start);
    const c = career.newCharacter(dice, { mercy });
    career.enlist(c, 'Other', dice);
    career.serveTerm(c, dice);
    assert.equal(c.phase, phase);
    assert.equal(c.age, age);
    assert.equal(c.terms, 0);
  }
});

test('a reenlistment throw of 12 holds the character, even on leaving', () => {
  const c = { ...career.newCharacter(fixedDice([7, 7, 7, 7, 7, 7])), service: 'Army', terms: 7, phase: 'reenlist' };
  career.reenlist(c, false, fixedDice([12]));
  assert.equal(c.phase, 'term');
});

test('hundreds of quick characters keep within the rules', () => {
  for (let i = 0; i < 600; i++) {
    const c = makeCharacter({ service: career.SERVICES[i % 6] });
    assert.equal(c.phase, 'done');
    assert.ok(c.name);
    assert.ok(c.stats.every(s => s >= 1 && s <= 15), career.upp(c));
    assert.ok(c.cashRolls <= 3);
    assert.equal(c.musterRolls, 0);
    assert.ok(Object.keys(c.skills).every(s => !['Blade Cbt', 'Gun Cbt', 'Vehicle'].includes(s)));
    if (c.service === 'Scouts' || c.service === 'Other') assert.equal(c.rank, 0);
  }
});

test('a character can be finished from any step', () => {
  const dice = makeDice();
  for (let i = 0; i < 100; i++) {
    const c = career.newCharacter(dice);
    career.enlist(c, 'Scouts', dice);
    career.serveTerm(c, dice);
    finish(c, dice);
    assert.equal(c.phase, 'done');
  }
});

test('every team fills each of its posts', () => {
  for (const kind of TEAMS) for (let i = 0; i < 25; i++) {
    const team = makeTeam(kind.id);
    assert.equal(team.members.length, kind.posts.length);
    for (const { post, character } of team.members) {
      const wanted = kind.posts.find(p => p.post === post).skills;
      assert.ok(wanted.every(s => character.skills[s] >= 1), `${kind.id} ${post}: ${career.skillText(character)}`);
    }
    assert.equal(new Set(team.members.map(m => m.character.name)).size, team.members.length);
  }
});
