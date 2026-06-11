import { useState, useEffect, useRef, useCallback } from "react";
import { DEVICES, CONNECTIONS, SERVICES, COMPANY_INFO } from "./data/infrastructure.js";
import { DeviceIcon } from "./components/DeviceIcons.jsx";

// ── Layout engine: assign X/Y positions by layer ────────────
function computeLayout(devices) {
  const byLayer = {};
  devices.forEach(d => {
    if (!byLayer[d.layer]) byLayer[d.layer] = [];
    byLayer[d.layer].push(d);
  });

  const CANVAS_W = 1100;
  const LAYER_H = 130;
  const START_Y = 60;

  const positions = {};
  Object.entries(byLayer).forEach(([layer, devs]) => {
    const y = START_Y + Number(layer) * LAYER_H;
    const spacing = CANVAS_W / (devs.length + 1);
    devs.forEach((d, i) => {
      positions[d.id] = { x: spacing * (i + 1), y };
    });
  });
  return positions;
}

// ── Propagate failures respecting redundancy ─────────────────
// Un dispositivo cae en cascada SOLO si TODOS sus upstream están caídos.
// Ejemplo: router-borde tiene dos ISPs. Si solo cae isp-antel, el router
// sigue operativo porque isp-backup lo alimenta.
function computeFailedSet(failedIds, devices, connections) {
  const failed = new Set(failedIds);

  // Precalcular qué dispositivos proveen upstream a cada nodo
  // upstream[id] = [lista de IDs que tienen conexión hacia id]
  const upstream = {};
  devices.forEach(d => { upstream[d.id] = []; });
  connections.forEach(conn => {
    if (upstream[conn.to]) upstream[conn.to].push(conn.from);
  });

  let changed = true;
  while (changed) {
    changed = false;
    connections.forEach(conn => {
      if (failed.has(conn.to)) return; // ya marcado, saltear

      if (failed.has(conn.from)) {
        // El upstream de este nodo falla — pero ¿tiene otros upstream activos?
        const allUpstreams = upstream[conn.to];
        const hasActiveUpstream = allUpstreams.some(upId => !failed.has(upId));

        // Solo propagar si NO quedan caminos alternativos activos
        if (!hasActiveUpstream) {
          failed.add(conn.to);
          changed = true;
        }
      }
    });
  }
  return failed;
}

// ── Which services are affected ──────────────────────────────
// dependsOn soporta dos formatos:
//   ["dev-a", "dev-b"]           → falla si CUALQUIERA cae (AND lógico — ruta única)
//   ["dev-a", ["isp-1","isp-2"]] → el grupo ["isp-1","isp-2"] falla solo si TODOS caen (OR lógico — redundancia)
//
// Ejemplo para internet con ISP redundante:
//   dependsOn: [["isp-antel", "isp-backup"], "router-borde", "firewall"]
//   → el servicio cae solo si caen los DOS ISPs, o si cae el router, o si cae el firewall
function computeAffectedServices(failedSet, services) {
  return services.map(svc => {
    const affected = svc.dependsOn.some(dep => {
      if (Array.isArray(dep)) {
        // Grupo con redundancia: falla solo si TODOS los del grupo están caídos
        return dep.every(id => failedSet.has(id));
      }
      // Dependencia simple: falla si ese dispositivo está caído
      return failedSet.has(dep);
    });
    return { ...svc, affected };
  });
}

// ── Severity color ────────────────────────────────────────────
const SEV_COLOR = { critical: "#FF3B3B", high: "#FFB800", medium: "#FF8C00", low: "#00D4FF" };

