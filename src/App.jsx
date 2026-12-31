import { useEffect, useRef, useState } from 'react';
import Heart from './Heart';
import { newYear } from './newYear';
import { flipPage } from './flipPage';
import { createJar } from './jarScene';
import { jars, herName } from './notes';
import { startAmbient, stopAmbient } from './sound';
import { saveNoteImage } from './share';
import { markOpened } from './store';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

function Letter({ text, onClose }) {
  const [n, setN] = useState(0);
  const dialogRef = useRef(null);
  const [hearts] = useState(() => Array.from({ length: calm ? 0 : 14 }, () => ({
    left: Math.random() * 100 + 'vw', fontSize: 14 + Math.random() * 22, animationDelay: Math.random() + 's' })));
  useEffect(() => {
    if (text === null) return;
    setN(calm ? text.length : 0);
    const id = setInterval(() => setN(v => v + 1), 35);
    return () => clearInterval(id);
  }, [text]);
  useEffect(() => {
    if (text === null) return;
    const el = dialogRef.current;
    el?.focus();
    const onKeyDown = e => {
      if (e.key === 'Escape') { onClose(); return; }
      if (e.key === 'Tab' && el) {
        const focusables = el.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (!focusables.length) return;
        const first = focusables[0], last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [text, onClose]);
  return (
    <>
      <div id="letter" role="dialog" aria-modal="true" tabIndex={-1} ref={dialogRef} className={text === null ? '' : 'open'}>
        <div id="text">{text?.slice(0, n)}</div>
        <button onClick={onClose}>Put it back</button>
      </div>
      {text !== null && hearts.map((s, i) => <span key={text + i} className="heart" style={s}>{'\u2665'}</span>)}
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

  const openNote = idx => {
    if (scene.current) scene.current.open(idx);
    else setText(jars[jar].notes[idx]);
    markOpened(jar, idx);
  };

  const pick = () => {
    const notes = jars[jar].notes;
    const idx = Math.floor(Math.random() * notes.length);
    last.current = (last.current + 1) % notes.length;
    openNote(idx);
    if (text !== null) saveNoteImage(text, jars[jar].name);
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
          <button onClick={startAmbient}>Play ambient sounds</button>
          <button onClick={stopAmbient}>Stop ambient sounds</button>
        </div>
      <h1>Our Memory Jar</h1>
      <p>Drag in any direction to turn the jar. Tap a rolled paper to open it.</p>
      <h2 id="ptitle">{jars[jar].name}</h2>
      <div id="stage" ref={stage}>
        {failed ? (
          <>
            <div style={{display:'flex', gap:'1rem'}}>
              <span>Loading 3D jar...</span>
              <button onClick={pick} disabled={busy || jar === 0}>Pick a note for me</button>
              <button onClick={() => setCover(true)}>Welcome page</button>
            </div>
          </>
        ) : (
          failed && 'The 3D jar could not load. Use the button below.'
        )}
      </div>
      <div id="pager">
        <button onClick={() => choose(jar - 1)} disabled={busy || jar === 0}>‹ Back</button>
        <span>Page {jar + 1} of {jars.length}</span>
        <button onClick={() => choose(jar + 1)} disabled={busy || jar === jars.length - 1}>Next ›</button>
      </div>
      <div>
        <button onClick={pick} disabled={busy}>Pick a note for me</button>
        <button onClick={() => setCover(true)}>Welcome page</button>
      </div>
      <div id="a11y-notes" className="sr-only" role="listbox" aria-label={`Notes in ${jars[jar].name}`}>
        {jars[jar].notes.map((_, i) => (
          <button key={i} role="option" aria-selected={last.current === i} onClick={() => openNote(i)}>
            Note {i + 1}
          </button>
        ))}
      </div>
      <Letter text={text} onClose={close} />
    </>
  );
}
