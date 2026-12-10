import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext.jsx';
import styles from './ArchitectureDiagram.module.css';

const DIAGRAMS = {
  'cisco-multi-vlan': {
    viewBox: '0 0 640 316',
    layers: [
      { id: 'l1', y: 12, h: 64, label: { fr: 'L1 · COMMUTATION MATÉRIELLE 802.1Q', en: 'L1 · HARDWARE 802.1Q SWITCHING' } },
      { id: 'l2', y: 88, h: 64, label: { fr: 'L2 · HYPERVISEUR VLAN-AWARE', en: 'L2 · VLAN-AWARE HYPERVISOR' } },
      { id: 'l3', y: 164, h: 64, label: { fr: 'L3 · ROUTAGE INTER-VLAN & SERVICES', en: 'L3 · INTER-VLAN ROUTING & SERVICES' } },
      { id: 'l4', y: 240, h: 64, label: { fr: 'L4 · VPN SITE-TO-SITE, AAA & MÉTROLOGIE', en: 'L4 · SITE-TO-SITE VPN, AAA & METROLOGY' } },
    ],
    nodes: [
      {
        id: 'cisco-2950',
        x: 24,
        y: 32,
        w: 592,
        h: 36,
        accent: 'cyan',
        title: 'Cisco Catalyst 2950G — Trunk 802.1Q (Fa0/1) & STP Portfast',
        sub: 'VLAN 10 Étudiants · VLAN 20 Personnel · VLAN 30 Visiteurs',
        layer: { fr: 'Switch Physique L2', en: 'Physical L2 Switch' },
        protocol: 'IEEE 802.1Q · STP Portfast',
        metric: '3 VLANs Isolés',
        role: {
          fr: 'Assure la segmentation matérielle des 3 domaines de diffusion et véhicule les trames taguées vers Proxmox via le trunk Fa0/1.',
          en: 'Enforces hardware broadcast isolation across 3 VLANs and trunks tagged 802.1Q frames over Fa0/1 into Proxmox.',
        },
      },
      {
        id: 'vmbr2',
        x: 112,
        y: 108,
        w: 416,
        h: 36,
        accent: 'blue',
        title: 'Proxmox VE — Bridge VLAN-Aware (vmbr2)',
        sub: 'Passerelle Hybride Physique ↔ Interfaces Virtuelles Taguées 802.1Q',
        layer: { fr: 'Commutation Virtuelle', en: 'Virtual Switching' },
        protocol: 'Linux Bridge · VLAN Filtering',
        metric: 'Transport Multi-VLAN',
        role: {
          fr: 'Prolonge les VLANs 10/20/30 du switch Cisco physique directement sur les interfaces virtuelles de la plateforme Proxmox VE.',
          en: 'Extends physical Cisco VLANs 10/20/30 transparently onto virtual interfaces inside the Proxmox VE host.',
        },
      },
      {
        id: 'linux-router',
        x: 24,
        y: 184,
        w: 592,
        h: 36,
        accent: 'emerald',
        title: 'Routeur Linux Ubuntu (Router-on-a-Stick · Netplan)',
        sub: 'ISC-DHCP Multi-Pools · Cache DNS BIND9 · NAT Masquerade & Filtrage Stateful/MAC',
        layer: { fr: 'Routage L3 & Filtrage', en: 'L3 Routing & Filtering' },
        protocol: 'DHCP :67 · DNS :53 · iptables',
        metric: 'Filtrage Inter-VLAN',
        role: {
          fr: 'Gère le routage inter-VLAN, l’attribution IP dédiée par sous-réseau, le NAT sortant et le filtrage par état et adresse MAC.',
          en: 'Handles inter-VLAN routing, per-VLAN DHCP leases, outbound NAT masquerade, and stateful + MAC-based access policies.',
        },
      },
      {
        id: 'pfsense-vpn',
        x: 24,
        y: 260,
        w: 192,
        h: 36,
        accent: 'amber',
        title: 'pfSense OpenVPN S2S',
        sub: 'Tunnel Chiffré Inter-Sites',
        layer: { fr: 'Interconnexion Chiffrée', en: 'Encrypted Site-to-Site' },
        protocol: 'OpenVPN UDP :1194 · TLS',
        metric: 'Liaison Inter-Sites',
        role: {
          fr: 'Interconnecte deux sites distants via un tunnel chiffré OpenVPN Site-to-Site établi entre passerelles pfSense.',
          en: 'Links remote network sites over an encrypted Site-to-Site OpenVPN tunnel established between pfSense gateways.',
        },
      },
      {
        id: 'aaa-radius',
        x: 230,
        y: 260,
        w: 196,
        h: 36,
        accent: 'purple',
        title: 'FreeRADIUS + OpenLDAP',
        sub: 'Portail Captif AAA',
        layer: { fr: 'Authentification Centralisée', en: 'Centralized AAA' },
        protocol: 'RADIUS :1812 · LDAP :389',
        metric: 'Contrôle d’Accès',
        role: {
          fr: 'Authentifie les utilisateurs du portail captif contre l’annuaire OpenLDAP avant d’autoriser la sortie réseau.',
          en: 'Authenticates captive portal sessions against OpenLDAP before granting network egress.',
        },
      },
      {
        id: 'ntopng',
        x: 440,
        y: 260,
        w: 176,
        h: 36,
        accent: 'cyan',
        title: 'NTOPng LAN',
        sub: 'Métrologie & Flux DPI',
        layer: { fr: 'Visibilité Trafic', en: 'Traffic Metrology' },
        protocol: 'Web UI :3000 · nDPI',
        metric: 'Inspection Flux LAN',
        role: {
          fr: 'Fournit la cartographie temps réel des débits, protocoles applicatifs et top talkers sur l’ensemble des VLANs.',
          en: 'Delivers real-time bandwidth visibility, application protocol breakdown, and top-talker analytics across VLANs.',
        },
      },
    ],
    edges: [
      { from: 'cisco-2950', to: 'vmbr2', label: 'Trunk Fa0/1' },
      { from: 'vmbr2', to: 'linux-router', label: 'VLAN 10/20/30' },
      { from: 'linux-router', to: 'pfsense-vpn' },
      { from: 'linux-router', to: 'aaa-radius' },
      { from: 'linux-router', to: 'ntopng' },
    ],
  },

  'noc-soc-360': {
    viewBox: '0 0 640 316',
    layers: [
      { id: 'l1', y: 12, h: 64, label: { fr: 'L1 · SDN & SERVICES CONTENEURISÉS', en: 'L1 · SDN & CONTAINER WORKLOADS' } },
      { id: 'l2', y: 88, h: 64, label: { fr: 'L2 · CAPTURE SPAN & INSPECTION DPI', en: 'L2 · SPAN CAPTURE & DPI' } },
      { id: 'l3', y: 164, h: 64, label: { fr: 'L3 · STOCKAGE 3 MOTEURS NOC/SOC', en: 'L3 · 3-ENGINE NOC/SOC STORAGE' } },
      { id: 'l4', y: 240, h: 64, label: { fr: 'L4 · ALERTING-AS-CODE & SOAR', en: 'L4 · ALERTING-AS-CODE & SOAR' } },
    ],
    nodes: [
      {
        id: 'mininet-ovs',
        x: 24,
        y: 32,
        w: 274,
        h: 36,
        accent: 'cyan',
        title: 'Mininet / Open vSwitch (s1)',
        sub: 'Trafic L2–L7 · Port Mirroring SPAN',
        layer: { fr: 'Couche Réseau SDN', en: 'SDN Network Layer' },
        protocol: 'OpenFlow · veth span0-ovs',
        metric: '100% RX Miroré',
        role: {
          fr: 'Simule les flux L2–L7 (SQLi, scans Nmap, scanners applicatifs) et duplique intégralement les trames via Port Mirroring SPAN.',
          en: 'Simulates L2–L7 traffic (SQLi, Nmap scans, web scanners) and mirrors 100% of RX frames via OVS SPAN port mirroring.',
        },
      },
      {
        id: 'kind-k8s',
        x: 342,
        y: 32,
        w: 274,
        h: 36,
        accent: 'blue',
        title: 'Kubernetes (Kind)',
        sub: 'Microservices & Télémétrie Pods',
        layer: { fr: 'Services Orchestrés', en: 'Orchestrated Services' },
        protocol: 'HTTP/80 · Containerd Logs',
        metric: 'Corrélation Pods ↔ IDS',
        role: {
          fr: 'Héberge les microservices cibles et expose les métriques et journaux de pods corrélés directement aux alertes réseau.',
          en: 'Hosts target microservices and emits pod logs and telemetry correlated directly with network IDS alerts.',
        },
      },
      {
        id: 'suricata',
        x: 24,
        y: 108,
        w: 274,
        h: 36,
        accent: 'amber',
        title: 'Suricata IDS (DPI L7)',
        sub: 'eve.json · Détection SQLi / Nmap',
        layer: { fr: 'Sonde IDS / DPI', en: 'IDS / DPI Sensor' },
        protocol: 'SPAN veth · eve.json',
        metric: 'Inspection DPI Temps Réel',
        role: {
          fr: 'Analyse en profondeur chaque paquet dupliqué (signatures ET/custom) et produit des alertes JSON structurées.',
          en: 'Performs deep packet inspection on mirrored frames (ET/custom rules) and emits structured eve.json alerts.',
        },
      },
      {
        id: 'alloy',
        x: 342,
        y: 108,
        w: 274,
        h: 36,
        accent: 'cyan',
        title: 'Grafana Alloy Collector',
        sub: 'Pipeline Unifié Métriques + Logs',
        layer: { fr: 'Collecte & Routage', en: 'Unified Ingestion' },
        protocol: 'OTLP · Prometheus RemoteWrite',
        metric: '1 Collecteur · 3 Moteurs',
        role: {
          fr: 'Ingère, enrichit et route les métriques NOC, les alertes Suricata eve.json et les journaux K8s vers 3 moteurs spécialisés.',
          en: 'Ingests, enriches, and routes NOC metrics, Suricata eve.json alerts, and K8s streams to three specialized backends.',
        },
      },
      {
        id: 'vm',
        x: 24,
        y: 184,
        w: 182,
        h: 36,
        accent: 'cyan',
        title: 'VictoriaMetrics',
        sub: 'TSDB NOC Haute Perf',
        layer: { fr: 'Séries Temporelles', en: 'Time-Series Storage' },
        protocol: 'HTTP :8428 · PromQL',
        metric: 'Haute Résolution',
        role: {
          fr: 'Stocke les séries temporelles haute résolution des sondes système, interfaces OVS et microservices Kubernetes.',
          en: 'Stores high-resolution time-series metrics for system probes, OVS interfaces, and Kubernetes pods.',
        },
      },
      {
        id: 'loki',
        x: 229,
        y: 184,
        w: 182,
        h: 36,
        accent: 'blue',
        title: 'Grafana Loki',
        sub: 'Logs K8s & eve.json',
        layer: { fr: 'Centralisation Journaux', en: 'Log Aggregation' },
        protocol: 'HTTP :3100 · LogQL',
        metric: 'Indexation par Labels',
        role: {
          fr: 'Agrège les journaux Kubernetes Kind et les alertes Suricata eve.json pour corrélation instantanée dans Grafana.',
          en: 'Aggregates Kind Kubernetes logs and Suricata eve.json alerts for instant LogQL correlation in Grafana.',
        },
      },
      {
        id: 'clickhouse',
        x: 434,
        y: 184,
        w: 182,
        h: 36,
        accent: 'purple',
        title: 'ClickHouse SQL',
        sub: 'Forensics L7 Analytique',
        layer: { fr: 'Forensics L7', en: 'L7 Forensics Engine' },
        protocol: 'HTTP :8123 · SQL OLAP',
        metric: 'Requêtes L7 Sub-Seconde',
        role: {
          fr: 'Archive les événements HTTP/DNS/TLS structurés pour la chasse aux menaces et l’investigation SQL post-incident.',
          en: 'Archives structured HTTP/DNS/TLS events for threat hunting and sub-second SQL post-incident forensics.',
        },
      },
      {
        id: 'alerting-soar',
        x: 112,
        y: 260,
        w: 416,
        h: 36,
        accent: 'emerald',
        title: 'Grafana Unified Alerting-as-Code → Webhook SOAR',
        sub: 'SecOps 0s (Critique) · NetOps 30s (Infrastructure)',
        layer: { fr: 'Détection & Remédiation', en: 'Alerting & SOAR Response' },
        protocol: 'YAML Provisioning · HTTP Webhook',
        metric: 'SecOps 0s / NetOps 30s',
        role: {
          fr: 'Règles versionnées en Git déclenchant des notifications SecOps immédiates (0s) et des actions Webhook SOAR.',
          en: 'Git-versioned alert rules triggering zero-delay SecOps escalation (0s) and automated SOAR webhook playbooks.',
        },
      },
    ],
    edges: [
      { from: 'mininet-ovs', to: 'suricata', label: 'SPAN veth' },
      { from: 'mininet-ovs', to: 'alloy' },
      { from: 'kind-k8s', to: 'alloy' },
      { from: 'suricata', to: 'alloy', label: 'eve.json' },
      { from: 'alloy', to: 'vm' },
      { from: 'alloy', to: 'loki' },
      { from: 'alloy', to: 'clickhouse' },
      { from: 'vm', to: 'alerting-soar' },
      { from: 'loki', to: 'alerting-soar' },
      { from: 'clickhouse', to: 'alerting-soar' },
    ],
  },

  'proxmox-soar': {
    viewBox: '0 0 640 316',
    layers: [
      { id: 'l1', y: 12, h: 64, label: { fr: 'L1 · INFRASTRUCTURE RÉSEAU VIRTUALISÉE (PROXMOX VE)', en: 'L1 · VIRTUALIZED NETWORK SERVICES (PROXMOX VE)' } },
      { id: 'l2', y: 88, h: 64, label: { fr: 'L2 · SUPERVISION NOC HAUTE FRÉQUENCE (5s)', en: 'L2 · HIGH-FREQUENCY NOC MONITORING (5s)' } },
      { id: 'l3', y: 164, h: 64, label: { fr: 'L3 · CORRÉLATION & MOTEUR NETOPS/SOAR', en: 'L3 · CORRELATION & NETOPS/SOAR ENGINE' } },
      { id: 'l4', y: 240, h: 64, label: { fr: 'L4 · AUTO-RÉPARATION & QUARANTAINE CHIRURGICALE', en: 'L4 · SELF-HEALING & SURGICAL QUARANTINE' } },
    ],
    nodes: [
      {
        id: 'pve-cluster',
        x: 24,
        y: 32,
        w: 592,
        h: 36,
        accent: 'cyan',
        title: 'Cluster Proxmox VE · Services Réseaux Critiques Cloisonnés RBAC',
        sub: 'pfSense · OpenLDAP (:389) · FreeRADIUS (:1812) · Hiérarchie DNS BIND9 (:53)',
        layer: { fr: 'Services Cœur Hyperviseur', en: 'Core Virtualized Services' },
        protocol: 'PVE API :8006 · ICMP/TCP/DNS',
        metric: 'Parc Multi-Services',
        role: {
          fr: 'Héberge les services réseaux critiques (pare-feu pfSense, annuaire LDAP, AAA FreeRADIUS et arbre DNS BIND9) isolés par pools RBAC.',
          en: 'Hosts mission-critical network services (pfSense firewall, OpenLDAP, FreeRADIUS AAA, and BIND9 DNS tree) isolated by RBAC pools.',
        },
      },
      {
        id: 'exporters',
        x: 24,
        y: 108,
        w: 274,
        h: 36,
        accent: 'blue',
        title: 'Prometheus (5s) + Blackbox / PVE',
        sub: 'Sondes ICMP, TCP, HTTP, DNS & Hyperviseur',
        layer: { fr: 'Collecte Télémétrie 5s', en: '5s Telemetry Collection' },
        protocol: 'HTTP :9090 · :9115 · :9221',
        metric: 'Scrape Interval 5s',
        role: {
          fr: 'Interroge toutes les 5 secondes l’état des daemons critiques (slapd, named, freeradius) et les compteurs de l’hyperviseur.',
          en: 'Polls critical daemon health (slapd, named, freeradius) and hypervisor metrics every 5 seconds for rapid incident detection.',
        },
      },
      {
        id: 'grafana-v7',
        x: 342,
        y: 108,
        w: 274,
        h: 36,
        accent: 'cyan',
        title: 'Grafana Node Graph',
        sub: 'Topologie NOC Live & Alerting SOC',
        layer: { fr: 'Visualisation NOC/SOC', en: 'NOC/SOC Visualization' },
        protocol: 'HTTP :3000 · Alertmanager',
        metric: 'Vue Topologique Live',
        role: {
          fr: 'Restitue la santé du parc en temps réel via Node Graph interactif et transmet les webhooks d’alertes au moteur SOAR.',
          en: 'Visualizes service topology health in real time via interactive Node Graph and dispatches alert webhooks to the SOAR engine.',
        },
      },
      {
        id: 'soar-engine',
        x: 112,
        y: 184,
        w: 416,
        h: 36,
        accent: 'amber',
        title: 'Moteur SOAR Python — Score de Risque Corrélé (0–100)',
        sub: 'Corrélation Multi-Signaux · Anti-Crash-Loop (3 min) · Notification Audit',
        layer: { fr: 'Décision Automatisée SOAR', en: 'Automated SOAR Brain' },
        protocol: 'HTTP Webhook · SSH / API',
        metric: 'Score 0–100 · Cooldown 3m',
        role: {
          fr: 'Corrèle pannes de daemons et rafales malveillantes pour arbitrer entre auto-réparation ciblée et quarantaine IP.',
          en: 'Correlates daemon failures and attack bursts to trigger targeted service self-healing or surgical IP quarantine.',
        },
      },
      {
        id: 'self-healing',
        x: 24,
        y: 260,
        w: 274,
        h: 36,
        accent: 'emerald',
        title: 'Self-Healing SSH / API (< 10s)',
        sub: 'Relance slapd · named · freeradius',
        layer: { fr: 'Auto-Réparation NetOps', en: 'NetOps Self-Healing' },
        protocol: 'SSH Key · systemd restart',
        metric: 'MTTR < 10 secondes',
        role: {
          fr: 'Redémarre automatiquement les services défaillants sous 10s avec protection anti-crash-loop (3 min) évitant toute oscillation.',
          en: 'Automatically restarts failed services within 10s while enforcing a 3-minute anti-crash-loop circuit breaker.',
        },
      },
      {
        id: 'quarantine',
        x: 342,
        y: 260,
        w: 274,
        h: 36,
        accent: 'purple',
        title: 'Quarantaine PF <soc_quarantine>',
        sub: 'pfSense PF & iptables (53, 80, 389, 1812)',
        layer: { fr: 'Confinement Chirurgical', en: 'Surgical Containment' },
        protocol: 'pfctl table · iptables DROP',
        metric: 'Zéro coupure Admin',
        role: {
          fr: 'Bloque les IP attaquantes strictement sur les ports de service sans interrompre les flux d’administration légitimes.',
          en: 'Blocks attacker IPs strictly on service ports (53, 80, 389, 1812) while preserving legitimate management access.',
        },
      },
    ],
    edges: [
      { from: 'pve-cluster', to: 'exporters', label: '5s scrape' },
      { from: 'exporters', to: 'grafana-v7' },
      { from: 'grafana-v7', to: 'soar-engine', label: 'Webhook' },
      { from: 'exporters', to: 'soar-engine', label: 'Alerts' },
      { from: 'soar-engine', to: 'self-healing', label: '< 10s' },
      { from: 'soar-engine', to: 'quarantine', label: 'pfctl' },
    ],
  },

  'bind9-hierarchy': {
    viewBox: '0 0 640 316',
    layers: [
      { id: 'l1', y: 12, h: 64, label: { fr: 'L1 · ORCHESTRATION BASH & GOUVERNANCE RBAC', en: 'L1 · BASH ORCHESTRATION & RBAC GOVERNANCE' } },
      { id: 'l2', y: 88, h: 64, label: { fr: 'L2 · AUTORITÉ RACINE PRIVÉE (ROOT)', en: 'L2 · PRIVATE ROOT AUTHORITY' } },
      { id: 'l3', y: 164, h: 64, label: { fr: 'L3 · REGISTRES ccTLD & FÉDÉRATION MULTI-TLD', en: 'L3 · ccTLD REGISTRIES & MULTI-TLD FEDERATION' } },
      { id: 'l4', y: 240, h: 64, label: { fr: 'L4 · ZONES SLD, FEUILLES & VALIDATION ITÉRATIVE', en: 'L4 · SLD ZONES, LEAF DOMAINS & ITERATIVE TESTS' } },
    ],
    nodes: [
      {
        id: 'bash-orch',
        x: 24,
        y: 32,
        w: 288,
        h: 36,
        accent: 'cyan',
        title: 'Orchestration Bash Automatisée',
        sub: 'Clonage Template Debian · Zones BIND9 & Glue',
        layer: { fr: 'Provisioning Automatisé', en: 'Automated Provisioning' },
        protocol: 'Bridge vmbr1 · BIND9 · root.hints',
        metric: 'Déploiement Reproductible',
        role: {
          fr: 'Automatise la création du réseau dédié, le déploiement des nœuds Debian et la génération cohérente des zones BIND9, Glue Records et root.hints.',
          en: 'Automates dedicated bridge setup, Debian node cloning, and consistent generation of BIND9 zone files, Glue Records, and root.hints.',
        },
      },
      {
        id: 'pve-rbac',
        x: 332,
        y: 32,
        w: 284,
        h: 36,
        accent: 'purple',
        title: 'Proxmox VE · Gouvernance RBAC',
        sub: 'Pools Cloisonnés & Permissions @pve',
        layer: { fr: 'Gouvernance Multi-Admin', en: 'Multi-Admin Governance' },
        protocol: 'Proxmox ACLs · @pve',
        metric: 'Cloisonnement Équipes',
        role: {
          fr: 'Sépare les responsabilités d’exploitation des zones par domaine grâce à des pools de ressources et rôles RBAC Proxmox dédiés.',
          en: 'Separates operational ownership per DNS domain using scoped Proxmox VE resource pools and dedicated @pve RBAC roles.',
        },
      },
      {
        id: 'root-dns',
        x: 112,
        y: 108,
        w: 416,
        h: 36,
        accent: 'amber',
        title: 'Serveur Racine Privé (Zone "." — D.ROOT-SERVERS.NET.)',
        sub: 'Point d’Ancrage Itératif · Délégation NS & Glue Records',
        layer: { fr: 'Niveau 1 · Racine DNS', en: 'Tier 1 · DNS Root' },
        protocol: 'DNS UDP/TCP :53 · NS/A',
        metric: 'Autorité Racine Privée',
        role: {
          fr: 'Traite les requêtes itératives initiales et délègue proprement la résolution vers chaque serveur autoritaire de TLD.',
          en: 'Handles initial iterative queries and delegates resolution cleanly to each authoritative ccTLD nameserver.',
        },
      },
      {
        id: 'tlds',
        x: 24,
        y: 184,
        w: 592,
        h: 36,
        accent: 'blue',
        title: 'Registres ccTLD Autoritaires (.ma · .ml · .ci · .gn) & Fédération Multi-TLD',
        sub: 'Délégation de Zones Secondaires · ACLs de Transfert & Interconnexion',
        layer: { fr: 'Niveau 2 · ccTLD', en: 'Tier 2 · ccTLD Layer' },
        protocol: 'DNS :53 · Glue Records · AXFR',
        metric: 'Fédération Inter-TLD',
        role: {
          fr: 'Exploite les zones nationales simulées et fédère la résolution croisée avec les registres partenaires.',
          en: 'Operates simulated national TLD registries and federates cross-domain resolution with peer TLD infrastructures.',
        },
      },
      {
        id: 'slds',
        x: 24,
        y: 260,
        w: 274,
        h: 36,
        accent: 'cyan',
        title: 'Domaines SLD Autoritaires',
        sub: 'Zones Secondaires & Délégation Métiers',
        layer: { fr: 'Niveau 3 · Domaines SLD', en: 'Tier 3 · SLD Zones' },
        protocol: 'DNS :53 · SOA/NS/A',
        metric: 'Délégation Hiérarchique',
        role: {
          fr: 'Administre les domaines de second niveau (mbarry.ma, etc.) et délègue chaque sous-domaine vers ses serveurs feuilles dédiés.',
          en: 'Manages second-level domains (mbarry.ma, etc.) and delegates each organizational unit down to its dedicated leaf nameservers.',
        },
      },
      {
        id: 'leaves',
        x: 342,
        y: 260,
        w: 274,
        h: 36,
        accent: 'emerald',
        title: 'Sous-Domaines Feuilles & Audit',
        sub: 'it.* · rh.* — Validation dig +trace',
        layer: { fr: 'Niveau 4 · Feuilles & Tests', en: 'Tier 4 · Leaf Zones' },
        protocol: 'dig +trace · Enregistrements A/MX',
        metric: 'Chaîne 4 Niveaux Validée',
        role: {
          fr: 'Délivre la résolution autoritaire finale des services métiers (it.*, rh.*), vérifiée de bout en bout par dig +trace.',
          en: 'Delivers final authoritative resolution for business subdomains (it.*, rh.*), verified end-to-end with dig +trace.',
        },
      },
    ],
    edges: [
      { from: 'bash-orch', to: 'root-dns', label: 'Provision' },
      { from: 'pve-rbac', to: 'root-dns' },
      { from: 'root-dns', to: 'tlds', label: 'NS + Glue' },
      { from: 'tlds', to: 'slds', label: 'Delegate' },
      { from: 'slds', to: 'leaves', label: 'dig +trace' },
    ],
  },

  'ispconfig-services': {
    viewBox: '0 0 640 316',
    layers: [
      { id: 'l1', y: 12, h: 64, label: { fr: 'L1 · PROVISIONING CLOUD-INIT & ACCÈS SÉCURISÉ', en: 'L1 · CLOUD-INIT PROVISIONING & SECURE ACCESS' } },
      { id: 'l2', y: 88, h: 64, label: { fr: 'L2 · RÉSOLUTION DNS AUTORITAIRE (BIND9)', en: 'L2 · AUTHORITATIVE DNS RESOLUTION (BIND9)' } },
      { id: 'l3', y: 164, h: 64, label: { fr: 'L3 · HÉBERGEMENT WEB ISOLÉ & ACCÉLÉRATION', en: 'L3 · ISOLATED WEB HOSTING & CACHING' } },
      { id: 'l4', y: 240, h: 64, label: { fr: 'L4 · MESSAGERIE D’ENTREPRISE & SAUVEGARDES', en: 'L4 · ENTERPRISE MAIL & BACKUPS' } },
    ],
    nodes: [
      {
        id: 'cloud-init',
        x: 24,
        y: 32,
        w: 274,
        h: 36,
        accent: 'cyan',
        title: 'Cloud-Init (Seed ISO) & Bash',
        sub: 'Déploiement Automatisé Reproductible',
        layer: { fr: 'Provisioning Système', en: 'System Provisioning' },
        protocol: 'YAML user-data · Bash',
        metric: 'Setup Sans Friction',
        role: {
          fr: 'Initialise automatiquement le serveur Linux, la configuration réseau, les paquets de base et la pile de services mutualisés.',
          en: 'Automatically bootstraps the Linux host, network settings, base hardening, and the multi-tenant service stack.',
        },
      },
      {
        id: 'ispconfig-admin',
        x: 342,
        y: 32,
        w: 274,
        h: 36,
        accent: 'purple',
        title: 'ISPConfig 3 & SSH/SFTP ed25519',
        sub: 'Gouvernance Multi-Tenant & Cloisonnement',
        layer: { fr: 'Administration & Accès', en: 'Control Plane & Access' },
        protocol: 'HTTPS :8080 · SSH/SFTP ed25519',
        metric: 'Isolation par Client',
        role: {
          fr: 'Centralise l’administration des domaines, boîtes mail et comptes clients avec accès SFTP cloisonné par clés ed25519.',
          en: 'Centralizes domain, mailbox, and tenant provisioning with user-isolated SFTP access secured by ed25519 keys.',
        },
      },
      {
        id: 'bind9-auth',
        x: 72,
        y: 108,
        w: 496,
        h: 36,
        accent: 'amber',
        title: 'Serveur DNS Autoritaire ISC BIND9 — Zones A / NS / MX & Peering',
        sub: 'Résolution Multi-Domaines (elhadji.sn · universite.sn) & Interconnexion',
        layer: { fr: 'Service DNS Autoritaire', en: 'Authoritative DNS Service' },
        protocol: 'DNS UDP/TCP :53 · A / NS / MX',
        metric: 'Peering Inter-Serveurs',
        role: {
          fr: 'Publie les enregistrements autoritaires des sites et serveurs de messagerie et assure l’interconnexion DNS avec des serveurs tiers.',
          en: 'Serves authoritative web and mail records across hosted domains and peers DNS resolution with external servers.',
        },
      },
      {
        id: 'lemp-stack',
        x: 24,
        y: 184,
        w: 274,
        h: 36,
        accent: 'blue',
        title: 'Nginx + PHP-FPM Isolé (LEMP)',
        sub: 'VHosts Multi-Domaines & MariaDB',
        layer: { fr: 'Couche Web Mutualisée', en: 'Multi-Tenant Web Tier' },
        protocol: 'HTTP/HTTPS :80/:443 · FastCGI',
        metric: 'Pools PHP-FPM Dédiés',
        role: {
          fr: 'Exécute chaque site dans son propre pool PHP-FPM et utilisateur Linux afin d’empêcher toute élévation latérale entre clients.',
          en: 'Runs each hosted domain under its own PHP-FPM pool and Linux user to prevent lateral movement between tenants.',
        },
      },
      {
        id: 'redis-cache',
        x: 342,
        y: 184,
        w: 274,
        h: 36,
        accent: 'emerald',
        title: 'Redis Object Cache (RAM)',
        sub: 'Accélération Requêtes & Haute Réactivité',
        layer: { fr: 'Cache Mémoire', en: 'In-Memory Caching' },
        protocol: 'Redis TCP :6379 (Local)',
        metric: 'Latence < 0,5 ms',
        role: {
          fr: 'Décharge MariaDB en servant les objets applicatifs directement depuis la mémoire vive sous la demi-milliseconde.',
          en: 'Offloads MariaDB by serving cached application objects directly from memory in under half a millisecond.',
        },
      },
      {
        id: 'mail-stack',
        x: 24,
        y: 260,
        w: 368,
        h: 36,
        accent: 'cyan',
        title: 'Postfix SMTP + Dovecot IMAP + Rspamd + Roundcube',
        sub: 'Relais Inter-Domaines, Filtrage Antispam & Webmail',
        layer: { fr: 'Chaîne Messagerie', en: 'Enterprise Mail Stack' },
        protocol: 'SMTP :25/:587 · IMAP :993 · LMTP',
        metric: 'Messagerie Complète',
        role: {
          fr: 'Assure le transport SMTP sécurisé, le stockage IMAP/LMTP, le filtrage Rspamd et l’accès webmail Roundcube pour chaque domaine.',
          en: 'Handles secure SMTP delivery, IMAP/LMTP storage, Rspamd spam filtering, and Roundcube webmail across hosted domains.',
        },
      },
      {
        id: 'backups',
        x: 412,
        y: 260,
        w: 204,
        h: 36,
        accent: 'emerald',
        title: 'Backups Automatisés',
        sub: 'Rétention Quotidienne 7 Jours',
        layer: { fr: 'Continuité d’Activité', en: 'Backup & Continuity' },
        protocol: 'Cron · Dump SQL & Fichiers',
        metric: 'Rétention 7j Auto',
        role: {
          fr: 'Planifie des sauvegardes quotidiennes automatiques des bases de données et arborescences web avec rotation sur 7 jours.',
          en: 'Schedules automated daily backups of databases and web roots with rolling 7-day retention.',
        },
      },
    ],
    edges: [
      { from: 'cloud-init', to: 'bind9-auth', label: 'Bootstrap' },
      { from: 'ispconfig-admin', to: 'bind9-auth', label: 'Zones' },
      { from: 'bind9-auth', to: 'lemp-stack', label: 'A / NS' },
      { from: 'bind9-auth', to: 'mail-stack', label: 'MX' },
      { from: 'lemp-stack', to: 'redis-cache', label: '< 0.5 ms' },
      { from: 'lemp-stack', to: 'backups' },
      { from: 'mail-stack', to: 'backups' },
    ],
  },

  'wazuh-rsyslog': {
    viewBox: '0 0 640 316',
    layers: [
      { id: 'l1', y: 12, h: 64, label: { fr: 'L1 · HÔTES LINUX & SURFACES D’AUTHENTIFICATION', en: 'L1 · LINUX HOSTS & AUTH SURFACES' } },
      { id: 'l2', y: 88, h: 64, label: { fr: 'L2 · COLLECTE CENTRALISÉE & AGENTS HIDS', en: 'L2 · CENTRALIZED FORWARDING & HIDS AGENTS' } },
      { id: 'l3', y: 164, h: 64, label: { fr: 'L3 · MOTEUR SIEM WAZUH & CORRÉLATION', en: 'L3 · WAZUH SIEM ENGINE & CORRELATION' } },
      { id: 'l4', y: 240, h: 64, label: { fr: 'L4 · ANALYSE PYTHON & QUALIFICATION SOC', en: 'L4 · PYTHON ANALYSIS & SOC TRIAGE' } },
    ],
    nodes: [
      {
        id: 'linux-hosts',
        x: 24,
        y: 32,
        w: 344,
        h: 36,
        accent: 'cyan',
        title: 'Serveurs Linux Multi-Hôtes (Debian / Ubuntu)',
        sub: '/var/log/auth.log · syslog · Journaux Système',
        layer: { fr: 'Sources de Journaux', en: 'Log Sources' },
        protocol: 'Linux Audit · SSHD · Systemd',
        metric: 'Collecte Multi-Serveurs',
        role: {
          fr: 'Génèrent les traces d’authentification SSH, connexions sudo et événements système critiques à protéger contre toute altération.',
          en: 'Emit SSH authentication events, sudo escalations, and critical system telemetry requiring tamper-resistant collection.',
        },
      },
      {
        id: 'ssh-hardening',
        x: 388,
        y: 32,
        w: 228,
        h: 36,
        accent: 'emerald',
        title: 'Durcissement SSH & Hôtes',
        sub: 'Politiques Accès & Intégrité',
        layer: { fr: 'Hygiène Sécurité', en: 'Host Hardening' },
        protocol: 'OpenSSH · PAM · Permissions',
        metric: 'Baseline Sécurité',
        role: {
          fr: 'Réduit la surface d’attaque des hôtes Linux en contrôlant les règles d’accès SSH et les fichiers de configuration sensibles.',
          en: 'Reduces Linux host attack surface by enforcing strict SSH access controls and monitoring critical configuration files.',
        },
      },
      {
        id: 'rsyslog',
        x: 24,
        y: 108,
        w: 274,
        h: 36,
        accent: 'blue',
        title: 'Serveur RSyslog Centralisé',
        sub: 'Acheminement & Rétention Multi-Hôtes',
        layer: { fr: 'Transport de Journaux', en: 'Log Transport' },
        protocol: 'Syslog TCP/UDP :514',
        metric: 'Centralisation Fiable',
        role: {
          fr: 'Centralise en temps réel les journaux auth.log et syslog des serveurs Linux vers un collecteur dédié hors des machines sources.',
          en: 'Forwards Linux auth.log and syslog streams in real time into a dedicated collector isolated from source hosts.',
        },
      },
      {
        id: 'wazuh-agents',
        x: 342,
        y: 108,
        w: 274,
        h: 36,
        accent: 'amber',
        title: 'Agents Wazuh HIDS & FIM',
        sub: 'Surveillance Intégrité Fichiers Critiques',
        layer: { fr: 'Détection Hôte', en: 'Host Detection' },
        protocol: 'Wazuh Agent TCP :1514',
        metric: 'FIM Temps Réel',
        role: {
          fr: 'Surveille en continu les empreintes des fichiers système sensibles (/etc/passwd, sshd_config) et remonte toute modification.',
          en: 'Continuously monitors checksums of critical system files (/etc/passwd, sshd_config) and alerts on unauthorized changes.',
        },
      },
      {
        id: 'wazuh-manager',
        x: 72,
        y: 184,
        w: 496,
        h: 36,
        accent: 'purple',
        title: 'Wazuh SIEM Manager — Décodeurs, Règles Brute-Force SSH & Conformité',
        sub: 'Corrélation Multi-Signaux · Escalades de Privilèges & Alerting Sécurité',
        layer: { fr: 'Moteur SIEM / XDR', en: 'SIEM / XDR Engine' },
        protocol: 'Rulesets XML · Alerts JSON',
        metric: 'Détection Brute-Force & FIM',
        role: {
          fr: 'Décode et corrèle les événements collectés pour déclencher des alertes qualifiées sur attaques SSH, FIM et élévations de privilèges.',
          en: 'Decodes and correlates ingested telemetry to raise structured alerts on SSH brute-force, FIM changes, and privilege escalation.',
        },
      },
      {
        id: 'python-parser',
        x: 24,
        y: 260,
        w: 274,
        h: 36,
        accent: 'cyan',
        title: 'Scripts Python Regex & Parsing',
        sub: 'Extraction Automatisée d’Anomalies',
        layer: { fr: 'Automatisation Audit', en: 'Audit Automation' },
        protocol: 'Python 3 · Regex Engine',
        metric: 'Triage Rapide Gros Volumes',
        role: {
          fr: 'Filtre et agrège automatiquement de larges volumes de logs pour extraire IP suspectes, motifs d’échec SSH et indicateurs clés.',
          en: 'Automatically parses high-volume log archives to surface suspicious source IPs, SSH failure patterns, and key indicators.',
        },
      },
      {
        id: 'soc-triage',
        x: 342,
        y: 260,
        w: 274,
        h: 36,
        accent: 'emerald',
        title: 'Qualification SOC & Threat Hunting',
        sub: 'Synthèse Incidents & Recommandations',
        layer: { fr: 'Exploitation SOC', en: 'SOC Operations' },
        protocol: 'Playbooks · Rapport Audit',
        metric: 'Visibilité Post-Incident',
        role: {
          fr: 'Transforme les alertes brutes en diagnostics exploitables pour la remédiation réseau et le durcissement continu des serveurs.',
          en: 'Turns raw SIEM alerts into actionable incident findings guiding network containment and continuous host hardening.',
        },
      },
    ],
    edges: [
      { from: 'linux-hosts', to: 'rsyslog', label: 'TCP/UDP 514' },
      { from: 'linux-hosts', to: 'wazuh-agents', label: 'HIDS / FIM' },
      { from: 'ssh-hardening', to: 'wazuh-agents' },
      { from: 'rsyslog', to: 'wazuh-manager', label: 'Syslog' },
      { from: 'wazuh-agents', to: 'wazuh-manager', label: 'TCP 1514' },
      { from: 'wazuh-manager', to: 'python-parser', label: 'Logs' },
      { from: 'wazuh-manager', to: 'soc-triage', label: 'Alerts' },
      { from: 'python-parser', to: 'soc-triage' },
    ],
  },
};

