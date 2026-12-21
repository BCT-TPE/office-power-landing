import React, { Component, lazy, Suspense, useEffect, useRef, useState } from 'react';
import ScenarioClock, { useScenarioTime } from './scenario-time.jsx';
import { caseStudyContent, packDurations } from '../hr-packs';
import './use-case.css';

// The 3D scenes are a vendored build artifact; see src-0911/vendor/.
const ScenarioScene = lazy(() => import('../vendor/ScenarioScene.chunk.js'));
const SalesScene = lazy(() => import('./SalesScene.jsx'));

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
function CaseScene({ pack, kind, progress, entry, reduced, onReadyChange, fallbackReady, fallbackLoading, lang }) {
  const host = useRef();
  const [near, setNear] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([seen]) => setNear(seen.isIntersecting), { rootMargin: '160px' });
    observer.observe(host.current);
    return () => observer.disconnect();
  }, []);
  return <div className="case-scene" ref={host} aria-hidden="true">
    {near && <SceneBoundary fallback={fallbackReady}>
      <Suspense fallback={<div className="case-scene-fallback">OP<span>{fallbackLoading}</span></div>}>
        {pack === 'sales'
          ? <SalesScene key={lang} onReadyChange={onReadyChange} kind={kind} reduced={reduced} lang={lang} />
          : <ScenarioScene key={lang} onReadyChange={onReadyChange} kind={kind} progress={progress} entry={entry} reduced={reduced} />}
      </Suspense>
    </SceneBoundary>}
  </div>;
}

// Thin line under the active list item: how far the current scenario has played before it advances.
function CaseProgress({ duration }) {
  const { time, reduced } = useScenarioTime();
  // Right after a switch the clock still holds the previous item's time for one render; wait for its reset.
  const fresh = useRef(false);
  if (time < .3) fresh.current = true;
  if (reduced || !duration) return null;
  const k = fresh.current ? Math.max(0, Math.min(1, time / duration)) : 0;
  return <span className="case-progress" aria-hidden="true" style={{ transform: 'scaleX(' + k + ')', transition: k < .02 ? 'none' : undefined }} />;
}

export default function CasePacks({ lang }) {
  const copy = caseStudyContent[lang];
  const { packs } = copy;
  const available = packs.filter((pack) => pack.status === 'available');
  const [packId, setPackId] = useState(available[0].id);
  const live = available.find((pack) => pack.id === packId) || available[0];
  const isSales = live.id === 'sales';
  const editorial = useRef(), stage = useRef();
  const index = useRef(0), entry = useRef(0), playing = useRef(false), onScreen = useRef(false);
  const [active, setActive] = useState(0);
  const [reduced, setReduced] = useState(false);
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

  // Picking a scenario by hand plays it from the start; the walkthrough then keeps advancing from there.
  const choose = (next) => { setActive(next); setReplay((n) => n + 1); };
  const switchRef = useRef();
  const switchPack = (id) => {
    if (id === live.id) return;
    setReady(false);
    setPackId(id);
    setActive(0);
    setReplay((n) => n + 1);
  };
  switchRef.current = switchPack;
  useEffect(() => {
    const open = (event) => switchRef.current?.(event.detail);
    window.addEventListener('op:open-pack', open);
    return () => window.removeEventListener('op:open-pack', open);
  }, []);
  useEffect(() => {
    window.dispatchEvent(new CustomEvent('op:pack-change', { detail: packId }));
  }, [packId]);
  const advance = () => { if (!reduced) setActive((current) => (current + 1) % count); };

  const scenario = live.scenarios[active];
  const readout = isSales ? null : copy.readouts[active];
  const fallbackReady = live.fallbackReady || copy.fallbackReady;
  const fallbackLoading = live.fallbackLoading || copy.fallbackLoading;

  return <ScenarioClock active scenario={active} replay={replay} playing={playing} onComplete={advance} entry={entry} reduced={reduced} durations={packDurations[live.id]}>
    <div className="use-case-explorer case-journey" ref={editorial}>
      <div className={`case-stage case-stage--${scenario.visual} case-pack--${live.id}`} ref={stage}>
        <CaseScene key={live.id} pack={live.id} onReadyChange={setReady} kind={scenario.visual} progress={index} entry={entry} reduced={reduced} fallbackReady={fallbackReady} fallbackLoading={fallbackLoading} lang={lang} />
        <div className="case-editorial">
          <header className="case-masthead">
            <span>{copy.masthead}</span>
            <nav className="case-pack-label" aria-label={copy.packNavLabel}>
              {packs.map((pack) => <button key={pack.id} disabled={pack.status === 'soon'} onClick={() => switchPack(pack.id)} aria-current={pack.id === live.id ? 'true' : undefined}>
                {pack.label}
              </button>)}
            </nav>
          </header>
          <ol className="case-accordion" aria-label={live.journeyLabel || copy.journeyLabel}>
            {live.scenarios.map((one, i) => {
              const open = i === active;
              const heading = one.heading || copy.headings[i];
              const blurb = one.blurb || copy.blurbs[i];
              return <li key={`${live.id}-${one.visual}`} className={open ? 'is-active' : i < active ? 'is-complete' : ''}>
                <button onClick={() => choose(i)} aria-current={open ? 'step' : undefined} aria-expanded={open}>
                  <span>0{i + 1}</span>{one.title}
                </button>
                <div className="case-accordion-body" aria-hidden={!open}>
                  <div className="case-copy-inner" aria-live={open ? 'polite' : undefined}>
                    <h2>{heading[0]}<span>{heading[1]}</span></h2>
                    <p className="case-description">{blurb}</p>
                  </div>
                </div>
                {open && <CaseProgress duration={(packDurations[live.id] || [])[i]} />}
              </li>;
            })}
          </ol>
        </div>
        {active > 1 && readout && <div className="case-readout" key={scenario.visual}>
          <strong>{readout[0]}<small>{readout[1]}</small></strong>
          <span>{readout[2]}<small>{copy.readoutNote}</small></span>
        </div>}
      </div>
    </div>
  </ScenarioClock>;
}
