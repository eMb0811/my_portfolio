import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import styles from './CommandPalette.module.css';
import { useLanguage } from '../../i18n/LanguageContext.jsx';
import { projects, roleLenses } from '../../data/projects.js';
import { curriculumThemes, getThemeById } from '../../data/curriculum.js';
import { getApiUrl, trackCvDownload, trackEvent } from '../../utils/telemetry.js';

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const CONTACT_EMAIL = 'elhadjibarry2001@gmail.com';

function normalizeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function matchesQuery(searchableText, normalizedQuery) {
  if (!normalizedQuery) return true;
  const tokens = normalizedQuery.split(/\s+/).filter(Boolean);
  return tokens.every((token) => searchableText.includes(token));
}

function formatUptime(seconds, lang) {
  const safeSeconds = Math.max(0, Math.floor(Number(seconds) || 0));
  const days = Math.floor(safeSeconds / 86400);
  const hours = Math.floor((safeSeconds % 86400) / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const secs = safeSeconds % 60;

  if (days > 0) return lang === 'fr' ? `${days}j ${hours}h` : `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m ${secs}s`;
  return `${secs}s`;
}

function CommandPaletteDialog({
  onClose,
  onSelectProject,
  onSelectTheme,
  onFilterByRoleLens,
}) {
  const { lang, setLang, t, pick } = useLanguage();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [terminalOutput, setTerminalOutput] = useState(null);
  const [pingNonce, setPingNonce] = useState(0);

  const dialogRef = useRef(null);
  const inputRef = useRef(null);
  const itemRefs = useRef([]);

  useEffect(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    inputRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      if (previousFocus && typeof previousFocus.focus === 'function') {
        previousFocus.focus();
      }
    };
  }, []);

  useEffect(() => {
    if (pingNonce === 0) return undefined;
    let active = true;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);

    async function probeAwsStatus() {
      try {
        const response = await fetch(getApiUrl('/api/status'), {
          signal: controller.signal,
          headers: { Accept: 'application/json' },
          cache: 'no-store',
        });
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const data = await response.json();
        if (!active) return;
        const stackLine = Array.isArray(data.stack)
          ? data.stack.join(' · ')
          : 'Vercel Edge · HTTPS TLS · Vite 8';
        setTerminalOutput({
          cmd: 'ping vercel',
          tone: 'ok',
          summary: t('commandPalette.terminal.pingOnline', {
            region: data.region || 'vercel-edge',
            status: data.status || 'operational',
            latency: data.p50LatencyMs ?? 0,
            uptime: formatUptime(data.uptimeSeconds, lang),
          }),
          lines: [{ key: 'stack', text: stackLine }],
        });
      } catch {
        if (!active) return;
        setTerminalOutput({
          cmd: 'ping vercel',
          tone: 'warn',
          summary: t('commandPalette.terminal.pingFallback'),
          lines: [{ key: 'stack', text: 'Vercel Edge · HTTPS TLS · React 19 · Vite 8' }],
        });
      } finally {
        clearTimeout(timeoutId);
      }
    }

    probeAwsStatus();

    return () => {
      active = false;
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [pingNonce, lang, t]);

  const triggerCvDownload = useCallback(
    (targetLang = lang) => {
      const fileName =
        targetLang === 'en' ? 'cv-mouhamed-barry-en.pdf' : 'cv-mouhamed-barry-fr.pdf';
      const downloadName =
        targetLang === 'en' ? 'CV_Mouhamet_Barry_EN.pdf' : 'CV_Mouhamet_Barry_FR.pdf';
      const href = `${import.meta.env.BASE_URL}${fileName}`;

      const link = document.createElement('a');
      link.href = href;
      link.download = downloadName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      trackCvDownload(`CommandPalette (${targetLang.toUpperCase()})`);
      return fileName;
    },
    [lang]
  );

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
    } catch {
      // Clipboard fallback ignored gracefully
    }
    trackEvent('CMD_PALETTE', 'Copy Email');
    setTerminalOutput({
      cmd: 'copy email',
      tone: 'ok',
      summary: `${t('commandPalette.commands.emailCopied')} (${CONTACT_EMAIL})`,
      lines: [],
    });
  }, [t]);

  const handleJumpContact = useCallback(() => {
    trackEvent('CMD_PALETTE', 'Jump Contact');
    onClose();
    window.requestAnimationFrame(() => {
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }, [onClose]);

  const runTerminalCommand = useCallback(
    async (rawCommand) => {
      const cleaned = rawCommand.trim().replace(/^\/+/, '');
      const normalized = cleaned.toLowerCase().replace(/\s+/g, ' ');
      if (!normalized) return false;

      if (normalized === 'help' || normalized === '?') {
        trackEvent('CMD_PALETTE', 'Terminal: help');
        setTerminalOutput({
          cmd: 'help',
          tone: 'default',
          summary: t('commandPalette.terminal.help'),
          lines: [],
        });
        return true;
      }

      if (normalized === 'whoami') {
        trackEvent('CMD_PALETTE', 'Terminal: whoami');
        setTerminalOutput({
          cmd: 'whoami',
          tone: 'ok',
          summary: t('commandPalette.terminal.whoami'),
          lines: [
            {
              key: 'edu',
              text:
                lang === 'en'
                  ? 'Master 1 Networks & Telecoms · B.Sc. Computer Science (FST – UCAD, Dakar)'
                  : 'Master 1 Réseaux & Télécoms · Licence Informatique (FST – UCAD, Dakar)',
            },
            {
              key: 'focus',
              text: 'Cisco 802.1Q · pfSense · SDN Open vSwitch · BIND9 · Proxmox VE · Suricata IDS · Wazuh SIEM',
            },
            { key: 'live', text: 'https://mbarry.is-a.dev · github.com/eMb0811' },
          ],
        });
        return true;
      }

      if (normalized === 'ls projects' || normalized === 'ls' || normalized === 'ls -la') {
        trackEvent('CMD_PALETTE', 'Terminal: ls projects');
        setTerminalOutput({
          cmd: 'ls projects',
          tone: 'default',
          summary: t('commandPalette.terminal.lsProjectsHeader'),
          lines: projects.map((project, idx) => ({
            key: `net[${idx + 1}]`,
            text: `${project.id} — ${project.badgeContexte}`,
          })),
        });
        return true;
      }

      if (normalized === 'expertise' || normalized === 'stack') {
        trackEvent('CMD_PALETTE', 'Terminal: expertise');
        setTerminalOutput({
          cmd: normalized,
          tone: 'default',
          summary: t('commandPalette.terminal.expertiseHeader'),
          lines: curriculumThemes.map((theme) => ({
            key: pick(theme.shortTitle),
            text: pick(theme.title),
          })),
        });
        return true;
      }

      if (
        normalized === 'ping vercel' ||
        normalized === 'ping aws' ||
        normalized === 'ping' ||
        normalized === 'status'
      ) {
        trackEvent('CMD_PALETTE', 'Terminal: ping vercel');
        setTerminalOutput({
          cmd: 'ping vercel',
          tone: 'default',
          summary: t('commandPalette.terminal.pingChecking'),
          lines: [],
        });
        setPingNonce((prev) => prev + 1);
        return true;
      }

      if (normalized === 'cv' || normalized === 'cv fr' || normalized === 'cv en') {
        const requestedLang =
          normalized === 'cv en' ? 'en' : normalized === 'cv fr' ? 'fr' : lang;
        const fileName = triggerCvDownload(requestedLang);
        setTerminalOutput({
          cmd: normalized,
          tone: 'ok',
          summary: t('commandPalette.terminal.cvTriggered', { file: fileName }),
          lines: [],
        });
        return true;
      }

      if (normalized === 'lang fr' || normalized === 'lang en') {
        const nextLang = normalized.endsWith('en') ? 'en' : 'fr';
        setLang(nextLang);
        trackEvent('CMD_PALETTE', `Terminal: lang ${nextLang}`);
        setTerminalOutput({
          cmd: normalized,
          tone: 'ok',
          summary: t('commandPalette.terminal.langSwitched', {
            lang: nextLang === 'fr' ? 'Français (FR)' : 'English (EN)',
          }),
          lines: [],
        });
        return true;
      }

      if (normalized === 'contact') {
        handleJumpContact();
        return true;
      }

      return false;
    },
    [handleJumpContact, lang, pick, setLang, t, triggerCvDownload]
  );

  const groupedItems = useMemo(() => {
    const normalizedQuery = normalizeText(query);

    const terminalItems = [
      {
        id: 'term-whoami',
        group: 'terminal',
        badge: '$',
        label: t('commandPalette.commands.whoami'),
        sub: 'whoami',
        meta: 'CMD',
        search: normalizeText(`whoami profile infra soc ${t('commandPalette.commands.whoami')}`),
        actionType: 'terminal',
        actionPayload: 'whoami',
      },
      {
        id: 'term-ls-projects',
        group: 'terminal',
        badge: '$',
        label: t('commandPalette.commands.lsProjects'),
        sub: 'ls projects',
        meta: 'CMD',
        search: normalizeText(`ls projects list repos ${t('commandPalette.commands.lsProjects')}`),
        actionType: 'terminal',
        actionPayload: 'ls projects',
      },
      {
        id: 'term-expertise',
        group: 'terminal',
        badge: '$',
        label: t('commandPalette.commands.expertise'),
        sub: 'expertise (alias: stack)',
        meta: 'CMD',
        search: normalizeText(`expertise stack domains themes ucad ${t('commandPalette.commands.expertise')}`),
        actionType: 'terminal',
        actionPayload: 'expertise',
      },
      {
        id: 'term-ping-aws',
        group: 'terminal',
        badge: '$',
        label: t('commandPalette.commands.pingAws'),
        sub: 'ping vercel → GET /api/status',
        meta: 'LIVE',
        search: normalizeText(`ping vercel aws status live latency edge ${t('commandPalette.commands.pingAws')}`),
        actionType: 'terminal',
        actionPayload: 'ping vercel',
      },
      {
        id: 'term-help',
        group: 'terminal',
        badge: '?',
        label: t('commandPalette.commands.help'),
        sub: 'help',
        meta: 'CMD',
        search: normalizeText(`help commands terminal ${t('commandPalette.commands.help')}`),
        actionType: 'terminal',
        actionPayload: 'help',
      },
    ];

    const actionItems = [
      {
        id: 'action-cv',
        group: 'actions',
        badge: 'PDF',
        label: lang === 'en' ? t('cv.downloadEn') : t('cv.downloadFr'),
        sub: lang === 'en' ? t('cv.fileNameEn') : t('cv.fileNameFr'),
        meta: 'cv',
        search: normalizeText('cv resume pdf download telecharger fr en'),
        actionType: 'terminal',
        actionPayload: 'cv',
      },
      {
        id: 'action-lang',
        group: 'actions',
        badge: lang === 'fr' ? 'EN' : 'FR',
        label: t('commandPalette.commands.switchLang'),
        sub: lang === 'fr' ? 'Français → English' : 'English → Français',
        meta: lang === 'fr' ? 'lang en' : 'lang fr',
        search: normalizeText('lang language langue fr en francais english switch'),
        actionType: 'terminal',
        actionPayload: lang === 'fr' ? 'lang en' : 'lang fr',
      },
      {
        id: 'action-copy-email',
        group: 'actions',
        badge: '@',
        label: t('commandPalette.commands.copyEmail'),
        sub: CONTACT_EMAIL,
        meta: 'COPY',
        search: normalizeText(`copy email mail copier ${CONTACT_EMAIL}`),
        actionType: 'copy-email',
        actionPayload: CONTACT_EMAIL,
      },
      {
        id: 'action-contact',
        group: 'actions',
        badge: '#',
        label: t('commandPalette.commands.openContact'),
        sub: '#contact',
        meta: 'contact',
        search: normalizeText('contact message stage alternance internship form'),
        actionType: 'contact',
        actionPayload: null,
      },
    ];

    const projectItems = projects.map((project) => {
      const primaryTheme =
        project.themeIds && project.themeIds.length > 0
          ? getThemeById(project.themeIds[0])
          : null;
      return {
        id: `project-${project.id}`,
        group: 'projects',
        badge: project.sourceType === 'lab' ? 'LAB' : 'NET',
        supporting: false,
        label: pick(project.titre),
        sub: project.badgeContexte,
        meta: primaryTheme ? pick(primaryTheme.shortTitle) : '',
        search: normalizeText(
          [
            project.id,
            project.titre?.fr,
            project.titre?.en,
            project.badgeContexte,
            project.track,
            primaryTheme?.shortTitle?.fr,
            primaryTheme?.shortTitle?.en,
            ...(project.tags || []),
          ].join(' ')
        ),
        actionType: 'project',
        actionPayload: project.id,
      };
    });

    const themeItems = curriculumThemes.map((theme, idx) => ({
      id: `theme-${theme.id}`,
      group: 'themes',
      badge: `0${idx + 1}`,
      supporting: false,
      label: pick(theme.title),
      sub: pick(theme.recruiterScope),
      meta: pick(theme.shortTitle),
      search: normalizeText(
        [
          theme.id,
          theme.title?.fr,
          theme.title?.en,
          theme.shortTitle?.fr,
          theme.shortTitle?.en,
          theme.recruiterScope?.fr,
          theme.recruiterScope?.en,
          ...(theme.competencies?.fr || []),
          ...(theme.competencies?.en || []),
        ].join(' ')
      ),
      actionType: 'theme',
      actionPayload: theme.id,
    }));

    const lensItems = roleLenses.map((lens) => ({
      id: `lens-${lens.id}`,
      group: 'lenses',
      badge: 'FLT',
      supporting: false,
      label: pick(lens.label),
      sub: lens.coreStack.slice(0, 3).join(' · '),
      meta: pick(lens.shortLabel),
      search: normalizeText(
        [
          lens.id,
          lens.label?.fr,
          lens.label?.en,
          lens.shortLabel?.fr,
          lens.shortLabel?.en,
          ...(lens.coreStack || []),
        ].join(' ')
      ),
      actionType: 'lens',
      actionPayload: lens.id,
    }));

    const allGroups = [
      { key: 'terminal', title: t('commandPalette.groups.terminal'), items: terminalItems },
      { key: 'actions', title: t('commandPalette.groups.actions'), items: actionItems },
      { key: 'projects', title: t('commandPalette.groups.projects'), items: projectItems },
      { key: 'themes', title: t('commandPalette.groups.themes'), items: themeItems },
      { key: 'lenses', title: t('commandPalette.groups.lenses'), items: lensItems },
    ];

    return allGroups
      .map((group) => ({
        ...group,
        items: group.items.filter((item) => matchesQuery(item.search, normalizedQuery)),
      }))
      .filter((group) => group.items.length > 0);
  }, [lang, pick, query, t]);

  const executeItem = useCallback(
    (item) => {
      if (!item) return;
      switch (item.actionType) {
        case 'terminal':
          runTerminalCommand(item.actionPayload);
          break;
        case 'copy-email':
          handleCopyEmail();
          break;
        case 'contact':
          handleJumpContact();
          break;
        case 'project':
          trackEvent('CMD_PALETTE', `Open Project: ${item.actionPayload}`);
          onClose();
          onSelectProject?.(item.actionPayload);
          break;
        case 'theme':
          trackEvent('CMD_PALETTE', `Jump Theme: ${item.actionPayload}`);
          onClose();
          onSelectTheme?.(item.actionPayload);
          break;
        case 'lens':
          trackEvent('CMD_PALETTE', `Filter Lens: ${item.actionPayload}`);
          onClose();
          onFilterByRoleLens?.(item.actionPayload);
          break;
        default:
          break;
      }
    },
    [
      handleCopyEmail,
      handleJumpContact,
      onClose,
      onFilterByRoleLens,
      onSelectProject,
      onSelectTheme,
      runTerminalCommand,
    ]
  );

  const flatItems = useMemo(
    () => groupedItems.flatMap((group) => group.items),
    [groupedItems]
  );

  const safeActiveIndex =
    flatItems.length === 0 ? 0 : Math.min(activeIndex, flatItems.length - 1);

  useEffect(() => {
    const activeEl = itemRefs.current[safeActiveIndex];
    if (activeEl && typeof activeEl.scrollIntoView === 'function') {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [safeActiveIndex]);

  const handleDialogKeyDown = async (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
      return;
    }

    if (event.key === 'Tab') {
      const container = dialogRef.current;
      if (!container) return;
      const focusable = Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
        (el) => el.offsetParent !== null
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey) {
        if (document.activeElement === first || !container.contains(document.activeElement)) {
          event.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (flatItems.length > 0) {
        setActiveIndex((prev) => (prev + 1) % flatItems.length);
      }
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (flatItems.length > 0) {
        setActiveIndex((prev) => (prev - 1 + flatItems.length) % flatItems.length);
      }
      return;
    }

    if (event.key === 'Enter') {
      // Only intercept Enter when typing in the palette search input (let other buttons click normally)
      if (document.activeElement !== inputRef.current) return;
      event.preventDefault();

      const trimmed = query.trim();
      if (trimmed) {
        const handled = await runTerminalCommand(trimmed);
        if (handled) {
          return;
        }
      }

      const activeItem = flatItems[safeActiveIndex];
      if (activeItem) {
        executeItem(activeItem);
      } else if (trimmed) {
        setTerminalOutput({
          cmd: trimmed,
          tone: 'warn',
          summary: t('commandPalette.terminal.unknown', { cmd: trimmed }),
          lines: [],
        });
      }
    }
  };

  let runningIndex = 0;

  return createPortal(
    <div
      className={styles.backdrop}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-label={t('commandPalette.triggerLabel')}
        onKeyDown={handleDialogKeyDown}
      >
        <div className={styles.header}>
          <span className={styles.promptPrefix} aria-hidden="true">
            &gt;_
          </span>
          <input
            ref={inputRef}
            type="text"
            className={styles.input}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            placeholder={t('commandPalette.placeholder')}
            aria-label={t('commandPalette.placeholder')}
            autoComplete="off"
            spellCheck={false}
          />
          {query && (
            <button
              type="button"
              className={styles.clearBtn}
              onClick={() => {
                setQuery('');
                setActiveIndex(0);
                inputRef.current?.focus();
              }}
            >
              CLR
            </button>
          )}
          <button
            type="button"
            className={styles.escBadge}
            onClick={onClose}
            aria-label={t('common.close')}
          >
            ESC
          </button>
        </div>

        {terminalOutput && (
          <div className={styles.terminalBox} role="status" aria-live="polite">
            <div className={styles.terminalTopRow}>
              <span className={styles.terminalCmd}>
                mouhamet@mbarry:~$ {terminalOutput.cmd}
              </span>
              <button
                type="button"
                className={styles.terminalDismiss}
                onClick={() => setTerminalOutput(null)}
                aria-label={t('common.close')}
              >
                ×
              </button>
            </div>
            <p
              className={`${styles.terminalSummary} ${
                terminalOutput.tone === 'ok'
                  ? styles.terminalSummaryOk
                  : terminalOutput.tone === 'warn'
                  ? styles.terminalSummaryWarn
                  : ''
              }`}
            >
              {terminalOutput.summary}
            </p>
            {terminalOutput.lines?.length > 0 && (
              <ul className={styles.terminalLines}>
                {terminalOutput.lines.map((line, idx) => (
                  <li key={`${line.key}-${idx}`} className={styles.terminalLine}>
                    <span className={styles.terminalLineKey}>[{line.key}]</span>
                    <span>{line.text}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div className={styles.results} role="listbox" aria-label={t('commandPalette.triggerLabel')}>
          {groupedItems.length === 0 ? (
            <div className={styles.emptyState}>{t('commandPalette.empty')}</div>
          ) : (
            groupedItems.map((group) => (
              <div key={group.key} className={styles.group}>
                <div className={styles.groupTitle}>{group.title}</div>
                {group.items.map((item) => {
                  const itemIndex = runningIndex;
                  runningIndex += 1;
                  const isActive = itemIndex === safeActiveIndex;

                  return (
                    <button
                      key={item.id}
                      ref={(el) => {
                        itemRefs.current[itemIndex] = el;
                      }}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      className={`${styles.item} ${isActive ? styles.itemActive : ''}`}
                      onMouseEnter={() => setActiveIndex(itemIndex)}
                      onClick={() => executeItem(item)}
                    >
                      <span className={styles.itemMain}>
                        <span
                          className={`${styles.itemBadge} ${
                            item.supporting ? styles.itemBadgeSupporting : ''
                          }`}
                          aria-hidden="true"
                        >
                          {item.badge}
                        </span>
                        <span className={styles.itemText}>
                          <span className={styles.itemLabel}>{item.label}</span>
                          <span className={styles.itemSub}>{item.sub}</span>
                        </span>
                      </span>
                      <span className={styles.itemMeta}>{item.meta}</span>
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        <div className={styles.footer}>{t('commandPalette.hint')}</div>
      </div>
    </div>,
    document.body
  );
}

function CommandPalette({
  isOpen,
  onClose,
  onSelectProject,
  onSelectTheme,
  onFilterByRoleLens,
}) {
  if (!isOpen) return null;
  return (
    <CommandPaletteDialog
      onClose={onClose}
      onSelectProject={onSelectProject}
      onSelectTheme={onSelectTheme}
      onFilterByRoleLens={onFilterByRoleLens}
    />
  );
}

export default CommandPalette;
