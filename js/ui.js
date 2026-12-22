// Small pieces that several pages share.
import { escape } from './markup.js';

export const button = (action, label, kind = '') => `<button type="button" class="${kind || 'button'}" data-do="${action}">${label}</button>`;
export const newestFirst = items => Object.values(items).sort((a, b) => b.made - a.made);
export const plural = (count, one, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;

/** A page heading that can be typed over. Pair it with `watchName`. */
export const nameField = (value, label) => `<h1 class="rule"><input class="name" id="name" value="${escape(value)}" aria-label="${label}" autocomplete="off" spellcheck="false" enterkeyhint="done"></h1>`;

export function watchName(root, save) {
  const input = root.querySelector('#name');
  const old = input.value;
  input.addEventListener('change', () => {
    input.value = input.value.trim() || old;
    save(input.value);
  });
  input.addEventListener('keydown', e => { if (e.key === 'Enter') input.blur(); });
}

export const notesField = text => `<section><h2><label for="notes">Notes</label></h2><textarea id="notes" rows="4">${escape(text ?? '')}</textarea></section>`;

/** Options are values, or [value, label, disabled]. */
export function select(id, label, options, chosen) {
  const list = options.map(o => {
    const [value, text = value, off] = Array.isArray(o) ? o : [o];
    return `<option value="${escape(String(value))}" ${String(value) === String(chosen ?? '') ? 'selected' : ''} ${off ? 'disabled' : ''}>${escape(String(text))}</option>`;
  });
  return `<label class="setting" for="${id}"><span>${label}</span><select id="${id}" name="${id}">${list.join('')}</select></label>`;
}

export const numberField = (id, label, value, { min = 0, max = 999, step = 1 } = {}) => `<label class="setting" for="${id}"><span>${label}</span>
  <input id="${id}" name="${id}" type="number" inputmode="numeric" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;

export const facts = pairs => `<dl class="facts">${pairs.filter(Boolean).map(([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`).join('')}</dl>`;

export async function copy(target, text) {
  try {
    await navigator.clipboard.writeText(text);
    target.textContent = 'Copied';
  } catch {
    target.textContent = 'Copying is blocked here';
  }
}

export function confirmThen(target, question, action) {
  if (target.dataset.sure) action();
  else {
    target.dataset.sure = 'yes';
    target.textContent = question;
  }
}

export function go(route) {
  if (location.hash === `#/${route}`) dispatchEvent(new HashChangeEvent('hashchange'));
  else location.hash = `#/${route}`;
}
