export const skillCategories = [
  {
    id: 'all',
    roleLensId: 'all',
    label: { fr: 'Tous (9)', en: 'All (9)' },
  },
  {
    id: 'architectures-reseaux-telecoms',
    roleLensId: 'architectures-reseaux-telecoms',
    label: { fr: 'Architectures Réseaux & Télécoms', en: 'Network & Telecom Architectures' },
  },
  {
    id: 'services-systemes-virtualisation',
    roleLensId: 'services-systemes-virtualisation',
    label: { fr: 'Services Réseaux & Systèmes', en: 'Network Services & Systems' },
  },
  {
    id: 'securite-noc-netops',
    roleLensId: 'securite-noc-netops',
    label: { fr: 'Sécurité Réseau, NOC & NetOps', en: 'Network Security, NOC & NetOps' },
  },
];

export const skills = [
  // ============================================================================
  // DOMAINE 1 — ARCHITECTURES RÉSEAUX FIXES, MOBILES & TÉLÉCOMS (3 blocs)
  // ============================================================================
  {
    id: 'commutation-lan-vlan',
    categoryId: 'architectures-reseaux-telecoms',
    roleLensId: 'architectures-reseaux-telecoms',
    tier: 'advanced',
    nom: {
      fr: 'Commutation LAN & VLAN 802.1Q',
      en: 'LAN Switching & 802.1Q VLANs',
    },
    evidenceSummary: {
      fr: 'Segmentation multi-VLAN sur switch physique Cisco Catalyst, STP Portfast, Trunking 802.1Q et Router-on-a-Stick.',
      en: 'Multi-VLAN segmentation on physical Cisco Catalyst switches, STP Portfast, 802.1Q trunking, and Router-on-a-Stick.',
    },
    projectIds: ['reseau-multi-vlan-proxmox'],
    themeIds: ['architectures-reseaux-telecoms'],
    tags: [
      'Cisco IOS (Catalyst)',
      'VLAN 802.1Q & Trunking',
      'Spanning-Tree (STP / Portfast)',
      'Router-on-a-Stick',
      'Bridges VLAN-Aware',
    ],
  },
  {
    id: 'routage-vpn-filtrage',
    categoryId: 'architectures-reseaux-telecoms',
    roleLensId: 'architectures-reseaux-telecoms',
    tier: 'advanced',
    nom: {
      fr: 'Routage IP, VPN & Filtrage',
      en: 'IP Routing, VPN & Filtering',
    },
    evidenceSummary: {
      fr: 'Tunnels chiffrés OpenVPN Site-to-Site inter-pfSense, NAT/iptables stateful, Netplan et métrologie LAN NTOPng.',
      en: 'Inter-pfSense Site-to-Site OpenVPN tunnels, stateful NAT/iptables filtering, Netplan routing, and NTOPng metrology.',
    },
    projectIds: [
      'reseau-multi-vlan-proxmox',
      'supervision-securite-remediation-proxmox',
    ],
    themeIds: ['architectures-reseaux-telecoms'],
    tags: [
      'pfSense',
      'OpenVPN Site-to-Site',
      'NAT & iptables Stateful',
      'Netplan (Routage Linux)',
      'NTOPng (Métrologie)',
    ],
  },
  {
    id: 'sdn-reseaux-telecoms',
    categoryId: 'architectures-reseaux-telecoms',
    roleLensId: 'architectures-reseaux-telecoms',
    tier: 'foundation',
    nom: {
      fr: 'SDN, Réseaux Fixes/Mobiles & Télécoms',
      en: 'SDN, Fixed/Mobile Networks & Telecoms',
    },
    evidenceSummary: {
      fr: 'Commutation logicielle Open vSwitch (SPAN) & Mininet combinées aux fondamentaux des réseaux fixes, mobiles (4G/5G) et télécoms.',
      en: 'Software-defined Open vSwitch (SPAN) & Mininet switching paired with fixed, mobile (4G/5G), and telecom network fundamentals.',
    },
    projectIds: [
      'architecture-noc-soc-360-lab',
      'reseau-multi-vlan-proxmox',
    ],
    themeIds: ['architectures-reseaux-telecoms'],
    tags: [
      'Open vSwitch (Port Mirroring SPAN)',
      'Mininet (SDN / OpenFlow)',
      'Réseaux Fixes & Accès',
      'Réseaux Mobiles (4G/5G)',
      'Architectures Télécoms',
    ],
  },

  // ============================================================================
  // DOMAINE 2 — SERVICES RÉSEAUX, SYSTÈMES & VIRTUALISATION (3 blocs)
  // ============================================================================
  {
    id: 'services-dns-dhcp-aaa',
    categoryId: 'services-systemes-virtualisation',
    roleLensId: 'services-systemes-virtualisation',
    tier: 'advanced',
    nom: {
      fr: 'Services DNS, DHCP & AAA',
      en: 'DNS, DHCP & AAA Services',
    },
    evidenceSummary: {
      fr: 'Hiérarchie DNS BIND9 multi-niveaux (Racine/TLD/SLD), DHCP multi-pools et fédération AAA OpenLDAP / FreeRADIUS.',
      en: 'Multi-tier BIND9 DNS hierarchy (Root/TLD/SLD), multi-pool ISC-DHCP, and OpenLDAP / FreeRADIUS AAA federation.',
    },
    projectIds: [
      'dns-hierarchique-proxmox-bind9',
      'reseau-multi-vlan-proxmox',
      'infrastructure-hebergement-ispconfig',
    ],
    themeIds: ['services-systemes-virtualisation'],
    tags: [
      'ISC BIND9 (Hiérarchique & Autoritaire)',
      'ISC-DHCP Multi-Pools',
      'OpenLDAP (slapd)',
      'FreeRADIUS (AAA / Captif)',
      'Glue Records & dig +trace',
    ],
  },
  {
    id: 'admin-linux-windows',
    categoryId: 'services-systemes-virtualisation',
    roleLensId: 'services-systemes-virtualisation',
    tier: 'operational',
    nom: {
      fr: 'Administration Systèmes Linux & Windows',
      en: 'Linux & Windows Systems Administration',
    },
    evidenceSummary: {
      fr: 'Exploitation Debian/Ubuntu et Windows Server, messagerie Postfix/Dovecot, serveurs Nginx et durcissement SSH/SFTP.',
      en: 'Debian/Ubuntu and Windows Server operations, Postfix/Dovecot mail stacks, Nginx hosting, and SSH/SFTP hardening.',
    },
    projectIds: [
      'infrastructure-hebergement-ispconfig',
      'dns-hierarchique-proxmox-bind9',
      'siem-wazuh-rsyslog',
    ],
    themeIds: ['services-systemes-virtualisation'],
    tags: [
      'Debian & Ubuntu Server',
      'Windows Server (AD / DNS)',
      'Postfix, Dovecot & Rspamd',
      'Nginx & ISPConfig 3',
      'SSH / SFTP Hardening',
    ],
  },
  {
    id: 'virtualisation-conteneurs-vpc',
    categoryId: 'services-systemes-virtualisation',
    roleLensId: 'services-systemes-virtualisation',
    tier: 'advanced',
    nom: {
      fr: 'Virtualisation, Conteneurisation & Cloud VPC',
      en: 'Virtualization, Containerization & Cloud VPC',
    },
    evidenceSummary: {
      fr: 'Hyperviseur Proxmox VE (VLAN-aware, RBAC), déploiements Cloud-Init, conteneurs Docker/Kubernetes Kind et réseaux AWS VPC.',
      en: 'Proxmox VE virtualization (VLAN-aware, RBAC), Cloud-Init provisioning, Docker/Kubernetes Kind workloads, and AWS VPC networking.',
    },
    projectIds: [
      'supervision-securite-remediation-proxmox',
      'architecture-noc-soc-360-lab',
      'infrastructure-hebergement-ispconfig',
    ],
    themeIds: ['services-systemes-virtualisation'],
    tags: [
      'Proxmox VE (LXC / QEMU / RBAC)',
      'Docker & Docker Compose',
      'Kubernetes (Kind)',
      'Cloud-Init (Seed ISO)',
      'AWS VPC / EC2',
    ],
  },

  // ============================================================================
  // DOMAINE 3 — SÉCURITÉ RÉSEAU, SUPERVISION NOC & AUTOMATISATION NETOPS (3 blocs)
  // ============================================================================
  {
    id: 'detection-intrusions-siem',
    categoryId: 'securite-noc-netops',
    roleLensId: 'securite-noc-netops',
    tier: 'operational',
    nom: {
      fr: 'Détection d’Intrusions & SIEM',
      en: 'Intrusion Detection & SIEM',
    },
    evidenceSummary: {
      fr: 'Sonde Suricata IDS DPI sur flux SPAN, SIEM/HIDS Wazuh (FIM), centralisation RSyslog et forensics SQL ClickHouse.',
      en: 'Suricata IDS DPI sensor on SPAN traffic, Wazuh SIEM/HIDS (FIM), centralized RSyslog, and ClickHouse L7 SQL forensics.',
    },
    projectIds: [
      'architecture-noc-soc-360-lab',
      'siem-wazuh-rsyslog',
    ],
    themeIds: ['securite-noc-netops'],
    tags: [
      'Suricata IDS (DPI L7)',
      'Wazuh SIEM / HIDS (FIM)',
      'RSyslog Centralisé',
      'ClickHouse Forensics L7',
      'Détection SQLi / Nmap / SSH',
    ],
  },
  {
    id: 'supervision-noc-observabilite',
    categoryId: 'securite-noc-netops',
    roleLensId: 'securite-noc-netops',
    tier: 'advanced',
    nom: {
      fr: 'Supervision NOC & Observabilité',
      en: 'NOC Monitoring & Observability',
    },
    evidenceSummary: {
      fr: 'Collecte haute fréquence (5s) Prometheus/Blackbox, Grafana Alerting-as-Code, Grafana Alloy, VictoriaMetrics et Loki.',
      en: 'High-frequency (5s) Prometheus/Blackbox probing, Grafana Alerting-as-Code, Grafana Alloy, VictoriaMetrics, and Loki.',
    },
    projectIds: [
      'supervision-securite-remediation-proxmox',
      'architecture-noc-soc-360-lab',
    ],
    themeIds: ['securite-noc-netops'],
    tags: [
      'Prometheus & Blackbox Exporter',
      'Grafana & Node Graph',
      'Grafana Alloy',
      'VictoriaMetrics (TSDB)',
      'Grafana Loki & Alerting-as-Code',
    ],
  },
  {
    id: 'automatisation-netops-resilience',
    categoryId: 'securite-noc-netops',
    roleLensId: 'securite-noc-netops',
    tier: 'advanced',
    nom: {
      fr: 'Automatisation NetOps & Résilience',
      en: 'NetOps Automation & Resilience',
    },
    evidenceSummary: {
      fr: 'Moteur Python SOAR d’auto-réparation (< 10s), quarantaine IP pfSense/iptables, orchestration Bash/PowerShell, Ansible et Terraform.',
      en: 'Python SOAR self-healing engine (< 10s), surgical pfSense/iptables IP quarantine, Bash/PowerShell scripting, Ansible, and Terraform.',
    },
    projectIds: [
      'supervision-securite-remediation-proxmox',
      'dns-hierarchique-proxmox-bind9',
      'architecture-noc-soc-360-lab',
    ],
    themeIds: ['securite-noc-netops'],
    tags: [
      'Python SOAR & Self-Healing (< 10s)',
      'Quarantaine IP (PF / iptables)',
      'Bash & PowerShell',
      'Ansible',
      'Terraform',
    ],
  },
];

export function getSkillsByCategory(categoryId = 'all') {
  if (!categoryId || categoryId === 'all') return skills;
  return skills.filter((s) => s.categoryId === categoryId);
}
