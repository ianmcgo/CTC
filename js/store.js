// What the player has made, kept in this browser. Everything can be saved to a backup file and loaded again.
const KEY = 'ctc-made';

const empty = () => ({ version: 1, people: {}, teams: {}, ships: {}, subsectors: {}, worlds: {}, animals: {}, log: [], here: '', draft: null, game: null });

export function read() {
  try {
    return { ...empty(), ...JSON.parse(localStorage.getItem(KEY)) };
  } catch {
    return empty();
  }
}

/** Reads, changes and writes back in one go, so two open pages do not undo each other. */
export function change(edit) {
  const data = read();
  const result = edit(data);
  localStorage.setItem(KEY, JSON.stringify(data));
  navigator.storage?.persist?.();
  return result;
}

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

export function savePerson(character, team) {
  return change(data => {
    const id = newId();
    data.people[id] = { ...character, id, team, made: Date.now() };
    return id;
  });
}

export function saveTeam(team) {
  return change(data => {
    const id = newId();
    const members = team.members.map(({ post, character }) => {
      const personId = newId();
      data.people[personId] = { ...character, id: personId, team: id, made: Date.now() };
      return { post, id: personId };
    });
    data.teams[id] = { id, title: team.title, kind: team.kind, members, made: Date.now() };
    return id;
  });
}

/** Adds one thing to a shelf such as `ships` or `worlds`, and returns its id. */
export const add = (shelf, item) => change(data => {
  const id = newId();
  data[shelf][id] = { ...item, id, made: Date.now() };
  return id;
});

export const remove = (shelf, id) => change(data => { delete data[shelf][id]; });

export const deletePerson = id => change(data => {
  delete data.people[id];
  for (const team of Object.values(data.teams)) team.members = team.members.filter(m => m.id !== id);
});

export const deleteTeam = id => change(data => {
  for (const member of data.teams[id]?.members ?? []) delete data.people[member.id];
  delete data.teams[id];
});

export const backup = () => JSON.stringify({ format: 'ctc-backup', ...read() });

const SHELVES = ['people', 'teams', 'ships', 'subsectors', 'worlds', 'animals'];

/** Adds everything in a backup file to what is here. Returns how many things came in. */
export function restore(json) {
  let saved;
  try {
    saved = JSON.parse(json);
  } catch { /* reported below */ }
  if (saved?.format !== 'ctc-backup' || typeof saved.people !== 'object') throw new Error('That is not a backup from this app.');
  return change(data => {
    let count = 0;
    for (const shelf of SHELVES) {
      Object.assign(data[shelf], saved[shelf]);
      count += Object.keys(saved[shelf] ?? {}).length;
    }
    data.game ??= saved.game ?? null; // a game in progress here is kept
    return count;
  });
}
