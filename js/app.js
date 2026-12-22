// Page frame and router. Every page has an address after the #, so links and the back button work.
import { books, chapters, charts, chaptersOf, getChapter, getChart, sectionShowing, search } from './library.js';
import { render, chartTable, escape } from './markup.js';
import { peoplePage, personPage, teamPage, createPage } from './people.js';
import { shipsPage, standardPage, shipPage, designPage } from './ships.js';
import { worldsPage, subsectorPage, worldPage, animalsPage } from './worlds.js';
import { playPage } from './play.js';
import { soloPage } from './solo.js';
import { backup, restore } from './store.js';
import { fillArt, loadPack, countPictures, removePictures } from './art.js';

const main = document.querySelector('main');

const bookPage = (book, page) => `<p class="source">Book ${book}, page ${page}</p>`;
const heading = (title, book) => `<h1 class="rule" ${book ? `data-book="${book}"` : ''}>${escape(title)}</h1>`;

function home() {
  return {
    title: 'Rules',
    html: `<h1 class="rule">Rules</h1>
      ${searchForm('')}
      <div class="shelf">${books.map(book => `
        <section class="book" data-book="${book.number}">
          <h2><span>Book ${book.number}</span> ${book.title}</h2>
          <ul>${chaptersOf(book.number).map(c => `<li><a href="#/rules/${c.id}">${escape(c.title)}</a></li>`).join('')}</ul>
        </section>`).join('')}
      </div>`,
  };
}

function chapterPage(id, sectionId) {
  const chapter = getChapter(id);
  if (!chapter) return null;
  const at = chapters.indexOf(chapter);
  const step = (c, label) => c ? `<a href="#/rules/${c.id}"><span>${label}</span> ${escape(c.title)}</a>` : '<span></span>';
  return {
    title: chapter.title,
    target: sectionId,
    html: `${heading(chapter.title, chapter.book)}
      ${bookPage(chapter.book, chapter.page)}
      ${chapter.sections.length > 1 ? `<details class="contents" ${matchMedia('(min-width: 64rem)').matches ? 'open' : ''}>
        <summary>In this chapter</summary>
        <ul>${chapter.sections.map(s => `<li><a href="#/rules/${chapter.id}/${s.id}">${escape(s.title)}</a></li>`).join('')}</ul>
      </details>` : ''}
      ${chapter.sections.map(s => `<section id="${s.id}" tabindex="-1">
        <h2>${escape(s.title)} <small>p. ${s.page}</small></h2>${render(s.text)}</section>`).join('')}
      <nav class="steps" aria-label="Chapters">${step(chapters[at - 1], 'Previous')}${step(chapters[at + 1], 'Next')}</nav>`,
  };
}

function chartPage(id) {
  const chart = getChart(id);
  if (!chart) return null;
  const { chapter, section } = sectionShowing(id);
  return {
    title: chart.title,
    html: `${heading(chart.title, chart.book)}
      ${bookPage(chart.book, chart.page)}
      <figure class="chart">${chartTable(chart)}${chart.note ? `<figcaption class="note">${escape(chart.note)}</figcaption>` : ''}</figure>
      <p><a href="#/rules/${chapter.id}/${section.id}">Rules for this chart: ${escape(section.title)}</a></p>`,
  };
}

function chartsPage() {
  return {
    title: 'Charts',
    html: `<h1 class="rule">Charts</h1>
      <div class="shelf">${books.map(book => `
        <section class="book" data-book="${book.number}">
          <h2><span>Book ${book.number}</span> ${book.title}</h2>
          <ul>${charts.filter(c => c.book === book.number).map(c => `<li><a href="#/chart/${c.id}">${escape(c.title)}</a></li>`).join('')}</ul>
        </section>`).join('')}
      </div>`,
  };
}

const searchForm = query => `<form class="search" role="search">
    <label for="q">Search the rules and charts</label>
    <input id="q" type="search" name="q" value="${escape(query)}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">
  </form>`;

