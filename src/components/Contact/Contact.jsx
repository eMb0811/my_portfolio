import { useEffect, useRef, useState } from 'react';
import styles from './Contact.module.css';
import useReveal from '../../hooks/useReveal.js';
import { GitHubIcon, LinkedInIcon } from '../common/Icons.jsx';
import { getApiUrl, trackContactClick, trackEvent } from '../../utils/telemetry.js';
import { handleSpotlightMove } from '../../utils/spotlight.js';
import { useLanguage } from '../../i18n/LanguageContext.jsx';

async function copyToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  document.execCommand('copy');
  document.body.removeChild(textarea);
}

function Contact() {
  const { t, dict } = useLanguage();
  const [nom, setNom] = useState('');
  const [email, setEmail] = useState('');
  const [selectedIntentId, setSelectedIntentId] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('idle'); // 'idle' | 'loading' | 'success' | 'error'
  const [errorMessage, setErrorMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef(null);
  const [ref, visible] = useReveal();

  const contactEmail = t('contact.email');
  const intents = dict?.contact?.intents || [];
  const activeIntent = intents.find((item) => item.id === selectedIntentId) || null;

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  async function handleCopyEmail() {
    try {
      await copyToClipboard(contactEmail);
      setCopied(true);
      trackContactClick('Copier Email');
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, 2600);
    } catch {
      // Fallback: ignore if clipboard blocked
    }
  }

  function handleIntentToggle(intent) {
    const isDeselecting = selectedIntentId === intent.id;
    const allPrefills = intents.map((item) => item.prefill.trim());
    const trimmedCurrent = message.trim();
    const isAutoPrefilled = !trimmedCurrent || allPrefills.includes(trimmedCurrent);

    if (isDeselecting) {
      setSelectedIntentId('');
      if (allPrefills.includes(trimmedCurrent)) {
        setMessage('');
      }
      return;
    }

    setSelectedIntentId(intent.id);
    if (isAutoPrefilled) {
      setMessage(intent.prefill);
    }
    trackEvent('CONTACT_INTENT_SELECT', intent.label, { intentId: intent.id });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus('loading');
    setErrorMessage('');

    try {
      const apiEndpoint = getApiUrl('/api/contact');

      const res = await fetch(apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nom,
          email,
          subject: activeIntent ? activeIntent.label : '',
          message,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error || t('contact.form.errorFallback'));
      }

      setStatus('success');
      trackEvent('CONTACT_FORM_SUBMIT', `Message envoyé par ${nom}`, {
        nom,
        email,
        intent: activeIntent ? activeIntent.label : 'direct',
      });
      setNom('');
      setEmail('');
      setSelectedIntentId('');
      setMessage('');
    } catch (err) {
      console.error('Erreur contact:', err);
      setStatus('error');
      setErrorMessage(err.message || t('contact.form.errorFallback'));
    }
  }

  return (
    <section
      id="contact"
      ref={ref}
      className={`${styles.contact} reveal ${visible ? 'revealVisible' : ''}`}
    >
      <div className={styles.ambientGlow} aria-hidden="true" />

      <div className={`${styles.card} spotlightCard`} onMouseMove={handleSpotlightMove}>
        <div className={styles.cardGlow} aria-hidden="true" />

        <div className={styles.header}>
          <div className={styles.sectionBadge}>
            <span className={styles.badgeNum}>05.</span> {t('contact.badge')}
          </div>
          <h2 className={styles.title}>{t('contact.title')}</h2>
          <p className={styles.subtitle}>
            {t('contact.subtitlePrefix')}{' '}
            <a
              href={`mailto:${contactEmail}`}
              className={styles.emailLink}
              onClick={() => trackContactClick('Email direct')}
            >
              {contactEmail}
            </a>
            .
          </p>

          <div className={styles.socialStrip}>
            <button
              type="button"
              onClick={handleCopyEmail}
              className={`${styles.copyPill} ${copied ? styles.copyPillSuccess : ''}`}
              aria-label={t('contact.copyEmailAria')}
            >
              {copied ? (
                <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.4" d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              )}
              <span>{copied ? t('contact.emailCopied') : t('contact.copyEmail')}</span>
            </button>

            <a
              href="https://github.com/eMb0811"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.socialPill}
              onClick={() => trackContactClick('Contact GitHub')}
            >
              <GitHubIcon size={17} />
              <span>{t('common.github')}</span>
            </a>

            <a
              href="https://www.linkedin.com/in/mouhamed-barry-043375259"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.socialPill}
              onClick={() => trackContactClick('Contact LinkedIn')}
            >
              <LinkedInIcon size={17} />
              <span>{t('common.linkedin')}</span>
            </a>
          </div>

          <span className={styles.srOnly} role="status" aria-live="polite">
            {copied ? t('contact.emailCopied') : ''}
          </span>
        </div>

        {status === 'success' ? (
          <div className={styles.successCard} role="status" aria-live="polite">
            <div className={styles.successIconWrapper}>
              <svg className={styles.successIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className={styles.successTitle}>{t('contact.form.successTitle')}</h3>
            <p className={styles.successText}>{t('contact.form.successText')}</p>
            <button
              type="button"
              className={styles.resetBtn}
              onClick={() => setStatus('idle')}
            >
              {t('contact.form.sendAnother')}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className={styles.form}>
            {status === 'error' && (
              <div className={styles.errorBanner} role="alert">
                <svg className={styles.errorIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div className={styles.errorContent}>
                  <strong>{t('contact.form.errorTitle')}</strong>
                  <p>{errorMessage}</p>
                </div>
              </div>
            )}

            {/* Recruiter Intent Quick-Chips */}
            {intents.length > 0 && (
              <div className={styles.intentBlock}>
                <span className={styles.intentLabel}>{t('contact.intentsLabel')}</span>
                <div className={styles.intentChips} role="group" aria-label={t('contact.intentsLabel')}>
                  {intents.map((intent) => {
                    const isSelected = selectedIntentId === intent.id;
                    return (
                      <button
                        key={intent.id}
                        type="button"
                        onClick={() => handleIntentToggle(intent)}
                        aria-pressed={isSelected}
                        disabled={status === 'loading'}
                        className={`${styles.intentChip} ${isSelected ? styles.intentChipActive : ''}`}
                      >
                        {intent.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className={styles.field}>
              <label htmlFor="nom">{t('contact.form.nameLabel')}</label>
              <input
                id="nom"
                type="text"
                placeholder={t('contact.form.namePlaceholder')}
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                required
                disabled={status === 'loading'}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="email">{t('contact.form.emailLabel')}</label>
              <input
                id="email"
                type="email"
                placeholder={t('contact.form.emailPlaceholder')}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={status === 'loading'}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="message">{t('contact.form.messageLabel')}</label>
              <textarea
                id="message"
                placeholder={t('contact.form.messagePlaceholder')}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                disabled={status === 'loading'}
              />
            </div>

            <button
              type="submit"
              className={`${styles.submitBtn} ${status === 'loading' ? styles.submitBtnLoading : ''}`}
              disabled={status === 'loading'}
            >
              {status === 'loading' ? (
                <>
                  <span className={styles.spinner} aria-hidden="true" />
                  <span>{t('contact.form.submitting')}</span>
                </>
              ) : (
                <>
                  <span>{t('contact.form.submit')}</span>
                  <svg className={styles.submitIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}

export default Contact;
