import { useEffect, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext.jsx';
import { getApiUrl } from '../../utils/telemetry.js';
import styles from './LiveInfraBadge.module.css';

const PROBE_TIMEOUT_MS = 3000;
const INFRA_REPO_URL = 'https://github.com/eMb0811/my_portfolio';

function formatUptime(uptimeSeconds, lang) {
  const safeSeconds = Math.max(0, Math.floor(Number(uptimeSeconds) || 0));
  const days = Math.floor(safeSeconds / 86400);
  const hours = Math.floor((safeSeconds % 86400) / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const dayUnit = lang === 'fr' ? 'j' : 'd';

  if (days > 0) {
    return `${days}${dayUnit} ${hours}h`;
  }
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  if (minutes > 0) {
    return `${minutes}m`;
  }
  return `${safeSeconds}s`;
}

function formatLatency(p50LatencyMs) {
  const val = Number(p50LatencyMs);
  if (!Number.isFinite(val) || val < 0) return '0';
  return Number.isInteger(val) ? String(val) : val.toFixed(1);
}

export default function LiveInfraBadge({ onOpenInfraCaseStudy, compact = false }) {
  const { lang, t } = useLanguage();
  const [probeState, setProbeState] = useState({
    status: 'loading',
    data: null,
  });

  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      controller.abort();
    }, PROBE_TIMEOUT_MS);

    async function fetchStatus() {
      try {
        const response = await fetch(getApiUrl('/api/status'), {
          method: 'GET',
          headers: { Accept: 'application/json' },
          signal: controller.signal,
          cache: 'no-store',
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const payload = await response.json();
        if (
          !payload ||
          typeof payload !== 'object' ||
          payload.status !== 'operational' ||
          typeof payload.uptimeSeconds !== 'number'
        ) {
          throw new Error('Invalid status payload');
        }

        if (isMounted) {
          setProbeState({ status: 'online', data: payload });
        }
      } catch {
        if (isMounted) {
          setProbeState({ status: 'fallback', data: null });
        }
      } finally {
        clearTimeout(timeoutId);
      }
    }

    fetchStatus();

    return () => {
      isMounted = false;
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, []);

  const isOnline = probeState.status === 'online' && probeState.data;
  const isLoading = probeState.status === 'loading';

  const regionLabel = t('liveStatus.region');
  const operationalLabel = t('liveStatus.operational');
  const latencyText = isOnline ? `${formatLatency(probeState.data.p50LatencyMs)}ms` : '';
  const uptimeText = isOnline ? formatUptime(probeState.data.uptimeSeconds, lang) : '';

  let labelText = t('liveStatus.fallback');
  if (isLoading) {
    labelText = compact ? `${regionLabel} · …` : t('liveStatus.checking');
  } else if (isOnline) {
    labelText = compact
      ? `${regionLabel} · ${operationalLabel} · ${latencyText}`
      : `${regionLabel} · ${operationalLabel} · ${latencyText} · ${t('liveStatus.uptime')} ${uptimeText}`;
  }

  const tooltip = isOnline
    ? `${t('liveStatus.tooltip')} (${t('liveStatus.latency')}: ${latencyText}, ${t('liveStatus.uptime')}: ${uptimeText})`
    : `${t('liveStatus.fallback')} — ${t('liveStatus.tooltip')}`;

  const dotClassName = isOnline
    ? `${styles.dot} ${styles.dotOnline}`
    : isLoading
      ? `${styles.dot} ${styles.dotLoading}`
      : `${styles.dot} ${styles.dotFallback}`;

  return (
    <a
      href={INFRA_REPO_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={`${styles.badge} ${compact ? styles.compact : ''} ${isOnline ? styles.online : ''}`}
      onClick={() => onOpenInfraCaseStudy?.()}
      title={tooltip}
      aria-label={`${labelText} — ${t('liveStatus.tooltip')}`}
      data-live-status={probeState.status}
    >
      <span className={dotClassName} aria-hidden="true" />
      <span className={styles.text}>{labelText}</span>
      {!compact && (
        <span className={styles.arrow} aria-hidden="true">
          ↗
        </span>
      )}
    </a>
  );
}
