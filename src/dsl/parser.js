// Незалежний від React парсер DSL (версія 1)
export const DSL_VERSION = 1;
export const TYPES = ['single','multiple','text','fill','truefalse','matching','flashcard','ordering','error','translation','reading','listening'];
const THEORY = ['TITLE','SECTION','HEADING','TEXT','LIST','RULE','NOTE','WARNING','EXAMPLE','ROW','IMAGE'];
const MANY = { ANSWER:'answers', ITEM:'items' };
const ONE = ['FRONT','BACK','EXPLANATION','HINT','IMAGE','AUDIO','SPEAK'];

function args(s, fail) {
  const out = []; let m; const re = /\s*(?:"((?:\\.|[^"\\])*)"|([^\s"]+)|(")|$)/y;
  while ((m = re.exec(s)) && m[0]) {
    if (m[3]) { fail('Незакриті лапки'); break; }
    if (m[1] !== undefined) out.push(m[1].replace(/\\(.)/g, (_, c) => c === 'n' ? '\n' : c));
    else if (m[2]) out.push(m[2]);
  }
  return out;
}

export function parse(source) {
  const doc = { version:1, title:'', description:'', category:'Grammar', level:'A1', theory:[], tasks:[] };
  const errors = []; let q = null, theory = false, section = false, ended = false, line = 0;
  const fail = (message, at = line) => errors.push({ line: at, message });
  source.split(/\r?\n/).forEach((raw, i) => {
    line = i + 1;
    const s = raw.trim(); if (!s || s.startsWith('#')) return;
    const key = s.split(/\s/)[0]; const a = args(s.slice(key.length), fail); const v = a[0] ?? '';
    if (key === 'END') {
      if (q) { validate(q, fail); doc.tasks.push(q); q = null; }
      else if (section) { section = false; ended = true; }
      else if (theory) theory = false;
      else fail('Зайвий END');
      return;
    }
    // Другий QUESTION у reading — це запитання до тексту, а не нове завдання
    if (key === 'QUESTION' && q?.type === 'reading' && q.text && !q.question && !q.options.length && !q.answers.length) {
      q.question = v; return;
    }
    if (key === 'QUESTION' || key === 'THEORY') {
      if (q) { fail('Попереднє завдання не закрите командою END'); q = null; }
    }
    if (key === 'THEORY') { theory = true; section = ended = false; return; }
    if (key === 'QUESTION') {
      // END, що закрив останню SECTION, може бути єдиним END блоку THEORY
      if (theory && !ended) fail('Блок THEORY не закритий командою END');
      theory = section = false;
      q = { line, prompt:v, type:'', text:'', options:[], answers:[], pairs:[], items:[], attempts:0, points:1, shuffle:false };
      return;
    }
    if (theory) {
      if (!THEORY.includes(key)) return fail(`Невідома команда в теорії: ${key}`);
      if (key === 'SECTION') section = true;
      ended = false;
      doc.theory.push({ k:key.toLowerCase(), v, x:a.slice(1) });
      return;
    }
    if (q) {
      if (key === 'TYPE' && q.question && q.type !== v.toLowerCase()) fail('Попереднє завдання не закрите командою END');
      else if (key === 'TYPE') { q.type = v.toLowerCase(); if (!TYPES.includes(q.type)) fail(`Невідомий тип: ${v}`); }
      else if (key === 'TEXT') q.text += (q.text ? '\n' : '') + v;
      else if (key === 'OPTION') q.options.push({ text:v, correct:a[1] === 'CORRECT' });
      else if (key === 'PAIR') a.length === 2 ? q.pairs.push(a) : fail('PAIR потребує два значення в лапках');
      else if (MANY[key]) q[MANY[key]].push(v);
      else if (ONE.includes(key)) q[key.toLowerCase()] = v;
      else if (key === 'SHUFFLE') q.shuffle = true;
      else if (key === 'ATTEMPTS' || key === 'POINTS') Number(v) > 0 ? q[key.toLowerCase()] = Number(v) : fail(`${key} має бути додатним числом`);
      else fail(`Невідома команда: ${key}`);
      return;
    }
    if (key === 'DSL') { doc.version = Number(v); if (!(doc.version <= DSL_VERSION)) fail(`Версія DSL ${v} не підтримується`); }
    else if (key === 'TEST') doc.title = v;
    else if (['DESCRIPTION','CATEGORY','LEVEL'].includes(key)) doc[key.toLowerCase()] = v;
    else fail(`Невідома команда: ${key}`);
  });
  if (!doc.title) fail('Відсутня назва: TEST "..."', 1);
  if (q) fail('Завдання не закрите командою END', q.line);
  if (theory && !ended) fail('Блок THEORY не закритий командою END');
  if (!doc.tasks.length) fail('Додайте хоча б одне завдання (QUESTION)');
  return { doc, errors };
}

