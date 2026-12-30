const KEY = 'memory-jar-v1';

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
}

let state = load();

const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {}
};

export const getOpened = (jarIndex) => state.jar?.[jarIndex] || [];

export const markOpened = (jarIndex, noteIndex) => {
  state.jar = state.jar || {};
  const list = state.jar[jarIndex] || (state.jar[jarIndex] = []);
  if (!list.includes(noteIndex)) {
    list.push(noteIndex);
    save();
  }
};

export function shuffle(n) {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
