import { useState } from 'react';
import Task, { Theory } from './Task';
import { check, solution } from '../dsl/parser';

export default function Player({ doc, onFinish }) {
  const hasTheory = doc.theory.length > 0;
  const [mode, setMode] = useState('learn');
  const [screen, setScreen] = useState(hasTheory ? 'theory' : 'task');
  const [started, setStarted] = useState(!hasTheory);
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState({});
  const [tries, setTries] = useState({});
  const [shown, setShown] = useState({});
  const [run, setRun] = useState(0);
  const q = doc.tasks[i], total = doc.tasks.length;

  const finish = () => {
    const right = doc.tasks.map((t, n) => check(t, answers[n]));
    const points = doc.tasks.reduce((s, t) => s + t.points, 0);
    const got = doc.tasks.reduce((s, t, n) => s + (right[n] ? t.points : 0), 0);
    onFinish?.({ correct: right.filter(Boolean).length, total, percent: Math.round(got / points * 100) });
    setScreen('result');
  };
  const restart = () => { setAnswers({}); setTries({}); setShown({}); setI(0); setRun(run + 1); setScreen('task'); };
  const verify = () => {
    const n = (tries[i] || 0) + 1; setTries({ ...tries, [i]: n });
    setShown({ ...shown, [i]: check(q, answers[i]) || n >= (q.attempts || 1) ? 'final' : 'retry' });
  };

  if (screen === 'theory') return <><Theory blocks={doc.theory} />
    <button className="primary" onClick={() => { setStarted(true); setScreen('task'); }}>{started ? 'Повернутися до тесту' : 'Почати тест'}</button></>;

  if (screen === 'result') {
    const right = doc.tasks.map((t, n) => check(t, answers[n])), ok = right.filter(Boolean).length;
    const points = doc.tasks.reduce((s, t) => s + t.points, 0);
    const got = doc.tasks.reduce((s, t, n) => s + (right[n] ? t.points : 0), 0);
    return <div className="card"><h2>Результат: {Math.round(got / points * 100)}%</h2>
      <p>Правильно: {ok}. Неправильно або пропущено: {total - ok}. Бали: {got} з {points}.</p>
      {ok < total && <h3>Помилки</h3>}
      {doc.tasks.map((t, n) => !right[n] && <div className="bad feedback" key={n}><b>{n + 1}. {t.prompt}</b><br />{t.text || t.front}<br />{t.question && <>{t.question}<br /></>}Правильна відповідь: {solution(t)}<br />{t.explanation}</div>)}
      <button className="primary" onClick={restart}>Пройти ще раз</button></div>;
  }

  const state = shown[i], good = state && check(q, answers[i]);
  return <div className="card">
    <div className="bar"><span>Завдання {i + 1} з {total}</span>
      <select aria-label="Режим" value={mode} onChange={e => { setMode(e.target.value); restart(); }}>
        <option value="learn">Навчальний режим</option><option value="exam">Екзамен</option></select>
      {hasTheory && mode === 'learn' && <button onClick={() => setScreen('theory')}>Теорія</button>}</div>
    <progress max={total} value={Object.keys(answers).length} />
    <Task key={`${run}-${i}`} q={q} value={answers[i]} locked={mode === 'learn' && state === 'final'}
      onChange={v => { setAnswers({ ...answers, [i]: v }); if (state === 'retry') setShown({ ...shown, [i]: undefined }); }} />
    {mode === 'learn' && state === 'retry' && <p className="bad feedback">Ще ні. Залишилось спроб: {q.attempts - tries[i]}.</p>}
    {mode === 'learn' && state === 'final' && <div className={(good ? 'good' : 'bad') + ' feedback'}><b>{good ? 'Правильно!' : 'Правильна відповідь: ' + solution(q)}</b><br />{q.explanation}</div>}
    <div className="row">
      <button disabled={!i} onClick={() => setI(i - 1)}>Назад</button>
      {mode === 'learn' && state !== 'final' && <button className="primary" disabled={answers[i] === undefined} onClick={verify}>Перевірити</button>}
      {i < total - 1 && <button onClick={() => setI(i + 1)}>{answers[i] === undefined ? 'Пропустити' : 'Далі'}</button>}
      <button onClick={finish}>Завершити тест</button>
    </div>
  </div>;
}
