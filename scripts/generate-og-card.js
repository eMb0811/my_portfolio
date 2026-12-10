import { execFileSync } from 'child_process';
import path from 'path';
import fs from 'fs';
import os from 'os';
import { fileURLToPath, pathToFileURL } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const outputPath = path.join(rootDir, 'public', 'og-card.png');

const TARGET_WIDTH = 1200;
const TARGET_HEIGHT = 630;

const chromeCandidates = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  'google-chrome',
  'chromium',
  'chromium-browser',
  'chrome',
].filter(Boolean);

function resolveBrowserPath() {
  const existing = chromeCandidates.find((p) => path.isAbsolute(p) && fs.existsSync(p));
  if (existing) return existing;
  return chromeCandidates.find((p) => !path.isAbsolute(p)) || 'chrome';
}

function readPngDimensions(pngPath) {
  const buf = fs.readFileSync(pngPath);
  const pngSig = '89504e470d0a1a0a';
  if (buf.length < 24 || buf.subarray(0, 8).toString('hex') !== pngSig) {
    throw new Error(`Fichier PNG invalide: ${pngPath}`);
  }
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

const ogCardHtml = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <title>OG Card — Mouhamet Barry | Réseaux &amp; Télécommunications</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link
    href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap"
    rel="stylesheet"
  />
  <style>
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    html, body {
      width: 1200px;
      height: 630px;
      overflow: hidden;
      background-color: #080E1B;
      color: #F8FAFC;
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
    }

    .canvas {
      position: relative;
      width: 1200px;
      height: 630px;
      padding: 46px 56px 42px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      background-color: #080E1B;
      background-image:
        radial-gradient(circle at 12% 14%, rgba(0, 245, 212, 0.16) 0%, transparent 46%),
        radial-gradient(circle at 88% 82%, rgba(37, 99, 235, 0.18) 0%, transparent 50%),
        linear-gradient(to right, rgba(32, 43, 66, 0.32) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(32, 43, 66, 0.32) 1px, transparent 1px);
      background-size: 100% 100%, 100% 100%, 40px 40px, 40px 40px;
    }

    .frame-border {
      position: absolute;
      inset: 18px;
      border: 1px solid rgba(0, 245, 212, 0.22);
      border-radius: 18px;
      pointer-events: none;
    }

    .top-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      position: relative;
      z-index: 2;
    }

    .brand-tag {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 8px 16px;
      border-radius: 999px;
      background: rgba(18, 24, 38, 0.9);
      border: 1px solid rgba(0, 245, 212, 0.35);
      font-family: 'JetBrains Mono', monospace;
      font-size: 14px;
      font-weight: 700;
      letter-spacing: 0.08em;
      color: #00F5D4;
    }

    .brand-mono-box {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 24px;
      height: 24px;
      border-radius: 6px;
      background: rgba(0, 245, 212, 0.14);
      border: 1px solid rgba(0, 245, 212, 0.5);
      font-size: 12px;
      color: #00F5D4;
    }

    .status-pill {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 8px 16px;
      border-radius: 999px;
      background: rgba(16, 185, 129, 0.1);
      border: 1px solid rgba(16, 185, 129, 0.38);
      font-family: 'JetBrains Mono', monospace;
      font-size: 13.5px;
      font-weight: 600;
      color: #A7F3D0;
    }

    .status-dot {
      width: 9px;
      height: 9px;
      border-radius: 50%;
      background: #10B981;
      box-shadow: 0 0 12px rgba(16, 185, 129, 0.95);
    }

    .hero-grid {
      display: grid;
      grid-template-columns: 1.48fr 0.88fr;
      gap: 36px;
      align-items: center;
      position: relative;
      z-index: 2;
    }

    .eyebrow {
      font-family: 'JetBrains Mono', monospace;
      font-size: 14px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      color: #94A3B8;
      margin-bottom: 12px;
    }

    .name {
      font-size: 62px;
      font-weight: 800;
      line-height: 1.04;
      letter-spacing: -0.03em;
      color: #F8FAFC;
      margin-bottom: 14px;
    }

    .role {
      font-size: 24px;
      font-weight: 700;
      line-height: 1.3;
      color: #00F5D4;
      margin-bottom: 16px;
    }

    .credential {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 10px 16px;
      border-radius: 10px;
      background: rgba(18, 24, 38, 0.85);
      border: 1px solid #202B42;
      font-size: 15.5px;
      font-weight: 600;
      color: #CBD5E1;
      margin-bottom: 22px;
    }

    .credential strong {
      color: #F8FAFC;
    }

    .pills {
      display: flex;
      flex-wrap: nowrap;
      gap: 8px;
    }

    .pill {
      padding: 7px 11px;
      border-radius: 999px;
      background: rgba(22, 31, 50, 0.92);
      border: 1px solid rgba(0, 245, 212, 0.3);
      font-family: 'JetBrains Mono', monospace;
      font-size: 12px;
      font-weight: 600;
      color: #E2E8F0;
      white-space: nowrap;
    }

    .telemetry-card {
      background: linear-gradient(160deg, rgba(18, 24, 38, 0.94), rgba(13, 19, 32, 0.96));
      border: 1px solid rgba(0, 245, 212, 0.28);
      border-radius: 16px;
      padding: 22px 24px;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.05);
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 12px;
      margin-bottom: 16px;
      border-bottom: 1px solid #202B42;
      font-family: 'JetBrains Mono', monospace;
      font-size: 12px;
      color: #94A3B8;
      letter-spacing: 0.06em;
      text-transform: uppercase;
    }

    .card-header span:last-child {
      color: #00F5D4;
      font-weight: 700;
    }

    .metric-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .metric-row {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      padding: 10px 12px;
      border-radius: 10px;
      background: rgba(8, 14, 27, 0.72);
      border: 1px solid rgba(32, 43, 66, 0.9);
    }

    .metric-label {
      font-size: 13.5px;
      font-weight: 600;
      color: #CBD5E1;
    }

    .metric-value {
      font-family: 'JetBrains Mono', monospace;
      font-size: 12.5px;
      font-weight: 700;
      color: #00F5D4;
    }

    .bottom-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-top: 18px;
      border-top: 1px solid rgba(32, 43, 66, 0.9);
      position: relative;
      z-index: 2;
    }

    .url-main {
      font-family: 'JetBrains Mono', monospace;
      font-size: 20px;
      font-weight: 700;
      color: #00F5D4;
      letter-spacing: 0.01em;
    }

    .url-meta {
      font-family: 'JetBrains Mono', monospace;
      font-size: 14px;
      color: #94A3B8;
    }
  </style>
