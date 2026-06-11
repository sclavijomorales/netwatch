// DeviceIcons.jsx — Íconos SVG para cada tipo de dispositivo de red

export const DeviceIcon = ({ type, size = 36, color = "#00D4FF", failed = false }) => {
  const c = failed ? "#FF3B3B" : color;
  const s = size;

  const icons = {
    isp: (
      <svg width={s} height={s} viewBox="0 0 48 48" fill="none">
        <ellipse cx="24" cy="38" rx="18" ry="5" stroke={c} strokeWidth="2" fill="none" opacity="0.4"/>
        <path d="M24 4 C10 4 4 14 4 24 C4 34 10 38 24 38 C38 38 44 34 44 24 C44 14 38 4 24 4Z" stroke={c} strokeWidth="2" fill="none"/>
        <path d="M24 4 C18 10 15 17 15 24 C15 31 18 36 24 38" stroke={c} strokeWidth="1.5" fill="none"/>
        <path d="M24 4 C30 10 33 17 33 24 C33 31 30 36 24 38" stroke={c} strokeWidth="1.5" fill="none"/>
        <line x1="4" y1="24" x2="44" y2="24" stroke={c} strokeWidth="1.5"/>
        <line x1="7" y1="16" x2="41" y2="16" stroke={c} strokeWidth="1.5"/>
        <circle cx="24" cy="24" r="3" fill={c}/>
      </svg>
    ),

    router: (
      <svg width={s} height={s} viewBox="0 0 48 48" fill="none">
        <rect x="6" y="16" width="36" height="20" rx="4" stroke={c} strokeWidth="2" fill={failed?"#3a0a0a":"#0a1a2a"}/>
        <circle cx="14" cy="26" r="3" fill={c}/>
        <circle cx="24" cy="26" r="3" fill={c} opacity="0.6"/>
        <circle cx="34" cy="26" r="3" fill={c} opacity="0.3"/>
        <line x1="14" y1="16" x2="14" y2="8" stroke={c} strokeWidth="2"/>
        <line x1="24" y1="16" x2="24" y2="8" stroke={c} strokeWidth="2"/>
        <line x1="34" y1="16" x2="34" y2="8" stroke={c} strokeWidth="2"/>
        <circle cx="14" cy="7" r="2" fill={c}/>
        <circle cx="24" cy="7" r="2" fill={c}/>
        <circle cx="34" cy="7" r="2" fill={c}/>
        <rect x="38" y="22" width="4" height="8" rx="1" fill={c} opacity="0.7"/>
      </svg>
    ),

    firewall: (
      <svg width={s} height={s} viewBox="0 0 48 48" fill="none">
        <path d="M24 4 L40 10 L40 26 C40 35 32 42 24 44 C16 42 8 35 8 26 L8 10 Z" stroke={c} strokeWidth="2" fill={failed?"#3a0a0a":"#0a1a2a"}/>
        <path d="M18 20 L18 32 M24 16 L24 32 M30 20 L30 32" stroke={c} strokeWidth="2.5" strokeLinecap="round"/>
        <path d="M14 24 L34 24" stroke={c} strokeWidth="1.5"/>
        <circle cx="24" cy="14" r="3" fill={c} opacity="0.8"/>
      </svg>
    ),

    "switch-core": (
      <svg width={s} height={s} viewBox="0 0 48 48" fill="none">
        <rect x="4" y="14" width="40" height="20" rx="3" stroke={c} strokeWidth="2" fill={failed?"#3a0a0a":"#0a1a2a"}/>
        {[8,13,18,23,28,33,38].map((x, i) => (
          <g key={i}>
            <rect x={x} y="19" width="3" height="10" rx="1" fill={c} opacity={0.4 + i*0.08}/>
            <line x1={x+1.5} y1="14" x2={x+1.5} y2="10" stroke={c} strokeWidth="1.5"/>
          </g>
        ))}
        <rect x="38" y="18" width="4" height="4" rx="1" fill="#00FF88"/>
        <text x="24" y="39" textAnchor="middle" fill={c} fontSize="6" fontFamily="monospace">CORE L3</text>
      </svg>
    ),

    "switch-dist": (
      <svg width={s} height={s} viewBox="0 0 48 48" fill="none">
        <rect x="4" y="16" width="40" height="16" rx="3" stroke={c} strokeWidth="2" fill={failed?"#3a0a0a":"#0a1a2a"}/>
        {[8,13,18,23,28,33,38].map((x, i) => (
          <rect key={i} x={x} y="21" width="3" height="6" rx="1" fill={c} opacity={0.3 + i*0.1}/>
        ))}
        <circle cx="42" cy="18" r="2" fill="#00FF88"/>
        <text x="24" y="39" textAnchor="middle" fill={c} fontSize="6" fontFamily="monospace">DIST</text>
      </svg>
    ),

    "switch-access": (
      <svg width={s} height={s} viewBox="0 0 48 48" fill="none">
        <rect x="6" y="18" width="36" height="12" rx="2" stroke={c} strokeWidth="2" fill={failed?"#3a0a0a":"#0a1a2a"}/>
        {[10,15,20,25,30,35].map((x, i) => (
          <rect key={i} x={x} y="22" width="3" height="4" rx="1" fill={c} opacity={0.3 + i*0.12}/>
        ))}
        <circle cx="40" cy="19" r="2" fill="#00FF88" opacity="0.8"/>
        <text x="24" y="38" textAnchor="middle" fill={c} fontSize="6" fontFamily="monospace">ACCESS</text>
      </svg>
    ),

    server: (
      <svg width={s} height={s} viewBox="0 0 48 48" fill="none">
        <rect x="8" y="6" width="32" height="10" rx="2" stroke={c} strokeWidth="2" fill={failed?"#3a0a0a":"#0a1a2a"}/>
        <rect x="8" y="19" width="32" height="10" rx="2" stroke={c} strokeWidth="2" fill={failed?"#3a0a0a":"#0a1a2a"}/>
        <rect x="8" y="32" width="32" height="10" rx="2" stroke={c} strokeWidth="2" fill={failed?"#3a0a0a":"#0a1a2a"}/>
        <circle cx="34" cy="11" r="2" fill="#00FF88"/>
        <circle cx="34" cy="24" r="2" fill="#00FF88" opacity="0.7"/>
        <circle cx="34" cy="37" r="2" fill={c} opacity="0.5"/>
        <rect x="12" y="9" width="14" height="4" rx="1" fill={c} opacity="0.3"/>
        <rect x="12" y="22" width="14" height="4" rx="1" fill={c} opacity="0.3"/>
        <rect x="12" y="35" width="14" height="4" rx="1" fill={c} opacity="0.3"/>
      </svg>
    ),

    ap: (
      <svg width={s} height={s} viewBox="0 0 48 48" fill="none">
        <path d="M12 20 C12 12 20 6 24 6 C28 6 36 12 36 20" stroke={c} strokeWidth="2" fill="none" opacity="0.4"/>
        <path d="M16 24 C16 18 20 14 24 14 C28 14 32 18 32 24" stroke={c} strokeWidth="2" fill="none" opacity="0.7"/>
        <path d="M20 28 C20 24 22 22 24 22 C26 22 28 24 28 28" stroke={c} strokeWidth="2" fill="none"/>
        <circle cx="24" cy="30" r="3" fill={c}/>
        <line x1="24" y1="33" x2="24" y2="42" stroke={c} strokeWidth="2"/>
        <line x1="16" y1="42" x2="32" y2="42" stroke={c} strokeWidth="2"/>
      </svg>
    ),

    camera: (
      <svg width={s} height={s} viewBox="0 0 48 48" fill="none">
        <rect x="6" y="16" width="28" height="18" rx="3" stroke={c} strokeWidth="2" fill={failed?"#3a0a0a":"#0a1a2a"}/>
        <circle cx="20" cy="25" r="6" stroke={c} strokeWidth="2" fill="none"/>
        <circle cx="20" cy="25" r="3" fill={c} opacity="0.5"/>
        <path d="M34 20 L42 16 L42 34 L34 30 Z" stroke={c} strokeWidth="2" fill={failed?"#3a0a0a":"#0a1a2a"}/>
        <circle cx="12" cy="20" r="2" fill="#FF3B3B"/>
      </svg>
    ),

    phone: (
      <svg width={s} height={s} viewBox="0 0 48 48" fill="none">
        <rect x="10" y="6" width="28" height="36" rx="4" stroke={c} strokeWidth="2" fill={failed?"#3a0a0a":"#0a1a2a"}/>
        <rect x="14" y="10" width="20" height="14" rx="2" fill={c} opacity="0.2"/>
        <circle cx="24" cy="36" r="2" fill={c}/>
        {[14,18,22].map(x => [28,32,36].map(y => (
          <rect key={`${x}${y}`} x={x} y={y} width="4" height="3" rx="1" fill={c} opacity="0.5"/>
        )))}
      </svg>
    ),

    printer: (
      <svg width={s} height={s} viewBox="0 0 48 48" fill="none">
        <rect x="8" y="18" width="32" height="16" rx="2" stroke={c} strokeWidth="2" fill={failed?"#3a0a0a":"#0a1a2a"}/>
        <rect x="14" y="10" width="20" height="8" rx="1" stroke={c} strokeWidth="1.5" fill="none"/>
        <rect x="14" y="30" width="20" height="10" rx="1" stroke={c} strokeWidth="1.5" fill="none"/>
        <line x1="18" y1="34" x2="30" y2="34" stroke={c} strokeWidth="1.5"/>
        <line x1="18" y1="37" x2="26" y2="37" stroke={c} strokeWidth="1.5"/>
        <circle cx="34" cy="22" r="2" fill="#00FF88"/>
      </svg>
    ),

    pc: (
      <svg width={s} height={s} viewBox="0 0 48 48" fill="none">
        <rect x="6" y="6" width="36" height="26" rx="3" stroke={c} strokeWidth="2" fill={failed?"#3a0a0a":"#0a1a2a"}/>
        <rect x="10" y="10" width="28" height="18" rx="1" fill={c} opacity="0.15"/>
        <line x1="20" y1="32" x2="28" y2="32" stroke={c} strokeWidth="2"/>
        <line x1="20" y1="32" x2="16" y2="40" stroke={c} strokeWidth="2"/>
        <line x1="28" y1="32" x2="32" y2="40" stroke={c} strokeWidth="2"/>
        <line x1="12" y1="40" x2="36" y2="40" stroke={c} strokeWidth="2"/>
      </svg>
    ),

    nas: (
      <svg width={s} height={s} viewBox="0 0 48 48" fill="none">
        <rect x="10" y="6" width="28" height="36" rx="3" stroke={c} strokeWidth="2" fill={failed?"#3a0a0a":"#0a1a2a"}/>
        {[12, 20, 28].map((y, i) => (
          <g key={i}>
            <rect x="14" y={y} width="20" height="6" rx="1" stroke={c} strokeWidth="1.5" fill="none"/>
            <circle cx="31" cy={y+3} r="1.5" fill="#00FF88" opacity={0.5 + i*0.25}/>
          </g>
        ))}
        <text x="24" y="40" textAnchor="middle" fill={c} fontSize="5" fontFamily="monospace">NAS</text>
      </svg>
    ),

    ups: (
      <svg width={s} height={s} viewBox="0 0 48 48" fill="none">
        <rect x="8" y="10" width="32" height="28" rx="3" stroke={c} strokeWidth="2" fill={failed?"#3a0a0a":"#0a1a2a"}/>
        <path d="M22 18 L18 26 L23 26 L20 34 L28 22 L23 22 Z" fill={c} opacity="0.8"/>
        <rect x="18" y="38" width="5" height="3" rx="1" fill={c} opacity="0.6"/>
        <rect x="25" y="38" width="5" height="3" rx="1" fill={c} opacity="0.6"/>
      </svg>
    ),
  };

  return icons[type] || icons["pc"];
};