function validate(q, fail) {
  const right = q.options.filter(o => o.correct).length, t = q.type;
  const bad = m => fail(m, q.line);
  if (!t) return bad('Не вказано TYPE');
  if (t === 'single' && (right !== 1 || q.options.length < 2)) bad('single: щонайменше 2 OPTION і рівно один CORRECT');
  if (t === 'multiple' && (!right || q.options.length < 2)) bad('multiple: щонайменше 2 OPTION і один CORRECT');
  if (t === 'matching' && q.pairs.length < 2) bad('matching: потрібно щонайменше 2 PAIR');
  if (t === 'ordering' && q.items.length < 2) bad('ordering: потрібно щонайменше 2 ITEM');
  if (t === 'flashcard' && !(q.front && q.back)) bad('flashcard: потрібні FRONT і BACK');
  if (t === 'truefalse' && !/^(true|false)$/i.test(q.answers[0])) bad('truefalse: ANSWER "true" або "false"');
  if (t === 'fill' && (q.text.split('___').length - 1 !== q.answers.length || !q.answers.length)) bad('fill: кількість ___ має дорівнювати кількості ANSWER');
  if (['text','error','translation'].includes(t) && !q.answers.length) bad(`${t}: потрібен ANSWER`);
  if (['reading','listening'].includes(t) && !right && !q.answers.length) bad(`${t}: потрібен ANSWER або OPTION ... CORRECT`);
  if (t === 'listening' && !(q.speak || q.audio)) bad('listening: потрібен SPEAK або AUDIO');
}

export const norm = s => String(s ?? '').toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim().replace(/\s*[.!?]+$/, '');
const match = (value, answer) => answer.split('|').some(x => norm(x) === norm(value));

export function check(q, r) {
  if (r === undefined) return false;
  if (q.type === 'flashcard') return r === 'know';
  if (q.type === 'truefalse') return r === q.answers[0].toLowerCase();
  if (q.type === 'matching') {
    const key = list => JSON.stringify(list.map(x => JSON.stringify(x)).sort());
    return key(q.pairs.map((p, i) => [p[0], r[i] ?? null])) === key(q.pairs);
  }
  if (q.type === 'ordering') return r.length === q.items.length && r.every((n, i) => q.items[n] === q.items[i]);
  if (q.type === 'fill') return q.answers.every((a, i) => match(r[i], a));
  if (q.options.length) return q.options.every((o, i) => o.correct === [].concat(r).includes(i));
  return q.answers.some(a => match(r, a));
}

export const solution = q =>
  q.type === 'flashcard' ? q.back :
  q.type === 'matching' ? q.pairs.map(p => p.join(' — ')).join('; ') :
  q.type === 'ordering' ? q.items.join(' ') :
  q.options.length ? q.options.filter(o => o.correct).map(o => o.text).join(', ') :
  q.answers.join(q.type === 'fill' ? ', ' : ' / ');
