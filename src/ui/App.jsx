import { useEffect, useState } from 'react';
import { parse, DSL_VERSION } from '../dsl/parser';
import { load, save } from '../storage';
import { voices, speak } from './speech';
import Player from './Player';
import Editor from './Editor';
import prepositions from '../data/prepositions.dsl?raw';
import demonstratives from '../data/demonstratives.dsl?raw';

const SYSTEM = [{ id: 'sys-prep', source: prepositions, system: true }, { id: 'sys-demo', source: demonstratives, system: true }];
const CATEGORIES = ['Grammar','Vocabulary','Reading','Writing','Listening'];
const newId = () => 'u-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const TEMPLATE = 'DSL 1\nTEST "Мій тест"\nDESCRIPTION "Опис"\nCATEGORY "Grammar"\nLEVEL "A1"\n\nQUESTION "Choose the correct answer"\nTYPE single\nTEXT "She ___ to school every day."\nOPTION "go"\nOPTION "goes" CORRECT\nEXPLANATION "He/she/it: додаємо -s або -es."\nEND\n';

function download(name, materials) {
  const data = { format: 'lingua-dsl', formatVersion: 1, dslVersion: DSL_VERSION, exportedAt: new Date().toISOString(),
    materials: materials.map(m => ({ id: m.id, source: m.source, data: parse(m.source).doc })) };
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  Object.assign(document.createElement('a'), { href: url, download: name + '.json' }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function App() {
  const [page, setPage] = useState({ name: 'home' });
  const [mine, setMine] = useState(() => load('materials', []));
  const [history, setHistory] = useState(() => load('history', []));
  const [filter, setFilter] = useState({ q: '', category: '', level: '' });
  const [copies, setCopies] = useState(false);
  const [report, setReport] = useState([]);
  const [voice, setVoice] = useState(() => load('voice', { rate: 1 }));
  const [, refresh] = useState(0);
  useEffect(() => { if (window.speechSynthesis) speechSynthesis.onvoiceschanged = () => refresh(n => n + 1); }, []);

  const all = [...SYSTEM, ...mine].map(m => ({ ...m, ...parse(m.source).doc }));
  const persist = list => { if (save('materials', list)) setMine(list); };
  const go = (name, extra) => { setPage({ name, ...extra, key: Date.now() }); window.scrollTo(0, 0); };
  const edit = (id, source) => go('editor', { draft: { id, source } });
  const onSave = (id, source) => {
    const exists = mine.some(m => m.id === id), saved = exists ? id : newId();
    persist(exists ? mine.map(m => m.id === id ? { id, source } : m) : [...mine, { id: saved, source }]);
    setPage({ ...page, draft: { id: saved, source } });
    save('draft', { id: saved, source });
  };

  const importFile = async e => {
    const file = e.target.files[0]; if (!file) return; e.target.value = '';
    try {
      const data = JSON.parse(await file.text());
      if (data.format !== 'lingua-dsl' || !Array.isArray(data.materials)) throw new Error('Це не файл експорту Lingua DSL');
      if (data.formatVersion !== 1) throw new Error('Непідтримувана версія формату: ' + data.formatVersion);
      const list = [...mine], log = [];
      data.materials.forEach((m, n) => {
        if (typeof m?.source !== 'string') return log.push(`Матеріал ${n + 1}: немає коду`);
        const { doc, errors } = parse(m.source);
        if (errors.length) return log.push(`Матеріал ${n + 1}: рядок ${errors[0].line}, ${errors[0].message}`);
        const dup = [...SYSTEM, ...list].some(x => x.id === m.id || x.source === m.source);
        if (dup && !copies) return log.push(`«${doc.title}»: дублікат, пропущено`);
        list.push({ id: dup || typeof m.id !== 'string' || !m.id.startsWith('u-') ? newId() : m.id, source: m.source });
        log.push(`«${doc.title}»: імпортовано`);
      });
      persist(list); setReport(log);
    } catch (err) { setReport(['Помилка імпорту: ' + err.message]); }
  };

  const card = m => {
    const passed = history.some(h => h.id === m.id);
    return <article className="card" key={m.id}>
      <h3>{m.title}</h3><p>{m.description}</p>
      <p className="meta"><span>{m.category}</span><span>{m.level}</span><span>Завдань: {m.tasks.length}</span>{passed && <span className="done">✓ Пройдено</span>}</p>
      <div className="row"><button className="primary" onClick={() => go('play', { id: m.id })}>Відкрити</button>
        <button onClick={() => edit(newId(), m.source.replace(/^TEST "(.*)"/m, 'TEST "$1 (копія)"'))}>Дублювати</button>
        <button onClick={() => download(m.id, [m])}>Експорт</button>
        {!m.system && <><button onClick={() => edit(m.id, m.source)}>Редагувати</button>
          <button onClick={() => confirm(`Видалити «${m.title}»?`) && persist(mine.filter(x => x.id !== m.id))}>Видалити</button></>}</div>
    </article>;
  };
  const results = list => list.length ? list.map((h, i) => <p className="card" key={i}><b>{h.title}</b>: {h.percent}% ({h.correct} з {h.total}), {new Date(h.date).toLocaleString('uk-UA')}</p>) : <p>Ще немає результатів. Відкрийте тест у каталозі.</p>;
  const current = all.find(m => m.id === page.id);
  const shown = all.filter(m => m.title.toLowerCase().includes(filter.q.toLowerCase()) && (!filter.category || m.category === filter.category) && (!filter.level || m.level === filter.level));
  const select = (key, label, items) => <select aria-label={label} value={filter[key]} onChange={e => setFilter({ ...filter, [key]: e.target.value })}><option value="">{label}</option>{items.map(x => <option key={x}>{x}</option>)}</select>;

  return <>
    <nav><b>Lingua DSL</b>{[['home','Головна'],['catalog','Матеріали'],['editor','Конструктор'],['results','Результати'],['settings','Імпорт і налаштування']].map(([n, l]) =>
      <button key={n} aria-current={page.name === n ? 'page' : undefined} onClick={() => n === 'editor' ? go(n, { draft: load('draft', { id: newId(), source: TEMPLATE }) }) : go(n)}>{l}</button>)}</nav>
    <main>
      {page.name === 'home' && <>
        <header><h1>Англійська, яку ви складаєте самі</h1>
          <p>Опишіть тест простим текстом і одразу проходьте його. Доступно тестів: {all.length}.</p>
          <div className="row"><button className="primary" onClick={() => edit(newId(), TEMPLATE)}>Створити тест</button><button onClick={() => go('catalog')}>Усі матеріали</button></div></header>
        <h2>Навчальні теми</h2><div className="grid">{all.filter(m => m.system).map(card)}</div>
        <h2>Останні проходження</h2>{results(history.slice(0, 3))}</>}
      {page.name === 'catalog' && <><h1>Матеріали</h1>
        <div className="bar"><input aria-label="Пошук" placeholder="Пошук за назвою" value={filter.q} onChange={e => setFilter({ ...filter, q: e.target.value })} />
          {select('category', 'Усі категорії', [...new Set([...CATEGORIES, ...all.map(m => m.category)])])}{select('level', 'Усі рівні', ['A1','A2','B1','B2','C1','C2'])}</div>
        {shown.length ? <div className="grid">{shown.map(card)}</div> : <p>Нічого не знайдено. Змініть фільтр або створіть тест.</p>}</>}
      {page.name === 'editor' && <Editor key={page.key} draft={page.draft} onSave={onSave} />}
      {page.name === 'play' && current && <><h1>{current.title}</h1><Player key={page.key} doc={current} onFinish={r => {
        const next = [{ ...r, id: current.id, title: current.title, date: Date.now() }, ...history].slice(0, 100); setHistory(next); save('history', next); }} /></>}
      {page.name === 'results' && <><h1>Результати</h1>{results(history)}</>}
      {page.name === 'settings' && <><h1>Імпорт і налаштування</h1>
        <div className="card"><h3>Мої матеріали: {mine.length}</h3>
          <div className="row"><button disabled={!mine.length} onClick={() => download('my-materials', mine)}>Експортувати всі</button></div>
          <label><input type="checkbox" checked={copies} onChange={e => setCopies(e.target.checked)} /> Імпортувати дублікати як копії</label>
          <p><label>Файл JSON: <input type="file" accept=".json,application/json" onChange={importFile} /></label></p>
          {report.map((r, i) => <p key={i}>{r}</p>)}</div>
        <div className="card"><h3>Озвучення</h3>
          <select aria-label="Голос" value={voice.voice || ''} onChange={e => { const v = { ...voice, voice: e.target.value }; setVoice(v); save('voice', v); }}>
            <option value="">Типовий англійський голос</option>{voices().map(v => <option key={v.name}>{v.name}</option>)}</select>
          <label> Швидкість {voice.rate} <input type="range" min="0.5" max="1.5" step="0.1" value={voice.rate} onChange={e => { const v = { ...voice, rate: Number(e.target.value) }; setVoice(v); save('voice', v); }} /></label>
          <div className="row"><button onClick={() => speak('This is my book.')}>Перевірити голос</button></div></div></>}
    </main></>;
}
