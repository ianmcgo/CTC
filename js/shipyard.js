// Ship design, Book 2 pages 12 to 23. A design is a plain object of choices. `inspect` works out everything else.
import { getChart } from './library.js';

const rowsOf = id => getChart(id).rows;
const findRow = (id, name) => rowsOf(id).find(r => r[0] === name);
const number = text => Number(text.replace(/,/g, ''));

export const HULLS = rowsOf('hulls').map(r => Number(r[0]));
export const LETTERS = rowsOf('drives').map(r => r[0]);
export const COMPUTERS = rowsOf('computers').map(r => r[0]);
export const TURRETS = { 1: 'Single turret', 2: 'Double turret', 3: 'Triple turret' };
export const WEAPONS = ['Pulse laser', 'Beam laser', 'Missile rack', 'Sandcaster'];
export const VEHICLES = rowsOf('ship-vehicles').map(r => ({ name: r[0], tons: Number(r[1]), price: Number(r[2]) }));
export const MAX_TONS = 5000;

const modules = new Set(['Fuel module', 'ATV module', 'Open module']);

export const blankDesign = () => ({
  name: '', type: '', standard: false, tons: 200, customHull: false, jumpDrive: 'A', maneuverDrive: 'A', plant: 'A', fuel: 30,
  computer: '1', staterooms: 4, lowBerths: 0, emergencyBerths: 0, turrets: [], hardpoints: 0, vehicles: {}, streamlined: true, highPassengers: 0, reserved: 0, reservedFor: '', extraCrew: [],
});

/** What a drive or plant of this letter gives in a hull. 0 means it cannot be used. */
export function potential(letter, tons) {
  if (!letter) return 0;
  const row = rowsOf('drive-potential').find(r => Number(r[0]) >= tons);
  return row ? Number(row[1 + LETTERS.indexOf(letter)]) || 0 : 0;
}

/** The smallest letter that reaches a rating in a hull, or null. */
export const letterFor = (rating, tons) => LETTERS.find(l => potential(l, tons) >= rating) ?? null;

const drive = letter => {
  const [, jumpTons, jumpPrice, maneuverTons, maneuverPrice, plantTons, plantPrice] = (letter ? findRow('drives', letter) : Array(7).fill('0')).map(Number);
  return { jump: [jumpTons, jumpPrice], maneuver: [maneuverTons, maneuverPrice], plant: [plantTons, plantPrice] };
};

const round = n => Math.round(n * 1e6) / 1e6;

export const fuelNeeded = d => 10 * potential(d.plant, d.tons) + Math.ceil(0.1 * d.tons * potential(d.jumpDrive, d.tons));

/** Highest jump the computer can plan. The bis models manage one more than their number. */
const computerJump = model => parseInt(model, 10) + (model.endsWith('bis') ? 1 : 0);

