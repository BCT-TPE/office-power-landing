import React from 'react';
import OfficeTour from './components/OfficeTour';
import CasePacks from './components/CasePacks';
import { hrPacks } from './hr-packs';
import { SHOW_CASE_STUDIES } from './config';
import { useLang } from './i18n';
import './refinement.css';
import './atlas.css';

export default function App() {
  const { lang, setLang, t } = useLang();
  const [formStatus, setFormStatus] = React.useState('idle');
  const [toast, setToast] = React.useState(null);
  const toastTimer = React.useRef(null);
  const submitTimer = React.useRef(null);
  const submittedForm = React.useRef(null);
  const submitPending = React.useRef(false);

  React.useEffect(() => () => {
    window.clearTimeout(toastTimer.current);
    window.clearTimeout(submitTimer.current);
  }, []);

  const showToast = (type, message) => {
    window.clearTimeout(toastTimer.current);
    setToast({ type, message });
    toastTimer.current = window.setTimeout(() => setToast(null), 4500);
  };

  const submitDemoRequest = (event) => {
    submitPending.current = true;
    submittedForm.current = event.currentTarget;
    setFormStatus('submitting');
    window.clearTimeout(submitTimer.current);
    submitTimer.current = window.setTimeout(() => {
      if (!submitPending.current) return;
      submitPending.current = false;
      setFormStatus('error');
      showToast('error', t.finale.form.error);
    }, 20000);
  };

  const completeDemoRequest = () => {
    if (!submitPending.current) return;
    submitPending.current = false;
    window.clearTimeout(submitTimer.current);
    submittedForm.current?.reset();
    setFormStatus('success');
    showToast('success', t.finale.form.success);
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
        <CasePacks packs={hrPacks}/>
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
            <select id="demo-size" name="size" defaultValue="1–50">
              <option>1–50</option>
              <option>51–200</option>
              <option>201–1000</option>
              <option>1000+</option>
            </select>
          </div>
          <button className="demo-form-submit" type="submit" disabled={formStatus === 'submitting'}>{formStatus === 'submitting' ? t.finale.form.submitting : t.finale.cta}</button>
          <small className="demo-form-privacy">{t.finale.form.privacy}</small>
        </form>
        <iframe className="demo-submit-frame" name="demo-submit-frame" title="" aria-hidden="true" tabIndex="-1" onLoad={completeDemoRequest}/>
      </section>
    </main>
    {toast && <div className={`demo-toast is-${toast.type}`} role="status" aria-live="polite">
      <span className="demo-toast-icon" aria-hidden="true">{toast.type === 'success' ? '✓' : '!'}</span>
      <span>{toast.message}</span>
      <button type="button" onClick={() => setToast(null)} aria-label={t.finale.form.closeToast}>×</button>
    </div>}
    <footer className="site-footer"><a className="brand" href="#top"><strong>{t.brand}</strong></a><span>{t.footer.tagline}</span><span>{t.footer.copyright}</span></footer>
  </div>;
}
