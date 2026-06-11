/**
 * ============================================================
 *  NETWATCH — Configuración de Infraestructura
 * ============================================================
 *
 *  Editá este archivo para replicar la red de tu empresa.
 *
 *  TIPOS DE DISPOSITIVOS disponibles:
 *    isp        → Proveedor de internet (nube)
 *    router     → Router / Gateway
 *    firewall   → Firewall / UTM
 *    switch-core    → Switch capa 3 (core)
 *    switch-dist    → Switch de distribución
 *    switch-access  → Switch de acceso
 *    server     → Servidor físico / VM
 *    ap         → Access Point WiFi
 *    camera     → Cámara IP
 *    phone      → Teléfono VoIP
 *    printer    → Impresora de red
 *    pc         → PC / workstation
 *    nas        → NAS / Storage
 *    ups        → UPS
 *
 *  NIVELES (layer) — definen la posición vertical en el diagrama:
 *    0 = Internet / ISP  (arriba)
 *    1 = Perimetral      (firewall, router borde)
 *    2 = Core            (switches core, routers internos)
 *    3 = Distribución
 *    4 = Acceso / Servicios
 *    5 = Endpoints       (abajo)
 *
 *  REDUNDANCIA en servicios (dependsOn):
 *    "device-id"                 → falla si ESE dispositivo cae
 *    ["device-a", "device-b"]    → grupo OR: falla solo si TODOS caen
 *
 *    Ejemplo con dos ISPs:
 *    dependsOn: [["isp-antel","isp-backup"], "router-borde", "firewall"]
 *    → Internet cae solo si caen los DOS ISPs, o si cae el router/firewall
 *
 * ============================================================
 */

export const COMPANY_INFO = {
  name: "ANDA",
  logo: null,           // URL o null para usar el nombre
  location: "Sede Central — Montevideo",
  contact: "REDES | redes@anda.com.uy",
};

// ── DISPOSITIVOS ────────────────────────────────────────────
// Cada dispositivo tiene:
//   id        → identificador único (sin espacios)
//   label     → nombre visible en el diagrama
//   type      → tipo (ver lista arriba)
//   layer     → nivel vertical (0–5)
//   ip        → dirección IP (informativo)
//   model     → modelo del equipo
//   location  → ubicación física
//   uptime    → uptime en % para la demo (0–100)
//   details   → texto libre para el panel lateral

