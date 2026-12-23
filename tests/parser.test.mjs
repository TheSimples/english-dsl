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

// Регресії
const errs = s => parse(s).errors.map(e => e.message).join('; ');
const fx = parse(readFileSync(new URL('./fixtures/in-on-at.dsl', import.meta.url), 'utf8'));
assert.deepStrictEqual(fx.errors, []);
assert.strictEqual(fx.doc.tasks.length, 2);
assert.strictEqual(fx.doc.tasks[0].question, 'Where does Tom live?');
const m = fx.doc.tasks[1];
assert(check(m, ['Перебування всередині', 'Місяці та роки', 'Поверхня']));
assert(!check(m, ['Поверхня', 'Місяці та роки', 'Перебування всередині']));
assert(!check(m, ['Місяці та роки', 'Місяці та роки', 'Поверхня']));
const ok = 'QUESTION "q"\nTYPE text\nANSWER "a"\nEND';
assert.strictEqual(errs(`TEST "t"\nTHEORY\nSECTION "a"\nTEXT "b"\nEND\n${ok}`), '');
assert.match(errs(`TEST "t"\nTHEORY\nTEXT "b"\n${ok}`), /THEORY не закритий/);
assert.match(errs('TEST "t"\nQUESTION "q"\nANSWER "a"\nEND'), /Не вказано TYPE/);
assert.match(errs(`TEST "t"\nQUESTION "a"\nTYPE single\nQUESTION "b"\n${ok}`), /не закрите/);
assert.match(errs('TEST "t"\nQUESTION "a"\nTYPE reading\nTEXT "x"\nQUESTION "b"\nTYPE text\nANSWER "a"\nEND'), /не закрите/);
assert.match(errs(`TEST "t"\nQUESTION "a"\nTYPE text\nANSWER "a"\nTHEORY\nEND\n${ok}`), /не закрите/);
console.log('Regressions OK');
