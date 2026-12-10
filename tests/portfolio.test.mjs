import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  projects,
  roleLenses,
  featuredProjects,
  githubProjectsCount,
  labProjectsCount,
  totalProjectsCount,
  getProjectById,
  getRoleLensById,
  getProjectsByRoleLens,
} from '../src/data/projects.js';
import { curriculumThemes, getThemeById, academicTrack } from '../src/data/curriculum.js';
import { skills, skillCategories, getSkillsByCategory } from '../src/data/skills.js';
import { translations } from '../src/i18n/translations.js';
import { getPublicStatus } from '../apm.js';
import { escapeHtml, sanitizeHeaderValue } from '../server.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const EXPECTED_AXIS_IDS = [
  'architectures-reseaux-telecoms',
  'services-systemes-virtualisation',
  'securite-noc-netops',
];

const VALID_DIAGRAM_IDS = new Set([
  'cisco-multi-vlan',
  'noc-soc-360',
  'proxmox-soar',
  'bind9-hierarchy',
  'ispconfig-services',
  'wazuh-rsyslog',
]);

const VALID_SKILL_TIERS = new Set(['advanced', 'operational', 'foundation']);

const FORBIDDEN_JARGON = [
  { label: 'MRT1', regex: /\bMRT\s*1\b/i },
  { label: 'MRT 11x / MRT 12x', regex: /\bMRT\s*1[12]\d?\b/i },
  { label: '60 ECTS / ECTS', regex: /\b(?:60\s+)?ECTS\b/i },
  { label: '1200h / 1 200h', regex: /\b1\s?200\s*h\b/i },
  { label: 'S1 & S2 / S1/S2', regex: /\bS1\s*(?:&|\/|et|and)\s*S2\b/i },
  { label: 'Cursus MRT1', regex: /\bCursus\s+MRT1\b/i },
  { label: '3 axes MRT1', regex: /\b3\s+axes?\s+MRT1\b/i },
  { label: 'UE / UEs', regex: /\bUEs?\b/ },
  { label: '19 LXC / 19 conteneurs', regex: /\b19\s*[- ]?\s*(?:LXC|conteneurs?)\b/i },
  { label: '22 VMs / 22 VMs/LXC', regex: /\b22\s*VMs?(?:\/LXC)?\b/i },
  { label: '42 Ko / 42 KB', regex: /\b42\s*(?:Ko|KB)\b/i },
  { label: 'VM 313 / VM 314', regex: /\bVM\s*31[34]\b/i },
  { label: 'TP3 / TP4 / TP5', regex: /\bTP[345]\b/i },
  { label: '1,5 Go RAM / 1.5 GB RAM', regex: /\b1[.,]5\s*(?:Go|GB)\s*RAM\b/i },
];

