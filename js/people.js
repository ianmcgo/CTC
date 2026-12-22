// The People pages: saved characters and teams, the character sheet, and step by step creation.
import { escape } from './markup.js';
import { chapters } from './library.js';
import { makeDice } from './dice.js';
import * as career from './career.js';
import { finish, makeCharacter, makeName, makeTeam, TEAMS } from './recruit.js';
import * as store from './store.js';

const dice = makeDice();
const button = (action, label, kind = '') => `<button type="button" class="${kind || 'button'}" data-do="${action}">${label}</button>`;
const byDate = items => Object.values(items).sort((a, b) => b.made - a.made);

const personLine = (c, post) => `<a href="#/person/${c.id}"><strong>${escape(c.name)}</strong>
  <span class="where">${post ? escape(post) : career.upp(c)}</span>
  <span class="excerpt">${escape(career.careerText(c))}, ${post ? `${career.upp(c)}, ` : ''}age ${c.age}${career.skillText(c) ? `. ${escape(career.skillText(c))}` : ''}</span></a>`;

export function peoplePage() {
  const { people, teams, draft } = store.read();
  const loners = byDate(people).filter(c => !teams[c.team]);
  const nobody = !loners.length && !Object.keys(teams).length;
  return {
    title: 'People',
    html: `<h1 class="rule">People</h1>
      <p class="buttons top"><a class="button" href="#/create">${draft ? 'Go on with your character' : 'Create a character'}</a>
        ${button('quick', 'Quick character', 'plain')}<a class="button plain" href="#/team/new">New team</a></p>
      ${nobody ? '<p class="hint">Nobody here yet. Create a character throw by throw, or let the app play a whole career for you.</p>' : ''}
      ${byDate(teams).map(t => `<section><h2><a href="#/team/${t.id}">${escape(t.title)}</a></h2>
        <ul class="results">${t.members.map(m => `<li>${personLine(people[m.id], m.post)}</li>`).join('')}</ul></section>`).join('')}
      ${loners.length ? `<section><h2>Characters</h2><ul class="results">${loners.map(c => `<li>${personLine(c)}</li>`).join('')}</ul></section>` : ''}`,
    actions: { quick: () => go(`person/${store.savePerson(makeCharacter())}`) },
  };
}

export function teamPage(id) {
  if (id === 'new') {
    return {
      title: 'New team',
      html: `<h1 class="rule">New Team</h1><p class="hint">Everyone gets a full career by the rules.</p>
        <ul class="results">${TEAMS.map(t => `<li><button type="button" class="row" data-do="make" data-kind="${t.id}">
          <strong>${t.title}</strong><span class="where">${t.posts.length} people</span><span class="excerpt">${t.text}</span></button></li>`).join('')}</ul>`,
      actions: { make: target => go(`team/${store.saveTeam(makeTeam(target.dataset.kind))}`) },
    };
  }
  const { teams, people } = store.read();
  const team = teams[id];
  if (!team) return null;
  return {
    title: team.title,
    html: `${nameField(team.title, 'Team name')}
      <div class="team">${team.members.map(m => `<section class="card"><h2><a href="#/person/${m.id}">${escape(people[m.id].name)}</a></h2>
        <p class="post">${escape(m.post)}</p>${sheetLines(people[m.id])}</section>`).join('')}</div>
      <p class="buttons end">${button('copy', 'Copy as text', 'plain')}${button('delete', 'Delete team', 'plain')}</p>`,
    ready: root => watchName(root, value => store.change(d => { d.teams[id].title = value; })),
    actions: {
      copy: target => copy(target, team.members.map(m => asText(people[m.id], m.post)).join('\n\n')),
      delete: target => confirmThen(target, 'Tap again to delete everyone in it', () => { store.deleteTeam(id); go('people'); }),
    },
  };
}

const nameField = (value, label) => `<h1 class="rule"><input class="name" id="name" value="${escape(value)}" aria-label="${label}" autocomplete="off" spellcheck="false" enterkeyhint="done"></h1>`;

function watchName(root, save) {
  const input = root.querySelector('#name');
  const old = input.value;
  input.addEventListener('change', () => {
    input.value = input.value.trim() || old;
    save(input.value);
  });
  input.addEventListener('keydown', e => { if (e.key === 'Enter') input.blur(); });
}

