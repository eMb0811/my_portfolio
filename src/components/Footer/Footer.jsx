import styles from './Footer.module.css';
import useReveal from '../../hooks/useReveal.js';
import { GitHubIcon, LinkedInIcon } from '../common/Icons.jsx';
import { useLanguage } from '../../i18n/LanguageContext.jsx';
import LiveInfraBadge from '../LiveInfraBadge/LiveInfraBadge.jsx';

function Footer({ onOpenInfraCaseStudy }) {
  const [ref, visible] = useReveal();
  const { t } = useLanguage();

  return (
    <footer
      ref={ref}
      className={`${styles.footer} reveal ${visible ? 'revealVisible' : ''}`}
    >
      <div className={styles.container}>
        <div className={styles.brandCol}>
          <span className={styles.brandCode}>&lt;/&gt;</span>
          <span className={styles.brandName}>mouhamet.barry()</span>
          <span className={styles.brandDesc}>— {t('footer.tagline')}</span>
        </div>

        <div className={styles.links}>
          <a
            href="https://github.com/eMb0811"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.footerLink}
            title={t('common.github')}
          >
            <GitHubIcon size={16} />
            <span>{t('common.github')}</span>
          </a>
          <a
            href="https://www.linkedin.com/in/mouhamed-barry-043375259"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.footerLink}
            title={t('common.linkedin')}
          >
            <LinkedInIcon size={16} />
            <span>{t('common.linkedin')}</span>
          </a>
          <a href="mailto:elhadjibarry2001@gmail.com" className={styles.footerLink} title="Email">
            <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            <span>Email</span>
          </a>
        </div>

        <div className={styles.metaCol}>
          <LiveInfraBadge compact onOpenInfraCaseStudy={onOpenInfraCaseStudy} />
          <p className={styles.copyright}>
            &copy; {new Date().getFullYear()} {t('footer.rights')}
            <a
              href="#monitoring"
              className={styles.adminDot}
              title={t('footer.monitoringTitle')}
              aria-label={t('footer.monitoringTitle')}
            >
              <svg width="12" height="12" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
