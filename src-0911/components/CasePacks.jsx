import React, { Component, lazy, Suspense, useEffect, useRef, useState } from 'react';
import ScenarioClock from './scenario-time.jsx';
import { caseStudyContent } from '../hr-packs';
import './use-case.css';

// The 3D scenes are a vendored build artifact; see src-0911/vendor/.
const ScenarioScene = lazy(() => import('../vendor/ScenarioScene.chunk.js'));

class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed
      ? <div className="case-scene-fallback">OP<span>{this.props.fallback}</span></div>
      : this.props.children;
  }
}

// Mounted only once the stage is near the viewport, so the chunk is never
// fetched for visitors who don't reach this section.
function CaseScene({ kind, progress, entry, reduced, onReadyChange, copy }) {
  const host = useRef();
  const [near, setNear] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([seen]) => setNear(seen.isIntersecting), { rootMargin: '160px' });
    observer.observe(host.current);
    return () => observer.disconnect();
  }, []);
  return <div className="case-scene" ref={host} aria-hidden="true">
    {near && <SceneBoundary fallback={copy.fallbackReady}>
      <Suspense fallback={<div className="case-scene-fallback">OP<span>{copy.fallbackLoading}</span></div>}>
        <ScenarioScene onReadyChange={onReadyChange} kind={kind} progress={progress} entry={entry} reduced={reduced} />
      </Suspense>
    </SceneBoundary>}
  </div>;
}

export default function CasePacks({ lang }) {
  const copy = caseStudyContent[lang];
  const { packs } = copy;
  const live = packs.find((pack) => pack.status === 'available');
  const editorial = useRef(), stage = useRef();
  const index = useRef(0), entry = useRef(0), playing = useRef(false), onScreen = useRef(false);
  const [active, setActive] = useState(0);
  const [reduced, setReduced] = useState(false);
  const [auto, setAuto] = useState(true);
  const [replay, setReplay] = useState(0);
  const [ready, setReady] = useState(false);
  const readyRef = useRef(false);

  readyRef.current = ready;
  playing.current = onScreen.current && ready;
  index.current = active;
  const count = live.scenarios.length;

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const motionChange = () => setReduced(motion.matches);
    motionChange();
    motion.addEventListener('change', motionChange);
    let frame;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const copy = editorial.current.getBoundingClientRect();
        const box = stage.current.getBoundingClientRect();
        const shown = Math.max(0, Math.min(window.innerHeight, box.bottom) - Math.max(0, box.top));
        onScreen.current = shown / Math.min(window.innerHeight, box.height) > .7;
        playing.current = onScreen.current && readyRef.current;
        entry.current = Math.max(0, Math.min(1, (stage.current.offsetHeight - copy.top) / stage.current.offsetHeight));
      });
    };
    measure();
    window.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    return () => {
      cancelAnimationFrame(frame);
      motion.removeEventListener('change', motionChange);
      window.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
    };
  }, [count]);

  // Picking a scenario by hand stops the walkthrough advancing on its own.
  const choose = (next) => { setAuto(false); setActive(next); setReplay((n) => n + 1); };
  const advance = () => { if (auto && !reduced) setActive((current) => (current + 1) % count); };

  const scenario = live.scenarios[active];
  const readout = copy.readouts[active];

  return <ScenarioClock active scenario={active} replay={replay} playing={playing} onComplete={advance} entry={entry} reduced={reduced}>
    <div className="use-case-explorer case-journey" ref={editorial}>
      <div className={`case-stage case-stage--${scenario.visual}`} ref={stage}>
        <div className="case-grid" aria-hidden="true" />
        <CaseScene onReadyChange={setReady} kind={scenario.visual} progress={index} entry={entry} reduced={reduced} copy={copy} />
        <div className="case-editorial">
          <header className="case-masthead">
            <span>{copy.masthead}</span>
            <nav className="case-pack-label" aria-label={copy.packNavLabel}>
              {packs.map((pack) => <button key={pack.id} disabled={pack.status === 'soon'} aria-current={pack.id === live.id ? 'true' : undefined}>
                {pack.label}{pack.status === 'soon' && <small>{pack.statusLabel}</small>}
              </button>)}
            </nav>
          </header>
          <ol className="case-accordion" aria-label={copy.journeyLabel}>
            {live.scenarios.map((one, i) => {
              const open = i === active;
              return <li key={one.visual} className={open ? 'is-active' : i < active ? 'is-complete' : ''}>
                <button onClick={() => choose(i)} aria-current={open ? 'step' : undefined} aria-expanded={open}>
                  <span>0{i + 1}</span>{one.title}
                </button>
                <div className="case-accordion-body" aria-hidden={!open}>
                  <div className="case-copy-inner" aria-live={open ? 'polite' : undefined}>
                    <h2>{copy.headings[i][0]}<span>{copy.headings[i][1]}</span></h2>
                    <p className="case-description">{copy.blurbs[i]}</p>
                  </div>
                </div>
              </li>;
            })}
          </ol>
        </div>
        {active > 1 && <div className="case-readout" key={scenario.visual}>
          <strong>{readout[0]}<small>{readout[1]}</small></strong>
          <span>{readout[2]}<small>{copy.readoutNote}</small></span>
        </div>}
      </div>
    </div>
  </ScenarioClock>;
}
