import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { search, count } from '../search.js';

const list = [
  { title: 'Group Theory', name: 'Björn Dahlgren', org: 'SymPy', year: 2017, skills: ['Python', 'Maths'] },
  { title: 'Offline lessons', name: 'Asha', org: 'Oppia Foundation', year: 2021, skills: ['Android', 'Kotlin'] },
  { title: 'Python bindings', name: 'Lee', org: 'mlpack', year: 2021, skills: ['Python', 'C++'] },
];
const titles = f => search(list, f).map(p => p.title);

test('filters combine', () => {
  assert.deepEqual(titles({}).length, 3);
  assert.deepEqual(titles({ year: '2021', skill: 'Python' }), ['Python bindings']);
  assert.deepEqual(titles({ org: 'SymPy', year: '2021' }), []);
});

test('text search ignores case, accents and word order', () => {
  assert.deepEqual(titles({ q: 'bjorn' }), ['Group Theory']);
  assert.deepEqual(titles({ q: 'PYTHON mlpack' }), ['Python bindings']);
  assert.deepEqual(titles({ q: 'c++' }), ['Python bindings']);
});

test('counts handle single values and lists', () => {
  assert.equal(count(list, 'year').get(2021), 2);
  assert.equal(count(list, 'skills').get('Python'), 2);
});

test('every entry in proposals.json is complete', () => {
  const data = JSON.parse(readFileSync(new URL('../data/proposals.json', import.meta.url)));
  const urls = new Set();
  for (const p of data) {
    const at = `${p.year} ${p.org}: ${p.title}`;
    assert.ok(p.title && p.org && p.source, at);
    assert.ok(Number.isInteger(p.year) && p.year >= 2005, at);
    assert.ok(Array.isArray(p.skills), at);
    assert.equal(new URL(p.url).protocol, 'https:', at);
    if (p.official) assert.equal(new URL(p.official).hostname, 'summerofcode.withgoogle.com', at);
    assert.ok(!urls.has(p.url), `listed twice: ${p.url}`);
    urls.add(p.url);
  }
});
