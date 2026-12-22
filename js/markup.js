// Turns rules text and charts into HTML. The markup is described at the top of data/book1-rules.js.
import { getChart } from './library.js';
import { figure } from './figures.js';

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
export const escape = text => String(text).replace(/[&<>"]/g, c => ENTITIES[c]);

function inline(text) {
  return escape(text)
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|\W)_([^_]+)_/g, '$1<em>$2</em>');
}

const NUMERIC = /^[−+×]?[\d,.]*[D%+−–]*$/;

export function chartTable(chart) {
  // A column of short figures is centered. Anything with words in it reads from the left.
  const kinds = chart.cols.map((_, i) => {
    const cells = chart.rows.map(row => row[i]);
    if (cells.every(c => NUMERIC.test(c) || c === 'no' || c === 'yes')) return 'num';
    const longest = Math.max(...cells.map(c => c.length));
    return longest > 26 ? 'long' : longest > 10 ? 'word' : 'short';
  });
  const head = chart.cols.map((c, i) => `<th scope="col" class="${kinds[i]}">${inline(c)}</th>`).join('');
  const body = chart.rows.map(row => '<tr>' + row.map((cell, i) => i === 0
    ? `<th scope="row" class="${kinds[i]}">${inline(cell)}</th>`
    : `<td class="${kinds[i]}">${inline(cell)}</td>`).join('') + '</tr>').join('');
  return `<div class="table-scroll" tabindex="0" role="region" aria-label="${escape(chart.title)}">
    <table class="${chart.dense ? 'dense' : ''}"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
}

export function chartBlock(id) {
  const chart = getChart(id);
  const note = chart.note ? `<figcaption class="note">${inline(chart.note)}</figcaption>` : '';
  return `<figure class="chart" id="chart-${id}">
    <h3><a href="#/chart/${id}">${escape(chart.title)}</a></h3>${chartTable(chart)}${note}</figure>`;
}

/** An empty slot that art.js fills if the private pictures are on this device. */
const artSlot = id => `<figure class="art" data-art="${escape(id)}" hidden></figure>`;

export function render(text) {
  const out = [];
  let list = null;
  let paragraph = [];
  const flush = () => {
    if (list) out.push(`<${list.tag}>${list.items.map(i => `<li>${inline(i)}</li>`).join('')}</${list.tag}>`);
    if (paragraph.length) out.push(`<p>${paragraph.map(inline).join('<br>')}</p>`);
    list = null;
    paragraph = [];
  };
  const item = (tag, line) => {
    if (paragraph.length || (list && list.tag !== tag)) flush();
    list ??= { tag, items: [] };
    list.items.push(line);
  };
  for (const line of text.trim().split('\n')) {
    const block = /^!(chart|fig|art) (\S+)$/.exec(line);
    if (block) {
      flush();
      const [, kind, id] = block;
      out.push(kind === 'chart' ? chartBlock(id) : kind === 'fig' ? figure(id) : artSlot(id));
    } else if (!line.trim()) flush();
    else if (line.startsWith('- ')) item('ul', line.slice(2));
    else if (/^\d+\. /.test(line)) item('ol', line.replace(/^\d+\. /, ''));
    else if (line.startsWith('> ')) { flush(); out.push(`<p class="errata">${inline(line.slice(2))}</p>`); }
    else {
      if (list) flush();
      paragraph.push(line);
    }
  }
  flush();
  return out.join('\n');
}
