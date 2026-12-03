import React from 'react';
import OfficeTour from './components/OfficeTour';
import CasePacks from './components/CasePacks';
import DemoSelect from './components/DemoSelect';
import { SHOW_CASE_STUDIES } from './config';
import { useLang } from './i18n';
import './refinement.css';
import './atlas.css';

const COMPANY_SIZES = ['1–50', '51–200', '201–1000', '1000+'];

export default function App() {
  const { lang, setLang, t } = useLang();
  const [formStatus, setFormStatus] = React.useState('idle');
  const [dialog, setDialog] = React.useState(null);
  const [companySize, setCompanySize] = React.useState(COMPANY_SIZES[0]);
  const submitTimer = React.useRef(null);
  const submittedForm = React.useRef(null);
  const submitPending = React.useRef(false);

  React.useEffect(() => () => {
    window.clearTimeout(submitTimer.current);
  }, []);

  /* Keep the address bar clean: in-page links (#demo, #top) scroll without
     adding a hash, and an old link that arrives with a hash still lands on
     its section before the hash is removed. To undo, delete this effect. */
  React.useEffect(() => {
    const scrollToHash = (hash, behavior) => {
      const id = decodeURIComponent(hash.slice(1));
      const target = id === 'top' ? null : document.getElementById(id);
      if (id !== 'top' && !target) return false;
      if (target) target.scrollIntoView({ behavior, block: 'start' });
      else window.scrollTo({ top: 0, behavior });
      return true;
    };
    const cleanUrl = () => window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
    const onClick = (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest?.('a[href^="#"]');
      if (!link) return;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (scrollToHash(link.getAttribute('href'), reduced ? 'auto' : 'smooth')) event.preventDefault();
    };
    if (window.location.hash) {
      scrollToHash(window.location.hash, 'auto');
      cleanUrl();
    }
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  React.useEffect(() => {
    if (!dialog) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previous; };
  }, [dialog]);

  const submitDemoRequest = (event) => {
    submitPending.current = true;
    submittedForm.current = event.currentTarget;
    setFormStatus('submitting');
    window.clearTimeout(submitTimer.current);
    submitTimer.current = window.setTimeout(() => {
      if (!submitPending.current) return;
      submitPending.current = false;
      setFormStatus('error');
      setDialog({ type: 'error', title: t.finale.form.errorTitle, message: t.finale.form.error });
    }, 20000);
  };

  const completeDemoRequest = () => {
    if (!submitPending.current) return;
    submitPending.current = false;
    window.clearTimeout(submitTimer.current);
    submittedForm.current?.reset();
    setCompanySize(COMPANY_SIZES[0]);
    setFormStatus('success');
    setDialog({ type: 'success', title: t.finale.form.successTitle, message: t.finale.form.success });
  };

  return <div className="site-shell">
    <header className="site-header">
      <a className="brand" href="#top" aria-label="Office Power home"><img className="brand-robot-icon" src={`${import.meta.env.BASE_URL}officepower-icon.svg`} alt="" /><strong>{t.brand}</strong></a>
      <nav className="chapter-nav" id="chapter-nav-slot" aria-label={lang === "zh" ? "章節導覽" : "Chapters"} />
      <div className="header-right">
        {/* Language is detected from the browser; these let people override it. */}
        <div className="lang-switch" role="group" aria-label="Language">
          {[['zh', '中'], ['en', 'EN']].map(([code, label]) =>
            <button key={code} type="button" onClick={() => setLang(code)}
              aria-pressed={lang === code} className={lang === code ? 'is-on' : undefined}>{label}</button>)}
        </div>
        <a className="header-cta" href="#demo">{t.bookDemo}</a>
      </div>
    </header>
    <main>
      <OfficeTour/>
      {SHOW_CASE_STUDIES && <section className="product-details" id="usecases">
        <CasePacks lang={lang}/>
      </section>}
      <section className="final-invitation" id="demo">
        <div className="final-invitation-copy">
          <h2 className={lang === 'en' ? 'is-en' : undefined}>{t.finale.title.split('\n').map((line) => <span className="final-title-line" key={line}>{line}</span>)}</h2>
          <p className="final-invitation-body"><span>{t.finale.lede}</span><span>{t.finale.note}</span></p>
        </div>
        <form className="demo-form" method="POST" action="https://officepower-website.pages.dev/api/demo" target="demo-submit-frame" onSubmit={submitDemoRequest}>
          <div className="demo-form-field">
            <label htmlFor="demo-name">{t.finale.form.name}</label>
            <input id="demo-name" name="name" autoComplete="name" required placeholder={t.finale.form.namePlaceholder}/>
          </div>
          <div className="demo-form-field">
            <label htmlFor="demo-company">{t.finale.form.company}</label>
            <input id="demo-company" name="company" autoComplete="organization" required placeholder={t.finale.form.companyPlaceholder}/>
          </div>
          <div className="demo-form-field">
            <label htmlFor="demo-email">{t.finale.form.email}</label>
            <input id="demo-email" type="email" name="email" autoComplete="email" required placeholder="you@company.com"/>
          </div>
          <div className="demo-form-field">
            <label htmlFor="demo-size">{t.finale.form.size}</label>
            <DemoSelect id="demo-size" name="size" value={companySize} onChange={setCompanySize} options={COMPANY_SIZES}/>
          </div>
          <button className="demo-form-submit" type="submit" disabled={formStatus === 'submitting'}>{formStatus === 'submitting' ? t.finale.form.submitting : t.finale.cta}</button>
          <small className="demo-form-privacy">{t.finale.form.privacy}</small>
        </form>
        <iframe className="demo-submit-frame" name="demo-submit-frame" title="" aria-hidden="true" tabIndex="-1" onLoad={completeDemoRequest}/>
      </section>
    </main>
    {dialog && <div className="demo-dialog-backdrop">
      <section className={`demo-dialog is-${dialog.type}`} role="dialog" aria-modal="true" aria-labelledby="demo-dialog-title" aria-describedby="demo-dialog-message" onKeyDown={(event) => { if (event.key === 'Tab') event.preventDefault(); }}>
        <span className="demo-dialog-icon" aria-hidden="true">{dialog.type === 'success' ? '✓' : '!'}</span>
        <h2 id="demo-dialog-title">{dialog.title}</h2>
        <p id="demo-dialog-message">{dialog.message}</p>
        <button type="button" autoFocus onClick={() => { setDialog(null); setFormStatus('idle'); }}>{t.finale.form.confirmDialog}</button>
      </section>
    </div>}
    <footer className="site-footer"><a className="brand" href="#top"><strong>{t.brand}</strong></a><span>{t.footer.tagline}</span><span>{t.footer.copyright}</span></footer>
  </div>;
}
