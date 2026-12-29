import { useEffect, useRef, useState } from 'react';
import Heart from './Heart';
import { newYear } from './newYear';
import { flipPage } from './flipPage';
import { createJar } from './jarScene';
import { jars, herName } from './notes';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

function Letter({ text, onClose }) {
  const [n, setN] = useState(0);
  const [hearts] = useState(() => Array.from({ length: calm ? 0 : 14 }, () => ({
    left: Math.random() * 100 + 'vw', fontSize: 14 + Math.random() * 22, animationDelay: Math.random() + 's' })));
  useEffect(() => {
    if (text === null) return;
    setN(calm ? text.length : 0);
    const id = setInterval(() => setN(v => v + 1), 35);
    return () => clearInterval(id);
  }, [text]);
  return (
    <>
      <div id="letter" role="dialog" className={text === null ? '' : 'open'}>
        <div id="text">{text?.slice(0, n)}</div>
        <button onClick={onClose}>Put it back</button>
      </div>
      {text !== null && hearts.map((s, i) => <span key={text + i} className="heart" style={s}>♥</span>)}
    </>
  );
}

export default function App() {
  const stage = useRef(null), scene = useRef(null), last = useRef(-1);
  const current = useRef(0);
  const [jar, setJar] = useState(0);
  const [text, setText] = useState(null);
  const [busy, setBusy] = useState(false);
  const [cover, setCover] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => newYear(), []);

  useEffect(() => {
    try {
      scene.current = createJar(stage.current, {
        onShow: i => setText(jars[current.current].notes[i]),
        onBusy: setBusy,
      });
    } catch { setFailed(true); }
    return () => scene.current?.destroy();
  }, []);

  const choose = i => flipPage(jars[i].name, i < jar, () => {
    current.current = i; last.current = -1; setJar(i);
    scene.current?.fill(i, jars[i].notes.length);
  });
  const pick = () => {
    last.current = (last.current + 1) % jars[jar].notes.length;
    if (scene.current) scene.current.open(last.current);
    else setText(jars[jar].notes[last.current]);
  };
  const close = () => { setText(null); scene.current?.shut(); };

  return (
    <>
      <div id="cover" hidden={!cover}>
          <Heart />
          <h1>For {herName}</h1>
          <p id="ny"></p>
          <p>I kept our moments here for you.<br />Take your time.</p>
          <button onClick={() => setCover(false)}>Open my heart ♥</button>
        </div>
      <h1>Our Memory Jar</h1>
      <p>Drag in any direction to turn the jar. Tap a rolled paper to open it.</p>
      <h2 id="ptitle">{jars[jar].name}</h2>
      <div id="stage" ref={stage}>{failed && 'The 3D jar could not load. Use the button below.'}</div>
      <div id="pager">
        <button onClick={() => choose(jar - 1)} disabled={busy || jar === 0}>‹ Back</button>
        <span>Page {jar + 1} of {jars.length}</span>
        <button onClick={() => choose(jar + 1)} disabled={busy || jar === jars.length - 1}>Next ›</button>
      </div>
      <div>
        <button onClick={pick} disabled={busy}>Pick a note for me</button>
        <button onClick={() => setCover(true)}>Welcome page</button>
      </div>
      <Letter text={text} onClose={close} />
    </>
  );
}
