import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chapters, charts, getChapter, getChart, sectionShowing, search } from '../js/library.js';
import { figureIds } from '../js/figures.js';
import { render } from '../js/markup.js';
import { readPack } from '../js/art.js';
import { stamp } from '../scripts/stamp.mjs';

const sections = chapters.flatMap(chapter => chapter.sections.map(section => ({ chapter, ...section })));
const cell = (id, rowName, col) => {
  const chart = getChart(id);
  return chart.rows.find(r => r[0] === rowName)[chart.cols.indexOf(col)];
};

test('ids are unique', () => {
  for (const list of [charts, chapters]) assert.equal(new Set(list.map(x => x.id)).size, list.length);
  for (const chapter of chapters) assert.equal(new Set(chapter.sections.map(s => s.id)).size, chapter.sections.length);
});

test('every chart row has a cell for every column', () => {
  for (const chart of charts) for (const row of chart.rows) {
    assert.equal(row.length, chart.cols.length, `${chart.id}: ${row.join(' | ')}`);
  }
});

test('every chart is shown somewhere in the rules', () => {
  for (const chart of charts) assert.ok(sectionShowing(chart.id), chart.id);
});

test('every reference and link in the rules leads somewhere', () => {
  for (const { id, text } of sections) {
    for (const [, kind, ref] of text.matchAll(/^!(\w+) (\S+)$/gm)) {
      if (kind === 'chart') assert.ok(getChart(ref), `${id}: ${ref}`);
      if (kind === 'fig') assert.ok(figureIds.includes(ref), `${id}: ${ref}`);
    }
    for (const [, kind, ref, sub] of text.matchAll(/\]\(#\/(\w+)\/([\w-]+)\/?([\w-]*)\)/g)) {
      if (kind === 'chart') assert.ok(getChart(ref), `${id}: ${ref}`);
      else assert.ok(getChapter(ref)?.sections.some(s => !sub || s.id === sub), `${id}: ${ref}/${sub}`);
    }
  }
});

test('rules text leaves no markup behind', () => {
  for (const { id, text } of sections) {
    const words = render(text).replace(/<[^>]*>/g, '');
    assert.doesNotMatch(words, /\*\*|^!|\]\(/m, id);
  }
});

test('key values match the books', () => {
  assert.equal(cell('world-size', '8', 'Miles across'), '8,000');
  assert.equal(cell('tech-dms', 'A', 'Starport'), '+6');
  assert.equal(cell('tech-dms', 'D', 'Government'), '−2');
  assert.equal(cell('animal-sizes', '20', 'Hits'), '17D/9D');
  assert.equal(cell('vehicles', 'Air/raft', 'Price (Cr)'), '600,000');
  assert.equal(cell('random-persons', '46', 'Type'), 'Ambushing brigands');
  assert.equal(getChart('random-persons').rows.length, 31);
});

test('search finds words in rules and charts', () => {
  assert.equal(search('misjump')[0].title, 'Misjump DMs');
  assert.ok(search('vacc suit').length > 3);
  assert.ok(search('shotgun').some(h => h.kind === 'chart'));
  assert.deepEqual(search('zzzz'), []);
  assert.deepEqual(search('  '), []);
});

test('picture files are checked', () => {
  const pack = { format: 'ctc-pictures', images: { a: { src: 'data:image/png;base64,AA' }, b: { src: 'https://example.com/x.png' } } };
  assert.deepEqual(readPack(JSON.stringify(pack)).map(([id]) => id), ['a']);
  assert.throws(() => readPack('nonsense'), /not a picture file/);
  assert.throws(() => readPack('{}'), /no pictures/);
});

test('the offline file list is up to date (run node scripts/stamp.mjs)', () => {
  assert.equal(readFileSync(new URL('../sw.js', import.meta.url), 'utf8'), stamp());
});
