// ImagePlaceholder component - marks spots for AI-generated images
interface ImagePlaceholderProps {
  width: number;
  height: number;
  scene: string;
  className?: string;
}

export function ImagePlaceholder({ width, height, scene, className = '' }: ImagePlaceholderProps) {
  const aspectRatio = (height / width) * 100;
  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{ paddingBottom: `${aspectRatio}%` }}
    >
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-[#0A1628] to-[#0D2040] border border-[rgba(0,212,255,0.2)] rounded-lg">
        {/* Animated grid */}
        <div className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: 'linear-gradient(rgba(0,212,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.1) 1px, transparent 1px)',
            backgroundSize: '30px 30px'
          }}
        />
        <svg width="48" height="48" viewBox="0 0 48 48" fill="none" className="relative z-10 mb-3">
          <rect x="4" y="8" width="40" height="32" rx="3" stroke="#00D4FF" strokeWidth="1.5" fill="none" opacity="0.6"/>
          <circle cx="16" cy="20" r="4" stroke="#00D4FF" strokeWidth="1.5" fill="none" opacity="0.6"/>
          <path d="M4 34l12-10 8 8 8-12 12 14" stroke="#00D4FF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.6"/>
        </svg>
        <p className="relative z-10 text-[#00D4FF] text-xs text-center px-4 opacity-70 font-mono">
          {width} × {height}
        </p>
        <p className="relative z-10 text-[#9CA3AF] text-xs text-center px-6 mt-1 opacity-60 max-w-xs">
          {scene}
        </p>
        <div className="relative z-10 mt-2 px-3 py-1 rounded text-[10px] font-mono text-[#00D4FF] border border-[rgba(0,212,255,0.3)] bg-[rgba(0,212,255,0.05)]">
          gemini-3-pro-image-preview
        </div>
      </div>
    </div>
  );
}
