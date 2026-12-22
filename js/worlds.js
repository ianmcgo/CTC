// The Worlds pages: subsector maps, world sheets, and the animal tables that belong to them.
import { escape } from './markup.js';
import { makeDice } from './dice.js';
import { hexCenter, hexPoints, star, triangle } from './figures.js';
import * as gen from './worldgen.js';
import { animalName, animalTable, behaviorText, TERRAINS } from './encounters.js';
import * as store from './store.js';
import { button, confirmThen, copy, facts, go, nameField, newestFirst, notesField, plural, select, watchName } from './ui.js';

const dice = makeDice();
const ZONES = { '': 'Green', amber: 'Amber', red: 'Red' };

/** A saved world is found by its own id, or by its subsector and hex. */
export function findWorld(data, id, hex) {
  return hex ? data.subsectors[id]?.worlds.find(w => w.hex === hex) : data.worlds[id];
}
export const worldKey = (id, hex) => (hex ? `${id}/${hex}` : id);

const worldLine = (w, key) => `<li><a href="#/world/${key}"><strong>${escape(w.name)}</strong>
  <span class="upp">${gen.profile(w)}</span>
  <span class="excerpt">${[w.hex, w.naval && 'naval base', w.scout && 'scout base', w.gasGiant && 'gas giant', w.zone && `${w.zone} zone`, ...gen.classes(w).map(c => c.toLowerCase())].filter(Boolean).join(', ')}</span></a></li>`;

export function worldsPage() {
  const { subsectors, worlds } = store.read();
  const maps = newestFirst(subsectors);
  const singles = newestFirst(worlds);
  return {
    title: 'Worlds',
    html: `<h1 class="rule">Worlds</h1>
      <p class="buttons top">${button('map', 'New subsector map')}${button('world', 'Single world', 'plain')}</p>
      ${select('density', 'Worlds on the map', [[-1, 'Few'], [0, 'As in the book'], [1, 'Many']], 0)}
      ${maps.length || singles.length ? '' : '<p class="hint">No worlds yet. A subsector map is 8 by 10 parsecs, with about 40 worlds to visit.</p>'}
      ${maps.length ? `<section><h2>Subsectors</h2><ul class="results">${maps.map(s => `<li><a href="#/subsector/${s.id}"><strong>${escape(s.title)}</strong><span class="where">${plural(s.worlds.length, 'world')}</span></a></li>`).join('')}</ul></section>` : ''}
      ${singles.length ? `<section><h2>Single worlds</h2><ul class="results">${singles.map(w => worldLine(w, w.id)).join('')}</ul></section>` : ''}`,
    actions: {
      map: () => go(`subsector/${store.add('subsectors', gen.makeSubsector(dice, { dm: Number(document.querySelector('#density').value) }))}`),
      world: () => go(`world/${store.add('worlds', gen.makeWorld(dice))}`),
    },
  };
}

