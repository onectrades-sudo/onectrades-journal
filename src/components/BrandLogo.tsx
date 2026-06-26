import React from 'react';

interface BrandLogoProps {
  className?: string;
  size?: number | string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ className = 'w-full h-full', size }) => {
  return (
    <svg 
      viewBox="0 0 100 100" 
      className={`${className} custom-brand-pulse select-none pointer-events-none`}
      style={size ? { width: size, height: size } : undefined}
    >
      <defs>
        {/* Pulsing glow animation styles */}
        <style dangerouslySetInnerHTML={{__html: `
          @keyframes logoPulseGlow {
            0%, 100% {
              filter: drop-shadow(0 0 4px rgba(168,85,247,0.45)) drop-shadow(0 0 8px rgba(236,72,153,0.35));
              opacity: 0.9;
              transform: scale(0.98);
            }
            50% {
              filter: drop-shadow(0 0 12px rgba(168,85,247,0.95)) drop-shadow(0 0 20px rgba(236,72,153,0.85));
              opacity: 1;
              transform: scale(1.05);
            }
          }
          .custom-brand-pulse {
            transform-origin: center;
            animation: logoPulseGlow 2s ease-in-out infinite;
          }
        `}} />

        {/* Neon Purple Gradient for Spikes */}
        <linearGradient id="purpleSpikeGrad" x1="0%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stopColor="#4c1d95" stopOpacity="0.4" />
          <stop offset="60%" stopColor="#a855f7" />
          <stop offset="100%" stopColor="#ec4899" />
        </linearGradient>

        {/* Gold Gradient for Small base spikes and 1C Text */}
        <linearGradient id="goldGrad" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#b45309" />
          <stop offset="30%" stopColor="#fbbf24" />
          <stop offset="70%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#fbbf24" />
        </linearGradient>

        {/* Neon Rings */}
        <radialGradient id="ringGlow" cx="50%" cy="50%" r="50%">
          <stop offset="70%" stopColor="#0d0415" stopOpacity="1" />
          <stop offset="90%" stopColor="#3b0764" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#1e1b4b" stopOpacity="0" />
        </radialGradient>

        {/* Metallic inner ring */}
        <linearGradient id="metalRing" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ec4899" />
          <stop offset="50%" stopColor="#4c1d95" />
          <stop offset="100%" stopColor="#fbbf24" />
        </linearGradient>
      </defs>

      {/* 1. Purple radial crown spikes (18 spikes) */}
      {Array.from({ length: 18 }).map((_, i) => {
        const angle = (i * 2 * Math.PI) / 18;
        const rInner = 26;
        const rOuter = 46;
        
        const xApex = 50 + rOuter * Math.cos(angle);
        const yApex = 50 + rOuter * Math.sin(angle);
        
        const angleLeft = angle - 0.08;
        const angleRight = angle + 0.08;
        const xL = 50 + rInner * Math.cos(angleLeft);
        const yL = 50 + rInner * Math.sin(angleLeft);
        const xR = 50 + rInner * Math.cos(angleRight);
        const yR = 50 + rInner * Math.sin(angleRight);

        return (
          <polygon 
            key={`purple-spike-${i}`}
            points={`${xApex},${yApex} ${xL},${yL} ${xR},${yR}`}
            fill="url(#purpleSpikeGrad)"
          />
        );
      })}

      {/* 2. Smaller gold spikes in-between each purple spike */}
      {Array.from({ length: 18 }).map((_, i) => {
        const angle = ((i * 2 + 1) * Math.PI) / 18;
        const rInner = 26;
        const rOuter = 31;
        
        const xApex = 50 + rOuter * Math.cos(angle);
        const yApex = 50 + rOuter * Math.sin(angle);
        
        const angleLeft = angle - 0.04;
        const angleRight = angle + 0.04;
        const xL = 50 + rInner * Math.cos(angleLeft);
        const yL = 50 + rInner * Math.sin(angleLeft);
        const xR = 50 + rInner * Math.cos(angleRight);
        const yR = 50 + rInner * Math.sin(angleRight);

        return (
          <polygon 
            key={`gold-spike-${i}`}
            points={`${xApex},${yApex} ${xL},${yL} ${xR},${yR}`}
            fill="url(#goldGrad)"
          />
        );
      })}

      {/* 3. Glowing neon outer track ring */}
      <circle cx="50" cy="50" r="26.5" fill="none" stroke="url(#metalRing)" strokeWidth="1.2" />

      {/* 4. Glowing background disk */}
      <circle cx="50" cy="50" r="25" fill="url(#ringGlow)" />

      {/* 5. Glowing inner ring */}
      <circle cx="50" cy="50" r="22.5" fill="none" stroke="#ec4899" strokeWidth="1.5" className="opacity-90" />
      <circle cx="50" cy="50" r="21.5" fill="none" stroke="#4c1d95" strokeWidth="1" className="opacity-80" />

      {/* 6. Gold "1C" letters with shadow and stylish serif font */}
      <text 
        x="49" 
        y="56" 
        textAnchor="middle" 
        fill="url(#goldGrad)" 
        fontSize="17.5" 
        fontWeight="900" 
        fontFamily="Georgia, Cambria, 'Times New Roman', Times, serif"
        letterSpacing="-0.5"
        style={{ filter: 'drop-shadow(0px 2.5px 2px rgba(0, 0, 0, 0.95))' }}
      >
        1C
      </text>
    </svg>
  );
};
