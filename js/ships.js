// The Ships pages: the book's standard ships, saved ships, and the designer.
import { escape } from './markup.js';
import { pick } from './dice.js';
import * as yard from './shipyard.js';
import * as store from './store.js';
import { button, confirmThen, copy, facts, go, nameField, newestFirst, notesField, numberField, plural, select, watchName } from './ui.js';

const SHIP_NAMES = `Amber Dawn, Antares Queen, Beggar’s Luck, Black Heron, Bold Venture, Broken Compass, Calico Jack, Copper Star, Cold Harbor, Distant Thunder, Evening Tide,
  Fair Exchange, Far Horizon, Fool’s Errand, Fortunate Son, Grey Lady, Honest Profit, Iron Duchess, Last Resort, Long Haul, Lucky Strike, Meridian, Morning Watch, Nightjar, Northern Cross,
  Open Hand, Outward Bound, Paper Moon, Pilgrim, Quiet Word, Red Kestrel, Second Chance, Silver Lining, Slow Burn, Starling, Steady Hand, Tall Order, Vagabond, Wayfarer, Wild Goose`.split(/,\s+/);
const makeShipName = () => pick(SHIP_NAMES);

const million = n => `MCr${n.toLocaleString('en-US', { maximumFractionDigits: 3 })}`;
const credits = n => `Cr${Math.round(n).toLocaleString('en-US')}`;
const typeName = d => d.type || `${d.tons}-ton ship`;
const performance = r => [r.jump ? `Jump-${r.jump}` : 'No jump drive', r.gs ? `${r.gs} G` : 'no maneuver drive'].join(', ');
const crewText = r => r.crew.map(([post, count]) => (count > 1 ? `${count} ${post.toLowerCase()}s` : post.toLowerCase())).join(', ');

export function shipsPage() {
  const ships = newestFirst(store.read().ships);
  return {
    title: 'Ships',
    html: `<h1 class="rule">Ships</h1>
      <p class="buttons top">${button('design', 'Design a ship')}</p>
      ${ships.length ? `<section><h2>Your ships</h2><ul class="results">${ships.map(s => {
        const r = yard.inspect(s);
        return `<li><a href="#/ship/${s.id}"><strong>${escape(s.name)}</strong><span class="where">${million(r.cost)}</span>
          <span class="excerpt">${escape(typeName(s))}, ${s.tons} tons, ${performance(r)}</span></a></li>`;
      }).join('')}</ul></section>` : ''}
      <section><h2>Standard ships</h2><ul class="results">${yard.STANDARD_SHIPS.map((s, i) => {
        const r = yard.inspect(s);
        return `<li><a href="#/standard/${i}"><strong>${s.type}</strong><span class="where">${million(r.cost)}</span>
          <span class="excerpt">${s.tons} tons, ${performance(r)}, ${Math.floor(r.cargo)} tons of cargo, crew ${r.crewCount}</span></a></li>`;
      }).join('')}</ul>
      <p><a href="#/chart/small-craft">Small craft</a></p></section>`,
    actions: { design: () => go(`design/${store.add('ships', { ...yard.blankDesign(), name: makeShipName() })}`) },
  };
}

const partsTable = r => `<div class="table-scroll"><table class="parts"><thead><tr><th scope="col">Part</th><th scope="col" class="num">Tons</th><th scope="col" class="num">MCr</th></tr></thead>
  <tbody>${r.lines.map(([item, tons, price]) => `<tr><th scope="row">${escape(item)}</th><td class="num">${tons || '–'}</td><td class="num">${price || '–'}</td></tr>`).join('')}
  <tr><th scope="row">Cargo space</th><td class="num">${r.cargo}</td><td class="num">–</td></tr></tbody></table></div>`;

function shipSheet(d) {
  const r = yard.inspect(d);
  const costs = yard.monthlyCosts(d, r);
  return `<p class="format"><strong>${escape(typeName(d))}</strong> ${d.tons} tons, ${performance(r)}, ${d.streamlined ? 'streamlined' : 'not streamlined'}</p>
    ${problemList(r)}
    ${facts([['Price', million(r.cost)], ['Cargo', `${r.cargo} tons`], ['Crew', `${r.crewCount}: ${crewText(r)}`], ['Building time', `${r.months} months`],
      ['Passengers', d.highPassengers || d.lowBerths ? [d.highPassengers && `${d.highPassengers} high or middle`, d.lowBerths && `${d.lowBerths} low`].filter(Boolean).join(', ') : 'none'],
      ['Computer', `Model/${d.computer}`]])}
    ${d.remark ? `<p class="errata">${d.remark}</p>` : ''}
    <section><h2>Parts</h2>${partsTable(r)}
      <p class="note">${d.standard ? 'The price is 10% below the parts, as for any standard design.' : 'The price adds 1% for the naval architect.'}</p></section>
    <section><h2>Paying for it</h2>
      <p>${million(r.down)} down, then the bank wants ${credits(r.payment * 1e6)} a month for 40 years.</p>
      ${facts([...costs.map(([name, n]) => [name, credits(n)]), ['Every month', `<strong>${credits(costs.reduce((sum, c) => sum + c[1], 0))}</strong>`]])}
      <p><a href="#/chart/ship-revenue">What passengers and cargo bring in</a></p></section>`;
}