const GITHUB_URL_PATTERN = /https?:\/\/(?:www\.)?github\.com\/[^\s"'<>)]+/gi;

function stripVerifiedGithubUrls(text) {
  return text.replace(GITHUB_URL_PATTERN, '');
}

function collectCopyStrings(node, pathLabel = 'root', out = []) {
  if (typeof node === 'string') {
    out.push({ path: pathLabel, value: node });
    return out;
  }
  if (Array.isArray(node)) {
    for (let i = 0; i < node.length; i += 1) {
      collectCopyStrings(node[i], `${pathLabel}[${i}]`, out);
    }
    return out;
  }
  if (node && typeof node === 'object') {
    for (const [key, value] of Object.entries(node)) {
      if (key.endsWith('Url') || key === 'src') {
        continue;
      }
      collectCopyStrings(value, `${pathLabel}.${key}`, out);
    }
  }
  return out;
}

function assertBilingualString(obj, label) {
  assert.ok(obj && typeof obj === 'object', `${label} must be a bilingual object`);
  assert.equal(typeof obj.fr, 'string', `${label}.fr must be a string`);
  assert.equal(typeof obj.en, 'string', `${label}.en must be a string`);
  assert.ok(obj.fr.trim().length > 0, `${label}.fr must be non-empty`);
  assert.ok(obj.en.trim().length > 0, `${label}.en must be non-empty`);
}

function assertBilingualStringArray(obj, label) {
  assert.ok(obj && typeof obj === 'object', `${label} must be a bilingual object`);
  assert.ok(Array.isArray(obj.fr) && obj.fr.length > 0, `${label}.fr must be a non-empty array`);
  assert.ok(Array.isArray(obj.en) && obj.en.length > 0, `${label}.en must be a non-empty array`);
  assert.equal(obj.fr.length, obj.en.length, `${label} FR/EN arrays must have identical length`);
  for (let i = 0; i < obj.fr.length; i += 1) {
    assert.equal(typeof obj.fr[i], 'string', `${label}.fr[${i}] must be a string`);
    assert.equal(typeof obj.en[i], 'string', `${label}.en[${i}] must be a string`);
    assert.ok(obj.fr[i].trim().length > 0, `${label}.fr[${i}] must be non-empty`);
    assert.ok(obj.en[i].trim().length > 0, `${label}.en[${i}] must be non-empty`);
  }
}

function compareTranslationNodes(frNode, enNode, nodePath = 'root') {
  if (typeof frNode === 'string') {
    assert.equal(typeof enNode, 'string', `Expected string at ${nodePath} in en`);
    assert.ok(frNode.trim().length > 0, `Empty FR translation at ${nodePath}`);
    assert.ok(enNode.trim().length > 0, `Empty EN translation at ${nodePath}`);
    return;
  }

  if (typeof frNode === 'boolean' || typeof frNode === 'number') {
    assert.equal(typeof enNode, typeof frNode, `Type mismatch at ${nodePath}`);
    return;
  }

  if (Array.isArray(frNode)) {
    assert.ok(Array.isArray(enNode), `Expected array at ${nodePath} in en`);
    assert.equal(frNode.length, enNode.length, `Array length mismatch at ${nodePath}`);
    for (let i = 0; i < frNode.length; i += 1) {
      compareTranslationNodes(frNode[i], enNode[i], `${nodePath}[${i}]`);
    }
    return;
  }

  assert.ok(
    frNode && typeof frNode === 'object' && enNode && typeof enNode === 'object',
    `Expected objects at ${nodePath}`
  );

  const frKeys = Object.keys(frNode).sort();
  const enKeys = Object.keys(enNode).sort();
  assert.deepEqual(frKeys, enKeys, `Key parity mismatch at ${nodePath}`);

  for (const key of frKeys) {
    compareTranslationNodes(frNode[key], enNode[key], `${nodePath}.${key}`);
  }
}

test('Data Integrity (v4): 6 core Network & Telecom projects, 4 role lenses, and 6 distinct SVG diagrams', () => {
  assert.equal(projects.length, 6, 'Project catalog must contain strictly 6 Network & Telecom projects');
  assert.equal(totalProjectsCount, 6, 'totalProjectsCount must equal 6');
  assert.equal(githubProjectsCount, 5, 'githubProjectsCount must equal 5');
  assert.equal(labProjectsCount, 1, 'labProjectsCount must equal 1');
  assert.equal(featuredProjects.length, 6, 'All 6 core projects must be featured');
  assert.equal(roleLenses.length, 4, 'Exactly 4 role lenses must exist (all + 3 core domains)');
  assert.deepEqual(
    roleLenses.map((l) => l.id),
    ['all', ...EXPECTED_AXIS_IDS],
    'Role lenses must match all + 3 core domains'
  );
  assert.equal(
    getProjectsByRoleLens('all').length,
    6,
    'getProjectsByRoleLens("all") must return all 6 projects'
  );

  for (const axisId of EXPECTED_AXIS_IDS) {
    assert.ok(getRoleLensById(axisId).id === axisId, `Missing role lens ${axisId}`);
    assert.ok(
      getProjectsByRoleLens(axisId).length > 0,
      `Role lens ${axisId} must match at least 1 project`
    );
  }

  assert.deepEqual(
    featuredProjects.map((p) => p.featuredRank),
    [1, 2, 3, 4, 5, 6],
    'Featured projects must be ranked strictly 1..6'
  );

  const seenDiagramIds = new Set();
  for (const project of projects) {
    assert.equal(project.featured, true, `Project ${project.id} must be featured`);
    assert.equal(
      project.track,
      'networks-telecoms',
      `Project ${project.id} must use track "networks-telecoms"`
    );
    assert.equal('mrtUnits' in project, false, `Project ${project.id} must not contain legacy mrtUnits`);
    assert.ok(
      VALID_DIAGRAM_IDS.has(project.diagramId),
      `Project ${project.id} has invalid diagramId: ${project.diagramId}`
    );
    seenDiagramIds.add(project.diagramId);
  }
  assert.equal(seenDiagramIds.size, 6, 'All 6 projects must use distinct valid diagramIds');
});

test('Data Integrity (v4): academicTrack (2 UCAD degrees), 3 core domains, 9 proof-backed skill blocks (3/domain, 0%), and valid cross-references', () => {
  assert.ok(academicTrack && Array.isArray(academicTrack.degrees), 'academicTrack.degrees must be an array');
  assert.deepEqual(
    academicTrack.degrees.map((d) => d.id),
    ['master1-reseaux-telecoms', 'licence-informatique'],
    'academicTrack must list both Master 1 and Licence at UCAD'
  );

  assert.equal(curriculumThemes.length, 3, 'Curriculum must expose strictly 3 core domains');
  assert.deepEqual(
    curriculumThemes.map((t) => t.id),
    EXPECTED_AXIS_IDS,
    'Core domain IDs must match the 3 Networks & Telecoms domains'
  );

  for (const theme of curriculumThemes) {
    assert.equal(theme.tier, 'core', `Domain ${theme.id} must have tier "core"`);
    assert.equal('mrtUnits' in theme, false, `Domain ${theme.id} must not contain legacy mrtUnits`);
    assert.ok(
      Array.isArray(theme.projectIds) && theme.projectIds.length > 0,
      `Domain ${theme.id} must link at least one project`
    );
    for (const projectId of theme.projectIds) {
      assert.ok(
        getProjectById(projectId),
        `Domain ${theme.id} references unknown projectId "${projectId}"`
      );
    }
  }

  assert.equal(skillCategories.length, 4, 'skillCategories must contain all + 3 core domains');
  assert.equal(skills.length, 9, 'skills.js must expose strictly 9 proof-backed skill blocks');
  assert.equal(getSkillsByCategory('all').length, 9, 'getSkillsByCategory("all") must return 9');

  for (const axisId of EXPECTED_AXIS_IDS) {
    assert.equal(
      getSkillsByCategory(axisId).length,
      3,
      `Domain ${axisId} must have strictly 3 skill blocks`
    );
  }

  for (const skill of skills) {
    assert.equal('niveau' in skill, false, `Skill ${skill.id} must not contain legacy "niveau" field`);
    assert.equal('percentage' in skill, false, `Skill ${skill.id} must not contain "percentage" field`);
    assert.equal('percent' in skill, false, `Skill ${skill.id} must not contain "percent" field`);
    assert.equal('mrtUnits' in skill, false, `Skill ${skill.id} must not contain legacy "mrtUnits" field`);
    assert.ok(
      VALID_SKILL_TIERS.has(skill.tier),
      `Skill ${skill.id} has invalid tier "${skill.tier}"`
    );
    assert.ok(
      EXPECTED_AXIS_IDS.includes(skill.categoryId),
      `Skill ${skill.id} has invalid categoryId "${skill.categoryId}"`
    );
    assert.ok(
      Array.isArray(skill.projectIds) && skill.projectIds.length > 0,
      `Skill ${skill.id} must reference at least one proof project`
    );
    for (const projectId of skill.projectIds) {
      assert.ok(
        getProjectById(projectId),
        `Skill ${skill.id} references unknown projectId "${projectId}"`
      );
    }
    assert.ok(
      Array.isArray(skill.themeIds) && skill.themeIds.length > 0,
      `Skill ${skill.id} must reference at least one core domain`
    );
    for (const themeId of skill.themeIds) {
      assert.ok(
        getThemeById(themeId),
        `Skill ${skill.id} references unknown themeId "${themeId}"`
      );
    }
    const serializedSkill = JSON.stringify(skill);
    assert.equal(
      /\b\d{1,3}\s*%/.test(serializedSkill),
      false,
      `Skill ${skill.id} must not contain arbitrary percentage gauges`
    );
  }

  for (const project of projects) {
    assert.ok(
      EXPECTED_AXIS_IDS.includes(project.primaryRoleLens),
      `Project ${project.id} has invalid primaryRoleLens "${project.primaryRoleLens}"`
    );
    for (const lensId of project.roleLenses || []) {
      assert.ok(
        EXPECTED_AXIS_IDS.includes(lensId),
        `Project ${project.id} references unknown roleLens "${lensId}"`
      );
    }
    for (const themeId of project.themeIds || []) {
      assert.ok(
        getThemeById(themeId),
        `Project ${project.id} references unknown themeId "${themeId}"`
      );
    }
  }
});

test('Regression Guard: zero forbidden academic/lab jargon across data modules, translations, SEO, CVs, OG card, and README', () => {
  const dataEntries = [
    ...collectCopyStrings(projects, 'projects'),
    ...collectCopyStrings(roleLenses, 'roleLenses'),
    ...collectCopyStrings(curriculumThemes, 'curriculumThemes'),
    ...collectCopyStrings(academicTrack, 'academicTrack'),
    ...collectCopyStrings(skills, 'skills'),
    ...collectCopyStrings(skillCategories, 'skillCategories'),
    ...collectCopyStrings(translations, 'translations'),
  ];

  for (const entry of dataEntries) {
    const cleanedValue = stripVerifiedGithubUrls(entry.value);
    for (const rule of FORBIDDEN_JARGON) {
      assert.equal(
        rule.regex.test(cleanedValue),
        false,
        `Forbidden jargon (${rule.label}) detected at ${entry.path}: "${entry.value}"`
      );
    }
  }

  const staticCopyFiles = [
    'index.html',
    'public/cv.html',
    'public/cv-en.html',
    'scripts/generate-og-card.js',
    'README.md',
  ];

  for (const relPath of staticCopyFiles) {
    const rawContent = fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf8');
    const content = stripVerifiedGithubUrls(rawContent);
    for (const rule of FORBIDDEN_JARGON) {
      assert.equal(
        rule.regex.test(content),
        false,
        `Forbidden jargon (${rule.label}) detected in ${relPath}`
      );
    }
  }
});

test('Degree Valorization Guard: BOTH Master 1 and Licence at UCAD / Cheikh Anta Diop appear in translations, SEO, and CVs', () => {
  const translationsFrText = JSON.stringify(translations.fr);
  const translationsEnText = JSON.stringify(translations.en);
  const translationsAllText = `${translationsFrText}\n${translationsEnText}`;

  assert.match(translationsAllText, /Master\s+1/i, 'translations.js must mention Master 1');
  assert.match(translationsAllText, /Licence/i, 'translations.js must mention Licence');
  assert.match(
    translationsAllText,
    /Cheikh Anta Diop|UCAD/i,
    'translations.js must mention Cheikh Anta Diop or UCAD'
  );
  assert.match(translationsFrText, /Master\s+1/i, 'translations.fr must mention Master 1');
  assert.match(translationsFrText, /Licence/i, 'translations.fr must mention Licence');
  assert.match(translationsFrText, /Cheikh Anta Diop/i, 'translations.fr must mention Cheikh Anta Diop');
  assert.match(translationsEnText, /Master\s+1/i, 'translations.en must mention Master 1');
  assert.match(
    translationsEnText,
    /Bachelor|B\.Sc\.|Licence/i,
    'translations.en must mention Bachelor / B.Sc. / Licence'
  );
  assert.match(translationsEnText, /Cheikh Anta Diop/i, 'translations.en must mention Cheikh Anta Diop');

  for (const relPath of ['index.html', 'public/cv.html', 'public/cv-en.html']) {
    const content = fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf8');
    assert.match(content, /Master\s+1/i, `${relPath} must mention Master 1`);
    assert.match(content, /Licence/i, `${relPath} must mention Licence`);
    assert.match(
      content,
      /Cheikh Anta Diop|UCAD/i,
      `${relPath} must mention Cheikh Anta Diop or UCAD`
    );
  }
});

test('Bilingual FR/EN Parity: translations.js recursive key and non-empty check', () => {
  assert.ok(translations.fr && translations.en, 'Both fr and en dictionaries must exist');
  compareTranslationNodes(translations.fr, translations.en, 'translations');
});

test('Bilingual FR/EN Parity: academicTrack, all projects, core domains, role lenses, and skills', () => {
  assertBilingualString(academicTrack.institution, 'academicTrack.institution');
  assertBilingualString(academicTrack.shortInstitution, 'academicTrack.shortInstitution');
  for (const degree of academicTrack.degrees) {
    assertBilingualString(degree.title, `academicTrack.degree.${degree.id}.title`);
    assertBilingualString(degree.period, `academicTrack.degree.${degree.id}.period`);
    assertBilingualString(degree.institution, `academicTrack.degree.${degree.id}.institution`);
    assertBilingualString(degree.focus, `academicTrack.degree.${degree.id}.focus`);
  }

  for (const lens of roleLenses) {
    assertBilingualString(lens.label, `roleLens.${lens.id}.label`);
    assertBilingualString(lens.shortLabel, `roleLens.${lens.id}.shortLabel`);
    assertBilingualString(lens.summary, `roleLens.${lens.id}.summary`);
  }

  for (const project of projects) {
    assertBilingualString(project.titre, `project.${project.id}.titre`);
    assertBilingualString(project.description, `project.${project.id}.description`);
    assertBilingualString(project.problem, `project.${project.id}.problem`);
    assertBilingualStringArray(project.architectureFlow, `project.${project.id}.architectureFlow`);
    assertBilingualStringArray(project.impactMetrics, `project.${project.id}.impactMetrics`);
    assertBilingualStringArray(project.highlights, `project.${project.id}.highlights`);
    for (const shot of project.screenshots || []) {
      assertBilingualString(shot.caption, `project.${project.id}.screenshot.caption`);
      assertBilingualString(shot.alt, `project.${project.id}.screenshot.alt`);
    }
  }

  for (const theme of curriculumThemes) {
    assertBilingualString(theme.title, `theme.${theme.id}.title`);
    assertBilingualString(theme.shortTitle, `theme.${theme.id}.shortTitle`);
    assertBilingualString(theme.recruiterScope, `theme.${theme.id}.recruiterScope`);
    assertBilingualString(theme.summary, `theme.${theme.id}.summary`);
    assertBilingualStringArray(theme.competencies, `theme.${theme.id}.competencies`);
    assertBilingualString(theme.proofNote, `theme.${theme.id}.proofNote`);
  }

  for (const cat of skillCategories) {
    assertBilingualString(cat.label, `skillCategory.${cat.id}.label`);
  }

  for (const skill of skills) {
    assertBilingualString(skill.nom, `skill.${skill.id}.nom`);
    assertBilingualString(skill.evidenceSummary, `skill.${skill.id}.evidenceSummary`);
  }
});

test('Backend Security: escapeHtml and sanitizeHeaderValue neutralize XSS and CRLF injection', () => {
  const escaped = escapeHtml('<script>"\'&</script>');
  assert.equal(escaped, '&lt;script&gt;&quot;&#39;&amp;&lt;/script&gt;');
  assert.equal(escaped.includes('<'), false);
  assert.equal(escaped.includes('>'), false);
  assert.equal(escaped.includes('"'), false);
  assert.equal(escaped.includes("'"), false);

  const sanitized = sanitizeHeaderValue('a\r\nBcc:evil@attacker.test');
  assert.equal(sanitized.includes('\r'), false, 'Sanitized header must not contain CR');
  assert.equal(sanitized.includes('\n'), false, 'Sanitized header must not contain LF');
  assert.ok(sanitized.includes('a'), 'Sanitized header should retain safe text');
});

test('Backend Zero-PII Contract: getPublicStatus returns exact allowlist with zero sensitive keys', () => {
  const payload = getPublicStatus();
  const keys = Object.keys(payload).sort();
  const expectedKeys = [
    'p50LatencyMs',
    'region',
    'stack',
    'status',
    'timestamp',
    'uptimeSeconds',
  ];

  assert.deepEqual(keys, expectedKeys, 'getPublicStatus must expose strictly the 6 allowed keys');
  assert.equal(payload.status, 'operational');
  assert.equal(typeof payload.uptimeSeconds, 'number');
  assert.ok(payload.uptimeSeconds >= 0);
  assert.equal(typeof payload.p50LatencyMs, 'number');
  assert.ok(payload.p50LatencyMs >= 0);
  assert.equal(typeof payload.region, 'string');
  assert.ok(payload.region.length > 0);
  assert.ok(Array.isArray(payload.stack) && payload.stack.length > 0);
  assert.ok(!Number.isNaN(Date.parse(payload.timestamp)), 'timestamp must be valid ISO date');

  const forbiddenPattern = /ip|password|token|session|webhook|email|secret|visitor|useragent/i;
  for (const key of keys) {
    assert.equal(forbiddenPattern.test(key), false, `Forbidden sensitive key exposed: ${key}`);
  }
});
