import styles from './Hero.module.css';
import useReveal from '../../hooks/useReveal.js';
import { GitHubIcon, LinkedInIcon } from '../common/Icons.jsx';
import { trackCvDownload, trackContactClick, trackEvent } from '../../utils/telemetry.js';
import { handleSpotlightMove } from '../../utils/spotlight.js';
import { useLanguage } from '../../i18n/LanguageContext.jsx';
import {
  totalProjectsCount,
  githubProjectsCount,
  labProjectsCount,
} from '../../data/projects.js';
import LiveInfraBadge from '../LiveInfraBadge/LiveInfraBadge.jsx';

function Hero({ onFilterByRoleLens, onOpenInfraCaseStudy }) {
  const [ref, visible] = useReveal();
  const { lang, t, dict } = useLanguage();
  const cvFileName = lang === 'en' ? 'cv-mouhamed-barry-en.pdf' : 'cv-mouhamed-barry-fr.pdf';
  const cvDownloadName = lang === 'en' ? 'CV_Mouhamet_Barry_EN.pdf' : 'CV_Mouhamet_Barry_FR.pdf';

  const handleJumpAbout = () => {
    document.getElementById('about')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    trackEvent('KPI_CLICK', 'Hero KPI: Master 1 & Licence UCAD');
  };

  const handleJumpProjects = () => {
    if (onFilterByRoleLens) {
      onFilterByRoleLens('all');
    } else {
      document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    trackEvent('KPI_CLICK', 'Hero KPI: 6 Network Architectures');
  };

  const handleJumpDomains = () => {
    document.getElementById('curriculum')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    trackEvent('KPI_CLICK', 'Hero KPI: 3 Core Engineering Domains');
  };

  const techStrip = dict?.hero?.techStrip || [];

  return (
    <header id="home" ref={ref} className={`${styles.hero} reveal ${visible ? 'revealVisible' : ''}`}>
      <div className={styles.ambientGlow} aria-hidden="true" />

      <div className={styles.container}>
        {/* Role & live infra status badges */}
        <div className={`${styles.badgeRow} staggerItem`} style={{ '--stagger-delay': '40ms' }}>
          <div className={styles.roleBadge}>
            <span className={styles.badgePulse} aria-hidden="true" />
            <span>{t('hero.roleBadge')}</span>
          </div>
          <LiveInfraBadge onOpenInfraCaseStudy={onOpenInfraCaseStudy} />
        </div>

        {/* Headline */}
        <h1 className={`${styles.title} staggerItem`} style={{ '--stagger-delay': '100ms' }}>
          {t('hero.titleLine1')} <br className={styles.breakLine} />
          <span className={styles.gradientText}>{t('hero.titleGradient')}</span>
        </h1>

        {/* Subtitle */}
        <p className={`${styles.text} staggerItem`} style={{ '--stagger-delay': '160ms' }}>
          {t('hero.subtitle')}
        </p>

        {/* Primary CTAs */}
        <div className={`${styles.actions} staggerItem`} style={{ '--stagger-delay': '220ms' }}>
          <a href="#projects" className={styles.primaryBtn}>
            <span>{t('hero.ctaProjects', { count: totalProjectsCount })}</span>
            <svg className={styles.btnIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </a>
          <a
            href={`${import.meta.env.BASE_URL}${cvFileName}`}
            download={cvDownloadName}
            className={styles.cvBtn}
            title={t('common.cvTitle')}
            onClick={() => trackCvDownload('Hero')}
          >
            <svg className={styles.cvIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span>{t('common.cvDownload')}</span>
          </a>
          <a
            href="#contact"
            className={styles.secondaryBtn}
            onClick={() => trackContactClick('Hero Bouton Contact')}
          >
            <svg className={styles.mailIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            <span>{t('hero.ctaContact')}</span>
          </a>
          <div className={styles.socialGroup}>
            <a
              href="https://github.com/eMb0811"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.iconBtn}
              title="GitHub (eMb0811)"
              aria-label={t('common.github')}
              onClick={() => trackContactClick('Hero GitHub')}
            >
              <GitHubIcon size={20} />
            </a>
            <a
              href="https://www.linkedin.com/in/mouhamed-barry-043375259"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.iconBtn}
              title="LinkedIn (Mouhamet Barry)"
              aria-label={t('common.linkedin')}
              onClick={() => trackContactClick('Hero LinkedIn')}
            >
              <LinkedInIcon size={20} />
            </a>
          </div>
        </div>

        {/* Clickable Recruiter Quick-Scan KPI Strip (3 Crisp Metrics) */}
        <div
          className={`${styles.kpiGrid} staggerItem`}
          style={{ '--stagger-delay': '280ms' }}
        >
          <button
            type="button"
            className={`${styles.kpiCard} spotlightCard`}
            onMouseMove={handleSpotlightMove}
            onClick={handleJumpAbout}
          >
            <span className={styles.kpiValue}>{t('hero.kpis.educationValue')}</span>
            <span className={styles.kpiSub}>{t('hero.kpis.educationLabel')}</span>
            <span className={styles.kpiMeta}>{t('hero.kpis.educationMeta')}</span>
          </button>

          <button
            type="button"
            className={`${styles.kpiCard} spotlightCard`}
            onMouseMove={handleSpotlightMove}
            onClick={handleJumpProjects}
          >
            <span className={styles.kpiValue}>
              {t('hero.kpis.projectsValue', { total: totalProjectsCount })}
            </span>
            <span className={styles.kpiSub}>
              {t('hero.kpis.projectsLabel', {
                githubCount: githubProjectsCount,
                labCount: labProjectsCount,
              })}
            </span>
            <span className={styles.kpiMeta}>{t('hero.kpis.projectsMeta')}</span>
          </button>

          <button
            type="button"
            className={`${styles.kpiCard} spotlightCard`}
            onMouseMove={handleSpotlightMove}
            onClick={handleJumpDomains}
          >
            <span className={styles.kpiValue}>{t('hero.kpis.domainsValue')}</span>
            <span className={styles.kpiSub}>{t('hero.kpis.domainsLabel')}</span>
            <span className={styles.kpiMeta}>{t('hero.kpis.domainsMeta')}</span>
          </button>
        </div>

        {/* Focused Network & Telecom Tech Strip */}
        <div className={`${styles.techStrip} staggerItem`} style={{ '--stagger-delay': '340ms' }}>
          {techStrip.map((badge) => (
            <span key={badge} className={styles.techBadge}>
              {badge}
            </span>
          ))}
        </div>
      </div>
    </header>
  );
}

export default Hero;
