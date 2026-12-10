import { execFileSync } from 'child_process';
import path from 'path';
import fs from 'fs';
import { fileURLToPath, pathToFileURL } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const publicDir = path.join(rootDir, 'public');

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

function countPdfPages(pdfFilePath) {
  const raw = fs.readFileSync(pdfFilePath, 'latin1');

  // Prefer the authoritative /Pages tree /Count entry written by Chromium/Skia
  const pagesTreeMatch = raw.match(/\/Type\s*\/Pages\b[\s\S]{0,200}?\/Count\s+(\d+)/);
  if (pagesTreeMatch) {
    return Number(pagesTreeMatch[1]);
  }

  // Fallback: count individual /Type /Page objects (excluding /Type /Pages)
  const pageMatches = raw.match(/\/Type\s*\/Page\b(?!s)/g);
  return pageMatches ? pageMatches.length : 0;
}

function renderCvPdf(browserPath, htmlPath, pdfPath, label) {
  if (!fs.existsSync(htmlPath)) {
    throw new Error(`Fichier source introuvable pour ${label}: ${htmlPath}`);
  }

  const fileUrl = pathToFileURL(htmlPath).href;
  console.log(`[CV:${label}] Génération du PDF depuis ${path.relative(rootDir, htmlPath)} -> ${path.relative(rootDir, pdfPath)}...`);

  execFileSync(
    browserPath,
    [
      '--headless=new',
      '--no-sandbox',
      '--disable-gpu',
      '--run-all-compositor-stages-before-draw',
      '--no-pdf-header-footer',
      `--print-to-pdf=${pdfPath}`,
      fileUrl,
    ],
    { stdio: 'inherit' }
  );

  if (!fs.existsSync(pdfPath)) {
    throw new Error(`[CV:${label}] Le fichier PDF n'a pas été créé: ${pdfPath}`);
  }

  const pageCount = countPdfPages(pdfPath);
  const sizeKb = (fs.statSync(pdfPath).size / 1024).toFixed(1);
  console.log(`[CV:${label}] Pages détectées: ${pageCount} | Taille: ${sizeKb} Ko`);

  if (pageCount !== 1) {
    throw new Error(
      `[CV:${label}] Échec de vérification A4: attendu exactement 1 page, obtenu ${pageCount} page(s) (${pdfPath}).`
    );
  }
}

const browserPath = resolveBrowserPath();
const frHtmlPath = path.join(publicDir, 'cv.html');
const enHtmlPath = path.join(publicDir, 'cv-en.html');
const frPdfPath = path.join(publicDir, 'cv-mouhamed-barry-fr.pdf');
const legacyFrPdfPath = path.join(publicDir, 'cv-mouhamed-barry.pdf');
const enPdfPath = path.join(publicDir, 'cv-mouhamed-barry-en.pdf');

try {
  renderCvPdf(browserPath, frHtmlPath, frPdfPath, 'FR');
  fs.copyFileSync(frPdfPath, legacyFrPdfPath);
  console.log(`[CV:FR] Copie rétrocompatible mise à jour: ${path.relative(rootDir, legacyFrPdfPath)}`);

  renderCvPdf(browserPath, enHtmlPath, enPdfPath, 'EN');
  console.log('✅ CVs bilingues FR + EN générés et validés (1 page A4 exacte chacun) !');
} catch (error) {
  console.error('❌ Erreur lors de la génération des CVs PDF :', error.message);
  process.exit(1);
}
