// Everything in the rules library, with lookups and search.
import charts1 from './data/book1-charts.js';
import charts2 from './data/book2-charts.js';
import charts3 from './data/book3-charts.js';
import rules1 from './data/book1-rules.js';
import rules2 from './data/book2-rules.js';
import rules3 from './data/book3-rules.js';

export const books = [
  { number: 1, title: 'Characters and Combat' },
  { number: 2, title: 'Starships' },
  { number: 3, title: 'Worlds and Adventures' },
];

export const chapters = [...rules1, ...rules2, ...rules3];
export const charts = [...charts1, ...charts2, ...charts3];

const chaptersById = new Map(chapters.map(c => [c.id, c]));
const chartsById = new Map(charts.map(c => [c.id, c]));

export const getChapter = id => chaptersById.get(id);
export const getChart = id => chartsById.get(id);
export const chaptersOf = book => chapters.filter(c => c.book === book);

/** The section that shows a chart, for the link back from the chart page. */
export function sectionShowing(chartId) {
  const line = new RegExp(`^!chart ${chartId}$`, 'm');
  for (const chapter of chapters) {
    const section = chapter.sections.find(s => line.test(s.text));
    if (section) return { chapter, section };
  }
  return null;
}

/** Rules text without its markup, for searching and for excerpts. */
export function plainText(text) {
  return text
    .replace(/^!(chart|fig|art) .*$/gm, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*|^> |^- |^\d+\. /gm, '')
    .replace(/(^|\W)_([^_]+)_/g, '$1$2')
    .replace(/\s+/g, ' ')
    .trim();
}

const fold = text => text.toLowerCase().replace(/[’']/g, '').replace(/−/g, '-');

let index;
function buildIndex() {
  const sections = chapters.flatMap(chapter => chapter.sections.map(section => {
    const body = plainText(section.text);
    return {
      kind: 'rule',
      title: section.title,
      where: `Book ${chapter.book}, ${chapter.title}`,
      href: `#/rules/${chapter.id}/${section.id}`,
      body,
      titleKey: fold(section.title),
      headKey: fold(chapter.title),
      bodyKey: fold(body),
    };
  }));
  const tables = charts.map(chart => {
    const lines = [chart.cols, ...chart.rows].map(row => row.join(', '));
    return {
      kind: 'chart',
      title: chart.title,
      where: `Book ${chart.book}, chart`,
      href: `#/chart/${chart.id}`,
      lines,
      titleKey: fold(chart.title),
      headKey: fold(chart.cols.join(' ')),
      bodyKey: fold([...lines, chart.note ?? ''].join('\n')),
    };
  });
  return [...sections, ...tables];
}

function excerpt(entry, words) {
  if (entry.kind === 'chart') {
    return entry.lines.slice(1).find(line => words.some(w => fold(line).includes(w))) ?? '';
  }
  const at = Math.max(0, Math.min(...words.map(w => entry.bodyKey.indexOf(w)).filter(i => i >= 0), entry.body.length));
  if (at >= entry.body.length) return entry.body.slice(0, 140);
  const from = at < 50 ? 0 : entry.body.indexOf(' ', at - 50) + 1;
  return (from ? '… ' : '') + entry.body.slice(from, from + 140);
}

/** Every entry that holds all the words, best matches first. */
export function search(query) {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  index ??= buildIndex();
  const phrase = words.join(' ');
  const hits = [];
  for (const entry of index) {
    let score = 0;
    for (const word of words) {
      if (entry.titleKey.includes(word)) score += 10;
      else if (entry.headKey.includes(word)) score += 4;
      else if (entry.bodyKey.includes(word)) score += 1;
      else { score = 0; break; }
    }
    if (!score) continue;
    if (entry.titleKey === phrase) score += 30;
    else if (entry.titleKey.startsWith(phrase)) score += 10;
    hits.push({ ...entry, score, excerpt: excerpt(entry, words) });
  }
  return hits.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
}
