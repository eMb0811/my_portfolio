import { useMemo } from 'react';
import styles from './SkillItem.module.css';
import { handleSpotlightMove } from '../../utils/spotlight.js';
import { getThemeById } from '../../data/curriculum.js';
import { getProjectById } from '../../data/projects.js';
import { useLanguage } from '../../i18n/LanguageContext.jsx';

const TIER_CONFIG = {
  advanced: { segments: 4, className: 'tierAdvanced' },
  operational: { segments: 3, className: 'tierOperational' },
  practical: { segments: 2, className: 'tierPractical' },
  foundation: { segments: 2, className: 'tierPractical' },
};

function SkillItem({
  skill,
  isVisible = true,
  index = 0,
  onEvidenceClick,
  onThemeClick,
}) {
  const { t, pick } = useLanguage();

  const {
    nom,
    tier = 'operational',
    evidenceSummary,
    projectIds,
    themeIds,
    tags,
  } = skill;

  const localizedName = pick(nom);
  const localizedSummary = pick(evidenceSummary);
  const tierMeta = TIER_CONFIG[tier] || TIER_CONFIG.operational;
  const tierLabel = t(`skills.tiers.${tier}.label`);

  const linkedProjects = useMemo(
    () => (projectIds || []).map((id) => getProjectById(id)).filter(Boolean),
    [projectIds]
  );
  const projectCount = linkedProjects.length || (projectIds ? projectIds.length : 0);

  const linkedThemes = useMemo(
    () => (themeIds || []).map((id) => getThemeById(id)).filter(Boolean),
    [themeIds]
  );

  const evidenceLabel =
    projectCount === 1
      ? t('skills.evidenceSingular', { count: 1 })
      : t('skills.evidencePlural', { count: projectCount });

  const projectTooltip = linkedProjects.map((p) => pick(p.titre)).join(' · ');
  const skillTags = tags || [];

  return (
    <li
      className={`${styles.card} spotlightCard ${isVisible ? 'filterEnter' : ''}`}
      style={{ '--enter-delay': `${Math.min(index * 30, 240)}ms` }}
      onMouseMove={handleSpotlightMove}
    >
      <div className={styles.cardBody}>
        {/* Header: Title + Proof-Backed Mastery Tier */}
        <div className={styles.headerRow}>
          <h3 className={styles.nom}>{localizedName}</h3>

          <div className={`${styles.tierBadge} ${styles[tierMeta.className]}`}>
            <span className={styles.tierSignal} aria-hidden="true">
              {[1, 2, 3, 4].map((seg) => (
                <span
                  key={seg}
                  className={`${styles.tierBar} ${
                    seg <= tierMeta.segments ? styles.tierBarFilled : ''
                  }`}
                />
              ))}
            </span>
            <span>{tierLabel}</span>
          </div>
        </div>

        {/* Concise Operational Evidence Summary */}
        {localizedSummary && <p className={styles.evidenceText}>{localizedSummary}</p>}

        {/* Stack Tags */}
        {skillTags.length > 0 && (
          <div className={styles.tags}>
            {skillTags.map((tag) => (
              <span key={tag} className={styles.tag}>
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Proof Bar: Clickable Evidence Counter + Clickable Engineering Domain Badges */}
      <div className={styles.proofFooter}>
        <button
          type="button"
          className={styles.evidenceBtn}
          onClick={() => onEvidenceClick?.(skill)}
          title={projectTooltip || t('skills.evidenceAria')}
          aria-label={`${evidenceLabel} — ${t('skills.evidenceAria')}`}
        >
          <svg
            className={styles.proofIcon}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
            />
          </svg>
          <span>{evidenceLabel}</span>
          <span className={styles.proofArrow} aria-hidden="true">
            →
          </span>
        </button>

        {linkedThemes.length > 0 && (
          <div className={styles.themeLinks}>
            {linkedThemes.map((theme) => (
              <button
                key={theme.id}
                type="button"
                className={styles.themeBtn}
                onClick={() => onThemeClick?.(theme.id, skill)}
                title={t('skills.themeBadgeAria')}
                aria-label={`${pick(theme.shortTitle)} — ${t('skills.themeBadgeAria')}`}
              >
                <span className={styles.themeName}>{pick(theme.shortTitle)}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </li>
  );
}

export default SkillItem;
