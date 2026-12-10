import { useCallback, useMemo, useState } from 'react';
import SkillItem from './SkillItem.jsx';
import { skillCategories, getSkillsByCategory } from '../../data/skills.js';
import { useLanguage } from '../../i18n/LanguageContext.jsx';
import styles from './Skills.module.css';
import useReveal from '../../hooks/useReveal.js';
import { trackEvent } from '../../utils/telemetry.js';

function Skills({
  onFilterByRoleLens,
  onSelectTheme,
  onSelectProject,
} = {}) {
  const [ref, visible] = useReveal();
  const { t, pick } = useLanguage();
  const [activeCategoryId, setActiveCategoryId] = useState(skillCategories[0].id);

  const activeCategory = useMemo(
    () => skillCategories.find((cat) => cat.id === activeCategoryId) || skillCategories[0],
    [activeCategoryId]
  );

  const filteredSkills = useMemo(
    () => getSkillsByCategory(activeCategory.id),
    [activeCategory.id]
  );

  const handleCategoryChange = useCallback((catId) => {
    setActiveCategoryId(catId);
    trackEvent('SKILL_FILTER', `Axe compétences : ${catId}`, { categoryId: catId });
  }, []);

  const handleEvidenceClick = useCallback(
    (skill) => {
      const ids = skill.projectIds || [];
      trackEvent('SKILL_EVIDENCE_CLICK', `Preuves : ${pick(skill.nom)}`, {
        skillId: skill.id,
        roleLensId: skill.roleLensId,
        projectCount: ids.length,
      });

      if (ids.length === 1 && onSelectProject) {
        onSelectProject(ids[0]);
        return;
      }

      if (onFilterByRoleLens) {
        onFilterByRoleLens(skill.roleLensId || 'all');
        return;
      }

      document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    [onFilterByRoleLens, onSelectProject, pick]
  );

  const handleThemeClick = useCallback(
    (themeId, skill) => {
      if (!themeId) return;
      trackEvent('SKILL_THEME_CLICK', `Compétence -> Domaine : ${themeId}`, {
        skillId: skill.id,
        themeId,
      });

      if (onSelectTheme) {
        onSelectTheme(themeId);
        return;
      }

      document.getElementById('curriculum')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    [onSelectTheme]
  );

  return (
    <section
      id="skills"
      ref={ref}
      className={`${styles.skills} reveal ${visible ? 'revealVisible' : ''}`}
    >
      <div className={styles.header}>
        <div>
          <div className={styles.sectionBadge}>
            <span className={styles.badgeNum}>04.</span> {t('skills.badge')}
          </div>
          <h2 className={styles.title}>{t('skills.title')}</h2>
        </div>
        <p className={styles.subtitle}>{t('skills.subtitle')}</p>
      </div>

      <div className={styles.filters} role="tablist" aria-label={t('skills.filterAria')}>
        {skillCategories.map((cat) => {
          const isActive = activeCategory.id === cat.id;
          const count = getSkillsByCategory(cat.id).length;
          const label = cat.id === 'all' ? t('common.all') : pick(cat.label);
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`${styles.filterBtn} ${isActive ? styles.filterActive : ''}`}
              onClick={() => handleCategoryChange(cat.id)}
            >
              <span>{label}</span>
              <span className={styles.filterCount}>{count}</span>
            </button>
          );
        })}
      </div>

      <ul className={styles.grid}>
        {filteredSkills.map((skill, index) => (
          <SkillItem
            key={`${activeCategory.id}-${skill.id}`}
            skill={skill}
            isVisible={visible}
            index={index}
            onEvidenceClick={handleEvidenceClick}
            onThemeClick={handleThemeClick}
          />
        ))}
      </ul>
    </section>
  );
}

export default Skills;