export function inspect(d) {
  const lines = []; // [item, tons, MCr]
  const add = (item, tons, price) => { if (tons || price) lines.push([item, round(tons), round(price)]); };
  const hull = d.customHull ? null : findRow('hulls', String(d.tons));
  const problems = [];
  add(`${d.tons}-ton ${hull ? 'standard' : 'custom'} hull`, 0, hull ? Number(hull[3]) : Math.max(20, d.tons * 0.1));
  if (d.streamlined) add('Streamlining', 0, d.tons / 100);
  const jumpDrive = drive(d.jumpDrive).jump;
  const maneuverDrive = drive(d.maneuverDrive).maneuver;
  const plantDrive = drive(d.plant).plant;
  if (d.jumpDrive) add(`Jump drive-${d.jumpDrive}`, ...jumpDrive);
  if (d.maneuverDrive) add(`Maneuver drive-${d.maneuverDrive}`, ...maneuverDrive);
  add(`Power plant-${d.plant}`, ...plantDrive);
  add('Fuel', d.fuel, 0);
  add('Bridge', Math.max(20, d.tons * 0.02), d.tons / 100 * 0.5);
  const computer = findRow('computers', d.computer);
  add(`Computer Model/${d.computer}`, Number(computer[2]), Number(computer[1]));
  const fitting = (name, count, label) => {
    const [, tons, price] = findRow('fittings', name);
    if (count) add(`${count} ${count === 1 ? label : `${label}s`}`, count * Number(tons), count * number(price) / 1e6);
  };
  fitting('Stateroom', d.staterooms, 'stateroom');
  fitting('Low berth', d.lowBerths, 'low berth');
  fitting('Emergency low berth', d.emergencyBerths, 'emergency low berth');
  const price = name => number(findRow('weapons-mounts', name)[1]) / 1e6;
  const hardpoints = Math.max(d.hardpoints, d.turrets.length);
  // A ton of fire control goes with every hardpoint, used or not.
  if (hardpoints) add(`${hardpoints} ${hardpoints === 1 ? 'hardpoint' : 'hardpoints'} and fire control`, hardpoints, hardpoints * price('Hardpoint'));
  const turrets = new Map(); // the same turret several times makes one line
  for (const { size, weapons } of d.turrets.filter(Boolean)) {
    const fitted = weapons.filter(Boolean);
    const each = `${TURRETS[size].toLowerCase()}: ${fitted.length ? listWeapons(fitted) : 'empty'}`;
    const cost = price(TURRETS[size]) + fitted.reduce((sum, w) => sum + price(w), 0);
    const [count, sum] = turrets.get(each) ?? [0, 0];
    turrets.set(each, [count + 1, sum + cost]);
  }
  for (const [each, [count, sum]] of turrets) add(`${count} × ${each}`, 0, sum);
  // A cutter carries one module in its own 50 tons, and an ATV module carries an ATV.
  const berths = { module: d.vehicles.Cutter ?? 0, atv: d.vehicles['ATV module'] ?? 0 };
  for (const vehicle of VEHICLES) {
    const count = d.vehicles[vehicle.name] ?? 0;
    if (!count) continue;
    const berth = modules.has(vehicle.name) ? 'module' : vehicle.name.startsWith('ATV,') ? 'atv' : null;
    const carried = Math.min(berths[berth] ?? 0, count);
    if (berth) berths[berth] -= carried;
    add(`${count} × ${vehicle.name}`, (count - carried) * vehicle.tons, count * vehicle.price);
  }
  add(`Kept free for ${d.reservedFor}`, d.reserved, 0);
  const used = round(lines.reduce((sum, l) => sum + l[1], 0));
  const cargo = Math.floor((d.tons - used) * 10) / 10;
  const list = round(lines.reduce((sum, l) => sum + l[2], 0));
  const cost = round(d.standard ? list * 0.9 : list * 1.01);

  const jump = potential(d.jumpDrive, d.tons);
  const gs = potential(d.maneuverDrive, d.tons);
  const power = potential(d.plant, d.tons);
  const driveTons = jumpDrive[0] + maneuverDrive[0] + plantDrive[0];
  const crew = crewFor(d, driveTons);
  const crewCount = crew.reduce((sum, [, count]) => sum + count, 0);

  if (d.tons < 100 || d.tons > MAX_TONS) problems.push('Hulls run from 100 to 5,000 tons.');
  if (cargo < 0) problems.push(`Over the tonnage by ${-cargo} tons.`);
  if (hull && driveTons > Number(hull[2])) problems.push(`Drives take ${driveTons} tons and the drive section holds ${hull[2]}. Use smaller drives or a custom hull.`);
  if (d.jumpDrive && !jump) problems.push(`Jump drive-${d.jumpDrive} does not fit this hull.`);
  if (d.maneuverDrive && !gs) problems.push(`Maneuver drive-${d.maneuverDrive} does not fit this hull.`);
  if (!power) problems.push(`Power plant-${d.plant} does not fit this hull.`);
  if (!d.jumpDrive && !d.maneuverDrive) problems.push('The ship has no drive.');
  if ([d.jumpDrive, d.maneuverDrive].some(l => l && LETTERS.indexOf(l) > LETTERS.indexOf(d.plant))) problems.push('The power plant letter must be at least as high as both drives.');
  if (d.fuel < 10 * power) problems.push(`The power plant needs ${10 * power} tons of fuel for four weeks.`);
  else if (jump && d.fuel < fuelNeeded(d)) problems.push(`A full jump-${jump} needs ${fuelNeeded(d)} tons of fuel in all.`);
  if (jump > computerJump(d.computer)) problems.push(`Jump-${jump} needs a better computer.`);
  if (hardpoints > Math.floor(d.tons / 100)) problems.push(`Only one hardpoint for each 100 tons, so ${Math.floor(d.tons / 100)} here.`);
  if (d.staterooms * 2 < crewCount) problems.push(`Staterooms are short. The crew is ${crewCount}.`);

  const months = hull ? hull[4] : rowsOf('drive-potential').find(r => Number(r[0]) >= d.tons)?.at(-1);
  return { lines, used, cargo, list, cost, jump, gs, power, crew, crewCount, driveTons, hardpoints, problems, months: Number(months),
    down: cost * 0.2, payment: cost / 240, maintenance: cost / 1000 };
}

