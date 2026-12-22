// A chart is written as plain text: the first line is the header row, cells are split by "|".
export function chart(id, title, book, page, text, opts = {}) {
  const lines = text.trim().split('\n').map(l => l.split('|').map(c => c.trim()));
  const [cols, ...rows] = lines;
  return { id, title, book, page, cols, rows, ...opts };
}
