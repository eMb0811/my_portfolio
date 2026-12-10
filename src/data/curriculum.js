export const academicTrack = {
  institution: {
    fr: 'Faculté des Sciences et Techniques (FST) – Université Cheikh Anta Diop de Dakar (UCAD)',
    en: 'Faculty of Science & Technology (FST) – Cheikh Anta Diop University of Dakar (UCAD)',
  },
  shortInstitution: {
    fr: 'FST – UCAD, Dakar',
    en: 'FST – UCAD, Dakar',
  },
  degrees: [
    {
      id: 'master1-reseaux-telecoms',
      title: {
        fr: 'Master 1 en Réseaux et Télécommunications',
        en: 'Master 1 in Networks & Telecommunications',
      },
      period: {
        fr: '2025 – Présent',
        en: '2025 – Present',
      },
      institution: {
        fr: 'FST – Université Cheikh Anta Diop de Dakar (UCAD)',
        en: 'FST – Cheikh Anta Diop University of Dakar (UCAD)',
      },
      focus: {
        fr: 'Architectures réseaux fixes et mobiles, télécoms, services systèmes critiques, virtualisation, sécurité réseau, supervision NOC et automatisation NetOps.',
        en: 'Fixed and mobile network architectures, telecoms, critical systems services, virtualization, network security, NOC monitoring, and NetOps automation.',
      },
    },
    {
      id: 'licence-informatique',
      title: {
        fr: 'Licence en Informatique',
        en: 'Bachelor’s Degree in Computer Science',
      },
      period: {
        fr: '2022 – 2025',
        en: '2022 – 2025',
      },
      institution: {
        fr: 'FST – Université Cheikh Anta Diop de Dakar (UCAD)',
        en: 'FST – Cheikh Anta Diop University of Dakar (UCAD)',
      },
      focus: {
        fr: 'Fondations solides en génie logiciel, algorithmique, bases de données, systèmes d’exploitation Linux et réseaux TCP/IP.',
        en: 'Strong foundations in software engineering, algorithms, databases, Linux operating systems, and TCP/IP networking.',
      },
    },
  ],
};

