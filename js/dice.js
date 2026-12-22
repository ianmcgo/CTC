// Dice. Everything random takes one of these, so tests can feed in known throws.

/** A fair die, by default. `next` returns a whole number from 1 to 6. */
export function makeDice(next = () => 1 + Math.floor(Math.random() * 6)) {
  const sum = count => {
    let total = 0;
    for (let i = 0; i < count; i++) total += next();
    return total;
  };
  return { sum, one: () => sum(1), two: () => sum(2) };
}

/** Dice that give a fixed list of totals, one for each throw. */
export function fixedDice(throws) {
  const left = [...throws];
  const take = () => {
    if (!left.length) throw new Error('No throws left');
    return left.shift();
  };
  return { sum: take, one: take, two: take, left };
}

export const pick = list => list[Math.floor(Math.random() * list.length)];
