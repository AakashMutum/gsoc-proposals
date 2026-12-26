const fold = s => s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();

const haystack = p => fold([p.title, p.name, p.org, p.year, ...p.skills].join(' '));

export function search(list, { q = '', org = '', year = '', skill = '' } = {}) {
  const words = fold(q).split(/\s+/).filter(Boolean);
  return list.filter(p =>
    (!org || p.org === org) &&
    (!year || p.year === Number(year)) &&
    (!skill || p.skills.includes(skill)) &&
    words.every(w => haystack(p).includes(w)));
}

export function count(list, key) {
  const n = new Map();
  for (const p of list) for (const v of [p[key]].flat()) n.set(v, (n.get(v) ?? 0) + 1);
  return n;
}
