import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { parse, check, TYPES } from '../src/dsl/parser.js';
const seen = new Set();
for (const f of ['prepositions', 'demonstratives']) {
  const { doc, errors } = parse(readFileSync(new URL(`../src/data/${f}.dsl`, import.meta.url), 'utf8'));
  assert.deepStrictEqual(errors, []);
  for (const q of doc.tasks) {
    seen.add(q.type);
    const r = q.type === 'flashcard' ? 'know' : q.type === 'matching' ? q.pairs.map(p => p[1]) : q.type === 'ordering' ? [...q.items.keys()]
      : q.type === 'fill' ? q.answers : q.type === 'truefalse' ? q.answers[0] : q.options.length ? q.options.flatMap((o, i) => o.correct ? [i] : []) : q.answers[0].split('|')[0];
    assert(check(q, r), q.prompt); assert(!check(q, undefined));
  }
}
assert.strictEqual(seen.size, TYPES.length);
assert(parse('TEST "x\nQUESTION "a"\nTYPE single').errors.length >= 2);
const user = parse('TEST "t"\nTHEORY\nSECTION "IN"\nTEXT "a"\nSECTION "AT"\nTEXT "b"\nEND\nEND\nQUESTION "q"\nTYPE text\nANSWER "a"\nEND');
assert.deepStrictEqual(user.errors, []);
console.log('OK');
