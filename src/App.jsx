import { useState, useEffect, useCallback, useRef } from 'react';
import { LanguageProvider, useLanguage } from './i18n/LanguageContext.jsx';
import Navbar from './components/Navbar/Navbar.jsx';
import Hero from './components/Hero/Hero.jsx';
import About from './components/About/About.jsx';
import Curriculum from './components/Curriculum/Curriculum.jsx';
import Projects from './components/Projects/Projects.jsx';
import Skills from './components/Skills/Skills.jsx';
import Contact from './components/Contact/Contact.jsx';
import Footer from './components/Footer/Footer.jsx';
import BackToTop from './components/BackToTop/BackToTop.jsx';
import Monitoring from './components/Monitoring/Monitoring.jsx';
import CommandPalette from './components/CommandPalette/CommandPalette.jsx';
import { getProjectById } from './data/projects.js';
import { sendPing, initSectionTracking, trackEvent } from './utils/telemetry.js';

const PROJECT_HASH_PREFIX = '#project=';

function parseProjectIdFromHash(hash) {
  if (!hash || !hash.startsWith(PROJECT_HASH_PREFIX)) return null;
  try {
    const candidate = decodeURIComponent(hash.slice(PROJECT_HASH_PREFIX.length)).trim();
    return candidate && getProjectById(candidate) ? candidate : null;
  } catch {
    return null;
  }
}

function scrollToSection(sectionId) {
  const el = document.getElementById(sectionId);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function PortfolioShell() {
  const { t } = useLanguage();
  const [currentHash, setCurrentHash] = useState(() => window.location.hash);
  const [activeRoleLens, setActiveRoleLens] = useState('all');
  const [selectedProjectId, setSelectedProjectId] = useState(() =>
    parseProjectIdFromHash(window.location.hash)
  );
  const [highlightedThemeId, setHighlightedThemeId] = useState(null);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const highlightTimeoutRef = useRef(null);

  const isMonitoring = currentHash === '#monitoring';

  const syncProjectHash = useCallback((projectId) => {
    if (window.location.hash === '#monitoring') return;
    if (projectId) {
      const nextHash = `${PROJECT_HASH_PREFIX}${encodeURIComponent(projectId)}`;
      if (window.location.hash !== nextHash) {
        window.history.replaceState(null, '', nextHash);
      }
    } else if (window.location.hash.startsWith(PROJECT_HASH_PREFIX)) {
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}${window.location.search}#projects`
      );
    }
  }, []);

  const handleProjectDrawerChange = useCallback(
    (projectId) => {
      const validId = projectId && getProjectById(projectId) ? projectId : null;
      setSelectedProjectId(validId);
      syncProjectHash(validId);
    },
    [syncProjectHash]
  );

  useEffect(() => {
    if (window.location.hash !== '#monitoring') {
      sendPing(window.location.hash || '/');
    }

    const handleHashChange = () => {
      const hash = window.location.hash;
      setCurrentHash(hash);

      if (hash === '#monitoring') {
        setIsPaletteOpen(false);
        return;
      }

      if (hash.startsWith(PROJECT_HASH_PREFIX)) {
        setSelectedProjectId(parseProjectIdFromHash(hash));
      } else {
        setSelectedProjectId(null);
      }

      sendPing(hash || '/');
    };

    window.addEventListener('hashchange', handleHashChange);

    const heartbeatInterval = setInterval(() => {
      if (window.location.hash !== '#monitoring') {
        sendPing(window.location.hash || '/');
      }
    }, 25000);

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
      clearInterval(heartbeatInterval);
    };
  }, []);

  useEffect(() => {
    if (isMonitoring) return undefined;
    const handleGlobalKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setIsPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [isMonitoring]);

  useEffect(() => {
    if (isMonitoring) return undefined;
    const cleanupObserver = initSectionTracking();
    return () => cleanupObserver();
  }, [isMonitoring]);

  useEffect(() => {
    return () => {
      if (highlightTimeoutRef.current) {
        clearTimeout(highlightTimeoutRef.current);
      }
    };
  }, []);

  const handleSelectProject = useCallback(
    (projectId) => {
      handleProjectDrawerChange(projectId);
      if (projectId) {
        scrollToSection('projects');
      }
    },
    [handleProjectDrawerChange]
  );

  const handleOpenInfraCaseStudy = useCallback(() => {
    trackEvent('LIVE_INFRA_BADGE_CLICK', 'GitHub AWS Portfolio Repo');
  }, []);

  const handleSelectTheme = useCallback((themeId) => {
    if (!themeId) return;
    if (highlightTimeoutRef.current) {
      clearTimeout(highlightTimeoutRef.current);
    }

    // Clear briefly before setting so re-selecting the same theme replays highlight pulse
    setHighlightedThemeId(null);
    window.requestAnimationFrame(() => {
      setHighlightedThemeId(themeId);
    });

    scrollToSection('curriculum');

    highlightTimeoutRef.current = setTimeout(() => {
      setHighlightedThemeId(null);
      highlightTimeoutRef.current = null;
    }, 2600);
  }, []);

  const handleFilterByRoleLens = useCallback((roleLensId) => {
    setActiveRoleLens(roleLensId || 'all');
    scrollToSection('projects');
  }, []);

  if (isMonitoring) {
    return (
      <Monitoring
        onBack={() => {
          window.location.hash = '#home';
        }}
      />
    );
  }

  return (
    <>
      <a href="#main-content" className="skipLink">
        {t('common.skipToContent')}
      </a>
      <Navbar onOpenCommandPalette={() => setIsPaletteOpen(true)} />
      <main id="main-content" tabIndex={-1}>
        <Hero
          onFilterByRoleLens={handleFilterByRoleLens}
          onOpenInfraCaseStudy={handleOpenInfraCaseStudy}
        />
        <About
          onSelectTheme={handleSelectTheme}
          onFilterByRoleLens={handleFilterByRoleLens}
        />
        <Curriculum
          highlightedThemeId={highlightedThemeId}
          onSelectProject={handleSelectProject}
          onFilterByTheme={handleFilterByRoleLens}
        />
        <Projects
          activeRoleLens={activeRoleLens}
          onRoleLensChange={setActiveRoleLens}
          selectedProjectId={selectedProjectId}
          onSelectProject={handleProjectDrawerChange}
          onSelectTheme={handleSelectTheme}
        />
        <Skills
          onFilterByRoleLens={handleFilterByRoleLens}
          onSelectTheme={handleSelectTheme}
          onSelectProject={handleSelectProject}
        />
        <Contact />
      </main>
      <Footer onOpenInfraCaseStudy={handleOpenInfraCaseStudy} />
      <BackToTop />
      <CommandPalette
        isOpen={isPaletteOpen}
        onClose={() => setIsPaletteOpen(false)}
        onSelectProject={handleSelectProject}
        onSelectTheme={handleSelectTheme}
        onFilterByRoleLens={handleFilterByRoleLens}
      />
    </>
  );
}

function App() {
  return (
    <LanguageProvider>
      <PortfolioShell />
    </LanguageProvider>
  );
}

export default App;
