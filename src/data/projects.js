export const roleLenses = [
  {
    id: 'all',
    label: {
      fr: 'Tous · Réseaux & Télécoms',
      en: 'All · Networks & Telecoms',
    },
    shortLabel: {
      fr: 'Tous',
      en: 'All',
    },
    themeIds: [
      'architectures-reseaux-telecoms',
      'services-systemes-virtualisation',
      'securite-noc-netops',
    ],
    coreStack: [
      'Cisco 802.1Q & pfSense',
      'SDN OVS & Suricata IDS',
      'BIND9 DNS & FreeRADIUS',
      'Proxmox VE & Prometheus',
    ],
    summary: {
      fr: '6 architectures ciblées Réseaux, Services Systèmes & Sécurité NOC — chacune dotée de son schéma interactif et de ses preuves techniques.',
      en: '6 focused Network, Systems Services & NOC Security architectures — each paired with an interactive topology diagram and verifiable deliverables.',
    },
  },
  {
    id: 'architectures-reseaux-telecoms',
    label: {
      fr: 'Architectures Réseaux & Télécoms',
      en: 'Network & Telecom Architectures',
    },
    shortLabel: {
      fr: 'Architectures',
      en: 'Architectures',
    },
    themeIds: ['architectures-reseaux-telecoms'],
    coreStack: [
      'Cisco Catalyst 802.1Q',
      'pfSense & OpenVPN S2S',
      'Open vSwitch SPAN & Mininet',
      'NTOPng & FreeRADIUS',
    ],
    summary: {
      fr: 'Segmentation multi-VLAN matérielle et virtuelle, routage inter-VLAN, VPN Site-to-Site, SDN Open vSwitch et métrologie de trafic LAN.',
      en: 'Hybrid physical/virtual multi-VLAN segmentation, inter-VLAN routing, Site-to-Site VPN, Open vSwitch SDN, and LAN traffic metrology.',
    },
  },
  {
    id: 'services-systemes-virtualisation',
    label: {
      fr: 'Services Réseaux & Systèmes',
      en: 'Network Services & Systems',
    },
    shortLabel: {
      fr: 'Services & Systèmes',
      en: 'Services & Systems',
    },
    themeIds: ['services-systemes-virtualisation'],
    coreStack: [
      'ISC BIND9 Hiérarchique',
      'Proxmox VE & Cloud-Init',
      'Postfix / Dovecot / Nginx',
      'OpenLDAP & ISC-DHCP',
    ],
    summary: {
      fr: 'Services d’infrastructure critiques (DNS multi-niveaux, DHCP, AAA, messagerie et hébergement web) automatisés sur Linux et Proxmox VE.',
      en: 'Critical infrastructure services (multi-tier DNS, DHCP, AAA, enterprise mail, and web hosting) automated across Linux and Proxmox VE.',
    },
  },
  {
    id: 'securite-noc-netops',
    label: {
      fr: 'Sécurité Réseau, NOC & NetOps',
      en: 'Network Security, NOC & NetOps',
    },
    shortLabel: {
      fr: 'Sécurité & NOC',
      en: 'Security & NOC',
    },
    themeIds: ['securite-noc-netops'],
    coreStack: [
      'Suricata IDS (DPI L7)',
      'Wazuh SIEM & RSyslog',
      'Prometheus / Grafana / Loki',
      'Python SOAR & PF Quarantine',
    ],
    summary: {
      fr: 'Détection d’intrusions réseau et hôte, observabilité haute fréquence, forensics L7 et automatisation NetOps (auto-réparation & quarantaine IP).',
      en: 'Network and host intrusion detection, high-frequency observability, L7 forensics, and automated NetOps response (self-healing & IP quarantine).',
    },
  },
];

export const roleLensMap = Object.fromEntries(roleLenses.map((lens) => [lens.id, lens]));

