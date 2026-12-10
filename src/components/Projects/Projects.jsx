import { useCallback, useMemo, useState } from 'react';
import {
  roleLenses,
  githubProjectsCount,
  labProjectsCount,
  getProjectById,
  getRoleLensById,
  getProjectsByRoleLens,
} from '../../data/projects.js';
import { getThemeById } from '../../data/curriculum.js';
import { useLanguage } from '../../i18n/LanguageContext.jsx';
import { GitHubIcon } from '../common/Icons.jsx';
import ProjectCard from './ProjectCard.jsx';
import ProjectDrawer from './ProjectDrawer.jsx';
import styles from './Projects.module.css';
import useReveal from '../../hooks/useReveal.js';
import { trackEvent } from '../../utils/telemetry.js';

function Projects({
  activeRoleLens,
  onRoleLensChange,
  selectedProjectId,
  onSelectProject,
  onSelectTheme,
} = {}) {
  const [ref, visible] = useReveal();
  const { t, pick } = useLanguage();

  const [internalRoleLens, setInternalRoleLens] = useState('all');
  const [internalSelectedId, setInternalSelectedId] = useState(null);

  const currentRoleLens = activeRoleLens !== undefined ? activeRoleLens : internalRoleLens;
  const currentSelectedId =
    selectedProjectId !== undefined ? selectedProjectId : internalSelectedId;

  const activeLens = useMemo(() => getRoleLensById(currentRoleLens), [currentRoleLens]);

  const filteredProjects = useMemo(
    () => getProjectsByRoleLens(activeLens.id),
    [activeLens.id]
  );

  const selectedProject = useMemo(
    () => (currentSelectedId ? getProjectById(currentSelectedId) : null),
    [currentSelectedId]
  );

  const drawerProjectsList = useMemo(() => {
    if (!selectedProject) return filteredProjects;
    if (filteredProjects.some((p) => p.id === selectedProject.id)) {
      return filteredProjects;
    }
    return getProjectsByRoleLens('all');
  }, [filteredProjects, selectedProject]);

  const correlatedThemes = useMemo(
    () => (activeLens.themeIds || []).map((id) => getThemeById(id)).filter(Boolean),
    [activeLens]
  );

  const handleRoleLensSelect = useCallback(
    (lensId) => {
      if (activeRoleLens === undefined) {
        setInternalRoleLens(lensId);
      }
      onRoleLensChange?.(lensId);
      trackEvent('PROJECT_FILTER', `Axe Réseaux & Télécoms : ${lensId}`, { roleLens: lensId });
    },
    [activeRoleLens, onRoleLensChange]
  );

  const handleOpenProject = useCallback(
    (project) => {
      if (!project) return;
      if (selectedProjectId === undefined) {
        setInternalSelectedId(project.id);
      }
      onSelectProject?.(project.id);
      trackEvent('PROJECT_VIEW', `Fiche projet : ${pick(project.titre)}`, {
        id: project.id,
        roleLens: project.primaryRoleLens,
        sourceType: project.sourceType,
      });
    },
    [selectedProjectId, onSelectProject, pick]
  );

  const handleCloseDrawer = useCallback(() => {
    if (selectedProjectId === undefined) {
      setInternalSelectedId(null);
    }
    onSelectProject?.(null);
  }, [selectedProjectId, onSelectProject]);

  const handleNavigateDrawer = useCallback(
    (nextProject) => {
      if (!nextProject) return;
      if (selectedProjectId === undefined) {
        setInternalSelectedId(nextProject.id);
      }
      onSelectProject?.(nextProject.id);
      trackEvent('PROJECT_VIEW', `Fiche projet : ${pick(nextProject.titre)}`, {
        id: nextProject.id,
        roleLens: nextProject.primaryRoleLens,
        sourceType: nextProject.sourceType,
      });
    },
    [selectedProjectId, onSelectProject, pick]
  );

  const handleThemeJump = useCallback(
    (themeId) => {
      if (!themeId) return;
      trackEvent('CURRICULUM_JUMP', `Projet -> Domaine : ${themeId}`, { themeId });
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
      id="projects"
      ref={ref}
      className={`${styles.projects} reveal ${visible ? 'revealVisible' : ''}`}
    >
      <div className={styles.header}>
        <div>
          <div className={styles.sectionBadge}>
            <span className={styles.badgeNum}>03.</span> {t('projects.badge')}
          </div>
          <h2 className={styles.title}>{t('projects.title')}</h2>
        </div>
        <p className={styles.headerDesc}>
          {t('projects.subtitle', {
            githubCount: githubProjectsCount,
            labCount: labProjectsCount,
          })}
        </p>
      </div>

      {/* 4 Network & Telecom Filter Tabs */}
      <div className={styles.filters} role="tablist" aria-label={t('projects.filterAria')}>
        {roleLenses.map((lens) => {
          const isActive = activeLens.id === lens.id;
          const count = getProjectsByRoleLens(lens.id).length;
          return (
            <button
              key={lens.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`${styles.filterBtn} ${isActive ? styles.filterActive : ''}`}
              onClick={() => handleRoleLensSelect(lens.id)}
            >
              <span>{pick(lens.label)}</span>
              <span className={styles.filterCount}>{count}</span>
            </button>
          );
        })}
      </div>

      {/* Dynamic Axis Fit Summary Strip */}
      <div className={styles.roleFitBar} aria-live="polite">
        <div className={styles.roleFitMain}>
          <span className={styles.roleFitCount}>
            {t('projects.roleFitProjects', { count: filteredProjects.length })}
          </span>
          <p className={styles.roleFitSummary}>{pick(activeLens.summary)}</p>
        </div>

        <div className={styles.roleFitMeta}>
          {correlatedThemes.length > 0 && (
            <div className={styles.roleFitGroup}>
              <span className={styles.roleFitLabel}>{t('projects.roleFitThemesLabel')}</span>
              <div className={styles.roleFitChips}>
                {correlatedThemes.map((theme) => (
                  <button
                    key={theme.id}
                    type="button"
                    className={styles.roleFitThemeBtn}
                    onClick={() => handleThemeJump(theme.id)}
                    title={t('projects.drawer.jumpToThemeTitle')}
                  >
                    <span>{pick(theme.shortTitle)}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeLens.coreStack && activeLens.coreStack.length > 0 && (
            <div className={styles.roleFitGroup}>
              <span className={styles.roleFitLabel}>{t('projects.roleFitStackLabel')}</span>
              <div className={styles.roleFitChips}>
                {activeLens.coreStack.map((tech) => (
                  <span key={tech} className={styles.roleFitStackPill}>
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 6-Card Focused Network & Telecom Grid */}
      <div className={styles.grid}>
        {filteredProjects.map((project, index) => (
          <ProjectCard
            key={`${activeLens.id}-${project.id}`}
            project={project}
            index={index}
            isVisible={visible}
            onSelect={handleOpenProject}
            onSelectTheme={handleThemeJump}
          />
        ))}
      </div>

      {/* Discreet External GitHub Repositories Footer */}
      <div className={styles.githubFooter}>
        <p className={styles.githubFooterText}>{t('projects.allGithubPrompt')}</p>
        <a
          href="https://github.com/eMb0811?tab=repositories"
          target="_blank"
          rel="noopener noreferrer"
          className={styles.githubFooterLink}
          onClick={() => trackEvent('PROJECTS_GITHUB_ALL', 'Voir tous les dépôts GitHub')}
        >
          <GitHubIcon size={15} />
          <span>{t('projects.allGithubCta')}</span>
        </a>
      </div>

      <ProjectDrawer
        project={selectedProject}
        projectsList={drawerProjectsList}
        onClose={handleCloseDrawer}
        onNavigate={handleNavigateDrawer}
        onSelectTheme={handleThemeJump}
      />
    </section>
  );
}

export default Projects;
