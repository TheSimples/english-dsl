import { useState } from 'react';
import { speak } from './speech';

const shuffled = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
export const rich = s => s.split(/(\*\*.+?\*\*|==.+?==)/).map((p, i) =>
  p.startsWith('**') ? <b key={i}>{p.slice(2, -2)}</b> : p.startsWith('==') ? <mark key={i}>{p.slice(2, -2)}</mark> : p);
const Picture = ({ src }) => /^(https?:|data:|\.?\/)/.test(src) ? <img src={src} alt="Ілюстрація до завдання" /> : <div className="scene">{src}</div>;

export function Theory({ blocks }) {
  const out = [];
  for (let i = 0; i < blocks.length; i++) {
    const { k, v, x } = blocks[i];
    if (k === 'row' || k === 'list') {
      const group = [blocks[i]]; while (blocks[i + 1]?.k === k) group.push(blocks[++i]);
      out.push(k === 'list'
        ? <ul key={i}>{group.map((b, j) => <li key={j}>{rich(b.v)}</li>)}</ul>
        : <div className="scroll" key={i}><table><tbody>{group.map((b, j) => <tr key={j}>{[b.v, ...b.x].map((c, n) => <td key={n}>{rich(c)}</td>)}</tr>)}</tbody></table></div>);
    } else if (k === 'title') out.push(<h2 key={i}>{v}</h2>);
    else if (k === 'section') out.push(<h3 key={i}>{v}</h3>);
    else if (k === 'heading') out.push(<h4 key={i}>{v}</h4>);
    else if (k === 'image') out.push(<Picture key={i} src={v} />);
    else if (k === 'example') out.push(<p className="example" key={i}><button onClick={() => speak(v)} aria-label="Прослухати">🔊</button> {rich(v)} {x[0] && <span>{x[0]}</span>}</p>);
    else out.push(<p className={k} key={i}>{rich(v)}</p>);
  }
  return <article className="card theory">{out}</article>;
}

export default function Task({ q, value, onChange, locked }) {
  const [order] = useState(() => {
    const n = q.type === 'matching' ? q.pairs.length : q.type === 'ordering' ? q.items.length : q.options.length;
    const ids = [...Array(n).keys()];
    return q.shuffle || q.type === 'matching' || q.type === 'ordering' ? shuffled(ids) : ids;
  });
  const [flip, setFlip] = useState(false);
  const t = q.type, picked = value ?? [];
  const choose = (label, on, click) => <button key={label} className={on ? 'opt on' : 'opt'} disabled={locked} aria-pressed={on} onClick={click}>{label}</button>;
  let body;
  if (t === 'flashcard') body = <>
    <button className="flash" onClick={() => setFlip(!flip)}>{flip ? q.back : q.front}<small>Натисніть, щоб перевернути</small></button>
    <div className="row">{[['no','Не знаю'],['repeat','Потрібно повторити'],['know','Знаю']].map(([id, l]) => choose(l, value === id, () => onChange(id)))}</div></>;
  else if (t === 'truefalse') body = <div className="row">{choose('True', value === 'true', () => onChange('true'))}{choose('False', value === 'false', () => onChange('false'))}</div>;
  else if (t === 'matching') body = q.pairs.map((p, i) => <label className="pair" key={i}><span>{p[0]}</span>
    <select disabled={locked} value={picked[i] ?? ''} onChange={e => { const n = [...picked]; n[i] = e.target.value; onChange(n); }}>
      <option value="">Оберіть</option>{order.map(j => <option key={j}>{q.pairs[j][1]}</option>)}</select></label>);
  else if (t === 'ordering') body = <>
    <div className="row line">{picked.map(j => choose(q.items[j], true, () => onChange(picked.filter(n => n !== j))))}</div>
    <div className="row">{order.filter(j => !picked.includes(j)).map(j => <button className="opt" key={j} disabled={locked} onClick={() => onChange([...picked, j])}>{q.items[j]}</button>)}</div></>;
  else if (t === 'fill') { const parts = q.text.split('___'); body = <p className="sentence">{parts.map((p, i) => <span key={i}>{p}{i < parts.length - 1 &&
    <input aria-label={`Пропуск ${i + 1}`} className="blank" disabled={locked} value={picked[i] ?? ''} onChange={e => { const n = [...picked]; n[i] = e.target.value; onChange(n); }} />}</span>)}</p>; }
  else if (q.options.length) body = <div className="options">{order.map(i => {
    const many = t === 'multiple' || q.options.filter(o => o.correct).length > 1, on = [].concat(picked).includes(i);
    return <button key={i} className={on ? 'opt on' : 'opt'} disabled={locked} aria-pressed={on}
      onClick={() => onChange(many ? (on ? picked.filter(n => n !== i) : [...picked, i]) : [i])}>{q.options[i].text}</button>; })}</div>;
  else body = <textarea aria-label="Ваша відповідь" rows="2" disabled={locked} value={value ?? ''} onChange={e => onChange(e.target.value)} placeholder="Ваша відповідь" />;
  return <div className="task">
    <h3>{q.prompt}</h3>
    {q.image && <Picture src={q.image} />}
    {q.speak && <div className="row"><button onClick={() => speak(q.speak)}>🔊 Прослухати</button><button onClick={() => speak(q.speak, true)}>🐢 Повільно</button></div>}
    {q.audio && <audio controls src={q.audio} />}
    {q.text && t !== 'fill' && <p className="sentence">{q.text}</p>}
    {q.question && <h4>{q.question}</h4>}
    {body}
    {q.hint && <details><summary>Підказка</summary>{q.hint}</details>}
  </div>;
}