function getVerticalEdgeLabelPoint(x1, y1, x2, y2) {
  const dy = y2 - y1;
  const targetRatio = Math.min(0.45, Math.max(0.05, 11 / dy));
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 10; i += 1) {
    const mid = (lo + hi) / 2;
    const ratio = 1.5 * mid - 1.5 * mid * mid + mid * mid * mid;
    if (ratio < targetRatio) lo = mid;
    else hi = mid;
  }
  const t = (lo + hi) / 2;
  const xRatio = 3 * (1 - t) * t * t + t * t * t;
  return {
    labelX: x1 + (x2 - x1) * xRatio,
    labelY: y1 + 11,
  };
}

function getAnchor(fromNode, toNode) {
  const fromCx = fromNode.x + fromNode.w / 2;
  const fromCy = fromNode.y + fromNode.h / 2;
  const toCx = toNode.x + toNode.w / 2;
  const toCy = toNode.y + toNode.h / 2;

  // Same row (horizontal edge)
  if (Math.abs(fromCy - toCy) < 12) {
    const goRight = toCx >= fromCx;
    return {
      x1: goRight ? fromNode.x + fromNode.w : fromNode.x,
      y1: fromCy,
      x2: goRight ? toNode.x : toNode.x + toNode.w,
      y2: toCy,
    };
  }

  // Vertical / diagonal flow downward
  const x1 = Math.max(fromNode.x + 28, Math.min(fromNode.x + fromNode.w - 28, toCx));
  const x2 = Math.max(toNode.x + 28, Math.min(toNode.x + toNode.w - 28, fromCx));
  return {
    x1,
    y1: fromNode.y + fromNode.h,
    x2,
    y2: toNode.y,
  };
}