function results(query) {
  if (!query.trim()) return '<p class="hint">Type a word, such as shotgun, vacc suit or misjump.</p>';
  const hits = search(query);
  if (!hits.length) return `<p class="hint">Nothing found for “${escape(query)}”. Try fewer or shorter words.</p>`;
  const shown = hits.slice(0, 40);
  return `<p class="hint">${hits.length} ${hits.length === 1 ? 'result' : 'results'}${hits.length > 40 ? ', best 40 shown' : ''}</p>
    <ul class="results">${shown.map(hit => `<li><a href="${hit.href}"><strong>${escape(hit.title)}</strong>
      <span class="where">${escape(hit.where)}</span><span class="excerpt">${escape(hit.excerpt)}</span></a></li>`).join('')}</ul>`;
}

function searchPage(query = '') {
  return {
    title: 'Search',
    html: `<h1 class="rule">Search</h1>${searchForm(query)}<div id="results" aria-live="polite">${results(query)}</div>`,
    ready() {
      const input = main.querySelector('#q');
      input.focus();
      input.setSelectionRange(query.length, query.length);
      input.addEventListener('input', () => {
        main.querySelector('#results').innerHTML = results(input.value);
        history.replaceState(null, '', `#/search/${encodeURIComponent(input.value)}`);
        current = location.hash;
      });
    },
  };
}

function settingsPage() {
  const theme = localStorage.getItem('theme') ?? 'auto';
  const option = (value, label) => `<label><input type="radio" name="theme" value="${value}" ${theme === value ? 'checked' : ''}> ${label}</label>`;
  return {
    title: 'Settings',
    html: `<h1 class="rule">Settings</h1>
      <fieldset class="choice"><legend>Colors</legend>
        ${option('auto', 'Same as my device')}${option('light', 'White pages')}${option('dark', 'Black pages')}</fieldset>
      <section><h2>Book pictures</h2>
        <p id="picture-state"></p>
        <p class="buttons"><label class="button">Load picture file<input id="pack" type="file" class="visually-hidden"></label>
          <button type="button" id="remove" class="plain" hidden>Remove pictures</button></p></section>
      <section><h2>Backup</h2>
        <p id="backup-state">Everything you make is kept in this browser only. Save a backup now and then, or to move them to another device.</p>
        <p class="buttons"><button type="button" class="button" id="backup">Save a backup</button>
          <label class="button plain">Load a backup<input id="restore" type="file" class="visually-hidden"></label></p></section>
      <section><h2>Use it offline</h2>
        <p>After the first visit the whole library works without a connection. Add this page to your home screen to open it like an app.</p></section>
      <section><h2>About</h2>
        <p>A personal reference for playing Classic Traveller, 1981 edition. The rules are summarized in new words, and the charts include the published errata. It is not an official product. Traveller is a trademark of its owner.</p></section>`,
    ready() {
      main.querySelector('fieldset').addEventListener('change', e => {
        localStorage.setItem('theme', e.target.value);
        applyTheme();
      });
      const state = main.querySelector('#picture-state');
      const remove = main.querySelector('#remove');
      const show = async () => {
        const count = await countPictures();
        state.textContent = count ? `${count} ${count === 1 ? 'picture is' : 'pictures are'} on this device.` : 'No pictures are on this device. Everything else works without them.';
        remove.hidden = !count;
      };
      main.querySelector('#pack').addEventListener('change', async e => {
        const [file] = e.target.files;
        if (!file) return;
        try {
          await loadPack(file);
          await show();
        } catch (error) {
          state.textContent = error.message;
        }
        e.target.value = '';
      });
      const backupState = main.querySelector('#backup-state');
      main.querySelector('#backup').addEventListener('click', () => {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(new Blob([backup()], { type: 'application/json' }));
        link.download = `traveller-backup-${new Date().toISOString().slice(0, 10)}.json`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 60000);
      });
      main.querySelector('#restore').addEventListener('change', async e => {
        const [file] = e.target.files;
        if (!file) return;
        try {
          const count = restore(await file.text());
          backupState.textContent = `${count} ${count === 1 ? 'thing' : 'things'} loaded.`;
        } catch (error) {
          backupState.textContent = error.message;
        }
        e.target.value = '';
      });
      remove.addEventListener('click', async () => { await removePictures(); show(); });
      show();
    },
  };
}

