// High-quality SVG Badge and Decoration Components - Tech Gaming Theme

export function BadgeFirstLesson({ size = 80, animate = false }: { size?: number; animate?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="b1bg" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1a2a4a"/>
          <stop offset="100%" stopColor="#0a1020"/>
        </radialGradient>
        <linearGradient id="b1ring" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#00D4FF"/>
          <stop offset="50%" stopColor="#6C63FF"/>
          <stop offset="100%" stopColor="#00D4FF"/>
        </linearGradient>
      </defs>
      <circle cx="40" cy="40" r="38" fill="url(#b1bg)" stroke="url(#b1ring)" strokeWidth="2.5"/>
      <circle cx="40" cy="40" r="30" fill="none" stroke="url(#b1ring)" strokeWidth="0.5" strokeDasharray="3 3" opacity="0.5">
        {animate && <animateTransform attributeName="transform" type="rotate" from="0 40 40" to="360 40 40" dur="10s" repeatCount="indefinite"/>}
      </circle>
      {/* Rocket icon */}
      <path d="M40 18c0 0-12 10-12 22 0 4 2 7 4 9l8-4 8 4c2-2 4-5 4-9 0-12-12-22-12-22z" fill="url(#b1ring)" fillOpacity="0.3" stroke="url(#b1ring)" strokeWidth="1.5"/>
      <circle cx="40" cy="40" r="5" fill="url(#b1ring)"/>
      <path d="M34 54l-3 6 9-3 9 3-3-6" fill="url(#b1ring)" fillOpacity="0.6"/>
      <text x="40" y="72" textAnchor="middle" fontSize="7" fill="#00D4FF" fontFamily="monospace" letterSpacing="0.5">STARTER</text>
    </svg>
  );
}

export function BadgePerfectScore({ size = 80, animate = false }: { size?: number; animate?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="b2bg" cx="50%" cy="50%">
          <stop offset="0%" stopColor="#2a1a0a"/>
          <stop offset="100%" stopColor="#100a00"/>
        </radialGradient>
        <linearGradient id="b2gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFD700"/>
          <stop offset="50%" stopColor="#FFA500"/>
          <stop offset="100%" stopColor="#FFD700"/>
        </linearGradient>
      </defs>
      <circle cx="40" cy="40" r="38" fill="url(#b2bg)" stroke="url(#b2gold)" strokeWidth="2.5"/>
      {/* Star */}
      <path d="M40 14l5.88 11.9L60 27.82l-10 9.74 2.36 13.76L40 44.58l-12.36 6.74L30 37.56l-10-9.74 14.12-1.92L40 14z" fill="url(#b2gold)" opacity={animate ? undefined : "0.9"}>
        {animate && <animate attributeName="opacity" values="0.7;1;0.7" dur="2s" repeatCount="indefinite"/>}
      </path>
      <text x="40" y="72" textAnchor="middle" fontSize="6" fill="#FFD700" fontFamily="monospace" letterSpacing="0.5">PERFECT</text>
    </svg>
  );
}

export function BadgeTopStudent({ size = 80, animate = false }: { size?: number; animate?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="b3bg" cx="50%" cy="50%">
          <stop offset="0%" stopColor="#1a0a2a"/>
          <stop offset="100%" stopColor="#0a0010"/>
        </radialGradient>
        <linearGradient id="b3purple" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#9B59B6"/>
          <stop offset="50%" stopColor="#E91E63"/>
          <stop offset="100%" stopColor="#9B59B6"/>
        </linearGradient>
      </defs>
      <circle cx="40" cy="40" r="38" fill="url(#b3bg)" stroke="url(#b3purple)" strokeWidth="2.5"/>
      {/* Crown */}
      <path d="M20 50l5-20 10 12 5-16 5 16 10-12 5 20H20z" fill="url(#b3purple)" opacity="0.9"/>
      <circle cx="20" cy="30" r="2.5" fill="#FFD700"/>
      <circle cx="40" cy="22" r="2.5" fill="#FFD700"/>
      <circle cx="60" cy="30" r="2.5" fill="#FFD700"/>
      <text x="40" y="72" textAnchor="middle" fontSize="6" fill="#E91E63" fontFamily="monospace" letterSpacing="0.5">TOP STUDENT</text>
    </svg>
  );
}

