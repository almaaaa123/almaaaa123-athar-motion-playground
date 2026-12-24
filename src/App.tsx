import React, {useEffect, useMemo, useRef, useState} from 'react';
import {Player, PlayerRef, Thumbnail} from '@remotion/player';
import {MOTIONS, Entry, LOOKS, LOOK_IDS, LookId, looksOf, propsFor} from '../previews/registry';

/** Motions 05–08 exist only in the reference and Athar Night looks; other looks fall back to Athar Night for them. */
const lookFor = (x: Entry, l: LookId): LookId => (looksOf(x).includes(l) ? l : 'athar-night');

type Props = Record<string, string | number>;
type Compare = 'off' | 'side' | 'wipe' | 'overlay';
const hot = (window as any).claude?.hot;

// Frame used for each sidebar thumbnail
const THUMB = [60, 45, 140, 70, 300, 92, 50, 150, 560, 490, 760, 690, 1180, 1150, 460, 640, 1050, 620, 0, 0, 0, 30];

export const App: React.FC = () => {
  const [sel, setSel] = useState(0);
  const [look, setLook] = useState<LookId>('athar-night');
  const [view, setView] = useState<'player' | 'board'>('player');
  const [props, setProps] = useState<Props[]>(() => MOTIONS.map((m) => propsFor(m, 'athar-night')));
  const [speed, setSpeed] = useState(1);
  const [loop, setLoop] = useState(true);
  const [compare, setCompare] = useState<Compare>('off');
  const [wipe, setWipe] = useState(50);
  const [refs, setRefs] = useState<Record<string, string>>({}); // reel letter → object URL
  const [playing, setPlaying] = useState(false);
  const [frame, setFrame] = useState(0);
  const player = useRef<PlayerRef>(null);
  const video = useRef<HTMLVideoElement>(null);
  const m: Entry = MOTIONS[sel];

  // keep edits across artifact reloads
  useEffect(() => {
    const boot = (d: any) => {
      if (d?.props?.length === MOTIONS.length) setProps(d.props.map((p: Props, i: number) => ({...MOTIONS[i].defaults, ...p})));
      if (typeof d?.sel === 'number') setSel(d.sel);
      if (d?.look && d.look in LOOKS) setLook(d.look);
      if (d?.view === 'board' || d?.view === 'player') setView(d.view);
    };
    hot?.ready ? hot.ready(boot) : boot(hot?.data);
  }, []);
  useEffect(() => { hot?.snapshot?.(() => ({props, sel, look, view})); }, [props, sel, look, view]);

  // dev server: reference clips in /reference are picked up automatically
  useEffect(() => {
    if (!(import.meta as any).env?.DEV) return;
    ['A', 'B', 'C', 'D'].forEach((r) => fetch(`/reference/${r}.mp4`, {method: 'HEAD'}).then((res) => {
      if (res.ok && (res.headers.get('content-type') || '').includes('video')) setRefs((x) => ({...x, [r]: x[r] || `/reference/${r}.mp4`}));
    }).catch(() => {}));
  }, []);

  const ref = m.meta.reference ?? {reel: '', file: '', start: 0, end: 0}; // our own reels have no reference
  const cmp: Compare = m.meta.reference ? compare : 'off';
  const refUrl = refs[ref.reel];

  // Player ↔ reference video sync
  useEffect(() => {
    const p = player.current;
    if (!p) return;
    const onFrame = (e: any) => {
      const f = e.detail.frame as number;
      setFrame(f);
      const v = video.current;
      if (!v) return;
      const t = ref.start + f / m.meta.fps;
      if (v.paused || Math.abs(v.currentTime - t) > 0.12) v.currentTime = t;
    };
    const onPlay = () => { setPlaying(true); video.current?.play().catch(() => {}); };
    const onPause = () => { setPlaying(false); video.current?.pause(); };
    p.addEventListener('frameupdate', onFrame);
    p.addEventListener('play', onPlay);
    p.addEventListener('pause', onPause);
    return () => { p.removeEventListener('frameupdate', onFrame); p.removeEventListener('play', onPlay); p.removeEventListener('pause', onPause); setPlaying(false); };
  }, [sel, compare, refUrl]);

  useEffect(() => { if (video.current) video.current.playbackRate = speed; }, [speed, compare, refUrl]);

  const select = (i: number) => { player.current?.pause(); setSel(i); setFrame(0); };
  // switching look applies that look's preset to every motion (text you typed stays unless the preset sets it)
  const applyLook = (l: LookId) => {
    setLook(l);
    setProps((all) => all.map((p, i) => { const lk = lookFor(MOTIONS[i], l); return {...p, ...(MOTIONS[i].looks[lk] ?? {}), look: lk}; }));
  };
  const set = (k: string, v: string | number) => setProps((all) => all.map((p, i) => (i === sel ? {...p, [k]: v} : p)));
  const replay = () => { player.current?.seekTo(0); player.current?.play(); };
  const toggle = () => player.current?.toggle();

  const loadRef = (file?: File) => {
    if (!file) return;
    setRefs((x) => ({...x, [ref.reel]: URL.createObjectURL(file)}));
    if (compare === 'off') setCompare('side');
  };

  const beats = useMemo(() => Object.entries(m.meta.beats as Record<string, unknown>).flatMap(([k, v]): [string, unknown][] => {
    // caption lines ({at: word frames, out}) get one row each; [frame, value] keyframe lists show their frames
    if (Array.isArray(v) && v.length && typeof v[0] === 'object' && v[0] && 'at' in (v[0] as object))
      return (v as {at: number | number[]; out?: number}[]).map((l, i) => {
        const at = Array.isArray(l.at) ? l.at.filter((n, j, a) => j === 0 || n !== a[j - 1]) : [l.at];
        const tail = l.out === undefined ? [] : [l.out >= 999 ? 'end' : `out ${l.out}`];
        return [`${k === 'lines' ? 'line' : k} ${i + 1}`, [...at, ...tail]];
      });
    if (Array.isArray(v) && Array.isArray(v[0])) return [[k, (v as number[][]).map((kv) => kv[0])]];
    return [[k, v]];
  }), [m]);
  const dur = m.meta.durationInFrames;
  const playerEl = (
    <Player ref={player} component={m.component} inputProps={props[sel]} durationInFrames={dur} fps={m.meta.fps}
      compositionWidth={m.meta.width} compositionHeight={m.meta.height} playbackRate={speed} loop={loop}
      controls clickToPlay style={{width: '100%', aspectRatio: '9 / 16', borderRadius: 10, overflow: 'hidden', background: '#000'}}
      key={m.meta.id} />
  );
  const refEl = (cls: string, style?: React.CSSProperties) => refUrl
    ? <video ref={video} className={cls} src={refUrl} muted playsInline preload="auto" style={style}
        onLoadedMetadata={(e) => { e.currentTarget.currentTime = ref.start + frame / m.meta.fps; }} />
    : <div className={cls + ' empty'} style={style}>
        <p>Reference reel {ref.reel} not loaded</p>
        <label className="btn">Load reel {ref.reel} (.mp4)<input type="file" accept="video/*" hidden onChange={(e) => loadRef(e.target.files?.[0])} /></label>
      </div>;

  return (
    <div className="app">
      <header>
        <h1>Motion graphics playground</h1>
        <p>Phase 1: four techniques rebuilt from three reference reels. Phase 2: your chosen look is Athar Night in emerald, with your host only in exercise scenes (Motion 04). Motions 05–08: four techniques from reel D (the path-through-grass reel), as a study and in Athar Night. The other looks stay here for comparison.</p>
        <div className="bar looks" role="group" aria-label="Look">
          <span className="lbl">Look</span>
          {LOOK_IDS.map((l) => (
            <button key={l} className={look === l ? 'chip on' : 'chip'} onClick={() => applyLook(l)} aria-pressed={look === l}>{LOOKS[l].name}</button>
          ))}
          <span className="lbl">View</span>
          <button className={view === 'player' ? 'chip on' : 'chip'} onClick={() => setView('player')}>Player</button>
          <button className={view === 'board' ? 'chip on' : 'chip'} onClick={() => { player.current?.pause(); setView('board'); }}>Style board</button>
        </div>
        <p className="looknote">{LOOKS[look].note}</p>
        {!looksOf(m).includes(look) && <p className="looknote">Motion {String(sel + 1).padStart(2, '0')} is only built in Reference and Athar Night, so it shows in Athar Night here.</p>}
      </header>

      <nav className="list" aria-label="Animations">
        {MOTIONS.map((x, i) => (
          <button key={x.meta.id} className={i === sel ? 'item on' : 'item'} onClick={() => select(i)} aria-pressed={i === sel}>
            <Thumbnail component={x.component} inputProps={props[i]} frameToDisplay={THUMB[i]} durationInFrames={x.meta.durationInFrames}
              fps={x.meta.fps} compositionWidth={x.meta.width} compositionHeight={x.meta.height} style={{width: 54, aspectRatio: '9 / 16', borderRadius: 5}} />
            <span><b>{String(i + 1).padStart(2, '0')} · {x.meta.title}</b><small>{x.meta.reference ? `Reel ${x.meta.reference.reel}, ${x.meta.reference.start.toFixed(2)}–${x.meta.reference.end.toFixed(2)} s` : (x.meta.id === 'ReelSkill' ? 'Technique kit' : 'Athar reel') + ` · ${(x.meta.durationInFrames / x.meta.fps).toFixed(0)} s`}</small></span>
          </button>
        ))}
      </nav>

      {view === 'board' ? (
        <main className="board">
          {LOOK_IDS.map((l) => (
            <section key={l} className={l === look ? 'row on' : 'row'}>
              <h2>{LOOKS[l].name}<small>{LOOKS[l].note}</small></h2>
              <div className="cells">
                {MOTIONS.map((x, i) => looksOf(x).includes(l) && (
                  <button key={x.meta.id} className="cell" onClick={() => { applyLook(l); select(i); setView('player'); }} aria-label={`${x.meta.title}, ${LOOKS[l].name}`}>
                    <Thumbnail component={x.component} inputProps={{...propsFor(x, l), ...pickText(props[i], x, l)}} frameToDisplay={THUMB[i]}
                      durationInFrames={x.meta.durationInFrames} fps={x.meta.fps} compositionWidth={x.meta.width} compositionHeight={x.meta.height}
                      style={{width: '100%', aspectRatio: '9 / 16', borderRadius: 8}} />
                    <span>{String(i + 1).padStart(2, '0')} · {x.meta.title}</span>
                  </button>
                ))}
              </div>
            </section>
          ))}
        </main>
      ) : (
      <main className="stage">
        <div className="bar">
          <button className="btn primary" onClick={toggle}>{playing ? 'Pause' : 'Play'}</button>
          <button className="btn" onClick={replay}>Replay</button>
          <label className="speed">Speed <input type="range" min={0.1} max={2} step={0.05} value={speed} onChange={(e) => setSpeed(+e.target.value)} /> <output>{speed.toFixed(2)}×</output></label>
          <span className="chips">{[0.25, 0.5, 1].map((s) => <button key={s} className={speed === s ? 'chip on' : 'chip'} onClick={() => setSpeed(s)}>{s}×</button>)}</span>
          <label className="check"><input type="checkbox" checked={loop} onChange={(e) => setLoop(e.target.checked)} /> Loop</label>
          <span className="fc">frame {String(frame).padStart(3, '0')} / {dur - 1}</span>
        </div>

        {m.meta.reference && <div className="bar">
          <span className="lbl">Compare with reference</span>
          {(['off', 'side', 'wipe', 'overlay'] as Compare[]).map((c) => (
            <button key={c} className={compare === c ? 'chip on' : 'chip'} onClick={() => setCompare(c)}>
              {{off: 'Off', side: 'Side by side', wipe: 'Wipe', overlay: 'Onion skin'}[c]}
            </button>
          ))}
          {compare === 'wipe' && <label className="speed">Wipe <input type="range" min={0} max={100} value={wipe} onChange={(e) => setWipe(+e.target.value)} /></label>}
          {compare !== 'off' && <label className="btn small">{refUrl ? 'Replace' : 'Load'} reel {ref.reel}<input type="file" accept="video/*" hidden onChange={(e) => loadRef(e.target.files?.[0])} /></label>}
        </div>}

        <div className={'view ' + cmp}>
          {cmp === 'off' && <div className="pane">{playerEl}</div>}
          {cmp === 'side' && <>
            <div className="pane"><div className="tag">Recreation</div>{playerEl}</div>
            <div className="pane"><div className="tag">Reference · reel {ref.reel} @ {(ref.start + frame / 30).toFixed(2)} s</div>{refEl('ref')}</div>
          </>}
          {(cmp === 'wipe' || cmp === 'overlay') && (
            <div className="pane stack">
              {playerEl}
              {refEl('ref over', cmp === 'wipe' ? {clipPath: `inset(0 ${100 - wipe}% 0 0)`} : {opacity: 0.5})}
              {cmp === 'wipe' && refUrl && <div className="seam" style={{left: `${wipe}%`}} />}
            </div>
          )}
        </div>
        <p className="note">{m.technique} Reference footage stays on your device: it is loaded from your file, never uploaded.</p>
      </main>
      )}

      {view === 'player' && <aside className="panel">
        <h2>Edit</h2>
        {m.fields.map((fd) => {
          const id = `${m.meta.id}-${fd.key}`;
          const v = props[sel][fd.key];
          return (
            <div key={id} className={'field ' + fd.kind}>
              <label htmlFor={id}>{fd.label}</label>
              {fd.kind === 'textarea' ? <textarea id={id} rows={4} value={String(v)} onChange={(e) => set(fd.key, e.target.value)} />
                : fd.kind === 'color' ? <span className="color"><input id={id} type="color" value={String(v)} onChange={(e) => set(fd.key, e.target.value)} /><code>{String(v)}</code></span>
                : fd.kind === 'number' ? <input id={id} type="number" min={fd.min} max={fd.max} step={fd.step ?? 1} value={Number(v)} onChange={(e) => set(fd.key, Math.max(fd.min ?? 0, Math.min(fd.max ?? 999, +e.target.value || 0)))} />
                : <input id={id} type="text" value={String(v)} onChange={(e) => set(fd.key, e.target.value)} />}
            </div>
          );
        })}
        <button className="btn" onClick={() => setProps((all) => all.map((p, i) => (i === sel ? propsFor(MOTIONS[i], lookFor(MOTIONS[i], look)) : p)))}>Reset to {LOOKS[lookFor(m, look)].name} values</button>

        <h2>Timing (frames @ 30 fps)</h2>
        <table className="beats">
          <tbody>
            {beats.map(([k, v]) => (
              <tr key={k}><th>{k}</th><td>{Array.isArray(v) ? v.join(', ') : String(v)}</td>
                <td><button className="chip" onClick={() => player.current?.seekTo(Math.round(Array.isArray(v) ? (v[0] as number) : (v as number)))}>Go</button></td></tr>
            ))}
          </tbody>
        </table>
      </aside>}
    </div>
  );
};

/** On the style board, keep the text the user typed but take colours from each row's look. */
function pickText(p: Props, m: Entry, l: LookId): Props {
  const out: Props = {};
  m.fields.forEach((f) => { if (f.kind !== 'color' && !(f.key in (m.looks[l] ?? {}))) out[f.key] = p[f.key]; });
  return out;
}