const problemList = r => (r.problems.length ? `<div class="problems" role="status"><strong>This cannot be built yet.</strong><ul>${r.problems.map(p => `<li>${p}</li>`).join('')}</ul></div>` : '');

export function standardPage(index) {
  const d = yard.STANDARD_SHIPS[index];
  if (!d) return null;
  const save = changes => store.add('ships', { ...structuredClone(d), name: makeShipName(), ...changes });
  return {
    title: d.type,
    html: `<h1 class="rule">${d.type}</h1>${shipSheet(d)}
      <p class="buttons end">${button('take', 'Add one to your ships')}${button('alter', 'Design from this', 'plain')}</p>`,
    actions: {
      take: () => go(`ship/${save({})}`),
      alter: () => go(`design/${save({ standard: false, type: '', remark: '' })}`),
    },
  };
}

function asText(d) {
  const r = yard.inspect(d);
  return [`${d.name}, ${typeName(d)}`, `${d.tons} tons, ${performance(r)}, ${million(r.cost)}, ${r.months} months to build`, `Crew ${r.crewCount}: ${crewText(r)}`,
    ...r.lines.map(([item, tons, price]) => `${item}: ${tons} t, MCr${price}`), `Cargo: ${r.cargo} t`, d.notes].filter(Boolean).join('\n');
}

export function shipPage(id) {
  const d = store.read().ships[id];
  if (!d) return null;
  return {
    title: d.name,
    html: `${nameField(d.name, 'Ship name')}${shipSheet(d)}${notesField(d.notes)}
      <p class="buttons end">${button('design', 'Change the design', 'plain')}${button('copy', 'Copy as text', 'plain')}${button('delete', 'Delete', 'plain')}</p>`,
    ready(root) {
      watchName(root, value => store.change(s => { s.ships[id].name = value; }));
      root.querySelector('#notes').addEventListener('input', e => store.change(s => { s.ships[id].notes = e.target.value; }));
    },
    actions: {
      design() {
        // Any change makes it a custom design, which costs more. That happens on the first change, not here.
        go(`design/${id}`);
      },
      copy: target => copy(target, asText(store.read().ships[id])),
      delete: target => confirmThen(target, 'Tap again to delete', () => { store.remove('ships', id); go('ships'); }),
    },
  };
}

/* The designer. Every change is saved at once, and the totals follow. */

const driveOptions = (d, rating) => yard.LETTERS.map(l => [l, `${l}${yard.potential(l, d.tons) ? `, ${rating(yard.potential(l, d.tons))}` : ', does not fit'}`, !yard.potential(l, d.tons)]);

function designForm(d) {
  const odd = !yard.HULLS.includes(d.tons);
  const turrets = Array.from({ length: d.hardpoints }, (_, i) => {
    const turret = d.turrets[i];
    const slots = Array.from({ length: turret?.size ?? 0 }, (_, n) => select(`weapon-${i}-${n}`, `Weapon ${n + 1}`, [['', 'Empty'], ...yard.WEAPONS], turret.weapons[n]));
    return `<div class="settings turret">${select(`turret-${i}`, `Hardpoint ${i + 1}`, [['', 'No turret'], ...Object.entries(yard.TURRETS)], turret?.size)}${slots.join('')}</div>`;
  });
  return `<fieldset><legend>Hull</legend><div class="settings">
      ${select('hull', 'Hull', [...yard.HULLS.map(t => [t, `${t.toLocaleString('en-US')} tons`]), ['other', 'Another size']], odd ? 'other' : d.tons)}
      ${odd ? numberField('tons', 'Tons', d.tons, { min: 100, max: yard.MAX_TONS, step: 10 }) : ''}
      ${odd ? '' : select('customHull', 'Built as', [['', 'Standard hull, cheaper'], ['yes', 'Custom hull, any drives']], d.customHull ? 'yes' : '')}
      ${select('streamlined', 'Shape', [['yes', 'Streamlined, can land and skim'], ['', 'Not streamlined']], d.streamlined ? 'yes' : '')}</div></fieldset>
    <fieldset><legend>Drives</legend><div class="settings">
      ${select('jumpDrive', 'Jump drive', [['', 'None'], ...driveOptions(d, n => `jump-${n}`)], d.jumpDrive)}
      ${select('maneuverDrive', 'Maneuver drive', [['', 'None'], ...driveOptions(d, n => `${n} G`)], d.maneuverDrive)}
      ${select('plant', 'Power plant', driveOptions(d, n => `rating ${n}`), d.plant)}
      ${numberField('fuel', `Fuel, tons. ${yard.fuelNeeded(d)} needed`, d.fuel, { max: yard.MAX_TONS })}
      ${select('computer', 'Computer', yard.COMPUTERS.map(c => [c, `Model/${c}`]), d.computer)}</div></fieldset>
    <fieldset><legend>People and cargo</legend><div class="settings">
      ${numberField('staterooms', 'Staterooms', d.staterooms)}${numberField('highPassengers', 'High passengers', d.highPassengers)}
      ${numberField('lowBerths', 'Low berths', d.lowBerths)}${numberField('emergencyBerths', 'Emergency low berths', d.emergencyBerths)}</div></fieldset>
    <fieldset><legend>Weapons</legend><div class="settings">
      ${numberField('hardpoints', `Hardpoints, ${Math.floor(d.tons / 100)} at most`, d.hardpoints, { max: Math.floor(d.tons / 100) })}</div>${turrets.join('')}</fieldset>
    <fieldset><legend>Vehicles and small craft</legend><div class="settings">
      ${yard.VEHICLES.map((v, i) => numberField(`vehicle-${i}`, `${v.name}, ${v.tons} t`, d.vehicles[v.name] ?? 0, { max: 20 })).join('')}</div></fieldset>`;
}

