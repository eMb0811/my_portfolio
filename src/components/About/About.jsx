import styles from './About.module.css';
import useReveal from '../../hooks/useReveal.js';
import photoMb from '../../assets/photo_mb.jpg';
import { GitHubIcon, LinkedInIcon } from '../common/Icons.jsx';
import { trackCvDownload, trackContactClick, trackEvent } from '../../utils/telemetry.js';
import { handleSpotlightMove } from '../../utils/spotlight.js';
import { useLanguage } from '../../i18n/LanguageContext.jsx';
import { curriculumThemes } from '../../data/curriculum.js';

function About({ onSelectTheme, onFilterByRoleLens }) {
  const [ref, visible] = useReveal();
  const { lang, t, pick, dict } = useLanguage();
  const cvFileName = lang === 'en' ? 'cv-mouhamed-barry-en.pdf' : 'cv-mouhamed-barry-fr.pdf';
  const cvDownloadName = lang === 'en' ? 'CV_Mouhamet_Barry_EN.pdf' : 'CV_Mouhamet_Barry_FR.pdf';

  const paragraphs = dict?.about?.paragraphs || [];
  const parcours = dict?.about?.parcours || [];

  const handlePillarClick = (theme) => {
    trackEvent('ABOUT_PILLAR_CLICK', pick(theme.shortTitle), { themeId: theme.id });
    if (onSelectTheme) {
      onSelectTheme(theme.id);
    } else if (onFilterByRoleLens && theme.roleLensId) {
      onFilterByRoleLens(theme.roleLensId);
    } else {
      document.getElementById('curriculum')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleJumpCurriculum = () => {
    trackEvent('ABOUT_CURRICULUM_CTA', 'Academic Track -> Expertise');
    document.getElementById('curriculum')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section id="about" ref={ref} className={`${styles.about} reveal ${visible ? 'revealVisible' : ''}`}>
      <div className={styles.aboutLayout}>
        {/* Left Sticky Profile Card */}
        <div className={styles.profileWrapper}>
          <div className={styles.profileGlow} aria-hidden="true" />
          <div
            className={`${styles.profileCard} spotlightCard`}
            onMouseMove={handleSpotlightMove}
          >
            <div className={styles.avatarContainer}>
              <img src={photoMb} alt="Mouhamet Barry" className={styles.avatarImg} />
            </div>

            <h3 className={styles.profileName}>Mouhamet Barry</h3>
            <p className={styles.profileRole}>{t('about.profileRole')}</p>

            <div className={styles.metaList}>
              <div className={styles.metaItem}>
                <span className={styles.metaLabel}>{t('about.meta.locationLabel')}</span>
                <span className={styles.metaValue}>{t('about.meta.locationValue')}</span>
              </div>
              <div className={styles.metaItem}>
                <span className={styles.metaLabel}>{t('about.meta.educationLabel')}</span>
                <span className={styles.metaValue}>{t('about.meta.educationValue')}</span>
              </div>
              <div className={styles.metaItem}>
                <span className={styles.metaLabel}>{t('about.meta.focusLabel')}</span>
                <span className={styles.metaValue}>{t('about.meta.focusValue')}</span>
              </div>
              <div className={styles.metaItem}>
                <span className={styles.metaLabel}>{t('about.meta.statusLabel')}</span>
                <span className={styles.metaStatus}>
                  <span className={styles.statusDot} aria-hidden="true" /> {t('about.meta.statusValue')}
                </span>
              </div>
            </div>

            <div className={styles.profileSocials}>
              <a
                href="https://github.com/eMb0811"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.profileSocialBtn}
                title={t('common.github')}
                onClick={() => trackContactClick('About GitHub')}
              >
                <GitHubIcon size={17} />
                <span>{t('common.github')}</span>
              </a>
              <a
                href="https://www.linkedin.com/in/mouhamed-barry-043375259"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.profileSocialBtn}
                title={t('common.linkedin')}
                onClick={() => trackContactClick('About LinkedIn')}
              >
                <LinkedInIcon size={17} />
                <span>{t('common.linkedin')}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Right Main Content */}
        <div className={styles.mainContent}>
          <div className={styles.sectionBadge}>
            <span className={styles.badgeNum}>01.</span> {t('about.badge')}
          </div>
          <h2 className={styles.title}>{t('about.title')}</h2>

          <div className={styles.content}>
            {paragraphs.map((paragraph, index) => (
              <p key={index} className={styles.text}>
                {paragraph}
              </p>
            ))}
          </div>

          <div className={styles.focusHeader}>
            <h3 className={styles.subtitle}>{t('about.focusHeading')}</h3>
            <p className={styles.focusHint}>{t('about.focusHint')}</p>
          </div>

          <div className={styles.piliersGrid}>
            {curriculumThemes.map((theme, index) => (
              <button
                key={theme.id}
                type="button"
                className={`${styles.pilierCard} spotlightCard staggerItem`}
                style={{ '--stagger-delay': `${index * 60}ms` }}
                onMouseMove={handleSpotlightMove}
                onClick={() => handlePillarClick(theme)}
              >
                <div className={styles.pilierTop}>
                  <span className={styles.pilierDomainTag}>{pick(theme.shortTitle)}</span>
                  <span className={styles.tierCore}>{t('curriculum.corePillarTag')}</span>
                </div>
                <h4 className={styles.pilierTitle}>{pick(theme.title)}</h4>
                <p className={styles.pilierDesc}>{pick(theme.summary)}</p>
                <span className={styles.pilierLink}>
                  <span>{t('common.viewCurriculum')}</span>
                  <span aria-hidden="true">→</span>
                </span>
              </button>
            ))}
          </div>

          <h3 className={styles.subtitle}>{t('about.parcoursHeading')}</h3>
          <ul className={styles.parcours}>
            {parcours.map((etape, index) => (
              <li
                key={etape.id}
                className={`${styles.parcoursItem} staggerItem`}
                style={{ '--stagger-delay': `${index * 80}ms` }}
              >
                <div className={styles.parcoursHeader}>
                  <span className={styles.parcoursDiplome}>{etape.diplome}</span>
                  <span className={styles.parcoursEtablissement}>{etape.etablissement}</span>
                </div>
                <p className={styles.parcoursDetails}>{etape.details}</p>
                {etape.hasCurriculumCta && (
                  <button
                    type="button"
                    className={styles.curriculumCta}
                    onClick={handleJumpCurriculum}
                  >
                    {t('about.ctaCurriculum')}
                  </button>
                )}
              </li>
            ))}
          </ul>

          <div className={styles.actions}>
            <a
              href={`${import.meta.env.BASE_URL}${cvFileName}`}
              download={cvDownloadName}
              className={styles.btnPrimary}
              title={t('common.cvTitle')}
              onClick={() => trackCvDownload('About')}
            >
              <svg style={{ width: '18px', height: '18px' }} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span>{t('common.cvDownloadFull')}</span>
            </a>
            <a
              href="#contact"
              className={styles.btnSecondary}
              onClick={() => trackContactClick('About Bouton Contact')}
            >
              {t('common.contactMe')}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export default About;