export function BadgeLocked({ size = 80 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="40" cy="40" r="38" fill="#0d1117" stroke="#1e2a3a" strokeWidth="2"/>
      <rect x="28" y="36" width="24" height="18" rx="3" fill="#1e2a3a" stroke="#2a3a4a" strokeWidth="1.5"/>
      <path d="M30 36v-6a10 10 0 0 1 20 0v6" stroke="#2a3a4a" strokeWidth="2" strokeLinecap="round"/>
      <circle cx="40" cy="45" r="3" fill="#2a3a4a"/>
      <text x="40" y="68" textAnchor="middle" fontSize="7" fill="#2a3a4a" fontFamily="monospace">LOCKED</text>
    </svg>
  );
}

export function DecorationShield({ size = 60 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="shieldGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#00D4FF"/>
          <stop offset="100%" stopColor="#0040FF"/>
        </linearGradient>
      </defs>
      <path d="M30 5L8 14v16c0 13 9.5 25 22 29 12.5-4 22-16 22-29V14L30 5z" fill="url(#shieldGrad)" fillOpacity="0.3" stroke="url(#shieldGrad)" strokeWidth="1.5"/>
      <path d="M20 30l7 7 13-14" stroke="#00D4FF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

export function DecorationCrystal({ size = 60 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="crystalGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#6C63FF"/>
          <stop offset="50%" stopColor="#00D4FF"/>
          <stop offset="100%" stopColor="#FF6B6B"/>
        </linearGradient>
      </defs>
      <polygon points="30,5 45,20 40,50 20,50 15,20" fill="url(#crystalGrad)" fillOpacity="0.4" stroke="url(#crystalGrad)" strokeWidth="1.5"/>
      <line x1="30" y1="5" x2="30" y2="50" stroke="white" strokeWidth="0.5" opacity="0.5"/>
      <line x1="15" y1="20" x2="45" y2="20" stroke="white" strokeWidth="0.5" opacity="0.5"/>
    </svg>
  );
}

// Points reward animation overlay
export function PointsRewardAnimation({ points, onComplete }: { points: number; onComplete?: () => void }) {
  return (
    <div className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center" onAnimationEnd={onComplete}>
      <svg width="300" height="300" viewBox="0 0 300 300" className="animate-points-burst">
        <defs>
          <radialGradient id="burst" cx="50%" cy="50%">
            <stop offset="0%" stopColor="#FFD700" stopOpacity="1"/>
            <stop offset="60%" stopColor="#FFA500" stopOpacity="0.6"/>
            <stop offset="100%" stopColor="#FFD700" stopOpacity="0"/>
          </radialGradient>
        </defs>
        {/* Burst rays */}
        {Array.from({ length: 12 }).map((_, i) => (
          <line
            key={i}
            x1="150" y1="150"
            x2={150 + Math.cos((i * 30 * Math.PI) / 180) * 120}
            y2={150 + Math.sin((i * 30 * Math.PI) / 180) * 120}
            stroke="#FFD700"
            strokeWidth="2"
            opacity="0.8"
          >
            <animate attributeName="opacity" from="0.8" to="0" dur="1s" fill="freeze"/>
            <animate attributeName="strokeWidth" from="3" to="0.5" dur="1s" fill="freeze"/>
          </line>
        ))}
        <circle cx="150" cy="150" r="60" fill="url(#burst)">
          <animate attributeName="r" from="10" to="80" dur="0.5s" fill="freeze"/>
          <animate attributeName="opacity" from="1" to="0" begin="0.4s" dur="0.6s" fill="freeze"/>
        </circle>
        <text x="150" y="145" textAnchor="middle" fontSize="28" fontWeight="bold" fill="#FFD700" fontFamily="monospace">
          +{points}
          <animate attributeName="y" from="160" to="120" dur="1s" fill="freeze"/>
          <animate attributeName="opacity" from="0" to="1" dur="0.3s" fill="freeze"/>
        </text>
        <text x="150" y="172" textAnchor="middle" fontSize="14" fill="#FFA500" fontFamily="monospace">
          POINTS!
          <animate attributeName="opacity" from="0" to="1" begin="0.2s" dur="0.3s" fill="freeze"/>
        </text>
        {/* Floating particles */}
        {Array.from({ length: 8 }).map((_, i) => (
          <circle key={i} cx={150 + (Math.random() - 0.5) * 80} cy="150" r="4" fill="#FFD700">
            <animateTransform
              attributeName="transform"
              type="translate"
              from="0,0"
              to={`${(Math.random() - 0.5) * 100},${-50 - Math.random() * 80}`}
              dur={`${0.5 + Math.random() * 0.5}s`}
              fill="freeze"
            />
            <animate attributeName="opacity" from="1" to="0" dur="1s" fill="freeze"/>
          </circle>
        ))}
      </svg>
    </div>
  );
}
