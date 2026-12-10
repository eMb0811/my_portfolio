import { useEffect, useRef } from 'react';
import { curriculumThemes } from '../../data/curriculum.js';
import { getProjectById } from '../../data/projects.js';
import { useLanguage } from '../../i18n/LanguageContext.jsx';
import useReveal from '../../hooks/useReveal.js';
import { handleSpotlightMove } from '../../utils/spotlight.js';
import { trackEvent } from '../../utils/telemetry.js';
import styles from './Curriculum.module.css';

const PROJECT_PILL_LABELS = {
  'reseau-multi-vlan-proxmox': {
    fr: 'Multi-VLAN Cisco & VPN',
    en: 'Cisco Multi-VLAN & VPN',
  },
  'architecture-noc-soc-360-lab': {
    fr: 'NOC/SOC 360° · Suricata',
    en: '360° NOC/SOC · Suricata',
  },
  'supervision-securite-remediation-proxmox': {
    fr: 'NOC Proxmox & SOAR',
    en: 'Proxmox NOC & SOAR',
  },
  'dns-hierarchique-proxmox-bind9': {
    fr: 'DNS Hiérarchique BIND9',
    en: 'Hierarchical BIND9 DNS',
  },
  'infrastructure-hebergement-ispconfig': {
    fr: 'Services DNS & Mail',
    en: 'DNS & Mail Services',
  },
  'siem-wazuh-rsyslog': {
    fr: 'Labo Wazuh SIEM & RSyslog',
    en: 'Wazuh SIEM & RSyslog Lab',
  },
};

function ThemeIcon({ iconKey }) {
  switch (iconKey) {
    case 'network':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <circle cx="12" cy="5" r="2.5" />
          <circle cx="5" cy="18" r="2.5" />
          <circle cx="19" cy="18" r="2.5" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 7.5v4.5m0 0-5.2 3.8M12 12l5.2 3.8" />
        </svg>
      );
    case 'shield':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 3l7 3v5.5c0 4.5-3 8.1-7 9.5-4-1.4-7-5-7-9.5V6l7-3z"
          />
          <path strokeLinecap="round" strokeLinejoin="round" d="M9.5 12.2l1.8 1.8 3.6-3.8" />
        </svg>
      );
    case 'server':
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <rect x="3" y="4" width="18" height="6" rx="1.8" />
          <rect x="3" y="14" width="18" height="6" rx="1.8" />
          <circle cx="7" cy="7" r="0.9" fill="currentColor" />
          <circle cx="7" cy="17" r="0.9" fill="currentColor" />
          <path strokeLinecap="round" d="M11 7h6M11 17h6" />
        </svg>
      );
  }
}

