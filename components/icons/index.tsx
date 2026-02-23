// High-quality custom SVG icon components - Tech/Gaming theme

export function IconDashboard({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="3" y="3" width="8" height="8" rx="1.5" fill="url(#dashGrad1)" opacity="0.9"/>
      <rect x="13" y="3" width="8" height="8" rx="1.5" fill="url(#dashGrad2)" opacity="0.7"/>
      <rect x="3" y="13" width="8" height="8" rx="1.5" fill="url(#dashGrad2)" opacity="0.7"/>
      <rect x="13" y="13" width="8" height="8" rx="1.5" fill="url(#dashGrad1)" opacity="0.9"/>
      <defs>
        <linearGradient id="dashGrad1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#00D4FF"/>
          <stop offset="100%" stopColor="#0066FF"/>
        </linearGradient>
        <linearGradient id="dashGrad2" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#6C63FF"/>
          <stop offset="100%" stopColor="#00D4FF"/>
        </linearGradient>
      </defs>
    </svg>
  );
}

export function IconStudents({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="9" cy="7" r="3" fill="url(#stuGrad)" opacity="0.9"/>
      <circle cx="17" cy="7" r="2.5" fill="url(#stuGrad)" opacity="0.6"/>
      <path d="M2 19c0-3.866 3.134-7 7-7s7 3.134 7 7" stroke="url(#stuGrad)" strokeWidth="2" strokeLinecap="round"/>
      <path d="M15 12c2.761 0 5 2.239 5 5" stroke="url(#stuGrad)" strokeWidth="1.5" strokeLinecap="round" opacity="0.6"/>
      <defs>
        <linearGradient id="stuGrad" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00D4FF"/>
          <stop offset="100%" stopColor="#6C63FF"/>
        </linearGradient>
      </defs>
    </svg>
  );
}

export function IconCourses({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" stroke="url(#crsGrad)" strokeWidth="2" strokeLinecap="round"/>
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" fill="url(#crsGrad)" fillOpacity="0.15" stroke="url(#crsGrad)" strokeWidth="1.5"/>
      <path d="M8 7h8M8 11h6" stroke="url(#crsGrad)" strokeWidth="1.5" strokeLinecap="round"/>
      <defs>
        <linearGradient id="crsGrad" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00D4FF"/>
          <stop offset="100%" stopColor="#00FF88"/>
        </linearGradient>
      </defs>
    </svg>
  );
}

export function IconTrophy({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M8 21h8M12 17v4" stroke="url(#trpGrad)" strokeWidth="2" strokeLinecap="round"/>
      <path d="M5 3h14v8a7 7 0 0 1-14 0V3z" fill="url(#trpGrad)" fillOpacity="0.2" stroke="url(#trpGrad)" strokeWidth="1.5"/>
      <path d="M5 6H3a2 2 0 0 0 0 4h2M19 6h2a2 2 0 0 1 0 4h-2" stroke="url(#trpGrad)" strokeWidth="1.5" strokeLinecap="round"/>
      <circle cx="12" cy="9" r="2" fill="url(#trpGrad)"/>
      <defs>
        <linearGradient id="trpGrad" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFD700"/>
          <stop offset="100%" stopColor="#FF8C00"/>
        </linearGradient>
      </defs>
    </svg>
  );
}

export function IconLogout({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" stroke="#FF6B6B" strokeWidth="2" strokeLinecap="round"/>
      <polyline points="16 17 21 12 16 7" stroke="#FF6B6B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <line x1="21" y1="12" x2="9" y2="12" stroke="#FF6B6B" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );
}

export function IconStar({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" fill="url(#starGrad)" stroke="url(#starGrad)" strokeWidth="1"/>
      <defs>
        <linearGradient id="starGrad" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFD700"/>
          <stop offset="100%" stopColor="#FFA500"/>
        </linearGradient>
      </defs>
    </svg>
  );
}

export function IconAI({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="12" r="9" stroke="url(#aiGrad)" strokeWidth="1.5" strokeDasharray="3 2"/>
      <circle cx="12" cy="12" r="4" fill="url(#aiGrad)" fillOpacity="0.3"/>
      <circle cx="12" cy="12" r="1.5" fill="url(#aiGrad)"/>
      <path d="M12 3v3M12 18v3M3 12h3M18 12h3" stroke="url(#aiGrad)" strokeWidth="1.5" strokeLinecap="round"/>
      <defs>
        <linearGradient id="aiGrad" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00D4FF"/>
          <stop offset="50%" stopColor="#6C63FF"/>
          <stop offset="100%" stopColor="#FF6B6B"/>
        </linearGradient>
      </defs>
    </svg>
  );
}

export function IconCheck({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="12" r="10" fill="url(#chkGrad)" fillOpacity="0.2"/>
      <path d="M7 12l4 4 6-7" stroke="url(#chkGrad)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
      <defs>
        <linearGradient id="chkGrad" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00FF88"/>
          <stop offset="100%" stopColor="#00D4FF"/>
        </linearGradient>
      </defs>
    </svg>
  );
}

export function IconHome({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M3 12L12 3l9 9" stroke="url(#homeGrad)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M5 10v9a1 1 0 0 0 1 1h4v-5h4v5h4a1 1 0 0 0 1-1v-9" fill="url(#homeGrad)" fillOpacity="0.2" stroke="url(#homeGrad)" strokeWidth="1.5"/>
      <defs>
        <linearGradient id="homeGrad" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00D4FF"/>
          <stop offset="100%" stopColor="#6C63FF"/>
        </linearGradient>
      </defs>
    </svg>
  );
}

export function IconPoints({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="12" r="9" fill="url(#ptGrad)" fillOpacity="0.15" stroke="url(#ptGrad)" strokeWidth="1.5"/>
      <text x="12" y="16" textAnchor="middle" fontSize="10" fontWeight="bold" fill="url(#ptGrad)">P</text>
      <defs>
        <linearGradient id="ptGrad" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFD700"/>
          <stop offset="100%" stopColor="#FFA500"/>
        </linearGradient>
      </defs>
    </svg>
  );
}

export function IconSend({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" stroke="url(#sndGrad)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <defs>
        <linearGradient id="sndGrad" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00D4FF"/>
          <stop offset="100%" stopColor="#6C63FF"/>
        </linearGradient>
      </defs>
    </svg>
  );
}

export function IconAdmin({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 2L3 7v5c0 5.25 3.75 10.15 9 11.35C17.25 22.15 21 17.25 21 12V7L12 2z" fill="url(#admGrad)" fillOpacity="0.2" stroke="url(#admGrad)" strokeWidth="1.5"/>
      <path d="M9 12l2 2 4-4" stroke="url(#admGrad)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <defs>
        <linearGradient id="admGrad" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00D4FF"/>
          <stop offset="100%" stopColor="#6C63FF"/>
        </linearGradient>
      </defs>
    </svg>
  );
}