export const curriculumThemes = [
  {
    id: 'architectures-reseaux-telecoms',
    tier: 'core',
    iconKey: 'network',
    roleLensId: 'architectures-reseaux-telecoms',
    title: {
      fr: 'Architectures Réseaux Fixes, Mobiles & Télécoms',
      en: 'Fixed, Mobile & Telecom Network Architectures',
    },
    shortTitle: {
      fr: 'Réseaux & Télécoms',
      en: 'Networks & Telecoms',
    },
    recruiterScope: {
      fr: 'Ingénieur Réseaux & Télécoms · LAN/WAN, Routage IP, VPN & SDN',
      en: 'Network & Telecom Engineer · LAN/WAN, IP Routing, VPN & SDN',
    },
    summary: {
      fr: 'Conception et segmentation d’architectures commutées et routées (VLAN 802.1Q, STP, routage inter-VLAN, VPN Site-to-Site, SDN Open vSwitch) adossées aux réseaux fixes, mobiles et télécoms.',
      en: 'Design and segmentation of switched and routed networks (802.1Q VLANs, STP, inter-VLAN routing, Site-to-Site VPN, Open vSwitch SDN) grounded in fixed, mobile, and telecom network architectures.',
    },
    competencies: {
      fr: [
        'Commutation Cisco IOS 802.1Q, STP & Trunking',
        'Routage IP, VPN Site-to-Site & Filtrage pfSense / iptables',
        'SDN Open vSwitch (Port Mirroring SPAN) & Mininet',
        'Architectures fixes, mobiles (4G/5G) & métrologie NTOPng',
      ],
      en: [
        'Cisco IOS 802.1Q Switching, STP & Trunking',
        'IP Routing, Site-to-Site VPN & pfSense / iptables Filtering',
        'Open vSwitch SDN (SPAN Port Mirroring) & Mininet',
        'Fixed, Mobile (4G/5G) Architectures & NTOPng Metrology',
      ],
    },
    proofNote: {
      fr: 'Validé sur topologie hybride Cisco Catalyst / Proxmox VE et commutation logicielle SDN Open vSwitch avec métrologie de trafic temps réel.',
      en: 'Validated on hybrid Cisco Catalyst / Proxmox VE topologies and Open vSwitch SDN with real-time traffic metrology.',
    },
    projectIds: [
      'reseau-multi-vlan-proxmox',
      'architecture-noc-soc-360-lab',
    ],
  },
  {
    id: 'services-systemes-virtualisation',
    tier: 'core',
    iconKey: 'server',
    roleLensId: 'services-systemes-virtualisation',
    title: {
      fr: 'Services Réseaux, Systèmes & Virtualisation',
      en: 'Network Services, Systems & Virtualization',
    },
    shortTitle: {
      fr: 'Services & Systèmes',
      en: 'Services & Systems',
    },
    recruiterScope: {
      fr: 'Ingénieur Systèmes & Services Réseaux · DNS, AAA, Linux & Proxmox VE',
      en: 'Systems & Network Services Engineer · DNS, AAA, Linux & Proxmox VE',
    },
    summary: {
      fr: 'Déploiement et exploitation des services réseaux critiques (DNS hiérarchique BIND9, DHCP, OpenLDAP, FreeRADIUS, messagerie et hébergement web) sur serveurs Linux, Windows Server, virtualisation Proxmox VE et réseaux Cloud VPC.',
      en: 'Deployment and operations of core network services (hierarchical BIND9 DNS, DHCP, OpenLDAP, FreeRADIUS, enterprise mail and web hosting) across Linux, Windows Server, Proxmox VE virtualization, and Cloud VPCs.',
    },
    competencies: {
      fr: [
        'DNS hiérarchique & autoritaire BIND9, ISC-DHCP & AAA',
        'Administration Linux (Debian/Ubuntu) & Windows Server',
        'Messagerie & hébergement (Postfix, Dovecot, Nginx, ISPConfig)',
        'Virtualisation Proxmox VE (RBAC), Docker/K8s & Cloud-Init',
      ],
      en: [
        'Hierarchical & Authoritative BIND9 DNS, ISC-DHCP & AAA',
        'Linux (Debian/Ubuntu) & Windows Server Administration',
        'Enterprise Mail & Hosting (Postfix, Dovecot, Nginx, ISPConfig)',
        'Proxmox VE Virtualization (RBAC), Docker/K8s & Cloud-Init',
      ],
    },
    proofNote: {
      fr: 'Éprouvé par une hiérarchie DNS mondiale multi-niveaux BIND9, une plateforme d’hébergement/messagerie automatisée et la virtualisation Proxmox VE.',
      en: 'Proven via a multi-tier BIND9 DNS hierarchy, automated hosting and mail services, and VLAN-aware Proxmox VE virtualization.',
    },
    projectIds: [
      'dns-hierarchique-proxmox-bind9',
      'infrastructure-hebergement-ispconfig',
      'reseau-multi-vlan-proxmox',
    ],
  },
  {
    id: 'securite-noc-netops',
    tier: 'core',
    iconKey: 'shield',
    roleLensId: 'securite-noc-netops',
    title: {
      fr: 'Sécurité Réseau, Supervision NOC & Automatisation NetOps',
      en: 'Network Security, NOC Monitoring & NetOps Automation',
    },
    shortTitle: {
      fr: 'Sécurité & NOC',
      en: 'Security & NOC',
    },
    recruiterScope: {
      fr: 'Ingénieur Sécurité Réseau & NOC/NetOps · IDS/SIEM, Observabilité & SOAR',
      en: 'Network Security & NOC/NetOps Engineer · IDS/SIEM, Observability & SOAR',
    },
    summary: {
      fr: 'Défense en profondeur combinant sondes IDS/SIEM (Suricata DPI, Wazuh, RSyslog), supervision NOC temps réel (Prometheus, Grafana, VictoriaMetrics, Loki), forensics L7 et automatisation NetOps de remédiation active.',
      en: 'Defense-in-depth uniting IDS/SIEM sensors (Suricata DPI, Wazuh, RSyslog), real-time NOC monitoring (Prometheus, Grafana, VictoriaMetrics, Loki), L7 forensics, and automated NetOps remediation.',
    },
    competencies: {
      fr: [
        'Sondes Suricata IDS (DPI L7) & SIEM/HIDS Wazuh / RSyslog',
        'Supervision NOC : Prometheus, Grafana, VictoriaMetrics & Loki',
        'Forensics réseau L7 (ClickHouse) & Alerting-as-Code',
        'Automatisation NetOps/SOAR : Self-Healing < 10s & quarantaine IP',
      ],
      en: [
        'Suricata IDS (L7 DPI) Sensors & Wazuh SIEM/HIDS / RSyslog',
        'NOC Monitoring: Prometheus, Grafana, VictoriaMetrics & Loki',
        'L7 Network Forensics (ClickHouse) & Alerting-as-Code',
        'NetOps/SOAR Automation: Self-Healing < 10s & IP Quarantine',
      ],
    },
    proofNote: {
      fr: 'Démontré par deux plateformes NOC/SOC complètes avec auto-réparation et quarantaine IP ainsi qu’un laboratoire SIEM Wazuh & RSyslog.',
      en: 'Demonstrated through two complete NOC/SOC platforms with active self-healing and IP quarantine plus a documented Wazuh SIEM & RSyslog lab.',
    },
    projectIds: [
      'architecture-noc-soc-360-lab',
      'supervision-securite-remediation-proxmox',
      'siem-wazuh-rsyslog',
    ],
  },
];

export const curriculumThemeMap = Object.fromEntries(
  curriculumThemes.map((theme) => [theme.id, theme])
);

export function getThemeById(themeId) {
  return curriculumThemeMap[themeId] || null;
}
