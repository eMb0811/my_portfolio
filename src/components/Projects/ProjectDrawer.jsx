import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import styles from './ProjectDrawer.module.css';
import { GitHubIcon } from '../common/Icons.jsx';
import { trackProjectClick } from '../../utils/telemetry.js';
import { getProjectIcon } from './projectIcons.jsx';
import { getThemeById } from '../../data/curriculum.js';
import { getRoleLensById } from '../../data/projects.js';
import { useLanguage } from '../../i18n/LanguageContext.jsx';
import ArchitectureDiagram from './ArchitectureDiagram.jsx';

const BASE_URL = import.meta.env.BASE_URL || '/';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

function getVisibleFocusables(container) {
  if (!container) return [];
  return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter((el) => {
    if (el.hasAttribute('disabled') || el.getAttribute('aria-hidden') === 'true') {
      return false;
    }
    return el.getClientRects().length > 0;
  });
}

function resolveAssetUrl(relativePath) {
  if (!relativePath) return '';
  if (/^https?:\/\//i.test(relativePath)) return relativePath;
  const normalizedBase = BASE_URL.endsWith('/') ? BASE_URL : `${BASE_URL}/`;
  const normalizedPath = relativePath.replace(/^\/+/, '');
  return `${normalizedBase}${normalizedPath}`;
}

function ProjectDrawer({
  project,
  projectsList = [],
  onClose,
  onNavigate,
  onSelectTheme,
}) {
  const { t, pick } = useLanguage();
  const isOpen = Boolean(project);
  const [lastProject, setLastProject] = useState(project);
  const [copiedId, setCopiedId] = useState(null);
  const [lightboxState, setLightboxState] = useState({ projectId: null, index: null });

  const drawerRef = useRef(null);
  const lightboxRef = useRef(null);
  const lightboxCloseRef = useRef(null);
  const lightboxTriggerRef = useRef(null);
  const bodyRef = useRef(null);
  const closeBtnRef = useRef(null);
  const previousFocusRef = useRef(null);
  const skipFocusRestoreRef = useRef(false);
  const copyTimerRef = useRef(null);

  // Preserve the last opened project during the slide-out closing transition
  if (project && project !== lastProject) {
    setLastProject(project);
  }

  const activeProject = project || lastProject;
  const activeProjectId = activeProject?.id ?? null;
  const screenshots = useMemo(
    () => (Array.isArray(activeProject?.screenshots) ? activeProject.screenshots : []),
    [activeProject]
  );

  const lightboxIndex =
    isOpen &&
    lightboxState.projectId === activeProjectId &&
    lightboxState.index !== null &&
    lightboxState.index >= 0 &&
    lightboxState.index < screenshots.length
      ? lightboxState.index
      : null;

  const isLightboxOpen = lightboxIndex !== null;
  const activeScreenshot = isLightboxOpen ? screenshots[lightboxIndex] : null;
  const isLinkCopied = Boolean(activeProjectId && copiedId === activeProjectId);

  const currentIndex = activeProject
    ? projectsList.findIndex((p) => p.id === activeProject.id)
    : -1;
  const totalCount = projectsList.length;

  const goPrev = useCallback(() => {
    if (totalCount <= 1 || currentIndex === -1) return;
    const prevIdx = (currentIndex - 1 + totalCount) % totalCount;
    onNavigate?.(projectsList[prevIdx]);
  }, [totalCount, currentIndex, projectsList, onNavigate]);

  const goNext = useCallback(() => {
    if (totalCount <= 1 || currentIndex === -1) return;
    const nextIdx = (currentIndex + 1) % totalCount;
    onNavigate?.(projectsList[nextIdx]);
  }, [totalCount, currentIndex, projectsList, onNavigate]);

  const openLightbox = useCallback(
    (idx, triggerEl) => {
      if (!activeProjectId) return;
      lightboxTriggerRef.current = triggerEl || document.activeElement;
      setLightboxState({ projectId: activeProjectId, index: idx });
    },
    [activeProjectId]
  );

  const closeLightbox = useCallback(() => {
    setLightboxState({ projectId: null, index: null });
    const triggerEl = lightboxTriggerRef.current;
    lightboxTriggerRef.current = null;
    if (triggerEl && triggerEl.isConnected && typeof triggerEl.focus === 'function') {
      setTimeout(() => triggerEl.focus({ preventScroll: true }), 0);
    }
  }, []);

  const goPrevShot = useCallback(() => {
    if (screenshots.length <= 1 || lightboxIndex === null || !activeProjectId) return;
    setLightboxState({
      projectId: activeProjectId,
      index: (lightboxIndex - 1 + screenshots.length) % screenshots.length,
    });
  }, [screenshots.length, lightboxIndex, activeProjectId]);

  const goNextShot = useCallback(() => {
    if (screenshots.length <= 1 || lightboxIndex === null || !activeProjectId) return;
    setLightboxState({
      projectId: activeProjectId,
      index: (lightboxIndex + 1) % screenshots.length,
    });
  }, [screenshots.length, lightboxIndex, activeProjectId]);

  const handleCopyDeepLink = useCallback(async () => {
    if (!activeProjectId || typeof window === 'undefined') return;
    const url = `${window.location.origin}${window.location.pathname}#project=${activeProjectId}`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const area = document.createElement('textarea');
        area.value = url;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        document.body.removeChild(area);
      }
      setCopiedId(activeProjectId);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => {
        setCopiedId(null);
      }, 2200);
    } catch {
      setCopiedId(null);
    }
  }, [activeProjectId]);

  useEffect(
    () => () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    },
    []
  );

  const handleJumpToTheme = useCallback(
    (themeId) => {
      skipFocusRestoreRef.current = true;
      setLightboxState({ projectId: null, index: null });
      onClose?.();
      onSelectTheme?.(themeId);
    },
    [onClose, onSelectTheme]
  );

  // Move focus into lightbox when opened
  useEffect(() => {
    if (!isLightboxOpen) return undefined;
    const timer = setTimeout(() => {
      lightboxCloseRef.current?.focus({ preventScroll: true });
    }, 20);
    return () => clearTimeout(timer);
  }, [isLightboxOpen]);

  // Lock body scroll, move initial focus into drawer, and restore focus only when drawer closes
  useEffect(() => {
    if (!isOpen) return undefined;

    skipFocusRestoreRef.current = false;
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = setTimeout(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    }, 50);

    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;

      const triggerEl = previousFocusRef.current;
      previousFocusRef.current = null;
      if (
        !skipFocusRestoreRef.current &&
        triggerEl &&
        triggerEl.isConnected &&
        typeof triggerEl.focus === 'function'
      ) {
        triggerEl.focus({ preventScroll: true });
      }
    };
  }, [isOpen]);

  // Keyboard navigation (Esc, Left/Right) and full Tab focus trap while drawer or lightbox is open
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (isLightboxOpen) {
          closeLightbox();
        } else {
          onClose?.();
        }
        return;
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (isLightboxOpen) {
          goPrevShot();
        } else {
          goPrev();
        }
        return;
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (isLightboxOpen) {
          goNextShot();
        } else {
          goNext();
        }
        return;
      }

      if (e.key === 'Tab') {
        const activeContainer = isLightboxOpen ? lightboxRef.current : drawerRef.current;
        const focusables = getVisibleFocusables(activeContainer);
        if (focusables.length === 0) {
          e.preventDefault();
          activeContainer?.focus();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const current = document.activeElement;

        if (e.shiftKey) {
          if (current === first || !activeContainer?.contains(current)) {
            e.preventDefault();
            last.focus();
          }
        } else if (current === last || !activeContainer?.contains(current)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, isLightboxOpen, closeLightbox, goPrevShot, goNextShot, onClose, goPrev, goNext]);

  // Reset scroll position to top when switching projects inside the drawer
  const openProjectId = project?.id ?? null;
  useEffect(() => {
    if (bodyRef.current && openProjectId) {
      bodyRef.current.scrollTop = 0;
    }
  }, [openProjectId]);

  const correlatedThemes = useMemo(() => {
    if (!activeProject?.themeIds) return [];
    return activeProject.themeIds.map((id) => getThemeById(id)).filter(Boolean);
  }, [activeProject]);

  if (typeof document === 'undefined') return null;

  const displayIndex = currentIndex >= 0 ? String(currentIndex + 1).padStart(2, '0') : '--';
  const displayTotal = String(totalCount).padStart(2, '0');

  const localizedTitle = activeProject ? pick(activeProject.titre) : '';
  const localizedDesc = activeProject ? pick(activeProject.description) : '';
  const localizedProblem = activeProject ? pick(activeProject.problem) : '';
  const localizedFlow =
    activeProject && Array.isArray(pick(activeProject.architectureFlow))
      ? pick(activeProject.architectureFlow)
      : [];
  const localizedMetrics =
    activeProject && Array.isArray(pick(activeProject.impactMetrics))
      ? pick(activeProject.impactMetrics)
      : [];
  const localizedHighlights =
    activeProject && Array.isArray(pick(activeProject.highlights))
      ? pick(activeProject.highlights)
      : [];

  const primaryLens = activeProject ? getRoleLensById(activeProject.primaryRoleLens) : null;
  const isLab = activeProject?.sourceType === 'lab';
  const hasInteractiveDiagram = Boolean(activeProject?.diagramId);

  return createPortal(
    <>
      <div
        className={`${styles.overlay} ${isOpen ? styles.overlayOpen : ''}`}
        aria-hidden={!isOpen}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose?.();
        }}
      >
        <aside
          ref={drawerRef}
          tabIndex={-1}
          className={`${styles.drawer} ${isOpen ? styles.drawerOpen : ''}`}
          role="dialog"
          aria-modal="true"
          aria-label={localizedTitle || t('projects.drawer.dialogLabel')}
        >
          {/* Sticky Top Controls */}
          <div className={styles.topBar}>
            <div className={styles.navControls}>
              <span className={styles.counter} aria-live="polite">
                {displayIndex} <span className={styles.counterSep}>/</span> {displayTotal}
              </span>

              {totalCount > 1 && (
                <div className={styles.navButtons}>
                  <button
                    type="button"
                    className={styles.navBtn}
                    onClick={goPrev}
                    title={`${t('projects.drawer.prevProject')} (←)`}
                    aria-label={t('projects.drawer.prevProject')}
                  >
                    <svg
                      className={styles.navIcon}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M15 19l-7-7 7-7"
                      />
                    </svg>
                  </button>
                  <button
                    type="button"
                    className={styles.navBtn}
                    onClick={goNext}
                    title={`${t('projects.drawer.nextProject')} (→)`}
                    aria-label={t('projects.drawer.nextProject')}
                  >
                    <svg
                      className={styles.navIcon}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </button>
                </div>
              )}
            </div>

            <div className={styles.topRightActions}>
              {activeProject && (
                <button
                  type="button"
                  className={`${styles.copyLinkBtn} ${isLinkCopied ? styles.copyLinkBtnCopied : ''}`}
                  onClick={handleCopyDeepLink}
                  aria-label={isLinkCopied ? t('projects.linkCopied') : t('projects.copyLink')}
                >
                  {isLinkCopied ? (
                    <svg
                      className={styles.copyIcon}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  ) : (
                    <svg
                      className={styles.copyIcon}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                      />
                    </svg>
                  )}
                  <span aria-live="polite">
                    {isLinkCopied ? t('projects.linkCopied') : t('projects.copyLink')}
                  </span>
                </button>
              )}

              <button
                ref={closeBtnRef}
                type="button"
                className={styles.closeBtn}
                onClick={onClose}
                title={t('projects.drawer.closeDrawer')}
                aria-label={t('projects.drawer.closeDrawer')}
              >
                <svg
                  className={styles.closeIcon}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          </div>

          {/* Scrollable Case Study Content */}
          <div ref={bodyRef} className={styles.body}>
            {activeProject && (
              <div key={activeProject.id} className={styles.contentAnimated}>
                {/* 1. Header */}
                <div className={styles.metaRow}>
                  <span className={styles.iconBox}>
                    {getProjectIcon(activeProject.id, activeProject.primaryRoleLens, styles.iconSvg)}
                  </span>
                  <div className={styles.metaBadges}>
                    <span
                      className={`${styles.sourceBadge} ${
                        isLab ? styles.sourceLab : styles.sourceGithub
                      }`}
                    >
                      {isLab ? t('projects.sourceLab') : t('projects.sourceGithub')}
                    </span>
                    {activeProject.badgeContexte && (
                      <span className={styles.contextBadge}>{activeProject.badgeContexte}</span>
                    )}
                    {primaryLens && (
                      <span className={styles.domainPill}>{pick(primaryLens.shortLabel || primaryLens.label)}</span>
                    )}
                  </div>
                </div>

                <h3 className={styles.title}>{localizedTitle}</h3>
                <p className={styles.description}>{localizedDesc}</p>

                {/* Clickable Engineering Domains */}
                {correlatedThemes.length > 0 && (
                  <div className={styles.mrtSection}>
                    <div className={styles.mrtHeader}>
                      <span className={styles.mrtLabel}>{t('projects.drawer.themesHeading')}</span>
                    </div>
                    <div className={styles.mrtButtons}>
                      {correlatedThemes.map((theme) => (
                        <button
                          key={theme.id}
                          type="button"
                          className={styles.mrtJumpBtn}
                          onClick={() => handleJumpToTheme(theme.id)}
                          title={t('projects.drawer.jumpToThemeTitle')}
                        >
                          <span>{pick(theme.shortTitle)}</span>
                          <span className={styles.mrtJumpArrow} aria-hidden="true">
                            ↗
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* 2. Problem & Context */}
                {localizedProblem && (
                  <div className={styles.section}>
                    <h4 className={styles.sectionHeading}>
                      {t('projects.drawer.problemHeading')}
                    </h4>
                    <div className={styles.problemCard}>{localizedProblem}</div>
                  </div>
                )}

                {/* 3. Interactive SVG Architecture Diagram (Top 6 Flagships) OR Flow Pipeline (Others) */}
                {hasInteractiveDiagram ? (
                  <div className={styles.section}>
                    <h4 className={styles.sectionHeading}>{t('projects.diagramTitle')}</h4>
                    <ArchitectureDiagram diagramId={activeProject.diagramId} />
                  </div>
                ) : (
                  localizedFlow.length > 0 && (
                    <div className={styles.section}>
                      <h4 className={styles.sectionHeading}>
                        {t('projects.drawer.architectureHeading')}
                      </h4>
                      <ol className={styles.flowPipeline}>
                        {localizedFlow.map((step, idx) => (
                          <li key={step} className={styles.flowStepItem}>
                            <span className={styles.flowNode}>
                              <span className={styles.flowIdx}>
                                {String(idx + 1).padStart(2, '0')}
                              </span>
                              <span>{step}</span>
                            </span>
                            {idx < localizedFlow.length - 1 && (
                              <span className={styles.flowArrow} aria-hidden="true">
                                →
                              </span>
                            )}
                          </li>
                        ))}
                      </ol>
                    </div>
                  )
                )}

                {/* 3b. Field Captures & WebP Gallery */}
                {screenshots.length > 0 && (
                  <div className={styles.section}>
                    <h4 className={styles.sectionHeading}>
                      {t('projects.screenshotsTitle')} ({screenshots.length})
                    </h4>
                    <div
                      className={`${styles.galleryGrid} ${
                        screenshots.length === 1 ? styles.gallerySingle : ''
                      }`}
                    >
                      {screenshots.map((shot, idx) => {
                        const caption = pick(shot.caption);
                        const alt = pick(shot.alt) || caption;
                        return (
                          <button
                            key={shot.src}
                            type="button"
                            className={styles.shotCard}
                            onClick={(e) => openLightbox(idx, e.currentTarget)}
                            aria-label={`${t('projects.openImage')}: ${caption}`}
                          >
                            <div className={styles.shotThumbWrap}>
                              <img
                                src={resolveAssetUrl(shot.src)}
                                alt={alt}
                                loading="lazy"
                                decoding="async"
                                className={styles.shotThumb}
                              />
                              <span className={styles.shotZoomBadge} aria-hidden="true">
                                ⤢
                              </span>
                            </div>
                            <span className={styles.shotCaption}>{caption}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 4. Impact & Key Metrics */}
                {localizedMetrics.length > 0 && (
                  <div className={styles.section}>
                    <h4 className={styles.sectionHeading}>
                      {t('projects.drawer.impactHeading')}
                    </h4>
                    <div className={styles.metricsGrid}>
                      {localizedMetrics.map((metric) => (
                        <div key={metric} className={styles.metricCard}>
                          <span className={styles.metricCheck} aria-hidden="true">
                            ✓
                          </span>
                          <span>{metric}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 5. Technical Highlights */}
                {localizedHighlights.length > 0 && (
                  <div className={styles.section}>
                    <h4 className={styles.sectionHeading}>
                      {t('projects.drawer.highlightsHeading')}
                    </h4>
                    <ul className={styles.highlightsList}>
                      {localizedHighlights.map((item, idx) => (
                        <li key={idx} className={styles.highlightCard}>
                          <span className={styles.highlightNum} aria-hidden="true">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className={styles.highlightText}>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* 6. Tech Stack */}
                {activeProject.tags && activeProject.tags.length > 0 && (
                  <div className={styles.section}>
                    <h4 className={styles.sectionHeading}>
                      {t('projects.drawer.stackHeading')} ({activeProject.tags.length})
                    </h4>
                    <div className={styles.tagsContainer}>
                      {activeProject.tags.map((tag) => (
                        <span key={tag} className={styles.tag}>
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sticky Footer Actions */}
          {activeProject && (
            <div className={styles.footer}>
              <div className={styles.footerActions}>
                {activeProject.githubUrl && (
                  <a
                    href={activeProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.actionBtn}
                    onClick={() =>
                      trackProjectClick(
                        localizedTitle,
                        isLab ? 'GitHub Profile (Lab Drawer)' : 'GitHub (Drawer)',
                        activeProject.githubUrl
                      )
                    }
                  >
                    <GitHubIcon size={16} />
                    <span>
                      {isLab
                        ? t('projects.drawer.githubProfileBtn')
                        : t('projects.drawer.githubRepoBtn')}
                    </span>
                  </a>
                )}

                {activeProject.reportUrl && (
                  <a
                    href={activeProject.reportUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${styles.actionBtn} ${styles.actionBtnReport}`}
                    onClick={() =>
                      trackProjectClick(
                        localizedTitle,
                        'Rapport PDF (Drawer)',
                        activeProject.reportUrl
                      )
                    }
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
                        d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                      />
                    </svg>
                    <span>{t('projects.reportCta')}</span>
                  </a>
                )}

                {activeProject.deckUrl && (
                  <a
                    href={activeProject.deckUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${styles.actionBtn} ${styles.actionBtnDeck}`}
                    onClick={() =>
                      trackProjectClick(
                        localizedTitle,
                        'Deck Soutenance (Drawer)',
                        activeProject.deckUrl
                      )
                    }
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
                        d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                      />
                    </svg>
                    <span>{t('projects.deckCta')}</span>
                  </a>
                )}

                {activeProject.videoDemoUrl && (
                  <a
                    href={activeProject.videoDemoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${styles.actionBtn} ${styles.actionBtnVideo}`}
                    onClick={() =>
                      trackProjectClick(
                        localizedTitle,
                        'Démo Vidéo (Drawer)',
                        activeProject.videoDemoUrl
                      )
                    }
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
                    <span>{t('projects.drawer.videoDemoBtn')}</span>
                  </a>
                )}

                {activeProject.liveUrl && (
                  <a
                    href={activeProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${styles.actionBtn} ${styles.actionBtnLive}`}
                    onClick={() =>
                      trackProjectClick(
                        localizedTitle,
                        'Démo Live (Drawer)',
                        activeProject.liveUrl
                      )
                    }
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
                    <span>{t('projects.drawer.liveDemoBtn')}</span>
                  </a>
                )}
              </div>
              <div className={styles.keyboardHint} aria-hidden="true">
                <span>{t('projects.drawer.keyboardHint')}</span>
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* Accessible Lightbox Modal for WebP Captures */}
      {isLightboxOpen && activeScreenshot && (
        <div
          ref={lightboxRef}
          tabIndex={-1}
          className={styles.lightboxOverlay}
          role="dialog"
          aria-modal="true"
          aria-label={pick(activeScreenshot.caption)}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeLightbox();
          }}
        >
          <div className={styles.lightboxContent}>
            <div className={styles.lightboxHeader}>
              <span className={styles.lightboxCounter}>
                {String(lightboxIndex + 1).padStart(2, '0')} /{' '}
                {String(screenshots.length).padStart(2, '0')}
              </span>
              <div className={styles.lightboxControls}>
                {screenshots.length > 1 && (
                  <>
                    <button
                      type="button"
                      className={styles.navBtn}
                      onClick={goPrevShot}
                      aria-label={t('common.previous')}
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      className={styles.navBtn}
                      onClick={goNextShot}
                      aria-label={t('common.next')}
                    >
                      →
                    </button>
                  </>
                )}
                <button
                  ref={lightboxCloseRef}
                  type="button"
                  className={styles.closeBtn}
                  onClick={closeLightbox}
                  aria-label={t('projects.closeLightbox')}
                >
                  <svg
                    className={styles.closeIcon}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
            </div>

            <div className={styles.lightboxImgWrap}>
              <img
                src={resolveAssetUrl(activeScreenshot.src)}
                alt={pick(activeScreenshot.alt) || pick(activeScreenshot.caption)}
                className={styles.lightboxImg}
              />
            </div>

            <p className={styles.lightboxCaption}>{pick(activeScreenshot.caption)}</p>
          </div>
        </div>
      )}
    </>,
    document.body
  );
}

export default ProjectDrawer;