const sections = new Map(chapters.find(c => c.id === 'skills').sections.map(s => [s.title.toLowerCase(), s.id]));
function skillLink(name) {
  const id = { Admin: 'admin', Pilot: 'pilot' }[name] ?? sections.get(name.toLowerCase())
    ?? (career.CHOICES.Vehicle.includes(name) ? 'vehicle' : 'weapon-skills');
  return `<a href="#/rules/skills/${id}">${name}</a>`;
}

function sheetLines(c) {
  const skills = Object.entries(c.skills).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const items = [...c.items, ...(c.ship ? [career.shipText(c.ship)] : [])];
  return `<p class="format"><strong>${escape(career.careerText(c))}</strong> <span class="upp">${career.upp(c)}</span>
      Age ${c.age}, ${c.terms} ${c.terms === 1 ? 'term' : 'terms'}, ${career.credits(c.cash)}</p>
    <p>${skills.length ? skills.map(([name, level]) => `${name}-${level}`).join(', ') : 'No skills'}</p>
    ${items.length ? `<p class="items">${items.map(escape).join(', ')}</p>` : ''}`;
}

const statGrid = c => `<dl class="stats">${career.STATS.map((name, i) => `<div><dt>${name}</dt><dd>${c.stats[i].toString(16).toUpperCase()}</dd></div>`).join('')}</dl>`;

const history = c => `<ol class="history">${c.log.map(l => `<li><span>${l.term ? `Term ${l.term}` : 'Start'}</span> ${escape(l.text)}</li>`).join('')}</ol>`;

export function personPage(id) {
  const c = store.read().people[id];
  if (!c) return null;
  const edit = change => { store.change(d => change(d.people[id])); go(`person/${id}`); };
  const skills = Object.entries(c.skills).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const passages = [...new Set(c.items.filter(i => career.PASSAGE_PRICES[i]))];
  const title = career.nobleTitle(c);
  const pay = career.pension(c);
  return {
    title: c.name,
    html: `${nameField(c.name, 'Name')}
      <p class="format"><strong>${escape(career.careerText(c))}</strong> <span class="upp">${career.upp(c)}</span>
        Age ${c.age}, ${c.terms} ${c.terms === 1 ? 'term' : 'terms'}</p>
      ${title ? `<p>Social Standing gives the title ${escape(title)}.</p>` : ''}
      ${statGrid(c)}
      <section><h2>Skills</h2>${skills.length ? `<ul class="skills">${skills.map(([n, l]) => `<li>${skillLink(n)}<strong>${l}</strong></li>`).join('')}</ul>` : '<p>None.</p>'}
        <p class="hint">Level-0 in every weapon.</p></section>
      <section><h2>Money and belongings</h2>
        <p>${career.credits(c.cash)}${pay ? `, and ${career.credits(pay)} a year in retirement pay` : ''}</p>
        ${c.items.length || c.ship ? `<ul>${c.items.map(i => `<li>${escape(i)}</li>`).join('')}${c.ship ? `<li>${escape(career.shipText(c.ship))}</li>` : ''}</ul>` : ''}
        ${passages.length ? `<p class="buttons">${passages.map(p => `<button type="button" class="plain" data-do="sell" data-item="${p}">Sell a ${p.toLowerCase()} for ${career.credits(career.PASSAGE_PRICES[p] * 0.9)}</button>`).join('')}</p>` : ''}</section>
      <section><h2><label for="notes">Notes</label></h2><textarea id="notes" rows="4">${escape(c.notes ?? '')}</textarea></section>
      <details class="contents"><summary>Every throw of the career</summary>${history(c)}</details>
      <p class="buttons end">${button('copy', 'Copy as text', 'plain')}${button('delete', 'Delete', 'plain')}</p>`,
    ready(root) {
      watchName(root, value => store.change(d => { d.people[id].name = value; }));
      root.querySelector('#notes').addEventListener('input', e => store.change(d => { d.people[id].notes = e.target.value; }));
    },
    actions: {
      sell: target => edit(person => career.sellPassage(person, target.dataset.item)),
      copy: target => copy(target, asText(store.read().people[id])),
      delete: target => confirmThen(target, 'Tap again to delete', () => { store.deletePerson(id); go('people'); }),
    },
  };
}

