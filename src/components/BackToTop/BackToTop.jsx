import { useState, useEffect } from 'react';
import styles from './BackToTop.module.css';
import { useLanguage } from '../../i18n/LanguageContext.jsx';

function BackToTop() {
  const { t } = useLanguage();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    function handleScroll() {
      setVisible(window.scrollY > 300);
    }

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <button
      type="button"
      onClick={scrollToTop}
      className={`${styles.button} ${visible ? styles.buttonVisible : ''}`}
      aria-label={t('common.backToTop')}
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
    >
      <span className={styles.arrow} aria-hidden="true">↑</span>
    </button>
  );
}

export default BackToTop;
