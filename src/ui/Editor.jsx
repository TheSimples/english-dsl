import { useEffect, useMemo, useRef, useState } from 'react';
import { parse, check } from '../dsl/parser';
import Player from './Player';
import Task, { Theory } from './Task';
import { load, save } from '../storage';

const highlight = src => src.split(/("(?:\\.|[^"\\\n])*"?|^[ \t]*[A-Z]+|CORRECT|^[ \t]*#.*)/m).map((p, i) =>
  i % 2 ? <span key={i} className={p[0] === '"' ? 's' : p.trim()[0] === '#' ? 'c' : 'k'}>{p}</span> : p);

export default function Editor({ draft, onSave }) {
  const [src, setSrc] = useState(draft.source);
  const [live, setLive] = useState(draft.source);
  const [tab, setTab] = useState('code');
  const [play, setPlay] = useState(false);
  const [values, setValues] = useState({});
  const [checked, setChecked] = useState(false);
  const back = useRef(), nums = useRef();
  const { doc, errors } = useMemo(() => parse(live), [live]);
  useEffect(() => { save('draft', { id: draft.id, source: src }); const t = setTimeout(() => { setLive(src); setValues({}); setChecked(false); }, 400); return () => clearTimeout(t); }, [src]);
  const scroll = e => { back.current.scrollTop = nums.current.scrollTop = e.target.scrollTop; back.current.scrollLeft = e.target.scrollLeft; };

  return <>
    <div className="bar">
      <button className="primary" disabled={parse(src).errors.length > 0} onClick={() => onSave(draft.id, src)}>Зберегти</button>
      <button onClick={() => { setLive(src); setPlay(true); setTab('view'); }}>Запустити</button>
      <button onClick={() => { setPlay(!play); setTab('view'); }}>{play ? 'До попереднього перегляду' : 'Режим проходження'}</button>
      <span className="tabs"><button onClick={() => setTab('code')}>Код</button><button onClick={() => setTab('view')}>Перегляд</button></span>
    </div>
    <div className={'split show-' + tab}>
      <section className="pane-code">
        <div className="editor">
          <pre className="nums" ref={nums} aria-hidden="true">{src.split('\n').map((_, i) => i + 1).join('\n') + '\n\n'}</pre>
          <div className="code"><pre ref={back} aria-hidden="true">{highlight(src)}{'\n\n'}</pre>
            <textarea aria-label="Код тесту" wrap="off" spellCheck="false" value={src} onScroll={scroll} onChange={e => setSrc(e.target.value)} /></div>
        </div>
        <div className={errors.length ? 'bad feedback' : 'good feedback'}>{errors.length ? errors.map((e, i) => <div key={i}>Рядок {e.line}: {e.message}</div>) : 'Синтаксис правильний. Чернетка зберігається автоматично.'}</div>
      </section>
      <section className="pane-view">
        {errors.length ? <p className="card">Виправте помилки, щоб побачити завдання.</p>
          : play ? <Player key={live} doc={doc} />
          : <>{doc.theory.length > 0 && <Theory blocks={doc.theory} />}
            {doc.tasks.map((q, i) => <div className="card" key={live.length + '-' + i + q.prompt}><Task q={q} value={values[i]} onChange={v => { setValues({ ...values, [i]: v }); setChecked(false); }} /></div>)}
            <button onClick={() => setChecked(true)}>Перевірити відповіді</button>
            {checked && <p className="feedback good">Правильно {doc.tasks.filter((q, i) => check(q, values[i])).length} з {doc.tasks.length}</p>}</>}
      </section>
    </div></>;
}