function asText(c, post) {
  const items = [...c.items, ...(c.ship ? [career.shipText(c.ship)] : [])].join(', ');
  return [`${c.name}${post ? `, ${post}` : ''}`,
    `${career.careerText(c)}  ${career.upp(c)}  Age ${c.age}  ${c.terms} terms  ${career.credits(c.cash)}`,
    career.skillText(c), items, c.notes].filter(Boolean).join('\n');
}

async function copy(target, text) {
  try {
    await navigator.clipboard.writeText(text);
    target.textContent = 'Copied';
  } catch {
    target.textContent = 'Copying is blocked here';
  }
}

function confirmThen(target, question, action) {
  if (target.dataset.sure) action();
  else {
    target.dataset.sure = 'yes';
    target.textContent = question;
  }
}

function go(route) {
  if (location.hash === `#/${route}`) dispatchEvent(new HashChangeEvent('hashchange'));
  else location.hash = `#/${route}`;
}

/* Creation, step by step. The unfinished character is saved after every throw. */

const oddsText = odds => `${odds.target}+${odds.dm ? `, DM +${odds.dm}` : ''} (${career.chance(odds)}%)`;

const steps = {
  service: c => `<h2>Choose a service</h2>
    <p>One try to enlist. If they refuse you, the draft picks for you.</p>
    <ul class="results">${career.SERVICES.map(s => `<li><button type="button" class="row" data-do="enlist" data-service="${s}"><strong>${s}</strong>
      <span class="where">Enlist ${oddsText(career.odds(c, 'enlist', s))}</span>
      <span class="excerpt">Survive each term ${oddsText(career.odds(c, 'survive', s))}</span></button></li>`).join('')}</ul>
    <fieldset class="choice"><legend>If a survival throw fails</legend>
      <label><input type="radio" name="mercy" value="yes" ${c.mercy ? 'checked' : ''}> Injured and discharged</label>
      <label><input type="radio" name="mercy" value="" ${c.mercy ? '' : 'checked'}> Dead, start again</label></fieldset>
    <p class="buttons">${button('again', 'Throw new characteristics', 'plain')}</p>`,
  term: c => `<h2>Term ${c.terms + 1}</h2>
    <p>Survival ${oddsText(career.odds(c, 'survive'))}.${career.odds(c, 'commission').target && !c.rank && !(c.drafted && !c.terms) ? ` Commission ${oddsText(career.odds(c, 'commission'))}.` : ''}${career.odds(c, 'promote').target ? ` Promotion ${oddsText(career.odds(c, 'promote'))}.` : ''}</p>
    <p class="buttons">${button('serve', 'Serve four years')}</p>`,
  skills: c => `<h2>${c.skillRolls} ${c.skillRolls === 1 ? 'skill' : 'skills'} to learn</h2><p>Pick a table, then the die decides.</p>
    <ul class="results">${career.openTables(c).map(t => `<li><button type="button" class="row" data-do="skill" data-table="${t.id}"><strong>${t.title}</strong>
      <span class="excerpt">${career.tableFor(c, t.id).join(', ')}</span></button></li>`).join('')}</ul>`,
  reenlist: c => `<h2>Stay or leave?</h2>
    <p>${career.mayStay(c) ? `Staying needs ${oddsText(career.odds(c, 'reenlist'))}.` : 'Seven terms is the most you may choose.'} A throw of 12 keeps you in whatever you want.
      ${c.terms + 1 >= 4 && career.mayStay(c) ? ' Another term brings aging throws.' : ''}</p>
    <p class="buttons">${career.mayStay(c) ? button('stay', 'Stay for another term') : ''}${button('leave', 'Leave the service', career.mayStay(c) ? 'plain' : '')}</p>`,
  muster: c => `<h2>${c.musterRolls} mustering out ${c.musterRolls === 1 ? 'throw' : 'throws'}</h2>
    <ul class="results"><li><button type="button" class="row" data-do="muster" data-table="benefits"><strong>Benefits${c.rank >= 5 ? ', DM +1' : ''}</strong>
      <span class="excerpt">${career.tableFor(c, 'benefits').join(', ')}</span></button></li>
    ${career.mayRollCash(c) ? `<li><button type="button" class="row" data-do="muster" data-table="cash"><strong>Cash${c.skills.Gambling ? ', DM +1' : ''}</strong>
      <span class="where">${3 - c.cashRolls} left</span><span class="excerpt">Cr${career.tableFor(c, 'cash').join(', ')}</span></button></li>` : ''}</ul>`,
  done: c => `<h2>Ready to travel</h2>
    <p><label for="new-name"><strong>Name</strong></label></p>
    <p class="buttons"><input id="new-name" class="field" value="${escape(c.name)}" autocomplete="off" spellcheck="false">${button('name', 'Another name', 'plain')}</p>
    <p class="buttons">${button('save', 'Save character')}${button('restart', 'Discard', 'plain')}</p>`,
  dead: () => `<h2>Died in service</h2><p>The book says to start again.</p><p class="buttons">${button('again', 'Throw a new character')}</p>`,
  choice: c => {
    const what = { 'Blade Cbt': 'Name the blade', 'Gun Cbt': 'Name the gun', Vehicle: 'Name the vehicle' }[c.choice.kind];
    return `<h2>${what}</h2><p class="buttons">${career.choiceOptions(c).map(o => `<button type="button" class="plain" data-do="choose" data-option="${o}">${o}${c.skills[o] ? `, level ${c.skills[o]}` : ''}</button>`).join('')}</p>
      ${c.choice.kind === 'Vehicle' ? '' : '<p><a href="#/chart/blades-guns">Which weapon suits these characteristics?</a></p>'}`;
  },
};

