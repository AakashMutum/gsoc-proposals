import { search, count } from './search.js';

const PAGE = 50;
const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const state = Object.fromEntries(['q', 'org', 'year', 'skill'].map(k => [k, params.get(k) ?? '']));
let all = [];
let shown = PAGE;

function el(tag, props, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function set(change) {
  Object.assign(state, change);
  shown = PAGE;
  const p = new URLSearchParams(Object.entries(state).filter(([, v]) => v));
  history.replaceState(null, '', p.size ? `?${p}` : location.pathname);
  render();
}

function fillSelect(id, key, label) {
  const n = count(search(all, { ...state, [id]: '' }), key);
  if (state[id] && !n.has(state[id])) n.set(state[id], 0);
  const names = [...n.keys()].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }));
  $(id).replaceChildren(
    el('option', { value: '' }, label),
    ...names.map(v => el('option', { value: v }, `${v} (${n.get(v)})`)));
  $(id).value = state[id];
}

function drawYears() {
  const years = [...count(all, 'year').keys()];
  const n = count(search(all, { ...state, year: '' }), 'year');
  const max = Math.max(1, ...n.values());
  const focused = document.activeElement?.dataset?.year;
  $('years').classList.toggle('picked', Boolean(state.year));
  $('years').replaceChildren();
  for (let y = Math.min(...years); y <= Math.max(...years); y++) {
    const c = n.get(y) ?? 0;
    const on = state.year === String(y);
    const bar = el('i');
    bar.style.height = `${(c / max) * 82}px`;
    const b = el('button', { type: 'button', disabled: !c && !on, onclick: () => set({ year: on ? '' : String(y) }) },
      String(c || ''), bar, el('span', {}, `’${String(y).slice(2)}`));
    b.dataset.year = y;
    b.setAttribute('aria-pressed', on);
    b.setAttribute('aria-label', `${y}, ${c} proposals`);
    $('years').append(b);
    if (focused === String(y)) b.focus();
  }
}

function row(p) {
  const tags = p.skills.map(s => {
    const on = state.skill === s;
    const b = el('button', { type: 'button', onclick: () => set({ skill: on ? '' : s }) }, s);
    b.setAttribute('aria-pressed', on);
    return b;
  });
  const src = el('p', { className: 'src' });
  if (p.official) src.append(el('a', { href: p.official }, "On Google's list"), `, found in ${p.source}`);
  else src.append(`Listed as accepted by ${p.source}`);
  return el('li', {},
    el('div', { className: 'year' }, String(p.year)),
    el('div', {},
      el('h2', {}, el('a', { href: p.url }, p.title)),
      el('p', { className: 'who' }, el('b', {}, p.org), p.name ? ` by ${p.name}` : ''),
      el('div', { className: 'tags' }, ...tags),
      src));
}

function render() {
  const found = search(all, state);
  fillSelect('org', 'org', 'All organisations');
  fillSelect('skill', 'skills', 'All skills');
  drawYears();
  $('count').textContent = found.length ? `${found.length} proposal${found.length === 1 ? '' : 's'}` : 'No proposals match. Try fewer filters.';
  $('clear').hidden = !Object.values(state).some(Boolean);
  $('list').replaceChildren(...found.slice(0, shown).map(row));
  $('more').hidden = found.length <= shown;
}

$('filters').onsubmit = e => e.preventDefault();
$('q').value = state.q;
$('q').oninput = e => set({ q: e.target.value });
$('org').onchange = e => set({ org: e.target.value });
$('skill').onchange = e => set({ skill: e.target.value });
$('clear').onclick = () => { $('q').value = ''; set({ q: '', org: '', year: '', skill: '' }); $('q').focus(); };
$('more').onclick = () => {
  const from = shown;
  shown += PAGE;
  render();
  $('list').children[from].querySelector('a').focus();
};

try {
  const res = await fetch('data/proposals.json');
  if (!res.ok) throw new Error(res.status);
  all = await res.json();
  $('intro').textContent = `Search ${all.length} proposals from ${count(all, 'org').size} organisations by organisation, year and skill. Each one links to where it was published.`;
  render();
} catch {
  $('count').textContent = "The list didn't load. Reload the page to try again.";
}