</head>
<body>
  <div class="canvas">
    <div class="frame-border"></div>

    <div class="top-bar">
      <div class="brand-tag">
        <span class="brand-mono-box">MB</span>
        <span>PORTFOLIO // RÉSEAUX &amp; TÉLÉCOMS</span>
      </div>
      <div class="status-pill">
        <span class="status-dot"></span>
        <span>FST – UCAD · DAKAR</span>
      </div>
    </div>

    <div class="hero-grid">
      <div>
        <div class="eyebrow">Ingénierie Réseaux, Services &amp; Sécurité NOC</div>
        <h1 class="name">Mouhamet Barry</h1>
        <div class="role">Réseaux &amp; Télécommunications · Systèmes · NetOps</div>
        <div class="credential">
          <strong>Master 1 Réseaux &amp; Télécoms</strong>
          <span>· Licence Informatique (UCAD)</span>
        </div>
        <div class="pills">
          <span class="pill">Cisco 802.1Q</span>
          <span class="pill">SDN Open vSwitch</span>
          <span class="pill">pfSense</span>
          <span class="pill">BIND9 DNS</span>
          <span class="pill">Suricata NOC</span>
          <span class="pill">Proxmox VE</span>
        </div>
      </div>

      <div class="telemetry-card">
        <div class="card-header">
          <span>3 Domaines Clés</span>
          <span>6 Réalisations</span>
        </div>
        <div class="metric-list">
          <div class="metric-row">
            <span class="metric-label">Multi-VLAN Hybride</span>
            <span class="metric-value">Cisco · pfSense</span>
          </div>
          <div class="metric-row">
            <span class="metric-label">NOC/SOC 360° SDN</span>
            <span class="metric-value">OVS · Suricata</span>
          </div>
          <div class="metric-row">
            <span class="metric-label">Supervision &amp; SOAR</span>
            <span class="metric-value">Proxmox · NetOps</span>
          </div>
          <div class="metric-row">
            <span class="metric-label">DNS &amp; SIEM Réseau</span>
            <span class="metric-value">BIND9 · Wazuh</span>
          </div>
        </div>
      </div>
    </div>

    <div class="bottom-bar">
      <div class="url-main">mbarry.is-a.dev</div>
      <div class="url-meta">github.com/eMb0811 &bull; Dakar, Sénégal (Mobilité / Remote)</div>
    </div>
  </div>
</body>
</html>
`;

const browserPath = resolveBrowserPath();
const tmpHtmlPath = path.join(os.tmpdir(), `og-card-render-${Date.now()}.html`);

try {
  fs.writeFileSync(tmpHtmlPath, ogCardHtml, 'utf8');
  const fileUrl = pathToFileURL(tmpHtmlPath).href;

  console.log(`[OG] Génération de la carte Open Graph (${TARGET_WIDTH}x${TARGET_HEIGHT}) -> ${path.relative(rootDir, outputPath)}...`);

  execFileSync(
    browserPath,
    [
      '--headless=new',
      '--no-sandbox',
      '--disable-gpu',
      '--hide-scrollbars',
      '--force-device-scale-factor=1',
      '--run-all-compositor-stages-before-draw',
      `--window-size=${TARGET_WIDTH},${TARGET_HEIGHT}`,
      `--screenshot=${outputPath}`,
      fileUrl,
    ],
    { stdio: 'inherit' }
  );

  if (!fs.existsSync(outputPath)) {
    throw new Error(`Le fichier image n'a pas été créé: ${outputPath}`);
  }

  const { width, height } = readPngDimensions(outputPath);
  const sizeKb = (fs.statSync(outputPath).size / 1024).toFixed(1);
  console.log(`[OG] Dimensions détectées: ${width}x${height} | Taille: ${sizeKb} Ko`);

  if (width !== TARGET_WIDTH || height !== TARGET_HEIGHT) {
    throw new Error(
      `Dimensions OG inattendues: attendu ${TARGET_WIDTH}x${TARGET_HEIGHT}, obtenu ${width}x${height}`
    );
  }

  console.log('✅ Carte Open Graph générée et vérifiée (1200x630 PNG) !');
} catch (error) {
  console.error('❌ Erreur lors de la génération de la carte Open Graph :', error.message);
  process.exit(1);
} finally {
  if (fs.existsSync(tmpHtmlPath)) {
    fs.unlinkSync(tmpHtmlPath);
  }
}