function listWeapons(weapons) {
  const counts = new Map();
  for (const w of weapons) counts.set(w, (counts.get(w) ?? 0) + 1);
  return [...counts].map(([w, n]) => (n > 1 ? `${n} ${w.toLowerCase()}s` : w.toLowerCase())).join(', ');
}

function crewFor(d, driveTons) {
  const crew = [['Pilot', 1]];
  if (d.tons > 200) crew.push(['Navigator', 1]);
  if (d.tons >= 200) {
    crew.push(['Engineer', Math.ceil(driveTons / 35)]);
    crew.push(['Medic', 1 + Math.floor(d.highPassengers / 120)]);
  }
  if (d.highPassengers) crew.push(['Steward', Math.ceil(d.highPassengers / 8)]);
  const armed = d.turrets.filter(t => t?.weapons.some(Boolean)).length;
  if (armed) crew.push(['Gunner', armed]);
  crew.push(...d.extraCrew);
  return crew;
}

const SALARIES = Object.fromEntries(rowsOf('crew-salaries').map(r => [r[0], number(r[2].replace('Cr', ''))]));

/** Rough costs for a month of two jumps on refined fuel, in credits. */
export function monthlyCosts(d, report = inspect(d)) {
  const salaries = report.crew.reduce((sum, [post, count]) => sum + (SALARIES[post] ?? 0) * count, 0);
  return [
    ['Bank payment', report.payment * 1e6],
    ['Crew salaries', salaries],
    ['Life support, two trips', 2 * (2000 * d.staterooms + 100 * d.lowBerths)],
    ['Refined fuel, two jumps', 500 * (10 * report.power + 2 * Math.ceil(0.1 * d.tons * report.jump))],
    ['Maintenance, put aside', report.maintenance * 1e6 / 12],
  ];
}

const design = changes => ({ ...blankDesign(), standard: true, ...changes });
const empty = size => ({ size, weapons: [] });

/** The book's seven standard starships, pages 19 and 20. */
export const STANDARD_SHIPS = [
  design({ type: 'Scout/Courier (S)', tons: 100, fuel: 40, computer: '1bis', staterooms: 4, turrets: [empty(2)], hardpoints: 1, vehicles: { 'Air/raft': 1 } }),
  design({ type: 'Free Trader (A)', tons: 200, fuel: 30, staterooms: 10, lowBerths: 20, hardpoints: 2, highPassengers: 6 }),
  design({ type: 'Subsidized Merchant (R)', tons: 400, jumpDrive: 'C', maneuverDrive: 'C', plant: 'C', fuel: 50, staterooms: 13, lowBerths: 9, hardpoints: 2, vehicles: { Launch: 1 }, highPassengers: 8, reserved: 15, reservedFor: 'drive upgrades' }),
  design({ type: 'Subsidized Liner (M)', tons: 600, jumpDrive: 'J', maneuverDrive: 'C', plant: 'J', fuel: 210, computer: '3', staterooms: 30, lowBerths: 20, hardpoints: 3, vehicles: { Launch: 1 }, streamlined: false, highPassengers: 21, reserved: 2, reservedFor: 'drive upgrades' }),
  design({ type: 'Yacht (Y)', tons: 200, fuel: 50, staterooms: 14, hardpoints: 1, vehicles: { 'Air/raft': 1, 'Ship’s boat': 1, 'ATV, wheeled': 1 }, streamlined: false, highPassengers: 8 }),
  design({ type: 'Mercenary Cruiser (C)', tons: 800, customHull: true, jumpDrive: 'M', maneuverDrive: 'M', plant: 'M', fuel: 318, computer: '5', staterooms: 25, turrets: Array.from({ length: 8 }, () => empty(3)), hardpoints: 8, vehicles: { Cutter: 2, 'ATV module': 2, 'ATV, tracked': 2, 'Air/raft': 1 }, streamlined: false, extraCrew: [['Commanding officer', 1]],
    remark: 'The book prints 80 tons of cargo and MCr429.804. Its own parts list comes to the figures here, and the difference is not explained.' }),
  design({ type: 'Patrol Cruiser (T)', tons: 400, customHull: true, jumpDrive: 'F', maneuverDrive: 'H', plant: 'H', fuel: 160, computer: '3', staterooms: 12, lowBerths: 4, hardpoints: 4, vehicles: { GCarrier: 1, 'Ship’s boat': 1 },
    turrets: ['Pulse laser', 'Pulse laser', 'Missile rack', 'Missile rack'].map(w => ({ size: 3, weapons: [w, w, w] })), extraCrew: [['Trooper', 8]] }),
];
