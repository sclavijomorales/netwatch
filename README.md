# ◈ NetWatch — Network Infrastructure Status Simulator

Simulador visual de infraestructura de red para presentaciones gerenciales.
Permite replicar la topología de cualquier empresa y simular fallas para mostrar
el impacto en cascada sobre servicios y usuarios.

---

## 🚀 Inicio rápido (Docker)

```bash
# 1. Clonar el repositorio
git clone <tu-repo-url>
cd netwatch

# 2. Levantar con Docker Compose
docker compose up -d --build

# 3. Abrir en el navegador
http://localhost:8080
```

Para detenerlo:
```bash
docker compose down
```

---

## 🛠 Personalizar tu infraestructura

**Todo se edita en un único archivo:**

```
src/data/infrastructure.js
```

Después de editar, reconstruir:
```bash
docker compose up -d --build
```

### Agregar un dispositivo

```js
{
  id: "sw-sala-reuniones",      // ID único, sin espacios
  label: "SW Sala Reuniones",   // Nombre visible
  type: "switch-access",        // Ver tipos disponibles abajo
  layer: 4,                     // Nivel en el diagrama (0=ISP arriba, 5=endpoints abajo)
  ip: "10.0.2.10",
  model: "TP-Link TL-SG1016",
  location: "Planta Baja — Sala A",
  uptime: 99.0,
  details: "Switch acceso sala de reuniones. VLAN 10.",
}
```

### Tipos de dispositivos disponibles

| Tipo | Descripción |
|------|-------------|
| `isp` | Proveedor internet / nube |
| `router` | Router / Gateway |
| `firewall` | Firewall / UTM |
| `switch-core` | Switch L3 Core |
| `switch-dist` | Switch de distribución |
| `switch-access` | Switch de acceso |
| `server` | Servidor físico / VM |
| `ap` | Access Point WiFi |
| `camera` | Cámara IP / NVR |
| `phone` | Teléfono VoIP / PBX |
| `printer` | Impresora de red |
| `pc` | PC / Workstation |
| `nas` | NAS / Storage |
| `ups` | UPS |

### Agregar una conexión

```js
{ from: "sw-piso1", to: "sw-sala-reuniones", type: "ethernet", bandwidth: "100Mbps" }
```

Tipos de conexión: `fiber` | `ethernet` | `wireless` | `wan`

### Agregar un servicio de negocio

```js
{
  id: "svc-camara-salas",
  label: "Cámaras Salas",
  icon: "📷",
  severity: "medium",         // critical | high | medium | low
  dependsOn: ["sw-core", "sw-piso1", "cam-nvr"],
  description: "Cámaras de videoconferencia en salas",
  affectedUsers: 10,
}
```

### Cambiar el nombre de la empresa

```js
export const COMPANY_INFO = {
  name: "Mi Empresa S.A.",
  location: "Sede Central — Buenos Aires",
  contact: "IT: interno 100 | it@miempresa.com",
};
```

---

## 📐 Niveles del diagrama (layers)

```
Layer 0 ──── Internet / ISP
Layer 1 ──── Perimetral (firewall, router borde)
Layer 2 ──── Core / Servidores
Layer 3 ──── Distribución
Layer 4 ──── Acceso / Servicios
Layer 5 ──── Endpoints (PCs, impresoras, etc.)
```

---

## 🖥 Funcionalidades

- **Topología visual** con íconos SVG por tipo de dispositivo
- **Simulación de fallas** con propagación en cascada automática
- **Panel de impacto**: qué servicios y cuántos usuarios se afectan
- **Modo gerencial**: oculta detalles técnicos, muestra solo el impacto de negocio
- **Log de eventos** con timestamps
- **Detalle por dispositivo**: clic en cualquier nodo para ver información completa

---

## 🔧 Desarrollo local (sin Docker)

```bash
npm install
npm run dev
# → http://localhost:3000
```

---

## 📦 Stack

- React 18 + Vite
- SVG puro para el diagrama (sin dependencias de grafos)
- Nginx Alpine para producción
- Docker multi-stage build (~25MB imagen final)