export default function App() {
  const [manualFailed, setManualFailed] = useState(new Set());
  const [selected, setSelected] = useState(null);
  const [presentationMode, setPresentationMode] = useState(false);
  const [events, setEvents] = useState([]);
  const [highlight, setHighlight] = useState(null); // device id hovered/selected path
  const [tooltip, setTooltip] = useState(null);
  const svgRef = useRef(null);

  const positions = computeLayout(DEVICES);
  const failedSet = computeFailedSet([...manualFailed], DEVICES, CONNECTIONS);
  const affectedServices = computeAffectedServices(failedSet, SERVICES);

  const totalAffected = [...new Set(
    affectedServices.filter(s => s.affected).flatMap(s => s.dependsOn)
  )].length;

  const criticalDown = affectedServices.filter(s => s.affected && s.severity === "critical").length;
  const highDown = affectedServices.filter(s => s.affected && s.severity === "high").length;

  const globalStatus = criticalDown > 0 ? "CRÍTICO" : highDown > 0 ? "DEGRADADO" : failedSet.size > 0 ? "AFECTADO" : "OPERATIVO";
  const statusColor = { CRÍTICO: "#FF3B3B", DEGRADADO: "#FFB800", AFECTADO: "#FF8C00", OPERATIVO: "#00FF88" }[globalStatus];

  const toggleDevice = useCallback((id) => {
    setManualFailed(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        addEvent(`✅ Restaurado: ${DEVICES.find(d => d.id === id)?.label}`);
      } else {
        next.add(id);
        addEvent(`🔴 Falla simulada: ${DEVICES.find(d => d.id === id)?.label}`);
      }
      return next;
    });
  }, []);

  const addEvent = (msg) => {
    setEvents(prev => [{ msg, time: new Date().toLocaleTimeString() }, ...prev.slice(0, 19)]);
  };

  const simulateRandom = () => {
    const candidates = DEVICES.filter(d => !manualFailed.has(d.id));
    if (candidates.length === 0) return;
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    toggleDevice(pick.id);
  };

  const restoreAll = () => {
    setManualFailed(new Set());
    addEvent("✅ Toda la infraestructura restaurada");
  };

  const selectedDevice = DEVICES.find(d => d.id === selected);

  // Which connections to highlight
  const getConnForDevice = (id) => CONNECTIONS.filter(c => c.from === id || c.to === id);

  const CANVAS_W = 1100;
  const CANVAS_H = 820;

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0D1117",
      color: "#C9D1D9",
      fontFamily: "'Inter', 'Segoe UI', sans-serif",
      display: "flex",
      flexDirection: "column",
    }}>
      {/* ── TOP BAR ── */}
      <div style={{
        background: "#161B22",
        borderBottom: "1px solid #21262D",
        padding: "10px 24px",
        display: "flex",
        alignItems: "center",
        gap: 20,
        flexWrap: "wrap",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ fontSize: 22, fontWeight: 700, color: "#00D4FF", letterSpacing: 1 }}>
            ◈ NETWATCH
          </div>
          <div style={{ fontSize: 12, color: "#8B949E" }}>
            {COMPANY_INFO.name} — {COMPANY_INFO.location}
          </div>
        </div>

        {/* Status badge */}
        <div style={{
          marginLeft: "auto",
          display: "flex",
          alignItems: "center",
          gap: 8,
          background: "#0D1117",
          border: `1.5px solid ${statusColor}`,
          borderRadius: 8,
          padding: "5px 14px",
        }}>
          <div style={{
            width: 10, height: 10, borderRadius: "50%", background: statusColor,
            boxShadow: globalStatus !== "OPERATIVO" ? `0 0 8px ${statusColor}` : "none",
            animation: globalStatus !== "OPERATIVO" ? "pulse 1.2s infinite" : "none",
          }}/>
          <span style={{ fontWeight: 700, color: statusColor, fontSize: 13 }}>{globalStatus}</span>
        </div>

        {/* Controls */}
        {!presentationMode && (
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={simulateRandom} style={btnStyle("#21262D", "#00D4FF")}>
              ⚡ Simular falla
            </button>
            <button onClick={restoreAll} style={btnStyle("#21262D", "#00FF88")}>
              ✅ Restaurar todo
            </button>
          </div>
        )}

        <button onClick={() => setPresentationMode(p => !p)} style={btnStyle(presentationMode ? "#1c3a5e" : "#21262D", "#00D4FF")}>
          {presentationMode ? "⚙️ Modo técnico" : "📊 Modo gerencial"}
        </button>
      </div>

      {/* ── ALERT BANNER ── */}
      {failedSet.size > 0 && (
        <div style={{
          background: criticalDown > 0 ? "#2d0a0a" : "#2d1a00",
          borderBottom: `2px solid ${criticalDown > 0 ? "#FF3B3B" : "#FFB800"}`,
          padding: "8px 24px",
          fontSize: 13,
          color: criticalDown > 0 ? "#FF8080" : "#FFD080",
          display: "flex",
          alignItems: "center",
          gap: 16,
          flexWrap: "wrap",
        }}>
          <span style={{ fontWeight: 700 }}>⚠ ALERTA ACTIVA</span>
          <span>{failedSet.size} dispositivo(s) con falla •&nbsp;
            {affectedServices.filter(s => s.affected).length} servicio(s) afectado(s) •&nbsp;
            {affectedServices.filter(s => s.affected).reduce((a, s) => a + (s.affectedUsers || 0), 0)} usuario(s) impactados
          </span>
        </div>
      )}

      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        {/* ── MAIN TOPOLOGY ── */}
        <div style={{ flex: 1, overflow: "auto", padding: 16, position: "relative" }}>
          <svg
            ref={svgRef}
            viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}
            style={{ width: "100%", maxWidth: CANVAS_W, display: "block", margin: "0 auto" }}
          >
            <defs>
              <marker id="arrowOk" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L8,3 z" fill="#00D4FF" opacity="0.5"/>
              </marker>
              <marker id="arrowFail" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L8,3 z" fill="#555"/>
              </marker>
              <filter id="glow">
                <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
                <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>
              <style>{`
                @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
                @keyframes flow {
                  0% { stroke-dashoffset: 20; }
                  100% { stroke-dashoffset: 0; }
                }
                .link-active { stroke-dasharray: 6 4; animation: flow 1.2s linear infinite; }
              `}</style>
            </defs>

            {/* Layer labels */}
            {[0,1,2,3,4,5].map(layer => {
              const names = ["Internet / ISP", "Perimetral", "Core / Servers", "Distribución", "Acceso / Servicios", "Endpoints"];
              const hasDevs = DEVICES.some(d => d.layer === layer);
              if (!hasDevs || presentationMode) return null;
              const y = 60 + layer * 130;
              return (
                <text key={layer} x={10} y={y} fill="#30363D" fontSize={10} fontFamily="monospace">
                  L{layer} · {names[layer]}
                </text>
              );
            })}

            {/* Connections */}
            {CONNECTIONS.map((conn, i) => {
              const from = positions[conn.from];
              const to = positions[conn.to];
              if (!from || !to) return null;

              const isFailed = failedSet.has(conn.from) || failedSet.has(conn.to);
              const isHighlighted = highlight && (conn.from === highlight || conn.to === highlight);
              const mid = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };

              return (
                <g key={i}>
                  <line
                    x1={from.x} y1={from.y + 20}
                    x2={to.x} y2={to.y - 22}
                    stroke={isFailed ? "#2a2a2a" : isHighlighted ? "#00D4FF" : "#1E3A4A"}
                    strokeWidth={isHighlighted ? 3 : isFailed ? 1 : 1.5}
                    strokeDasharray={isFailed ? "4 4" : "none"}
                    className={!isFailed ? "link-active" : ""}
                    markerEnd={isFailed ? "url(#arrowFail)" : "url(#arrowOk)"}
                    opacity={isFailed ? 0.4 : 1}
                  />
                  {!presentationMode && isHighlighted && (
                    <text x={mid.x + 4} y={mid.y} fill="#00D4FF" fontSize={9} fontFamily="monospace"
                      transform={`rotate(${Math.atan2(to.y - from.y, to.x - from.x) * 180 / Math.PI}, ${mid.x}, ${mid.y})`}
                    >
                      {conn.bandwidth}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Device nodes */}
            {DEVICES.map(device => {
              const pos = positions[device.id];
              if (!pos) return null;
              const isFailed = failedSet.has(device.id);
              const isManual = manualFailed.has(device.id);
              const isSel = selected === device.id;
              const isHighlit = highlight === device.id;
              const nodeColor = isFailed ? "#FF3B3B" : "#00D4FF";

              return (
                <g
                  key={device.id}
                  transform={`translate(${pos.x - 24}, ${pos.y - 24})`}
                  style={{ cursor: "pointer" }}
                  onClick={() => setSelected(isSel ? null : device.id)}
                  onMouseEnter={() => setHighlight(device.id)}
                  onMouseLeave={() => setHighlight(null)}
                >
                  {/* Selection ring */}
                  {(isSel || isHighlit) && (
                    <circle cx={24} cy={20} r={30}
                      fill="none" stroke={nodeColor} strokeWidth={1.5} opacity={0.4}
                      filter="url(#glow)"
                    />
                  )}

                  {/* Failure pulse */}
                  {isFailed && (
                    <circle cx={24} cy={20} r={28}
                      fill={isManual ? "#FF3B3B" : "#FF8C00"} opacity={0.12}
                      style={{ animation: "pulse 1.2s infinite" }}
                    />
                  )}

                  {/* Background circle */}
                  <circle cx={24} cy={20} r={24}
                    fill={isFailed ? "#1a0505" : "#0D1F2D"}
                    stroke={nodeColor}
                    strokeWidth={isSel ? 2.5 : 1.5}
                  />

                  {/* Icon */}
                  <foreignObject x={6} y={2} width={36} height={36}>
                    <DeviceIcon type={device.type} size={36} color={nodeColor} failed={isFailed}/>
                  </foreignObject>

                  {/* Status dot */}
                  <circle cx={40} cy={4} r={5}
                    fill={isFailed ? "#FF3B3B" : "#00FF88"}
                    stroke="#0D1117" strokeWidth={1.5}
                    style={{ animation: isFailed ? "pulse 1s infinite" : "none" }}
                  />

                  {/* Label */}
                  <text x={24} y={52} textAnchor="middle"
                    fill={isFailed ? "#FF8080" : "#C9D1D9"}
                    fontSize={10} fontFamily="'Inter', sans-serif" fontWeight={600}
                  >
                    {device.label}
                  </text>

                  {!presentationMode && (
                    <text x={24} y={63} textAnchor="middle"
                      fill="#8B949E" fontSize={8} fontFamily="monospace"
                    >
                      {device.ip}
                    </text>
                  )}

                  {/* Failure badge */}
                  {isManual && (
                    <text x={24} y={75} textAnchor="middle" fill="#FF3B3B" fontSize={8} fontWeight={700}>
                      ✖ FALLA SIMULADA
                    </text>
                  )}
                  {isFailed && !isManual && (
                    <text x={24} y={75} textAnchor="middle" fill="#FF8C00" fontSize={8}>
                      ↳ afectado
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* ── RIGHT PANEL ── */}
        <div style={{
          width: 300,
          background: "#161B22",
          borderLeft: "1px solid #21262D",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}>
          {/* Device detail OR services */}
          {selectedDevice ? (
            <div style={{ flex: 1, overflow: "auto", padding: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <span style={{ fontWeight: 700, color: "#00D4FF", fontSize: 13 }}>Detalle del dispositivo</span>
                <button onClick={() => setSelected(null)} style={{ background: "none", border: "none", color: "#8B949E", cursor: "pointer", fontSize: 16 }}>✕</button>
              </div>

              <div style={{ display: "flex", justifyContent: "center", marginBottom: 12 }}>
                <DeviceIcon type={selectedDevice.type} size={56} color={failedSet.has(selectedDevice.id) ? "#FF3B3B" : "#00D4FF"} failed={failedSet.has(selectedDevice.id)}/>
              </div>

              <div style={{ textAlign: "center", marginBottom: 16 }}>
                <div style={{ fontSize: 16, fontWeight: 700, color: failedSet.has(selectedDevice.id) ? "#FF8080" : "#C9D1D9" }}>
                  {selectedDevice.label}
                </div>
                <div style={{ fontSize: 11, color: "#8B949E", fontFamily: "monospace" }}>{selectedDevice.model}</div>
              </div>

              {[
                ["IP", selectedDevice.ip],
                ["Ubicación", selectedDevice.location],
                ["Uptime", `${selectedDevice.uptime}%`],
                ["Estado", failedSet.has(selectedDevice.id) ? "❌ FUERA DE SERVICIO" : "✅ Operativo"],
              ].map(([k, v]) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid #21262D", fontSize: 12 }}>
                  <span style={{ color: "#8B949E" }}>{k}</span>
                  <span style={{ color: k === "Estado" ? (failedSet.has(selectedDevice.id) ? "#FF8080" : "#00FF88") : "#C9D1D9", fontFamily: k === "IP" ? "monospace" : "inherit" }}>{v}</span>
                </div>
              ))}

              <div style={{ marginTop: 12, padding: 10, background: "#0D1117", borderRadius: 6, fontSize: 11, color: "#8B949E", lineHeight: 1.6 }}>
                {selectedDevice.details}
              </div>

              {/* Affected services */}
              <div style={{ marginTop: 12 }}>
                <div style={{ fontSize: 11, color: "#8B949E", marginBottom: 6 }}>Servicios dependientes:</div>
                {SERVICES.filter(s => s.dependsOn.includes(selectedDevice.id)).map(svc => (
                  <div key={svc.id} style={{
                    display: "flex", alignItems: "center", gap: 6,
                    padding: "4px 8px", marginBottom: 4, borderRadius: 4,
                    background: failedSet.has(selectedDevice.id) ? "#2d0a0a" : "#0D1F2D",
                    fontSize: 11,
                  }}>
                    <span>{svc.icon}</span>
                    <span style={{ color: failedSet.has(selectedDevice.id) ? "#FF8080" : "#C9D1D9" }}>{svc.label}</span>
                    {failedSet.has(selectedDevice.id) && <span style={{ marginLeft: "auto", color: SEV_COLOR[svc.severity], fontSize: 10 }}>● {svc.severity}</span>}
                  </div>
                ))}
              </div>

              {!presentationMode && (
                <button
                  onClick={() => toggleDevice(selectedDevice.id)}
                  style={{
                    marginTop: 14, width: "100%", padding: "9px 0",
                    background: manualFailed.has(selectedDevice.id) ? "#0d2e0d" : "#2d0a0a",
                    color: manualFailed.has(selectedDevice.id) ? "#00FF88" : "#FF3B3B",
                    border: `1px solid ${manualFailed.has(selectedDevice.id) ? "#00FF88" : "#FF3B3B"}`,
                    borderRadius: 6, cursor: "pointer", fontWeight: 700, fontSize: 12,
                  }}
                >
                  {manualFailed.has(selectedDevice.id) ? "✅ Restaurar dispositivo" : "⚡ Simular falla"}
                </button>
              )}
            </div>
          ) : (
            /* Services panel */
            <div style={{ flex: 1, overflow: "auto", padding: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#8B949E", marginBottom: 12, textTransform: "uppercase", letterSpacing: 1 }}>
                Estado de Servicios
              </div>
              {affectedServices.map(svc => (
                <div key={svc.id} style={{
                  padding: "10px 12px", marginBottom: 6, borderRadius: 6,
                  background: svc.affected ? "#1a0808" : "#0D1F2D",
                  border: `1px solid ${svc.affected ? SEV_COLOR[svc.severity] : "#1E3A4A"}`,
                  transition: "all 0.3s",
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 18 }}>{svc.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: svc.affected ? "#FF8080" : "#C9D1D9" }}>
                        {svc.label}
                      </div>
                      <div style={{ fontSize: 10, color: "#8B949E" }}>{svc.description}</div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{
                        fontSize: 10, fontWeight: 700, padding: "2px 6px", borderRadius: 4,
                        background: svc.affected ? SEV_COLOR[svc.severity] + "33" : "#00FF8820",
                        color: svc.affected ? SEV_COLOR[svc.severity] : "#00FF88",
                      }}>
                        {svc.affected ? "CAÍDO" : "OK"}
                      </div>
                      {svc.affectedUsers > 0 && svc.affected && (
                        <div style={{ fontSize: 9, color: "#8B949E", marginTop: 2 }}>
                          {svc.affectedUsers} usuarios
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Event log */}
          {!presentationMode && (
            <div style={{
              height: 160, borderTop: "1px solid #21262D",
              padding: 10, overflowY: "auto",
            }}>
              <div style={{ fontSize: 10, color: "#8B949E", marginBottom: 6, textTransform: "uppercase", letterSpacing: 1 }}>
                📋 Log de eventos
              </div>
              {events.length === 0 && (
                <div style={{ fontSize: 11, color: "#30363D" }}>Sin eventos recientes</div>
              )}
              {events.map((ev, i) => (
                <div key={i} style={{ fontSize: 10, color: "#8B949E", marginBottom: 3, display: "flex", gap: 6 }}>
                  <span style={{ color: "#30363D", fontFamily: "monospace" }}>{ev.time}</span>
                  <span>{ev.msg}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── BOTTOM METRICS BAR ── */}
      <div style={{
        background: "#161B22",
        borderTop: "1px solid #21262D",
        padding: "8px 24px",
        display: "flex",
        gap: 32,
        fontSize: 12,
        flexWrap: "wrap",
      }}>
        {[
          { label: "Dispositivos", value: DEVICES.length, sub: `${failedSet.size} con falla` },
          { label: "Servicios", value: SERVICES.length, sub: `${affectedServices.filter(s => s.affected).length} afectados` },
          { label: "Usuarios impactados", value: affectedServices.filter(s => s.affected).reduce((a, s) => a + (s.affectedUsers || 0), 0), sub: "aprox." },
          { label: "Estado global", value: globalStatus, color: statusColor },
        ].map(m => (
          <div key={m.label} style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ color: "#8B949E", fontSize: 10 }}>{m.label}</span>
            <span style={{ fontWeight: 700, color: m.color || "#C9D1D9", fontSize: 15 }}>{m.value}</span>
            {m.sub && <span style={{ color: "#8B949E", fontSize: 10 }}>{m.sub}</span>}
          </div>
        ))}
        <div style={{ marginLeft: "auto", color: "#30363D", fontSize: 10, alignSelf: "center" }}>
          {COMPANY_INFO.contact}
        </div>
      </div>
    </div>
  );
}

// ── Button style helper ──────────────────────────────────────
function btnStyle(bg, border) {
  return {
    background: bg,
    border: `1px solid ${border}`,
    color: border,
    borderRadius: 6,
    padding: "5px 12px",
    cursor: "pointer",
    fontSize: 12,
    fontWeight: 600,
  };
}