export const DEVICES = [
  // ── Capa 0: Enlaces ──
  {
    id: "isp-antel-anda",
    label: "ISP Antel ANDA",
    type: "isp",
    layer: 0,
    ip: "200.40.xx.xx",
    model: "Enlace Fibra 500Mbps",
    location: "Externo",
    uptime: 99.5,
    details: "Enlace de fibra óptica principal. Contrato #12345. NOC: 0800-1234",
  },
  {
    id: "isp-tigo-anda",
    label: "ISP TIGO ANDA (4G)",
    type: "isp",
    layer: 0,
    ip: "190.10.xx.xx",
    model: "Enlace LTE Backup",
    location: "Externo",
    uptime: 98.0,
    details: "Enlace de respaldo 4G. Se activa automáticamente ante caída del primario.",
  },
  {
    id: "isp-antel-antel",
    label: "ISP Antel DC Pocitos",
    type: "isp",
    layer: 0,
    ip: "200.40.xx.xx",
    model: "Enlace Fibra 500Mbps",
    location: "Externo",
    uptime: 99.5,
    details: "Enlace de fibra óptica principal. Contrato #12345. NOC: 0800-1234",
  },
  {
    id: "isp-tigo-antel",
    label: "ISP TIGO DC Pocitos (4G)",
    type: "isp",
    layer: 0,
    ip: "190.10.xx.xx",
    model: "Enlace LTE Backup",
    location: "Externo",
    uptime: 98.0,
    details: "Enlace de respaldo 4G. Se activa automáticamente ante caída del primario.",
  },
  // ── Capa 1: Perimetral ──
  {
    id: "router-central-ANDA",
    label: "Router Central ANDA",
    type: "router",
    layer: 1,
    ip: "192.168.0.1",
    model: "Cisco",
    location: "Rack Principal — U1",
    uptime: 99.9,
    details: "RTR Central Acceso sucursales",
  },
  {
    id: "router-central-ANTEL",
    label: "Router Central ANTEL",
    type: "router",
    layer: 1,
    ip: "192.168.0.1",
    model: "Cisco",
    location: "Rack Principal — U1",
    uptime: 99.9,
    details: "RTR Central Acceso sucursales",
  },
  // ── Capa 2: Core ──
  {
    id: "sw-core-anda",
    label: "Switch Core ANDA",
    type: "switch-core",
    layer: 2,
    ip: "10.0.0.1",
    model: "Cisco Catalyst 3850",
    location: "Rack Principal — U4",
    uptime: 99.9,
    details: "Switch L3 core. Inter-VLAN routing. Uplinks 10G al firewall. RSTP habilitado.",
  },
  {
    id: "sw-core-antel",
    label: "Switch Core ANTEL",
    type: "switch-core",
    layer: 2,
    ip: "10.0.0.1",
    model: "Cisco Catalyst 3850",
    location: "Rack Principal — U4",
    uptime: 99.9,
    details: "Switch L3 core. Inter-VLAN routing. Uplinks 10G al firewall. RSTP habilitado.",
  },
    // ── Capa 3: Distribución ──
  {
    id: "sw-dist",
    label: "Switch Distribución",
    type: "switch-dist",
    layer: 3,
    ip: "10.0.0.1",
    model: "Cisco Catalyst 3850",
    location: "Rack Principal — U4",
    uptime: 99.9,
    details: "Switch L3 Dist.",
  },
// ── Capa 4: Acceso ──
  {
    id: "sw-piso1",
    label: "SW Piso 1",
    type: "switch-dist",
    layer: 4,
    ip: "10.0.2.1",
    model: "Cisco SG350-28",
    location: "Piso 1 — Cuarto de telecomunicaciones",
    uptime: 99.6,
    details: "Switch distribución Piso 1 (Ventas y Atención al Cliente). VLAN 10, 20.",
  },
  {
    id: "sw-piso2",
    label: "SW Piso 2",
    type: "switch-dist",
    layer: 4,
    ip: "10.0.3.1",
    model: "Cisco SG350-28",
    location: "Piso 2 — Cuarto de telecomunicaciones",
    uptime: 99.6,
    details: "Switch distribución Piso 2 (Administración y RRHH). VLAN 10, 30.",
  },
  {
    id: "sw-piso3",
    label: "SW Piso 3",
    type: "switch-dist",
    layer: 4,
    ip: "10.0.4.1",
    model: "Ubiquiti USW-Pro-24",
    location: "Piso 3 — IT y Sistemas",
    uptime: 99.8,
    details: "Switch distribución Piso 3 (IT y Sistemas). VLAN 10, 40, 99 (Mgmt).",
  },

];

// ── CONEXIONES ───────────────────────────────────────────────
// Define qué dispositivos están conectados entre sí.
// from / to → IDs de los dispositivos
// type      → "fiber" | "ethernet" | "wireless" | "wan"
// bandwidth → informativo (ej: "1Gbps", "10G", "100Mbps")