/** Puts one changed field into the design, and keeps the rest sensible. */
function applyField(d, name, value) {
  const [part, i, n] = name.split('-');
  const count = Math.max(0, Math.floor(Number(value)) || 0);
  const drives = () => {
    const highest = Math.max(...[d.jumpDrive, d.maneuverDrive].map(l => yard.LETTERS.indexOf(l)));
    if (yard.LETTERS.indexOf(d.plant) < highest) d.plant = yard.LETTERS[highest];
    d.fuel = yard.fuelNeeded(d);
  };
  const hull = tons => {
    d.tons = Math.min(yard.MAX_TONS, Math.max(100, tons));
    d.customHull = d.customHull || !yard.HULLS.includes(d.tons);
    d.hardpoints = Math.min(d.hardpoints, Math.floor(d.tons / 100));
    for (const [key, least] of [['jumpDrive', 0], ['maneuverDrive', 0], ['plant', 1]]) {
      if ((d[key] || least) && !yard.potential(d[key], d.tons)) d[key] = yard.letterFor(1, d.tons) ?? d[key];
    }
    drives();
  };
  if (part === 'hull') {
    if (value !== 'other') d.customHull = false;
    hull(value === 'other' ? d.tons + 50 : Number(value));
  } else if (part === 'tons') hull(count);
  else if (part === 'customHull' || part === 'streamlined') d[part] = Boolean(value);
  else if (part === 'turret') d.turrets[i] = value ? { size: Number(value), weapons: (d.turrets[i]?.weapons ?? []).slice(0, Number(value)) } : null;
  else if (part === 'weapon') d.turrets[i].weapons[n] = value;
  else if (part === 'vehicle') d.vehicles[yard.VEHICLES[i].name] = count;
  else if (['jumpDrive', 'maneuverDrive', 'plant'].includes(part)) { d[part] = value; drives(); }
  else if (part === 'computer') d.computer = value;
  else d[part] = count;
  d.turrets.length = Math.min(d.turrets.length, d.hardpoints);
  Object.assign(d, { standard: false, type: d.standard ? '' : d.type, remark: '', reserved: 0, extraCrew: [] });
}

/** The bar that stays in sight while designing. What is wrong is listed under it. */
function totals(d) {
  const r = yard.inspect(d);
  const state = r.problems.length ? plural(r.problems.length, 'problem') : 'Ready to build';
  return `<p><strong>${performance(r)}</strong> <span>${r.cargo < 0 ? `${-r.cargo} tons over` : `${r.cargo} tons of cargo`}</span> <span>${million(r.cost)}</span> <span class="${r.problems.length ? 'wrong' : ''}">${state}</span></p>`;
}

export function designPage(id) {
  const d = store.read().ships[id];
  if (!d) return null;
  return {
    title: `Design: ${d.name}`,
    html: `${nameField(d.name, 'Ship name')}
      <div id="totals" aria-live="polite">${totals(d)}</div>
      <div id="problems">${problemList(yard.inspect(d))}</div>
      <form id="design">${designForm(d)}</form>
      <p class="buttons end"><a class="button" href="#/ship/${id}">Done</a><a class="button plain" href="#/rules/ship-design">Design rules</a></p>`,
    ready(root) {
      watchName(root, value => store.change(s => { s.ships[id].name = value; }));
      const form = root.querySelector('#design');
      form.addEventListener('submit', e => e.preventDefault());
      form.addEventListener('change', e => {
        const { name, value } = e.target;
        const changed = store.change(s => { applyField(s.ships[id], name, value); return s.ships[id]; });
        root.querySelector('#totals').innerHTML = totals(changed);
        root.querySelector('#problems').innerHTML = problemList(yard.inspect(changed));
        form.innerHTML = designForm(changed);
        form.elements[name]?.focus({ preventScroll: true });
      });
    },
  };
}