function Curriculum({ highlightedThemeId = null, onSelectProject, onFilterByTheme }) {
  const [ref, visible] = useReveal();
  const { lang, t, pick } = useLanguage();
  const cardRefs = useRef({});

  useEffect(() => {
    if (!highlightedThemeId) return;
    const cardEl = cardRefs.current[highlightedThemeId];
    if (!cardEl) return;

    const timer = window.setTimeout(() => {
      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      cardEl.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'center',
      });
    }, 80);

    return () => window.clearTimeout(timer);
  }, [highlightedThemeId]);

  const handleProjectPillClick = (project, theme) => {
    trackEvent('CURRICULUM_PROJECT_CLICK', `${project.id} via ${theme.id}`, {
      projectId: project.id,
      themeId: theme.id,
    });
    if (typeof onSelectProject === 'function') {
      onSelectProject(project.id);
    }
  };

  const handleFilterClick = (theme) => {
    trackEvent('CURRICULUM_THEME_FILTER', `Filtre projets : ${theme.roleLensId}`, {
      themeId: theme.id,
      roleLensId: theme.roleLensId,
    });
    if (typeof onFilterByTheme === 'function') {
      onFilterByTheme(theme.roleLensId);
    } else {
      const projectsSection = document.getElementById('projects');
      if (projectsSection) projectsSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="curriculum"
      ref={ref}
      className={`${styles.curriculum} reveal ${visible ? 'revealVisible' : ''}`}
      aria-labelledby="curriculum-heading"
    >
      <div className={styles.header}>
        <div>
          <div className={styles.sectionBadge}>
            <span className={styles.badgeNum}>02.</span> {t('curriculum.badge')}
          </div>
          <h2 id="curriculum-heading" className={styles.title}>
            {t('curriculum.title')}
          </h2>
        </div>
        <p className={styles.subtitle}>{t('curriculum.subtitle')}</p>
      </div>

      {/* 3 Core Engineering Domains Grid */}
      <div className={styles.grid}>
        {curriculumThemes.map((theme, index) => {
          const isHighlighted = highlightedThemeId === theme.id;
          const linkedProjects = theme.projectIds.map(getProjectById).filter(Boolean);
          const githubCount = linkedProjects.filter((p) => p.sourceType === 'github').length;
          const labCount = linkedProjects.filter((p) => p.sourceType === 'lab').length;

          const proofParts = [];
          if (githubCount > 0) {
            proofParts.push(
              `${githubCount} ${githubCount > 1 ? t('curriculum.githubPlural') : t('curriculum.githubSingular')}`
            );
          }
          if (labCount > 0) {
            proofParts.push(
              `${labCount} ${labCount > 1 ? t('curriculum.labPlural') : t('curriculum.labSingular')}`
            );
          }

          return (
            <article
              key={theme.id}
              ref={(el) => {
                cardRefs.current[theme.id] = el;
              }}
              data-theme-id={theme.id}
              data-highlighted={isHighlighted ? 'true' : undefined}
              className={`${styles.card} ${
                isHighlighted ? styles.cardHighlighted : ''
              } spotlightCard staggerItem`}
              style={{ '--stagger-delay': `${65 + index * 60}ms` }}
              onMouseMove={handleSpotlightMove}
            >
              <div className={styles.cardBody}>
                <div className={styles.cardTop}>
                  <div className={styles.iconBox}>
                    <ThemeIcon iconKey={theme.iconKey} />
                  </div>
                  <span className={styles.domainBadge}>
                    {String(index + 1).padStart(2, '0')} · {pick(theme.shortTitle)}
                  </span>
                </div>

                <div className={styles.titleBlock}>
                  <h3 className={styles.cardTitle}>{pick(theme.title)}</h3>
                  <p className={styles.recruiterScope}>{pick(theme.recruiterScope)}</p>
                </div>

                <p className={styles.cardSummary}>{pick(theme.summary)}</p>

                <div className={styles.competenciesBlock}>
                  <span className={styles.microLabel}>{t('curriculum.competenciesLabel')}</span>
                  <ul className={styles.competencyList}>
                    {pick(theme.competencies).map((comp) => (
                      <li key={comp} className={styles.competencyChip}>
                        {comp}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className={styles.cardFooter}>
                <div className={styles.proofBlock}>
                  <span className={styles.proofCount}>{proofParts.join(' · ')}</span>
                  <p className={styles.proofNote}>{pick(theme.proofNote)}</p>
                </div>

                <div className={styles.projectPills}>
                  {linkedProjects.map((project) => {
                    const pillLabel =
                      PROJECT_PILL_LABELS[project.id]?.[lang] || project.badgeContexte;
                    const fullTitle = pick(project.titre);
                    return (
                      <button
                        key={project.id}
                        type="button"
                        className={`${styles.projectPill} ${
                          project.sourceType === 'lab' ? styles.projectPillLab : ''
                        }`}
                        onClick={() => handleProjectPillClick(project, theme)}
                        title={`${t('curriculum.openProjectHint')} : ${fullTitle}`}
                        aria-label={`${t('curriculum.openProjectHint')} : ${fullTitle}`}
                      >
                        <span
                          className={`${styles.sourceDot} ${
                            project.sourceType === 'lab' ? styles.sourceDotLab : ''
                          }`}
                          aria-hidden="true"
                        />
                        <span>{pillLabel}</span>
                      </button>
                    );
                  })}
                </div>

                <div className={styles.footerActions}>
                  <button
                    type="button"
                    className={styles.filterActionBtn}
                    onClick={() => handleFilterClick(theme)}
                  >
                    <span>{t('curriculum.viewFilteredProjects')}</span>
                    <svg
                      className={styles.arrowIcon}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      aria-hidden="true"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <p className={styles.footerNote}>{t('curriculum.footerNote')}</p>
    </section>
  );
}

export default Curriculum;