function ArchitectureDiagram({ diagramId }) {
  const { t, pick } = useLanguage();
  const diagram = diagramId ? DIAGRAMS[diagramId] : null;
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [hoveredNodeId, setHoveredNodeId] = useState(null);

  const nodeMap = useMemo(() => {
    if (!diagram) return {};
    return Object.fromEntries(diagram.nodes.map((n) => [n.id, n]));
  }, [diagram]);

  if (!diagram) return null;

  const defaultNode = diagram.nodes[0];
  const activeNodeId =
    hoveredNodeId ||
    (selectedNodeId && nodeMap[selectedNodeId] ? selectedNodeId : defaultNode.id);
  const activeNode = nodeMap[activeNodeId] || defaultNode;

  const isEdgeConnected = (edge) =>
    edge.from === activeNode.id || edge.to === activeNode.id;

  const isNodeRelated = (nodeId) =>
    nodeId === activeNode.id ||
    diagram.edges.some(
      (e) =>
        (e.from === activeNode.id && e.to === nodeId) ||
        (e.to === activeNode.id && e.from === nodeId)
    );

  return (
    <div className={styles.wrapper}>
      <div className={styles.topRow}>
        <span className={styles.hint}>{t('projects.diagramHint')}</span>
      </div>

      <div className={styles.canvasFrame}>
        <svg
          className={styles.svg}
          viewBox={diagram.viewBox}
          role="group"
          aria-label={t('projects.diagramTitle')}
        >
          <defs>
            <pattern
              id={`grid-${diagramId}`}
              width="20"
              height="20"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 20 0 L 0 0 0 20"
                fill="none"
                stroke="rgba(148, 163, 184, 0.06)"
                strokeWidth="0.75"
              />
            </pattern>
            <marker
              id={`arrow-idle-${diagramId}`}
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#475569" />
            </marker>
            <marker
              id={`arrow-active-${diagramId}`}
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#00F5D4" />
            </marker>
          </defs>

          <rect
            x="0"
            y="0"
            width="640"
            height="316"
            rx="10"
            fill="#080E1B"
          />
          <rect
            x="0"
            y="0"
            width="640"
            height="316"
            rx="10"
            fill={`url(#grid-${diagramId})`}
          />

          {/* Layered Swimlanes */}
          {diagram.layers.map((layer) => (
            <g key={layer.id}>
              <rect
                x="10"
                y={layer.y}
                width="620"
                height={layer.h}
                rx="8"
                className={styles.layerBand}
              />
              <text x="20" y={layer.y + 13} className={styles.layerLabel}>
                {pick(layer.label)}
              </text>
            </g>
          ))}

          {/* Edges */}
          {diagram.edges.map((edge, idx) => {
            const fromNode = nodeMap[edge.from];
            const toNode = nodeMap[edge.to];
            if (!fromNode || !toNode) return null;
            const { x1, y1, x2, y2 } = getAnchor(fromNode, toNode);
            const active = isEdgeConnected(edge);
            const midX = (x1 + x2) / 2;
            const midY = (y1 + y2) / 2;
            const isHorizontal = Math.abs(y1 - y2) < 12;
            const pathD = isHorizontal
              ? `M ${x1} ${y1} L ${x2} ${y2}`
              : `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`;
            const { labelX, labelY } = isHorizontal
              ? { labelX: midX, labelY: midY }
              : getVerticalEdgeLabelPoint(x1, y1, x2, y2);
            const pillW = edge.label
              ? Math.max(42, Math.min(72, Math.round(edge.label.length * 4.7 + 12)))
              : 0;

            return (
              <g key={`${edge.from}-${edge.to}-${idx}`}>
                <path
                  d={pathD}
                  fill="none"
                  className={`${styles.edge} ${active ? styles.edgeActive : styles.edgeDim}`}
                  markerEnd={
                    active
                      ? `url(#arrow-active-${diagramId})`
                      : `url(#arrow-idle-${diagramId})`
                  }
                />
                {edge.label && (
                  <g transform={`translate(${labelX}, ${labelY})`}>
                    <rect
                      x={-pillW / 2}
                      y="-6.5"
                      width={pillW}
                      height="13"
                      rx="4"
                      className={`${styles.edgeTagBg} ${active ? styles.edgeTagBgActive : ''}`}
                    />
                    <text
                      x="0"
                      y="2.4"
                      textAnchor="middle"
                      className={`${styles.edgeTagText} ${active ? styles.edgeTagTextActive : ''}`}
                    >
                      {edge.label}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Interactive Nodes */}
          {diagram.nodes.map((node) => {
            const isActive = node.id === activeNode.id;
            const related = isNodeRelated(node.id);
            const accentClass = styles[`accent_${node.accent}`] || styles.accent_cyan;

            return (
              <g
                key={node.id}
                role="button"
                tabIndex={0}
                aria-pressed={isActive}
                aria-label={`${node.title} — ${node.protocol}`}
                className={`${styles.nodeGroup} ${accentClass} ${
                  isActive ? styles.nodeActive : related ? styles.nodeRelated : styles.nodeMuted
                }`}
                onMouseEnter={() => setHoveredNodeId(node.id)}
                onMouseLeave={() => setHoveredNodeId(null)}
                onFocus={() => setSelectedNodeId(node.id)}
                onClick={() => setSelectedNodeId(node.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedNodeId(node.id);
                  }
                }}
              >
                <rect
                  x={node.x}
                  y={node.y}
                  width={node.w}
                  height={node.h}
                  rx="7"
                  className={styles.nodeRect}
                />
                <rect
                  x={node.x}
                  y={node.y}
                  width="3.5"
                  height={node.h}
                  rx="2"
                  className={styles.nodeAccentBar}
                />
                <text
                  x={node.x + 12}
                  y={node.y + 15}
                  className={styles.nodeTitle}
                >
                  {node.title}
                </text>
                <text
                  x={node.x + 12}
                  y={node.y + 28}
                  className={styles.nodeSub}
                >
                  {node.sub}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Bilingual Technical Inspector Bar */}
      <div className={styles.inspector} aria-live="polite">
        <div className={styles.inspectorHeader}>
          <div className={styles.inspectorTitleWrap}>
            <span className={styles.inspectorDot} aria-hidden="true" />
            <strong className={styles.inspectorTitle}>{activeNode.title}</strong>
            <span className={styles.inspectorLayer}>{pick(activeNode.layer)}</span>
          </div>
          <div className={styles.inspectorPills}>
            <span className={styles.inspectorPill}>{activeNode.protocol}</span>
            <span className={styles.inspectorMetric}>{activeNode.metric}</span>
          </div>
        </div>
        <p className={styles.inspectorRole}>{pick(activeNode.role)}</p>
      </div>
    </div>
  );
}

export default ArchitectureDiagram;