/** The map. Every hex is a link, but only hexes with worlds are stops for the Tab key. */
function mapDrawing(sector) {
  const at = new Map(sector.worlds.map(w => [w.hex, w]));
  const spot = hex => hexCenter(Number(hex.slice(0, 2)), Number(hex.slice(2))).map(n => n + 2);
  const cells = [];
  const marks = [];
  for (let col = 1; col <= gen.COLUMNS; col++) {
    for (let row = 1; row <= gen.ROWS; row++) {
      const hex = gen.hexName(col, row);
      const [x, y] = spot(hex);
      const w = at.get(hex);
      const label = w ? `${w.name}, ${hex}, ${gen.profile(w)}` : `${hex}, empty`;
      cells.push(`<a href="#/world/${sector.id}/${hex}" ${w ? '' : 'tabindex="-1"'} aria-label="${escape(label)}">
        <polygon class="hex" points="${hexPoints(x, y)}"/></a>`);
      marks.push(w ? worldMarks(w, x, y) : `<text class="number" x="${x}" y="${y - 15}">${hex}</text>`);
    }
  }
  const routes = sector.routes.map(([a, b]) => {
    const [[x1, y1], [x2, y2]] = [spot(a), spot(b)];
    return `<line class="route" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  });
  return `<svg class="map" viewBox="0 0 379 550" role="group" aria-label="Map of ${escape(sector.title)}">
    <g>${cells.join('')}</g><g class="over">${routes.join('')}${marks.join('')}</g></svg>`;
}

const worldMarks = (w, x, y) => `
  ${w.zone ? `<polygon class="zone ${w.zone}" points="${hexPoints(x, y, 26.5)}"/>` : ''}
  <text class="port" x="${x}" y="${y - 10}">${w.starport}</text>
  <circle class="${w.hydrographics ? 'wet' : 'dry'}" cx="${x}" cy="${y}" r="5.5"/>
  ${w.naval ? star(x - 14, y - 7, 5) : ''}${w.scout ? triangle(x - 14, y + 6, 4) : ''}
  ${w.gasGiant ? `<circle class="solid" cx="${x + 14}" cy="${y - 7}" r="2.6"/>` : ''}
  <text class="world" x="${x}" y="${y + 18}">${escape(w.name.length > 9 ? `${w.name.slice(0, 8)}.` : w.name)}</text>`;

export function subsectorPage(id) {
  const sector = store.read().subsectors[id];
  if (!sector) return null;
  const worlds = [...sector.worlds].sort((a, b) => a.hex.localeCompare(b.hex));
  return {
    title: sector.title,
    html: `${nameField(sector.title, 'Subsector name')}
      <p class="source">Tap a hex to open it. An empty hex can be given a world.</p>
      <figure class="map-box">${mapDrawing(sector)}
        <figcaption class="note">Letter: starport. Star: naval base. Triangle: scout base. Dot: gas giant. Filled circle: open water. Red or amber edge: travel zone. Line: communication route.</figcaption></figure>
      <section><h2>${plural(worlds.length, 'world')}</h2><ul class="results">${worlds.map(w => worldLine(w, `${id}/${w.hex}`)).join('')}</ul></section>
      ${notesField(sector.notes)}
      <p class="buttons end">${button('copy', 'Copy the list as text', 'plain')}${button('routes', 'Redraw routes', 'plain')}${button('delete', 'Delete map', 'plain')}</p>
      <p class="hint">The book leaves zones and routes to the referee. The ones here are suggestions by the app.</p>`,
    ready(root) {
      watchName(root, value => store.change(d => { d.subsectors[id].title = value; }));
      root.querySelector('#notes').addEventListener('input', e => store.change(d => { d.subsectors[id].notes = e.target.value; }));
    },
    actions: {
      copy: target => copy(target, [sector.title, ...worlds.map(gen.listing)].join('\n')),
      routes: () => { store.change(d => { d.subsectors[id].routes = gen.suggestRoutes(d.subsectors[id].worlds); }); go(`subsector/${id}`); },
      delete: target => confirmThen(target, 'Tap again to delete the map and its worlds', () => {
        store.change(d => {
          delete d.subsectors[id];
          for (const [key, table] of Object.entries(d.animals)) if (table.world?.startsWith(`${id}/`)) delete d.animals[key];
          if (d.here.startsWith(`${id}/`)) d.here = '';
        });
        go('worlds');
      }),
    },
  };
}

const hours = h => (h < 1 ? `${Math.round(h * 60)} minutes` : `${h.toFixed(1)} hours`);

function reading(w) {
  const row = (chart, value) => gen.rowFor(chart, value);
  const port = row('starport-types', w.starport);
  const [, , km] = row('world-size', w.size);
  const [, air, needs] = row('atmosphere', w.atmosphere);
  const [, form, rule] = row('government', w.government);
  const line = (chart, digit, name, text) => `<tr><th scope="row"><a href="#/chart/${chart}">${name}</a></th><td class="num">${digit}</td><td>${text}</td></tr>`;
  return `<table class="reading"><tbody>
    ${line('starport-types', w.starport, 'Starport', `${port[1]}. ${{ None: 'No fuel' }[port[2]] ?? `${port[2]} fuel`}. ${{ None: 'No yard' }[port[3]] ?? port[3]}.`)}
    ${line('world-size', gen.digit(w.size), 'Size', w.size ? `${km} km across. Surface gravity ${(w.size / 8).toFixed(2)} G.` : 'Asteroid belt.')}
    ${line('atmosphere', gen.digit(w.atmosphere), 'Atmosphere', `${air}. ${needs === 'Nothing' ? 'Breathable' : `Needs: ${needs[0].toLowerCase()}${needs.slice(1)}`}.`)}
    ${line('hydrographics', gen.digit(w.hydrographics), 'Water', `${row('hydrographics', w.hydrographics)[1]}${/\d%/.test(row('hydrographics', w.hydrographics)[1]) ? ' of the surface' : ''}.`)}
    ${line('population', gen.digit(w.population), 'Population', `${w.population ? row('population', w.population)[1] : 'Nobody lives here'}.`)}
    ${line('government', gen.digit(w.government), 'Government', `${form}. ${rule}.`)}
    ${line('law-level', gen.digit(w.law), 'Law level', w.law ? `Forbidden: ${lawText(w.law)}. Throw ${w.law}+ to stay out of trouble with officers.` : 'Nothing is forbidden.')}
    ${line('tech-weapons', gen.digit(w.tech), 'Tech level', techText(w.tech))}
  </tbody></table>`;
}

const lower = text => (/^[A-Z][a-z]/.test(text) ? text[0].toLowerCase() + text.slice(1) : text);
export const lawText = law => `${lower(gen.rowFor('law-level', Math.min(law, 9))[1])}${law > 1 ? ', and everything on the lower levels' : ''}`;
const techText = tech => {
  const [, personal, , , computers] = gen.rowFor('tech-weapons', String(tech));
  const [, , land, air, space] = gen.rowFor('tech-transport', String(tech));
  const newest = [personal, computers, land, air, space].filter(t => t !== '–');
  return `Level ${tech}.${newest.length ? ` New at this level: ${newest.join('; ')}.` : ''}`;
};

export function worldPage(id, hex) {
  const data = store.read();
  const sector = hex && data.subsectors[id];
  if (hex && (!sector || !/^0[1-8](0[1-9]|10)$/.test(hex))) return null;
  const w = findWorld(data, id, hex);
  const key = worldKey(id, hex);
  const back = sector ? `<p class="source"><a href="#/subsector/${id}">${escape(sector.title)}</a> ${hex}</p>` : '';
  if (!w) {
    if (!hex) return null;
    return {
      title: `Hex ${hex}`,
      html: `<h1 class="rule">Hex ${hex}</h1>${back}<p>Empty space.</p><p class="buttons">${button('add', 'Put a world here')}</p>`,
      actions: {
        add: () => {
          store.change(d => { d.subsectors[id].worlds.push({ ...gen.makeWorld(dice), hex }); });
          go(`world/${key}`);
        },
      },
    };
  }
  const edit = action => store.change(d => action(findWorld(d, id, hex), d));
  const tables = newestFirst(data.animals).filter(t => t.world === key);
  const near = sector ? sector.worlds.filter(o => o !== w).map(o => [gen.distance(hex, o.hex), o]).filter(o => o[0] <= 2).sort((a, b) => a[0] - b[0]) : [];
  const kinds = gen.classes(w);
  return {
    title: w.name,
    html: `${nameField(w.name, 'World name')}${back}
      <p class="format"><span class="upp big">${gen.profile(w)}</span></p>
      <p>${[w.naval && 'Naval base', w.scout && 'Scout base', w.gasGiant ? 'Gas giant in the system' : 'No gas giant', w.zone && `<strong>${ZONES[w.zone]} travel zone</strong>`].filter(Boolean).join('. ')}.
        ${kinds.length ? `${kinds.join('. ')}.` : ''}</p>
      ${reading(w)}
      ${w.size ? `<p>From the surface to a safe jump point, 100 diameters out: ${hours(gen.hoursToJump(w.size, 1))} at 1 G, ${hours(gen.hoursToJump(w.size, 2))} at 2 G.</p>` : ''}
      <p class="buttons">${button('play', 'Go here to play')}</p>
      ${near.length ? `<section><h2>Within two parsecs</h2><ul class="results">${near.map(([d, o]) => `<li><a href="#/world/${id}/${o.hex}"><strong>${escape(o.name)}</strong><span class="where">${plural(d, 'parsec')}</span><span class="excerpt">${gen.profile(o)}</span></a></li>`).join('')}</ul></section>` : ''}
      <section><h2>Animals</h2>${tableMaker()}
        ${tables.length ? `<ul class="results">${tables.map(t => tableLine(t)).join('')}</ul>` : ''}</section>
      ${notesField(w.notes)}
      <details class="contents"><summary>Change this world</summary>
        <p><label for="profile">Profile</label></p>
        <p class="buttons"><input id="profile" class="field" value="${gen.profile(w)}" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-describedby="profile-error">${button('profile', 'Use it', 'plain')}</p>
        <p id="profile-error" class="hint" aria-live="polite">Starport, size, atmosphere, water, population, government, law, then tech level.</p>
        ${select('zone', 'Travel zone', Object.entries(ZONES), w.zone)}
        <p class="buttons">${['naval', 'scout', 'gasGiant'].map(k => `<button type="button" class="plain" data-do="toggle" data-key="${k}">${w[k] ? 'Remove' : 'Add'} ${{ naval: 'naval base', scout: 'scout base', gasGiant: 'gas giant' }[k]}</button>`).join('')}</p>
        <p class="buttons">${button('again', 'Throw a new world', 'plain')}${button('delete', 'Delete world', 'plain')}</p></details>`,
    ready(root) {
      watchName(root, value => edit(o => { o.name = value; }));
      root.querySelector('#notes').addEventListener('input', e => edit(o => { o.notes = e.target.value; }));
      root.querySelector('#zone').addEventListener('change', e => { edit(o => { o.zone = e.target.value; }); go(`world/${key}`); });
    },
    actions: {
      play: () => { store.change(d => { d.here = key; }); go('play'); },
      table: () => go(`animals/${makeTable(w, key)}`),
      toggle: target => { edit(o => { o[target.dataset.key] = !o[target.dataset.key]; }); go(`world/${key}`); },
      profile() {
        const parsed = gen.parseProfile(document.querySelector('#profile').value);
        if (!parsed) document.querySelector('#profile-error').textContent = 'That is not a profile. It should look like A788899-A.';
        else { edit(o => Object.assign(o, parsed)); go(`world/${key}`); }
      },
      again: target => confirmThen(target, 'Tap again to replace this one', () => {
        edit(o => Object.assign(o, gen.makeWorld(dice, o.name)));
        go(`world/${key}`);
      }),
      delete: target => confirmThen(target, 'Tap again to delete', () => {
        store.change(d => {
          if (hex) {
            const s = d.subsectors[id];
            s.worlds = s.worlds.filter(o => o.hex !== hex);
            s.routes = s.routes.filter(r => !r.includes(hex));
          } else delete d.worlds[id];
          for (const t of tables) delete d.animals[t.id];
          if (d.here === key) d.here = '';
        });
        go(hex ? `subsector/${id}` : 'worlds');
      }),
    },
  };
}

/* Animal tables */

export const tableMaker = () => `<div class="settings">${select('terrain', 'Terrain', TERRAINS)}${select('lines', 'Lines', [['two', '11, thrown on 2D'], ['one', '6, thrown on 1D']])}</div>
  <p class="buttons">${button('table', 'Make an animal table', 'plain')}</p>`;

/** Makes a table from the choices on the page and saves it. */
export function makeTable(world, key = '') {
  const value = id => document.querySelector(`#${id}`).value;
  const table = animalTable(dice, value('terrain'), world ?? {}, value('lines') === 'two');
  return store.add('animals', { ...table, world: key, place: world?.name ?? '' });
}

export const tableLine = t => `<li><a href="#/animals/${t.id}"><strong>${t.terrain}</strong><span class="where">${escape(t.place || 'Any world')}</span></a></li>`;

const animalText = a => `${a.count} ${animalName(a)}, ${a.weight.toLocaleString('en-US')} kg, hits ${a.hits.join('/')}, armor ${lower(a.armor)}, wounds ${a.wounds}, ${lower(a.weapon)}, ${behaviorText(a)}`;

export const animalCard = a => (a.event
  ? `<strong>${a.event.name}.</strong> ${escape(a.event.text)}`
  : `<strong>${a.count} ${animalName(a)}</strong> ${facts([['Weight', `${a.weight.toLocaleString('en-US')} kg`], ['Hits', a.hits.join('/')], ['Armor', a.armor], ['Wounds', `${a.wounds}, ${lower(a.weapon)}`], ['Behavior', behaviorText(a)]])}`);

/** Which line of a table a throw gives. */
export function throwOnTable(t) {
  const roll = t.twoDice ? dice.two() : dice.one();
  return { roll, line: t.rows.find(r => Number(r.roll) === roll) };
}

export function animalsPage(id) {
  const t = store.read().animals[id];
  if (!t) return null;
  const [worldId, hex] = t.world.split('/');
  return {
    title: `Animals: ${t.terrain}`,
    html: `<h1 class="rule">${t.terrain}</h1>
      <p class="source">Animals${t.world ? ` of <a href="#/world/${worldKey(worldId, hex)}">${escape(t.place)}</a>` : ''}</p>
      <p class="buttons">${button('throw', `Throw ${t.twoDice ? '2D' : '1D'} on this table`)}</p>
      <div id="threw" aria-live="polite"></div>
      <ol class="animals">${t.rows.map(r => `<li data-roll="${r.roll}"><span class="roll">${r.roll}</span><div>${animalCard(r)}</div></li>`).join('')}</ol>
      <p class="hint">Hits are to unconscious, then to death. A is the throw to attack, F to flee, S speed. They are thrown in the order shown. <a href="#/rules/animals/animal-meet">Meeting animals</a></p>
      <p class="buttons end">${button('copy', 'Copy as text', 'plain')}${button('delete', 'Delete table', 'plain')}</p>`,
    actions: {
      throw() {
        const { roll, line } = throwOnTable(t);
        document.querySelector('#threw').innerHTML = `<div class="threw"><p>Threw ${roll}.</p><div>${animalCard(line)}</div></div>`;
      },
      copy: target => copy(target, [`${t.terrain}${t.place ? `, ${t.place}` : ''}`, ...t.rows.map(r => `${r.roll}. ${r.event ? `Event: ${r.event.name}. ${r.event.text}` : animalText(r)}`)].join('\n')),
      delete: target => confirmThen(target, 'Tap again to delete', () => { store.remove('animals', id); go(t.world ? `world/${t.world}` : 'play'); }),
    },
  };
}