export function createPage() {
  const c = store.read().draft ?? store.change(d => (d.draft = career.newCharacter(dice)));
  if (c.phase === 'done' && !c.name) {
    c.name = makeName();
    store.change(d => { d.draft = c; });
  }
  const step = action => target => {
    action(target);
    store.change(d => { d.draft = c; });
    go('create');
  };
  const recent = c.log.slice(c.seen ?? 0);
  return {
    title: 'Create a character',
    html: `<h1 class="rule">New Character</h1>
      <p class="format">${c.service ? `<strong>${c.service}${c.rank ? `, ${career.rankTitle(c)}` : ''}</strong> ` : ''}<span class="upp">${career.upp(c)}</span> Age ${c.age}</p>
      ${statGrid(c)}
      ${career.skillText(c) ? `<p>${career.skillText(c)}</p>` : ''}
      ${c.phase === 'muster' || c.phase === 'done' ? `<p>${[career.credits(c.cash), ...c.items, ...(c.ship ? [career.shipText(c.ship)] : [])].map(escape).join(', ')}</p>` : ''}
      <div class="threw" aria-live="polite">${recent.map(l => `<p>${escape(l.text)}</p>`).join('')}</div>
      <section class="step">${steps[c.choice ? 'choice' : c.phase](c)}</section>
      ${['done', 'dead'].includes(c.phase) ? '' : `<p class="buttons end">${button('finish', 'Play the rest for me', 'plain')}${c.phase === 'service' ? '' : button('restart', 'Start over', 'plain')}</p>`}
      <details class="contents"><summary>Every throw so far</summary>${history(c)}</details>`,
    ready(root) {
      root.querySelector('[name=mercy]')?.closest('fieldset').addEventListener('change', e => {
        c.mercy = Boolean(e.target.value);
        store.change(d => { d.draft = c; });
      });
      root.querySelector('#new-name')?.addEventListener('input', e => {
        c.name = e.target.value;
        store.change(d => { d.draft = c; });
      });
    },
    actions: {
      ...Object.fromEntries(Object.entries({
        enlist: t => career.enlist(c, t.dataset.service, dice),
        serve: () => career.serveTerm(c, dice),
        skill: t => career.rollSkill(c, t.dataset.table, dice),
        choose: t => career.choose(c, t.dataset.option, dice),
        stay: () => career.reenlist(c, true, dice),
        leave: () => career.reenlist(c, false, dice),
        muster: t => career.rollMuster(c, t.dataset.table, dice),
        finish: () => finish(c, dice),
        name: () => { c.name = makeName(); },
      }).map(([name, action]) => [name, step(t => { c.seen = c.log.length; action(t); })])),
      again: () => { store.change(d => { d.draft = null; }); go('create'); },
      restart: target => confirmThen(target, 'Tap again to throw this one away', () => { store.change(d => { d.draft = null; }); go('create'); }),
      save: () => {
        const { seen, ...character } = c;
        character.name = character.name.trim() || makeName();
        const id = store.savePerson(character);
        store.change(d => { d.draft = null; });
        go(`person/${id}`);
      },
    },
  };
}
