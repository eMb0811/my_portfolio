import { useEffect, useState } from 'react';
import styles from './Navbar.module.css';
import { GitHubIcon, LinkedInIcon } from '../common/Icons.jsx';
import useScrollSpy from '../../hooks/useScrollSpy.js';
import { useLanguage } from '../../i18n/LanguageContext.jsx';

const NAV_ITEMS = [
  { num: '01.', href: '#about', id: 'about', key: 'nav.links.about' },
  { num: '02.', href: '#curriculum', id: 'curriculum', key: 'nav.links.curriculum' },
  { num: '03.', href: '#projects', id: 'projects', key: 'nav.links.projects' },
  { num: '04.', href: '#skills', id: 'skills', key: 'nav.links.skills' },
  { num: '05.', href: '#contact', id: 'contact', key: 'nav.links.contact' },
];

function LanguageSwitch({ lang, setLang, ariaLabel, className = '' }) {
  return (
    <div className={`${styles.langSwitch} ${className}`} role="group" aria-label={ariaLabel}>
      <button
        type="button"
        onClick={() => setLang('fr')}
        aria-pressed={lang === 'fr'}
        className={`${styles.langBtn} ${lang === 'fr' ? styles.langBtnActive : ''}`}
      >
        FR
      </button>
      <button
        type="button"
        onClick={() => setLang('en')}
        aria-pressed={lang === 'en'}
        className={`${styles.langBtn} ${lang === 'en' ? styles.langBtnActive : ''}`}
      >
        EN
      </button>
    </div>
  );
}

function Navbar({ onOpenCommandPalette }) {
  const [menuOuvert, setMenuOuvert] = useState(false);
  const { activeSection, scrollProgress } = useScrollSpy();
  const { lang, setLang, t } = useLanguage();

  const handleOpenPalette = () => {
    setMenuOuvert(false);
    onOpenCommandPalette?.();
  };

  useEffect(() => {
    if (!menuOuvert) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOuvert(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOuvert]);

  return (
    <nav className={styles.navbar} aria-label={t('nav.ariaMain')}>
      <div className={styles.inner}>
        <a href="#home" className={styles.brand}>
          <span className={styles.brandTag}>&lt;/&gt;</span>
          <span>
            mouhamet<span className={styles.brandAccent}>.barry()</span>
          </span>
        </a>

        {/* Availability Badge (shown only on very wide desktop) */}
        <div className={styles.statusBadge}>
          <span className={styles.statusDotWrapper} aria-hidden="true">
            <span className={styles.statusPing} />
            <span className={styles.statusDot} />
          </span>
          <span>{t('nav.statusAvailable')}</span>
        </div>

        {/* Mobile quick actions (visible < 1024px) */}
        <div className={styles.mobileControls}>
          <a href="#contact" className={styles.mobileContactBtn}>
            {t('common.contactMe')}
          </a>
          <button
            type="button"
            onClick={() => setMenuOuvert(!menuOuvert)}
            className={styles.toggle}
            aria-label={menuOuvert ? t('nav.closeMenu') : t('nav.openMenu')}
            aria-expanded={menuOuvert}
          >
            {menuOuvert ? (
              <svg className={styles.toggleIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className={styles.toggleIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>

        {/* Navigation links & desktop header buttons */}
        <div className={`${styles.navActions} ${menuOuvert ? styles.navActionsOpen : ''}`}>
          {/* Mobile drawer language bar */}
          <div className={styles.mobileLangBar}>
            <span className={styles.mobileLangLabel}>
              {lang === 'fr' ? 'Langue' : 'Language'}
            </span>
            <LanguageSwitch
              lang={lang}
              setLang={(next) => {
                setLang(next);
              }}
              ariaLabel={t('common.langSwitchAria')}
            />
          </div>

          {/* Mobile drawer command palette trigger */}
          <button
            type="button"
            onClick={handleOpenPalette}
            className={styles.mobileCmdBtn}
            title="Ctrl+K"
            aria-label={t('commandPalette.triggerLabel')}
          >
            <span className={styles.cmdPrompt} aria-hidden="true">
              &gt;_
            </span>
            <span className={styles.mobileCmdText}>{t('commandPalette.triggerLabel')}</span>
            <kbd className={styles.cmdKbd}>Ctrl+K</kbd>
          </button>

          <ul className={styles.links}>
            {NAV_ITEMS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={() => setMenuOuvert(false)}
                    aria-current={isActive ? 'location' : undefined}
                    className={`${styles.navLink} ${isActive ? styles.navLinkActive : ''}`}
                  >
                    <span className={styles.navNum}>{link.num}</span>
                    <span>{t(link.key)}</span>
                  </a>
                </li>
              );
            })}
          </ul>

          <div className={styles.headerButtons}>
            <button
              type="button"
              onClick={handleOpenPalette}
              className={styles.desktopCmdBtn}
              title="Ctrl+K"
              aria-label={t('commandPalette.triggerLabel')}
            >
              <span className={styles.cmdPrompt} aria-hidden="true">
                &gt;_
              </span>
              <kbd className={styles.desktopCmdKbd}>Ctrl+K</kbd>
            </button>

            <LanguageSwitch
              lang={lang}
              setLang={setLang}
              ariaLabel={t('common.langSwitchAria')}
              className={styles.desktopLangSwitch}
            />

            <a
              href="https://github.com/eMb0811"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.socialIcon}
              title={t('common.github')}
              aria-label={t('common.github')}
            >
              <GitHubIcon size={18} />
              <span className={styles.socialLabel}>{t('common.github')}</span>
            </a>

            <a
              href="https://www.linkedin.com/in/mouhamed-barry-043375259"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.socialIcon}
              title={t('common.linkedin')}
              aria-label={t('common.linkedin')}
            >
              <LinkedInIcon size={18} />
              <span className={styles.socialLabel}>{t('common.linkedin')}</span>
            </a>

            <a
              href="#contact"
              onClick={() => setMenuOuvert(false)}
              className={styles.desktopContactBtn}
            >
              {t('common.contactMe')}
            </a>
          </div>
        </div>
      </div>

      <div className={styles.progressTrack} aria-hidden="true">
        <div
          className={styles.progressBar}
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>
    </nav>
  );
}

export default Navbar;
