import styles from './ProjectCard.module.css';
import { GitHubIcon } from '../common/Icons.jsx';
import { trackProjectClick } from '../../utils/telemetry.js';
import { handleSpotlightMove } from '../../utils/spotlight.js';
import { getProjectIcon } from './projectIcons.jsx';
import { getThemeById } from '../../data/curriculum.js';
import { useLanguage } from '../../i18n/LanguageContext.jsx';

const MAX_VISIBLE_TAGS = 3;
const MAX_VISIBLE_METRICS = 2;

function ProjectCard({
  project,
  index = 0,
  isVisible = true,
  onSelect,
  onSelectTheme,
}) {
  const { t, pick } = useLanguage();

  const {
    id,
    primaryRoleLens,
    sourceType = 'github',
    badgeContexte,
    titre,
    description,
    impactMetrics,
    themeIds = [],
    tags = [],
    githubUrl,
    liveUrl,
    videoDemoUrl,
  } = project;

  const localizedTitle = pick(titre);
  const localizedDesc = pick(description);
  const localizedMetrics = Array.isArray(pick(impactMetrics)) ? pick(impactMetrics) : [];

  const visibleMetrics = localizedMetrics.slice(0, MAX_VISIBLE_METRICS);
  const visibleTags = tags.slice(0, MAX_VISIBLE_TAGS);
  const remainingTagsCount = Math.max(tags.length - MAX_VISIBLE_TAGS, 0);

  const primaryTheme = themeIds.length > 0 ? getThemeById(themeIds[0]) : null;
  const isLab = sourceType === 'lab';

  return (
    <article
      className={`${styles.card} spotlightCard ${isVisible ? 'filterEnter' : ''}`}
      style={{ '--enter-delay': `${Math.min(index * 45, 270)}ms` }}
      onMouseMove={handleSpotlightMove}
    >
      <div className={styles.cardTop}>
        <div className={styles.headerRow}>
          <div className={styles.iconAndBadge}>
            <span className={styles.iconBox}>
              {getProjectIcon(id, primaryRoleLens, styles.iconSvg)}
            </span>
            {badgeContexte && (
              <span className={styles.contextBadge}>{badgeContexte}</span>
            )}
          </div>

          <div className={styles.statusPills}>
            <span
              className={`${styles.sourceBadge} ${
                isLab ? styles.sourceLab : styles.sourceGithub
              }`}
            >
              {isLab ? t('projects.sourceLab') : t('projects.sourceGithub')}
            </span>

            {liveUrl && (
              <span className={styles.liveDotBadge} title={t('common.liveDemo')}>
                <span className={styles.liveDot} aria-hidden="true" />
                Live
              </span>
            )}
          </div>
        </div>

        <h3 className={styles.titre}>
          <button
            type="button"
            className={styles.titleBtn}
            onClick={() => onSelect?.(project)}
            aria-label={t('projects.openCaseStudyAria', { title: localizedTitle })}
          >
            {localizedTitle}
          </button>
        </h3>

        <p className={styles.description}>{localizedDesc}</p>

        {/* Compact Impact Metrics */}
        {visibleMetrics.length > 0 && (
          <div className={styles.metricsRow}>
            {visibleMetrics.map((metric) => (
              <span key={metric} className={styles.metricPill}>
                <span className={styles.metricDot} aria-hidden="true" />
                {metric}
              </span>
            ))}
          </div>
        )}

        {/* Clickable Engineering Domain link */}
        {primaryTheme && (
          <div className={styles.mrtRow}>
            <button
              type="button"
              className={styles.mrtBadgeBtn}
              onClick={() => onSelectTheme?.(primaryTheme.id)}
              title={t('projects.drawer.jumpToThemeTitle')}
            >
              <svg
                className={styles.mrtIcon}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 14l9-5-9-5-9 5 9 5z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"
                />
              </svg>
              <span className={styles.mrtThemeName}>{pick(primaryTheme.shortTitle)}</span>
            </button>
          </div>
        )}
      </div>

      <div className={styles.cardBottom}>
        <div className={styles.tagsContainer}>
          {visibleTags.map((tag) => (
            <span key={tag} className={styles.tag}>
              {tag}
            </span>
          ))}
          {remainingTagsCount > 0 && (
            <span className={styles.tagMore}>+{remainingTagsCount}</span>
          )}
        </div>

        <div className={styles.cardFooter}>
          <button
            type="button"
            className={styles.caseStudyBtn}
            onClick={() => onSelect?.(project)}
            aria-label={t('projects.openCaseStudyAria', { title: localizedTitle })}
          >
            <span>{t('projects.openCaseStudy')}</span>
            <svg
              className={styles.arrowIcon}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M13 7l5 5m0 0l-5 5m5-5H6"
              />
            </svg>
          </button>

          <div className={styles.quickLinks}>
            {!isLab && githubUrl && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.quickIconBtn}
                title={t('projects.drawer.githubRepoBtn')}
                aria-label={`${t('common.github')} — ${localizedTitle}`}
                onClick={() => trackProjectClick(localizedTitle, 'GitHub', githubUrl)}
              >
                <GitHubIcon size={15} />
              </a>
            )}

            {videoDemoUrl && (
              <a
                href={videoDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`${styles.quickIconBtn} ${styles.quickIconBtnVideo}`}
                title={t('projects.drawer.videoDemoBtn')}
                aria-label={`${t('common.videoDemo')} — ${localizedTitle}`}
                onClick={() => trackProjectClick(localizedTitle, 'Démo Vidéo', videoDemoUrl)}
              >
                <svg
                  className={styles.liveIcon}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </a>
            )}

            {liveUrl && (
              <a
                href={liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`${styles.quickIconBtn} ${styles.quickIconBtnLive}`}
                title={t('projects.drawer.liveDemoBtn')}
                aria-label={`${t('common.liveDemo')} — ${localizedTitle}`}
                onClick={() => trackProjectClick(localizedTitle, 'Démo Live', liveUrl)}
              >
                <svg
                  className={styles.liveIcon}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                  />
                </svg>
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export default ProjectCard;