export const projects = [
  // ============================================================================
  // 1. MULTI-VLAN CISCO / PROXMOX / VPN / AAA
  // ============================================================================
  {
    id: 'reseau-multi-vlan-proxmox',
    track: 'networks-telecoms',
    featured: true,
    featuredRank: 1,
    diagramId: 'cisco-multi-vlan',
    sourceType: 'github',
    primaryRoleLens: 'architectures-reseaux-telecoms',
    roleLenses: ['architectures-reseaux-telecoms', 'services-systemes-virtualisation'],
    themeIds: ['architectures-reseaux-telecoms', 'services-systemes-virtualisation'],
    badgeContexte: 'Cisco 802.1Q • OpenVPN • AAA',
    titre: {
      fr: 'Architecture Réseau Multi-VLAN 802.1Q Hybride Cisco/Proxmox, VPN Site-to-Site & AAA',
      en: 'Hybrid Cisco/Proxmox 802.1Q Multi-VLAN Network, Site-to-Site VPN & AAA',
    },
    description: {
      fr: 'Infrastructure campus segmentée en 3 VLANs métiers reliant un switch physique Cisco Catalyst 2950G à un hyperviseur Proxmox VE VLAN-aware, avec routage inter-VLAN, tunnel OpenVPN et portail captif AAA.',
      en: 'Enterprise campus infrastructure segmented into 3 business VLANs bridging a physical Cisco Catalyst 2950G switch to a VLAN-aware Proxmox VE hypervisor, complete with inter-VLAN routing, Site-to-Site OpenVPN, and AAA captive portal.',
    },
    problem: {
      fr: 'Interconnecter commutation matérielle Cisco et virtualisation Proxmox tout en isolant les domaines de diffusion, en authentifiant chaque utilisateur et en chiffrant les liaisons inter-sites.',
      en: 'Bridge physical Cisco switching and Proxmox virtualization while isolating broadcast domains, enforcing centralized user authentication, and encrypting inter-site links.',
    },
    architectureFlow: {
      fr: [
        'Cisco Catalyst 2950G (Trunk 802.1Q & STP)',
        'Bridge VLAN-Aware Proxmox VE',
        'Router-on-a-Stick Linux (Netplan / ISC-DHCP / BIND9)',
        'Tunnel OpenVPN Site-to-Site inter-pfSense',
        'Portail Captif FreeRADIUS + OpenLDAP',
        'Métrologie de flux LAN NTOPng',
      ],
      en: [
        'Cisco Catalyst 2950G (802.1Q Trunk & STP)',
        'Proxmox VE VLAN-Aware Bridge',
        'Linux Router-on-a-Stick (Netplan / ISC-DHCP / BIND9)',
        'Inter-pfSense Site-to-Site OpenVPN Tunnel',
        'FreeRADIUS + OpenLDAP Captive Portal',
        'NTOPng LAN Traffic Metrology',
      ],
    },
    impactMetrics: {
      fr: ['3 VLANs 802.1Q isolés', 'Tunnel OpenVPN Site-to-Site', 'AAA FreeRADIUS + OpenLDAP'],
      en: ['3 isolated 802.1Q VLANs', 'Site-to-Site OpenVPN tunnel', 'FreeRADIUS + OpenLDAP AAA'],
    },
    highlights: {
      fr: [
        'Segmentation 802.1Q (VLAN 10 Étudiants, VLAN 20 Personnel, VLAN 30 Visiteurs) sur switch matériel Cisco Catalyst 2950G (Trunk Fa0/1, STP Portfast) prolongée sur bridge VLAN-aware Proxmox VE.',
        'Routeur Linux Ubuntu dédié (Router-on-a-Stick via Netplan) assurant routage inter-VLAN, serveur ISC-DHCP multi-pools, cache DNS BIND9, NAT Masquerade iptables et filtrage stateful / MAC.',
        'Interconnexion inter-sites par tunnel chiffré OpenVPN Site-to-Site entre pare-feux pfSense, contrôle d’accès captif FreeRADIUS/OpenLDAP et visibilité temps réel des flux sous NTOPng.',
      ],
      en: [
        '802.1Q segmentation (VLAN 10 Students, VLAN 20 Staff, VLAN 30 Guests) on a physical Cisco Catalyst 2950G switch (Trunk Fa0/1, STP Portfast) extended onto a Proxmox VE VLAN-aware bridge.',
        'Dedicated Ubuntu Linux Router-on-a-Stick (Netplan) providing inter-VLAN routing, multi-pool ISC-DHCP, caching BIND9 DNS, iptables NAT Masquerade, and stateful/MAC filtering.',
        'Encrypted Site-to-Site OpenVPN interconnection between pfSense gateways, FreeRADIUS/OpenLDAP captive portal enforcement, and real-time LAN traffic visibility in NTOPng.',
      ],
    },
    tags: [
      'Cisco Catalyst (IOS)',
      'VLAN 802.1Q & STP',
      'Proxmox VE',
      'Router-on-a-Stick (Netplan)',
      'pfSense & OpenVPN S2S',
      'FreeRADIUS & OpenLDAP',
      'ISC-DHCP & BIND9',
      'iptables NAT',
      'NTOPng',
    ],
    githubUrl: 'https://github.com/eMb0811/reseau-multi-vlan-proxmox',
    reportUrl:
      'https://github.com/eMb0811/reseau-multi-vlan-proxmox/blob/main/rapport_tp_admin_reseau.pdf',
    screenshots: [
      {
        src: 'proofs/multi-vlan-ntopng-dashboard.webp',
        caption: {
          fr: 'Métrologie de flux LAN en temps réel sous NTOPng (isolation VLANs 10/20/30 & trafic inter-VLAN)',
          en: 'Real-time LAN traffic metrology in NTOPng (VLAN 10/20/30 isolation & inter-VLAN flows)',
        },
        alt: {
          fr: 'Capture du tableau de bord NTOPng du réseau multi-VLAN',
          en: 'Screenshot of the NTOPng multi-VLAN network dashboard',
        },
      },
    ],
  },

  // ============================================================================
  // 2. ARCHITECTURE NOC/SOC 360° — SDN OVS, SURICATA IDS & OBSERVABILITÉ
  // ============================================================================
  {
    id: 'architecture-noc-soc-360-lab',
    track: 'networks-telecoms',
    featured: true,
    featuredRank: 2,
    diagramId: 'noc-soc-360',
    sourceType: 'github',
    primaryRoleLens: 'securite-noc-netops',
    roleLenses: ['securite-noc-netops', 'architectures-reseaux-telecoms'],
    themeIds: ['securite-noc-netops', 'architectures-reseaux-telecoms'],
    badgeContexte: 'SDN OVS • Suricata IDS • NOC',
    titre: {
      fr: 'Architecture NOC/SOC 360° : SDN Open vSwitch, Suricata IDS & Observabilité Unifiée',
      en: '360° NOC/SOC Architecture: Open vSwitch SDN, Suricata IDS & Unified Observability',
    },
    description: {
      fr: 'Plateforme de supervision réseau et sécurité en 4 couches à empreinte mémoire optimisée, unifiant commutation SDN Open vSwitch (SPAN), détection d’intrusions DPI Suricata, télémétrie Kubernetes et forensics SQL L7.',
      en: 'Resource-efficient four-layer network monitoring and security architecture unifying Open vSwitch SDN (SPAN), Suricata DPI intrusion detection, Kubernetes telemetry, and L7 SQL forensics.',
    },
    problem: {
      fr: 'Corréler en temps réel le trafic réseau L2–L7, les signatures d’intrusion DPI et la télémétrie de services conteneurisés tout en garantissant un routage d’alertes différencié SecOps/NetOps.',
      en: 'Correlate raw L2–L7 network traffic, DPI intrusion signatures, and containerized service telemetry in real time with differentiated SecOps and NetOps alert routing.',
    },
    architectureFlow: {
      fr: [
        'Topologie SDN Mininet / Open vSwitch',
        'Port Mirroring SPAN (100% trafic RX)',
        'Sonde Suricata IDS (DPI L7 · eve.json)',
        'Collecteur Unifié Grafana Alloy',
        'VictoriaMetrics + Loki + ClickHouse Forensics',
        'Alerting-as-Code (SecOps 0s / NetOps 30s) → SOAR',
      ],
      en: [
        'Mininet / Open vSwitch SDN Topology',
        'SPAN Port Mirroring (100% RX traffic)',
        'Suricata IDS Sensor (L7 DPI · eve.json)',
        'Unified Grafana Alloy Collector',
        'VictoriaMetrics + Loki + ClickHouse Forensics',
        'Alerting-as-Code (SecOps 0s / NetOps 30s) → SOAR',
      ],
    },
    impactMetrics: {
      fr: ['Escalade SecOps 0s / NetOps 30s', '100% trafic miroré via SPAN', '3 moteurs TSDB / Logs / SQL L7'],
      en: ['SecOps 0s / NetOps 30s routing', '100% SPAN mirrored traffic', '3 engines: TSDB / Logs / L7 SQL'],
    },
    highlights: {
      fr: [
        'Topologie SDN Mininet & Open vSwitch avec Port Mirroring SPAN (paire veth dédiée) dupliquant l’intégralité du trafic réseau vers la sonde Suricata IDS pour inspection approfondie des paquets (DPI).',
        'Pipeline d’ingestion unifié Grafana Alloy alimentant simultanément VictoriaMetrics (métriques NOC), Grafana Loki (alertes Suricata eve.json et journaux K8s Kind) et ClickHouse (forensics SQL L7).',
        'Détection temps réel d’injections SQL (sqlmap), scans Nmap et scanners applicatifs, pilotée par Grafana Unified Alerting-as-Code avec routage webhook SOAR.',
      ],
      en: [
        'Mininet & Open vSwitch SDN topology with SPAN Port Mirroring (dedicated veth pair) mirroring 100% of RX frames to the Suricata IDS sensor for deep packet inspection (DPI).',
        'Unified Grafana Alloy ingestion pipeline simultaneously feeding VictoriaMetrics (NOC metrics), Grafana Loki (Suricata eve.json alerts and Kind K8s logs), and ClickHouse (L7 SQL forensics).',
        'Real-time detection of SQL injection (sqlmap), Nmap port scans, and web scanners powered by Git-versioned Grafana Unified Alerting-as-Code and SOAR webhook routing.',
      ],
    },
    tags: [
      'Suricata IDS (DPI)',
      'Open vSwitch (SPAN)',
      'Mininet SDN',
      'Kubernetes (Kind)',
      'Grafana Alloy',
      'VictoriaMetrics',
      'Grafana Loki',
      'ClickHouse Forensics',
      'Alerting-as-Code',
      'Docker Compose',
    ],
    githubUrl: 'https://github.com/eMb0811/architecture-noc-soc-360-lab',
    reportUrl:
      'https://github.com/eMb0811/architecture-noc-soc-360-lab/blob/main/RAPPORT_ARCHITECTURE_NOC_SOC_360.pdf',
    screenshots: [
      {
        src: 'proofs/noc-soc-grafana-dashboard.webp',
        caption: {
          fr: 'Dashboard unifié Grafana NOC/SOC 360° (métriques TSDB, alertes Suricata IDS & logs Kubernetes)',
          en: 'Unified Grafana 360° NOC/SOC dashboard (TSDB metrics, Suricata IDS alerts & Kubernetes logs)',
        },
        alt: {
          fr: 'Capture du tableau de bord Grafana NOC/SOC 360°',
          en: 'Screenshot of the 360° NOC/SOC Grafana dashboard',
        },
      },
      {
        src: 'proofs/noc-soc-alloy-pipeline.webp',
        caption: {
          fr: 'Pipeline de collecte Grafana Alloy routant télémétrie, eve.json et journaux K8s',
          en: 'Grafana Alloy ingestion pipeline routing telemetry, Suricata eve.json, and K8s logs',
        },
        alt: {
          fr: 'Capture du pipeline Grafana Alloy',
          en: 'Screenshot of the Grafana Alloy pipeline UI',
        },
      },
      {
        src: 'proofs/noc-soc-alerting-rules.webp',
        caption: {
          fr: 'Grafana Unified Alerting-as-Code : règles SecOps 0s et NetOps 30s vers webhook SOAR',
          en: 'Grafana Unified Alerting-as-Code: SecOps 0s and NetOps 30s routing to SOAR webhook',
        },
        alt: {
          fr: 'Capture des règles Grafana Unified Alerting-as-Code',
          en: 'Screenshot of Grafana Unified Alerting-as-Code rules',
        },
      },
      {
        src: 'proofs/noc-soc-victoriametrics.webp',
        caption: {
          fr: 'Console VictoriaMetrics (vmui) validant les séries temporelles haute résolution',
          en: 'VictoriaMetrics (vmui) console verifying high-resolution time-series metrics',
        },
        alt: {
          fr: 'Capture de la console VictoriaMetrics vmui',
          en: 'Screenshot of VictoriaMetrics vmui interface',
        },
      },
    ],
  },

  // ============================================================================
  // 3. SUPERVISION NOC, SELF-HEALING & QUARANTAINE IP (PROXMOX + PFSENSE)
  // ============================================================================
  {
    id: 'supervision-securite-remediation-proxmox',
    track: 'networks-telecoms',
    featured: true,
    featuredRank: 3,
    diagramId: 'proxmox-soar',
    sourceType: 'github',
    primaryRoleLens: 'securite-noc-netops',
    roleLenses: ['securite-noc-netops', 'services-systemes-virtualisation'],
    themeIds: ['securite-noc-netops', 'services-systemes-virtualisation'],
    badgeContexte: 'NOC 5s • pfSense • SOAR',
    titre: {
      fr: 'Supervision NOC Haute Fréquence, Self-Healing & Quarantaine IP sur Proxmox VE et pfSense',
      en: 'High-Frequency NOC Monitoring, Self-Healing & IP Quarantine on Proxmox VE & pfSense',
    },
    description: {
      fr: 'Plateforme NetOps/SOC assurant la télémétrie toutes les 5 secondes d’un parc de services réseaux critiques (pfSense, OpenLDAP, FreeRADIUS, BIND9), l’auto-réparation sous 10s et la quarantaine chirurgicale d’IP malveillantes.',
      en: 'NetOps/SOC platform delivering 5-second telemetry across critical network services (pfSense, OpenLDAP, FreeRADIUS, BIND9), sub-10s automated self-healing, and surgical IP quarantine.',
    },
    problem: {
      fr: 'Garantir la haute disponibilité d’un parc virtualisé de services cœur (pare-feu, annuaire, AAA, DNS) face aux pannes applicatives et aux attaques ciblées sans coupure d’administration.',
      en: 'Guarantee high availability across virtualized core network services (firewall, directory, AAA, DNS) against daemon failures and targeted attacks without disrupting management access.',
    },
    architectureFlow: {
      fr: [
        'Cluster Proxmox VE (pfSense · LDAP · RADIUS · BIND9)',
        'Exporters Blackbox & PVE (Scrape 5s)',
        'Prometheus + Grafana Node Graph Topologique',
        'Moteur SOAR Python (Score de risque 0–100)',
        'Auto-Réparation SSH/API (< 10s · Anti-crash-loop)',
        'Quarantaine Chirurgicale pfSense PF / iptables',
      ],
      en: [
        'Proxmox VE Cluster (pfSense · LDAP · RADIUS · BIND9)',
        'Blackbox & PVE Exporters (5s Scrape)',
        'Prometheus + Grafana Topological Node Graph',
        'Python SOAR Engine (0–100 Risk Scoring)',
        'SSH/API Self-Healing (< 10s · Anti-crash-loop)',
        'Surgical pfSense PF / iptables Quarantine',
      ],
    },
    impactMetrics: {
      fr: ['Télémétrie NOC 5s', 'MTTR Self-Healing < 10s', 'Quarantaine PF zéro coupure admin'],
      en: ['5s NOC telemetry', 'Self-Healing MTTR < 10s', 'Zero-admin-impact PF quarantine'],
    },
    highlights: {
      fr: [
        'Supervision haute résolution (scrape 5s) des services cœur pfSense, OpenLDAP, FreeRADIUS et de la hiérarchie DNS BIND9 via Prometheus, Blackbox Exporter (ICMP/TCP/HTTP/DNS), PVE Exporter et Grafana Node Graph.',
        'Moteur SOAR Python calculant un score de risque corrélé (0–100) et relançant automatiquement par SSH/API tout daemon défaillant (slapd, named, freeradius) sous 10s avec garde-fou anti-crash-loop (3 min).',
        'Confinement chirurgical bloquant les IP attaquantes uniquement sur les ports de service (53, 80, 389, 1812) via la table PF <soc_quarantine> de pfSense et iptables, tout en préservant les flux d’administration.',
      ],
      en: [
        'High-resolution monitoring (5s scrape) across pfSense, OpenLDAP, FreeRADIUS, and hierarchical BIND9 DNS via Prometheus, Blackbox Exporter (ICMP/TCP/HTTP/DNS), PVE Exporter, and Grafana Node Graph.',
        'Python SOAR engine computing a correlated 0–100 risk score and restarting failed daemons (slapd, named, freeradius) via SSH/API under 10s with a 3-minute anti-crash-loop guard.',
        'Surgical containment blocking malicious source IPs strictly on service ports (53, 80, 389, 1812) via pfSense PF table <soc_quarantine> and iptables while preserving admin reachability.',
      ],
    },
    tags: [
      'Proxmox VE',
      'pfSense (PF Table)',
      'Prometheus',
      'Grafana Node Graph',
      'Blackbox Exporter',
      'Python SOAR',
      'OpenLDAP & FreeRADIUS',
      'BIND9 DNS',
      'iptables',
    ],
    githubUrl: 'https://github.com/eMb0811/supervision-securite-remediation-proxmox',
    reportUrl:
      'https://github.com/eMb0811/supervision-securite-remediation-proxmox/blob/main/RAPPORT_SUPERVISION_ET_SECURITE_RESEAU.pdf',
    deckUrl:
      'https://github.com/eMb0811/supervision-securite-remediation-proxmox/blob/main/presentation_soutenance.html',
  },

  // ============================================================================
  // 4. INFRASTRUCTURE DNS HIÉRARCHIQUE MONDIALE BIND9
  // ============================================================================
  {
    id: 'dns-hierarchique-proxmox-bind9',
    track: 'networks-telecoms',
    featured: true,
    featuredRank: 4,
    diagramId: 'bind9-hierarchy',
    sourceType: 'github',
    primaryRoleLens: 'services-systemes-virtualisation',
    roleLenses: ['services-systemes-virtualisation', 'architectures-reseaux-telecoms'],
    themeIds: ['services-systemes-virtualisation', 'architectures-reseaux-telecoms'],
    badgeContexte: 'ISC BIND9 • Délégation DNS • RBAC',
    titre: {
      fr: 'Infrastructure DNS Hiérarchique Multi-Niveaux ISC BIND9 & Gouvernance Proxmox RBAC',
      en: 'Multi-Tier Hierarchical ISC BIND9 DNS Infrastructure & Proxmox RBAC Governance',
    },
    description: {
      fr: 'Reproduction complète de la chaîne de résolution DNS mondiale sur 4 niveaux hiérarchiques (Racine, ccTLD, SLD, sous-domaines feuilles) déployée de manière automatisée sur Proxmox VE avec fédération inter-TLD et gouvernance RBAC.',
      en: 'Full 4-tier replica of the global DNS resolution chain (Root, ccTLD, SLD, leaf zones) provisioned automatically on Proxmox VE with multi-TLD federation and scoped RBAC governance.',
    },
    problem: {
      fr: 'Industrialiser une arborescence DNS itérative de bout en bout (délégations NS, Glue Records, ACLs et root.hints) administrable par plusieurs équipes sans erreur manuelle de configuration.',
      en: 'Industrialize an end-to-end iterative DNS tree (NS delegations, Glue Records, ACLs, and root.hints) delegable across multiple operational teams with zero manual zone drift.',
    },
    architectureFlow: {
      fr: [
        'Provisioning Automatisé Bash + Template Debian',
        'Autorité Racine Privée (Zone ".")',
        'Délégation ccTLD (.ma · .ml · .ci · .gn) & Fédération',
        'Zones SLD Autoritaires + Glue Records',
        'Sous-domaines Feuilles (it.* · rh.*)',
        'Validation Itérative dig +trace & RBAC Proxmox',
      ],
      en: [
        'Automated Bash Provisioning + Debian Template',
        'Private Root Authority ("." Zone)',
        'ccTLD Delegation (.ma · .ml · .ci · .gn) & Federation',
        'Authoritative SLD Zones + Glue Records',
        'Leaf Subdomains (it.* · rh.*)',
        'Iterative dig +trace Validation & Proxmox RBAC',
      ],
    },
    impactMetrics: {
      fr: ['Hiérarchie DNS 4 niveaux', 'Fédération multi-TLD validée', 'Délégation RBAC multi-équipes'],
      en: ['4-tier DNS hierarchy', 'Verified multi-TLD federation', 'Multi-team RBAC delegation'],
    },
    highlights: {
      fr: [
        'Déploiement d’une autorité racine privée déléguant vers 4 registres ccTLD (.ma, .ml, .ci, .gn), leurs domaines de second niveau (SLD) et sous-domaines feuilles métiers (it.*, rh.*), avec interconnexion multi-TLD.',
        'Orchestration reproductible par script Bash automatisant le bridge virtuel dédié, le clonage des nœuds Debian, la génération des fichiers de zones BIND9, les Glue Records et la cohérence des root.hints.',
        'Gouvernance cloisonnée via pools de ressources et permissions RBAC Proxmox VE (@pve), avec vérification complète de la résolution itérative par dig +trace.',
      ],
      en: [
        'Deployed a private root authority delegating to 4 ccTLD registries (.ma, .ml, .ci, .gn), second-level domains (SLDs), and leaf business subdomains (it.*, rh.*) with cross-TLD federation.',
        'Reproducible Bash orchestration automating dedicated virtual bridging, Debian node cloning, BIND9 zone file generation, Glue Records, and root.hints consistency.',
        'Scoped multi-administrator governance via Proxmox VE resource pools and @pve RBAC roles, with end-to-end iterative resolution verified via dig +trace.',
      ],
    },
    tags: [
      'ISC BIND9',
      'DNS Root / TLD / SLD',
      'Glue Records & ACLs',
      'Proxmox VE & RBAC',
      'Debian Linux',
      'Bash Automation',
      'dig +trace',
      'Docker (dns-lab)',
    ],
    githubUrl: 'https://github.com/eMb0811/dns-hierarchique-proxmox-bind9',
    reportUrl:
      'https://github.com/eMb0811/dns-hierarchique-proxmox-bind9/blob/main/Rapport_TP_DNS_Hierarchique_BIND9.pdf',
  },

  // ============================================================================
  // 5. SERVICES HÉBERGEMENT MULTI-DOMAINE, DNS & MESSAGERIE (ISPCONFIG)
  // ============================================================================
  {
    id: 'infrastructure-hebergement-ispconfig',
    track: 'networks-telecoms',
    featured: true,
    featuredRank: 5,
    diagramId: 'ispconfig-services',
    sourceType: 'github',
    primaryRoleLens: 'services-systemes-virtualisation',
    roleLenses: ['services-systemes-virtualisation'],
    themeIds: ['services-systemes-virtualisation'],
    badgeContexte: 'DNS • Mail • Cloud-Init',
    titre: {
      fr: 'Infrastructure de Services Réseaux : Hébergement Multi-Domaine, DNS Autoritaire & Messagerie',
      en: 'Core Network Services Infrastructure: Multi-Domain Hosting, Authoritative DNS & Mail',
    },
    description: {
      fr: 'Provisioning automatisé par Cloud-Init d’une plateforme mutualisée de services réseaux combinant DNS autoritaire BIND9, messagerie d’entreprise (Postfix, Dovecot, Rspamd) et hébergement web LEMP accéléré par Redis.',
      en: 'Cloud-Init automated provisioning of a multi-tenant network services platform combining authoritative BIND9 DNS, enterprise mail (Postfix, Dovecot, Rspamd), and Redis-accelerated LEMP hosting.',
    },
    problem: {
      fr: 'Déployer de manière reproductible et isolée par client une chaîne complète DNS, SMTP/IMAP filtré et hébergement web haute performance avec sauvegardes automatisées.',
      en: 'Reproducibly deploy an isolated multi-tenant stack combining authoritative DNS, filtered SMTP/IMAP mail, and high-performance web hosting with automated backups.',
    },
    architectureFlow: {
      fr: [
        'Provisioning Automatisé Cloud-Init (Seed ISO)',
        'DNS Autoritaire BIND9 (Zones A / NS / MX)',
        'Reverse Proxy & Pile LEMP Isolée (Nginx / PHP-FPM)',
        'Accélération Cache Objet Redis (< 0,5 ms)',
        'Chaîne Messagerie Postfix + Dovecot + Rspamd + Roundcube',
      ],
      en: [
        'Automated Cloud-Init Provisioning (Seed ISO)',
        'Authoritative BIND9 DNS (A / NS / MX Zones)',
        'Isolated LEMP Stack (Nginx / PHP-FPM)',
        'In-Memory Redis Object Cache (< 0.5 ms)',
        'Enterprise Mail Stack: Postfix + Dovecot + Rspamd + Roundcube',
      ],
    },
    impactMetrics: {
      fr: ['Provisioning Cloud-Init reproductible', 'Latence cache Redis < 0,5 ms', 'Sauvegardes auto rétention 7j'],
      en: ['Reproducible Cloud-Init setup', 'Redis cache latency < 0.5 ms', '7-day automated backups'],
    },
    highlights: {
      fr: [
        'Automatisation du déploiement par Cloud-Init (Seed ISO) et scripts Bash configurant Nginx, PHP-FPM isolé par compte Linux/SFTP (ed25519), MariaDB et l’administration centralisée ISPConfig 3.',
        'Serveur DNS autoritaire BIND9 gérant les enregistrements A, NS et MX ainsi que l’interconnexion de résolution et de messagerie entre serveurs de domaines distincts.',
        'Chaîne de messagerie complète (Postfix SMTP, Dovecot IMAP/LMTP, filtrage antispam Rspamd, webmail Roundcube) couplée à un cache Redis RAM (< 0,5 ms) et des sauvegardes quotidiennes.',
      ],
      en: [
        'Automated provisioning via Cloud-Init (Seed ISO) and Bash scripts configuring Nginx, user-isolated PHP-FPM/SFTP (ed25519), MariaDB, and centralized ISPConfig 3 management.',
        'Authoritative BIND9 DNS managing A, NS, and MX records alongside inter-server DNS and mail peering across distinct domains.',
        'Complete enterprise mail pipeline (Postfix SMTP, Dovecot IMAP/LMTP, Rspamd filtering, Roundcube webmail) paired with sub-millisecond Redis caching (< 0.5 ms) and automated daily backups.',
      ],
    },
    tags: [
      'BIND9 Autoritaire',
      'Postfix & Dovecot',
      'Rspamd & Roundcube',
      'Cloud-Init',
      'Nginx & PHP-FPM',
      'ISPConfig 3',
      'Redis Cache',
      'SSH / SFTP ed25519',
      'Bash & PowerShell',
    ],
    githubUrl: 'https://github.com/eMb0811/infrastructure-hebergement-ispconfig',
    reportUrl:
      'https://github.com/eMb0811/infrastructure-hebergement-ispconfig/blob/main/Rapport_TP3_Hebergement_DNS_ISPConfig.pdf',
  },

  // ============================================================================
  // 6. SIEM WAZUH, CENTRALISATION RSYSLOG & AUDIT LINUX
  // ============================================================================
  {
    id: 'siem-wazuh-rsyslog',
    track: 'networks-telecoms',
    featured: true,
    featuredRank: 6,
    diagramId: 'wazuh-rsyslog',
    sourceType: 'lab',
    primaryRoleLens: 'securite-noc-netops',
    roleLenses: ['securite-noc-netops', 'services-systemes-virtualisation'],
    themeIds: ['securite-noc-netops', 'services-systemes-virtualisation'],
    badgeContexte: 'Wazuh SIEM • RSyslog • Labo SOC',
    titre: {
      fr: 'Architecture SIEM Wazuh, Centralisation RSyslog & Analyse Automatisée de Logs Linux',
      en: 'Wazuh SIEM Architecture, RSyslog Centralization & Automated Linux Log Analysis',
    },
    description: {
      fr: 'Plateforme SOC de collecte centralisée RSyslog multi-serveurs et de détection d’intrusions hôtes Wazuh (HIDS/FIM) assurant la surveillance d’intégrité et la qualification automatisée d’incidents SSH/système.',
      en: 'SOC platform combining centralized multi-server RSyslog forwarding and Wazuh SIEM/HIDS for file integrity monitoring and automated SSH/system threat triage.',
    },
    problem: {
      fr: 'Centraliser et corréler des journaux d’authentification et système répartis sur plusieurs serveurs Linux pour détecter rapidement attaques brute-force SSH, altérations de fichiers et escalades de privilèges.',
      en: 'Centralize and correlate distributed Linux authentication and system logs to rapidly detect SSH brute-force attacks, file tampering, and privilege escalation.',
    },
    architectureFlow: {
      fr: [
        'Serveurs Linux (/var/log/auth.log, syslog)',
        'Collecte Centralisée RSyslog (TCP/UDP 514)',
        'Wazuh Manager & Agents HIDS (FIM + Règles)',
        'Parsing & Corrélation Python Regex',
        'Qualification d’Alertes & Audit Sécurité',
      ],
      en: [
        'Linux Servers (/var/log/auth.log, syslog)',
        'Centralized RSyslog Forwarding (TCP/UDP 514)',
        'Wazuh Manager & HIDS Agents (FIM + Rules)',
        'Python Regex Log Parsing & Correlation',
        'SOC Alert Triage & Security Audit',
      ],
    },
    impactMetrics: {
      fr: ['Surveillance intégrité FIM', 'Détection brute-force SSH', 'Triage automatisé Python'],
      en: ['File Integrity Monitoring (FIM)', 'SSH brute-force detection', 'Automated Python log triage'],
    },
    highlights: {
      fr: [
        'Acheminement centralisé des journaux système et d’authentification Linux (/var/log/auth.log, syslog) via RSyslog vers un collecteur dédié garantissant l’intégrité des traces d’audit.',
        'Déploiement de Wazuh SIEM/HIDS avec contrôle d’intégrité de fichiers critiques (FIM), règles de détection brute-force SSH, suivi des élévations de privilèges et contrôles de durcissement.',
        'Scripts Python d’analyse par expressions régulières automatisant l’extraction d’indicateurs de compromission et la qualification rapide d’anomalies sur de larges volumes de journaux.',
      ],
      en: [
        'Centralized forwarding of Linux system and authentication logs (/var/log/auth.log, syslog) over RSyslog to a dedicated collector preserving audit trail integrity.',
        'Wazuh SIEM/HIDS deployment covering File Integrity Monitoring (FIM), SSH brute-force detection rules, privilege escalation tracking, and hardening compliance.',
        'Custom Python regex log-analysis scripts automating indicator extraction and anomaly triage across high-volume server logs.',
      ],
    },
    tags: [
      'Wazuh SIEM / HIDS',
      'RSyslog',
      'Linux (Debian / Ubuntu)',
      'FIM & Threat Hunting',
      'SSH Hardening',
      'Python (Log Parsing)',
      'Audit Sécurité',
    ],
    githubUrl: 'https://github.com/eMb0811',
  },
];

export const projectMap = Object.fromEntries(projects.map((p) => [p.id, p]));

export const featuredProjects = projects
  .filter((p) => p.featured)
  .sort((a, b) => (a.featuredRank ?? 99) - (b.featuredRank ?? 99));

export const githubProjectsCount = projects.filter((p) => p.sourceType === 'github').length;
export const labProjectsCount = projects.filter((p) => p.sourceType === 'lab').length;
export const totalProjectsCount = projects.length;

export function getProjectById(id) {
  return projectMap[id] || null;
}

export function getRoleLensById(id) {
  return roleLensMap[id] || roleLensMap.all;
}

export function getProjectsByRoleLens(roleLensId = 'all') {
  if (!roleLensId || roleLensId === 'all') {
    return projects;
  }
  return projects.filter((p) => p.roleLenses.includes(roleLensId));
}
