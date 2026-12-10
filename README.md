# Mouhamet Barry — Portfolio Ingénierie Réseaux & Télécommunications

[![Live Production](https://img.shields.io/badge/Live-mbarry.is--a.dev-00F5D4?style=flat-square&logo=amazonaws&logoColor=080E1B)](https://mbarry.is-a.dev)
[![GitHub Pages](https://img.shields.io/badge/Mirror-GitHub%20Pages-0F172A?style=flat-square&logo=github)](https://emb0811.github.io/my_portfolio/)
[![Formation UCAD](https://img.shields.io/badge/UCAD-Master%201%20R%C3%A9seaux%20%26%20T%C3%A9l%C3%A9coms%20%7C%20Licence%20Info-0284C7?style=flat-square)](https://mbarry.is-a.dev/#curriculum)
[![Node](https://img.shields.io/badge/Node.js-20%2B-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org)

Portfolio d'ingénierie de **Mouhamet Barry** — étudiant en **Master 1 en Réseaux et Télécommunications** (Option Réseaux, Systèmes et Services) et titulaire d'une **Licence en Informatique** à la **Faculté des Sciences et Techniques de l'Université Cheikh Anta Diop de Dakar (FST – UCAD)**, centré à 100 % sur les **Architectures Réseaux & Télécoms**, les **Services Réseaux, Systèmes & Virtualisation** et la **Sécurité Réseau, Supervision NOC & Automatisation NetOps**.

Le site est auto-hébergé en production sur **AWS EC2** (Terraform, Ansible, Docker/GHCR, Watchtower CD, Caddy 2 TLS, Prometheus, Loki/Promtail) avec un miroir statique sur **GitHub Pages** et un endpoint de télémétrie live zéro-PII (`/api/status`).

---

## Architecture de Déploiement & Télémétrie

```mermaid
flowchart LR
    Dev["Git Push (main)"] --> CI["GitHub Actions\nESLint · node --test · Build"]
    CI --> GHCR["GHCR\nghcr.io/emb0811/my_portfolio"]
    CI --> GHP["GitHub Pages Mirror\nbase: /my_portfolio/"]
    GHCR --> WT["Watchtower CD\nMise à jour sur AWS EC2"]
    TF["Terraform (infra/*.tf)\nVPC · Security Groups · EC2"] --> EC2["AWS EC2 Ubuntu 24.04\nProvisioning Ansible"]
    WT --> EC2
    EC2 --> Caddy["Caddy 2 Reverse Proxy\nHTTPS Auto TLS (mbarry.is-a.dev)"]
    Caddy --> App["Node.js + Express 5 + React 19\n/api/status · /api/contact · #monitoring"]
    EC2 --> Obs["Prometheus + Node Exporter\nLoki + Promtail"]
    App --> Discord["Alertes Discord Webhook"]
```

---

## Architecture du Contenu (Réseaux & Télécommunications)

- **Parcours Universitaire (FST – Université Cheikh Anta Diop de Dakar / UCAD)** :
  - **Master 1 en Réseaux et Télécommunications** — Option Réseaux, Systèmes et Services (`2025 – Présent`)
  - **Licence en Informatique** — Systèmes Linux (LPIC-1), Réseaux & Routage Cisco, Architectures distribuées & SQL (`2022 – 2025`)
- **3 Domaines d'Expertise Cœur** :
  1. **Architectures Réseaux Fixes, Mobiles & Télécoms** — Cisco 802.1Q, routage IP, pfSense/OpenVPN, SDN Open vSwitch & systèmes télécoms.
  2. **Services Réseaux, Systèmes & Virtualisation** — BIND9 DNS hiérarchique, ISC-DHCP, OpenLDAP, FreeRADIUS, Linux/Windows, Proxmox VE & Cloud VPC.
  3. **Sécurité Réseau, Supervision NOC & Automatisation NetOps** — Suricata IDS, Wazuh SIEM/RSyslog, Prometheus, Grafana, VictoriaMetrics, Loki & SOAR Python.
- **6 Études de Cas Cœur Réseaux & Télécoms (`#projects`)** :
  - Grille équilibrée filtrable selon **4 vues métiers** (*Tous*, *Architectures Réseaux & Télécoms*, *Services Réseaux & Systèmes*, *Sécurité Réseau, NOC & NetOps*).
  - Chaque étude de cas dispose de son **schéma d'architecture SVG interactif** dans `ProjectDrawer`, de preuves visuelles WebP + lightbox clavier, de liens vers les rapports techniques et de **deep-links partageables** (`#project=<id>`).
- **9 Blocs de Compétences par la Preuve (`#skills`)** :
  - 3 blocs par domaine (grille 3×3), reliés aux projets correspondants et au parcours universitaire, sans jauges de pourcentage arbitraires.
- **Bilingue FR / EN & CV PDF 1 Page A4 Synchronisé** :
  - Bascule instantanée FR/EN avec parité récursive vérifiée par tests automatisés et téléchargement direct du CV PDF correspondant (`cv-mouhamed-barry-fr.pdf` / `cv-mouhamed-barry-en.pdf`).
- **Télémétrie Live Zéro-PII (`GET /api/status`) & Palette de Commandes (`Ctrl+K` / `⌘K`)** :
  - Badge temps réel (`AWS EC2 · Operational · p50 ms · Uptime`) garanti sans PII (IP, session, secret) + console privée `#monitoring` protégée par HMAC.
  - Mini-terminal recruteur (`whoami`, `expertise`, `ls projects`, `ping aws`, `cv`, `lang fr|en`, `contact`, `help`).
- **SEO, Open Graph & Accessibilité** :
  - Carte Open Graph `1200×630` (`public/og-card.png`), données structurées JSON-LD (`Person` + `EducationalOccupationalCredential`), navigation clavier complète, focus traps et respect de `prefers-reduced-motion`.

---

## Stack Technique

| Couche | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, CSS Modules, schémas SVG interactifs natifs |
| **Backend & API** | Node.js 20+, Express 5 (`server.js`), télémétrie zéro-PII (`apm.js`), Nodemailer (`/api/contact`) |
| **IaC & Provisioning** | Terraform (`infra/*.tf`), Ansible (`infra/ansible/*.yml`) |
| **Conteneurs & CD** | Docker multi-stage Alpine (`Dockerfile`), GHCR, Watchtower, Caddy 2 TLS |
| **Observabilité** | Prometheus, Node Exporter, Loki, Promtail (`infra/monitoring/`), Discord Webhooks |
| **Qualité & CI/CD** | GitHub Actions (gates `npm run lint` + `npm test`), ESLint 10, suite native `node --test` |

---

## Démarrage Rapide & Scripts

Prérequis : **Node.js 20+** et **npm**.

```bash
# Installer les dépendances
npm ci

# Lancer le serveur de développement (frontend Vite + API /api/status & /api/contact)
npm run dev
```

### Scripts disponibles (`package.json`)

| Commande | Rôle |
| :--- | :--- |
| `npm run dev` | Serveur Vite local avec middleware API (`/api/status`, `/api/contact`, `/api/monitor/*`) |
| `npm run lint` | Vérification statique ESLint (`eslint .`) |
| `npm test` | Suite automatisée `node --test tests/*.test.mjs` (intégrité 3 axes / 6 projets / 9 blocs, anti-jargon labo, parité FR/EN, sécurité & zéro-PII) |
| `npm run build` | Build statique **GitHub Pages** (`base: '/my_portfolio/'`) |
| `npm run build -- --mode docker` | Build production **AWS EC2 / Docker** (`base: '/'`) |
| `npm run build:cv` | Génère et vérifie les CVs PDF 1 page A4 FR + EN (`public/cv-mouhamed-barry-{fr,en}.pdf` + alias rétrocompatible) |
| `npm run build:og` | Génère et vérifie la carte Open Graph `1200×630` (`public/og-card.png`) |
| `npm start` | Démarre le serveur Express de production (`node server.js`) servant `dist/` + APIs |

---

## Double Déploiement (Dual-Deploy)

1. **Production AWS EC2 / Docker (`https://mbarry.is-a.dev`)** — [`.github/workflows/docker-publish.yml`](.github/workflows/docker-publish.yml)
   - Gates CI (`npm run lint` + `npm test`) → build Docker multi-stage (`npm run build -- --mode docker`, `base: '/'`) → publication GHCR → mise à jour continue sur AWS EC2 derrière Caddy 2 HTTPS.
2. **Miroir Statique GitHub Pages (`https://emb0811.github.io/my_portfolio/`)** — [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)
   - Gates CI (`npm run lint` + `npm test`) → `npm run build` (`base: '/my_portfolio/'`) → publication automatique GitHub Pages avec bascule silencieuse du badge live si l'API n'est pas joignable.

---

## Variables d'Environnement (Serveur Production / Docker)

À injecter dans l'environnement du conteneur (ou `.env` local — **jamais commité**) :

| Variable | Obligatoire | Description |
| :--- | :---: | :--- |
| `GMAIL_APP_PASSWORD` | Pour `/api/contact` | Mot de passe d'application Gmail SMTP utilisé par Nodemailer |
| `ADMIN_PASSWORD` | Pour `#monitoring` | Mot de passe administrateur protégeant l'authentification HMAC de `#monitoring` |
| `DISCORD_WEBHOOK_URL` | Optionnel | Webhook Discord pour les notifications de contact, téléchargements de CV et alertes |
| `PORT` | Optionnel (`80` Docker / `3000` local) | Port d'écoute du serveur Express `server.js` |
| `DEPLOY_REGION` | Optionnel (`aws-ec2`) | Libellé public de région retourné par `GET /api/status` |

---

## Structure du Dépôt

```text
├── .github/workflows/       # Pipelines CI/CD (GitHub Pages & Docker GHCR avec gates lint + test)
├── infra/                   # IaC Terraform (AWS), playbooks Ansible, Caddyfile, Prometheus/Loki
├── public/                  # Assets statiques (CV HTML/PDF FR+EN, og-card.png, favicon.svg, proofs/*.webp)
├── scripts/                 # Générateurs reproductibles (generate-cv-pdf.js, generate-og-card.js)
├── src/
│   ├── components/          # Navbar, Hero, About, Curriculum, Projects (+6 SVG), Skills, Contact, Footer, CommandPalette, LiveInfraBadge, Monitoring
│   ├── data/                # Parcours UCAD (Master 1 & Licence) + 3 Domaines, 6 Projets Réseaux & Télécoms, 9 Blocs de Compétences par la preuve
│   ├── i18n/                # Contexte & dictionnaire complet FR/EN
│   └── utils/               # Télémétrie et résolution API dual-deploy
├── tests/                   # Suite native node --test (portfolio.test.mjs)
├── apm.js                   # Collecteur APM & endpoint public zéro-PII getPublicStatus()
├── server.js                # Serveur Express 5 (fichiers statiques, /api/status, /api/contact, /api/monitor/*)
└── Dockerfile               # Build multi-stage Node 20 Alpine
```

---

## Contact

- **Site en production** : [https://mbarry.is-a.dev](https://mbarry.is-a.dev)
- **GitHub** : [github.com/eMb0811](https://github.com/eMb0811)
- **LinkedIn** : [linkedin.com/in/mouhamed-barry-043375259](https://www.linkedin.com/in/mouhamed-barry-043375259)
- **Email** : `elhadjibarry2001@gmail.com`