const notFound = () => ({
  title: 'Not found',
  html: `<h1 class="rule">Misjump</h1><p>There is no page here. The link may be old.</p><p><a href="#/">Back to the rules</a></p>`,
});

const routes = { '': home, rules: chapterPage, charts: chartsPage, chart: chartPage, search: searchPage, settings: settingsPage,
  people: peoplePage, person: personPage, team: teamPage, create: createPage,
  ships: shipsPage, standard: standardPage, ship: shipPage, design: designPage,
  worlds: worldsPage, subsector: subsectorPage, world: worldPage, play: playPage, solo: soloPage, animals: animalsPage };
const tabOf = { '': 'rules', rules: 'rules', charts: 'charts', chart: 'charts', search: 'search', settings: 'settings',
  people: 'people', person: 'people', team: 'people', create: 'people',
  ships: 'ships', standard: 'ships', ship: 'ships', design: 'ships',
  worlds: 'worlds', subsector: 'worlds', world: 'worlds', play: 'play', solo: 'play', animals: 'play' };

function applyTheme() {
  const theme = localStorage.getItem('theme');
  if (theme && theme !== 'auto') document.documentElement.dataset.theme = theme;
  else delete document.documentElement.dataset.theme;
}

const scrolls = new Map(); // where the reader was on each page, for the back button
let current = null;
let goingBack = false;
let actions = {}; // what the buttons on this page do, by their data-do name

/** Marks charts that are wider than the screen, and whether more columns are out of sight to the right. */
function markWideCharts() {
  for (const box of main.querySelectorAll('.table-scroll')) {
    const mark = () => {
      box.classList.toggle('wide', box.scrollWidth > box.clientWidth + 1);
      box.classList.toggle('more', box.scrollLeft + box.clientWidth < box.scrollWidth - 1);
    };
    mark();
    box.onscroll = mark;
  }
}

function show() {
  const hash = location.hash;
  const [name = '', ...args] = hash.replace(/^#\/?/, '').split('/').map(part => {
    try { return decodeURIComponent(part); } catch { return part; }
  });
  const page = routes[name]?.(...args) ?? notFound();
  main.innerHTML = page.html;
  actions = page.actions ?? {};
  document.title = `${page.title} | Classic Traveller`;
  for (const link of document.querySelectorAll('.tabs a')) {
    if (link.dataset.tab === tabOf[name]) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  fillArt(main);
  markWideCharts();
  const section = page.target && document.getElementById(page.target);
  if (goingBack && scrolls.has(hash)) scrollTo(0, scrolls.get(hash));
  else if (section) section.scrollIntoView();
  else scrollTo(0, 0);
  if (current !== null && !page.ready) (section || main).focus({ preventScroll: true });
  current = hash;
  goingBack = false;
  page.ready?.(main);
}

main.addEventListener('submit', event => {
  if (!event.target.matches('.search')) return;
  event.preventDefault();
  const query = event.target.q.value;
  if (main.querySelector('#results')) event.target.q.blur();
  else location.hash = `#/search/${encodeURIComponent(query)}`;
});

history.scrollRestoration = 'manual';
addEventListener('scroll', () => { if (current !== null && location.hash === current) scrolls.set(current, scrollY); }, { passive: true });
addEventListener('popstate', () => { goingBack = !clicked; clicked = false; });
let clicked = false;
main.addEventListener('click', event => {
  const target = event.target.closest('[data-do]');
  if (target) actions[target.dataset.do]?.(target);
});
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#/"]');
  if (!link) return;
  if (link.getAttribute('href') === location.hash) { show(); return; }
  clicked = true;
});
addEventListener('hashchange', show);
addEventListener('resize', markWideCharts);
document.fonts.ready.then(markWideCharts);

applyTheme();
show();

navigator.serviceWorker?.register('sw.js');