export const CONNECTIONS = [
  { from: "isp-antel-anda",    to: "router-central-ANDA",  type: "ethernet",    bandwidth: "100Mbps" },
  { from: "isp-tigo-anda",    to: "router-central-ANDA",  type: "ethernet",    bandwidth: "100Mbps" },
  { from: "isp-antel-antel",    to: "router-central-ANTEL",  type: "ethernet",    bandwidth: "100Mbps" },
  { from: "isp-tigo-antel",    to: "router-central-ANTEL",  type: "ethernet",    bandwidth: "100Mbps" },
  { from: "router-central-ANDA",    to: "sw-core-anda",  type: "ethernet",    bandwidth: "100Mbps" },
  { from: "router-central-ANTEL",    to: "sw-core-antel",  type: "ethernet",    bandwidth: "100Mbps" },
  { from: "sw-core-anda",    to: "sw-core-antel",  type: "fiber",    bandwidth: "10G" },
  { from: "sw-core-anda",    to: "sw-dist",  type: "fiber",    bandwidth: "10G" },
  { from: "sw-dist",    to: "sw-piso1",  type: "fiber",    bandwidth: "1G" },
  { from: "sw-dist",    to: "sw-piso2",  type: "fiber",    bandwidth: "1G" },
  { from: "sw-dist",    to: "sw-piso3",  type: "fiber",    bandwidth: "1G" },
  

];
// ── SERVICIOS ────────────────────────────────────────────────
// Servicios de negocio que dependen de los dispositivos.
// severity  → "critical" | "high" | "medium" | "low"
//
// dependsOn soporta DOS formatos:
//
//   "device-id"                  → falla si ESE dispositivo cae (dependencia simple)
//   ["device-a", "device-b"]     → grupo con redundancia: falla solo si TODOS caen
//
// Ejemplo real: internet tiene dos ISPs redundantes.
//   dependsOn: [["isp-antel", "isp-backup"], "router-borde", "firewall"]
//   Significa: falla si (caen los DOS ISPs) O (cae el router) O (cae el firewall)
//   Si solo cae isp-antel pero isp-backup está activo → servicio OPERATIVO

export const SERVICES = [
  {
    id: "svc-sucursales",
    label: "Conectividad desde Sucursales",
    icon: "🌐",
    severity: "critical",
    //  ↓ Grupo OR: solo falla si caen los DOS ISPs
    dependsOn: [["isp-antel-anda", "isp-tigo-anda", "isp-antel-antel", "isp-tigo-antel"], ["router-central-ANDA", "router-central-ANTEL"], ["sw-core-anda", "sw-core-antel" ]],
    description: "Acceso desde sucursales",
    affectedUsers: 85,
  },
  {
    id: "svc-erp",
    label: "ERP / Sistema",
    icon: "🏢",
    severity: "critical",
    // ERP es interno, no depende del ISP
    dependsOn: ["sw-core", "server-vmware", "firewall"],
    description: "Sistema de gestión empresarial (Odoo/SAP) — servidor local",
    affectedUsers: 60,
  },
  {
    id: "svc-voip",
    label: "Telefonía VoIP",
    icon: "📞",
    severity: "high",
    // La troncal SIP necesita internet, pero soporta failover por 4G
    dependsOn: [["isp-antel", "isp-backup"], "router-borde", "firewall", "sw-core", "voip-gw"],
    description: "Central telefónica IP — troncal SIP con failover 4G",
    affectedUsers: 40,
  },
  {
    id: "svc-wifi",
    label: "WiFi Corporativo",
    icon: "📶",
    severity: "high",
    // WiFi es infraestructura interna, no depende del ISP
    dependsOn: ["sw-core", "sw-piso1", "sw-piso2", "ap-piso1", "ap-piso2", "firewall"],
    description: "Red inalámbrica corporativa en todos los pisos",
    affectedUsers: 45,
  },
  {
    id: "svc-cctv",
    label: "Cámaras CCTV",
    icon: "📷",
    severity: "medium",
    dependsOn: ["sw-core", "cam-nvr"],
    description: "Sistema de videovigilancia — 16 cámaras IP, grabación local",
    affectedUsers: 3,
  },
  {
    id: "svc-backup",
    label: "Backups",
    icon: "💾",
    severity: "medium",
    dependsOn: ["sw-core", "nas", "server-vmware"],
    description: "Backups nocturnos automáticos al NAS — proceso interno",
    affectedUsers: 0,
  },
  {
    id: "svc-vpn",
    label: "VPN Sucursales",
    icon: "🔒",
    severity: "high",
    // VPN necesita algún enlace a internet, soporta failover
    dependsOn: [["isp-antel", "isp-backup"], "router-borde", "firewall"],
    description: "Túneles VPN IPsec con sucursales — failover automático",
    affectedUsers: 20,
  },
  {
    id: "svc-files",
    label: "Archivos / FileServer",
    icon: "📁",
    severity: "high",
    dependsOn: ["sw-core", "server-vmware"],
    description: "Servidor de archivos compartidos — recurso interno",
    affectedUsers: 55,
  },
];
