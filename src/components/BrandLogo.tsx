import React from 'react';

export interface BrandLogoProps {
  className?: string;
  size?: number | string;
  globeOpacity?: number;
  trendlineStrokeWidth?: number;
  candlestickOpacity?: number;
  showGridLines?: boolean;
  colorTheme?: 'classic' | 'emerald' | 'sapphire' | 'crimson';
  centerNodePulse?: boolean;
  drawingAnimation?: boolean;
  drawingDuration?: number;
  editable?: boolean;
  onPointsChange?: (points: { x: number; y: number }[]) => void;
  pointsState?: { x: number; y: number }[];
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ 
  className = 'w-10 h-10', 
  size,
  centerNodePulse = true,
  drawingAnimation = true,
}) => {
  const style = size ? { width: size, height: size } : undefined;
  const uniqueReactId = React.useId();
  const idSuffix = React.useMemo(() => uniqueReactId.replace(/:/g, "-"), [uniqueReactId]);

  // Generate coordinates for 16 sharp 3D faceted spikes
  const spikes = React.useMemo(() => {
    const arr = [];
    const numSpikes = 16;
    const center = 250;
    const innerRadius = 152;
    const outerRadius = 246;
    const halfBaseAngle = (3.4 * Math.PI) / 180; // half-width of the spike base in radians

    for (let i = 0; i < numSpikes; i++) {
      const angle = (i * 2 * Math.PI) / numSpikes - Math.PI / 2; // Offset by -90 deg so spike points straight up at index 0

      // Tip of spike
      const tipX = center + outerRadius * Math.cos(angle);
      const tipY = center + outerRadius * Math.sin(angle);

      // Left base of spike
      const leftX = center + innerRadius * Math.cos(angle - halfBaseAngle);
      const leftY = center + innerRadius * Math.sin(angle - halfBaseAngle);

      // Right base of spike
      const rightX = center + innerRadius * Math.cos(angle + halfBaseAngle);
      const rightY = center + innerRadius * Math.sin(angle + halfBaseAngle);

      // Inner center anchor (creates the 3D chevron chevron look at base)
      const innerRadiusAnchor = 142;
      const innerAnchorX = center + innerRadiusAnchor * Math.cos(angle);
      const innerAnchorY = center + innerRadiusAnchor * Math.sin(angle);

      arr.push({
        id: i,
        tip: `${tipX.toFixed(2)},${tipY.toFixed(2)}`,
        left: `${leftX.toFixed(2)},${leftY.toFixed(2)}`,
        right: `${rightX.toFixed(2)},${rightY.toFixed(2)}`,
        anchor: `${innerAnchorX.toFixed(2)},${innerAnchorY.toFixed(2)}`,
      });
    }
    return arr;
  }, []);

  // Generate coordinates for 16 small golden notches between spikes
  const goldNotches = React.useMemo(() => {
    const arr = [];
    const numNotches = 16;
    const center = 250;
    const notchBaseRadius = 166;
    const notchTipRadius = 184;
    const halfWidthAngle = (2.2 * Math.PI) / 180;

    for (let i = 0; i < numNotches; i++) {
      // Rotate by half a sector to place exactly between spikes
      const angle = ((i + 0.5) * 2 * Math.PI) / numNotches - Math.PI / 2;

      const tipX = center + notchTipRadius * Math.cos(angle);
      const tipY = center + notchTipRadius * Math.sin(angle);

      const leftX = center + notchBaseRadius * Math.cos(angle - halfWidthAngle);
      const leftY = center + notchBaseRadius * Math.sin(angle - halfWidthAngle);

      const rightX = center + notchBaseRadius * Math.cos(angle + halfWidthAngle);
      const rightY = center + notchBaseRadius * Math.sin(angle + halfWidthAngle);

      arr.push({
        id: i,
        points: `${tipX.toFixed(2)},${tipY.toFixed(2)} ${leftX.toFixed(2)},${leftY.toFixed(2)} ${rightX.toFixed(2)},${rightY.toFixed(2)}`,
      });
    }
    return arr;
  }, []);

  // Generate coordinates for 64 small precision dial tick marks
  const dialTicks = React.useMemo(() => {
    const arr = [];
    const numTicks = 64;
    const center = 250;
    const rStart = 157;
    const rEnd = 163;

    for (let i = 0; i < numTicks; i++) {
      const angle = (i * 2 * Math.PI) / numTicks;

      const x1 = center + rStart * Math.cos(angle);
      const y1 = center + rStart * Math.sin(angle);
      const x2 = center + rEnd * Math.cos(angle);
      const y2 = center + rEnd * Math.sin(angle);

      arr.push({
        id: i,
        x1: x1.toFixed(2),
        y1: y1.toFixed(2),
        x2: x2.toFixed(2),
        y2: y2.toFixed(2),
        isMajor: i % 4 === 0,
      });
    }
    return arr;
  }, []);

  return (
    <div 
      id="BrandLogo"
      className={`${className} flex items-center justify-center shrink-0 select-none bg-transparent transition-all hover:scale-[1.08] active:scale-95 duration-300`}
      style={style}
    >
      <svg 
        viewBox="0 0 500 500" 
        className="w-full h-full overflow-visible"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Spike Gradients (Faceted 3D Purple/Violet/Indigo) */}
          <linearGradient id={`spike-left-${idSuffix}`} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2A085C" />
            <stop offset="40%" stopColor="#4C1D95" />
            <stop offset="100%" stopColor="#6D28D9" />
          </linearGradient>

          <linearGradient id={`spike-right-${idSuffix}`} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#4C1D95" />
            <stop offset="50%" stopColor="#7C3AED" />
            <stop offset="100%" stopColor="#C084FC" />
          </linearGradient>

          {/* Premium Gold Gradient for Notches and Notched Ring */}
          <linearGradient id={`gold-notch-${idSuffix}`} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#78350F" />
            <stop offset="30%" stopColor="#D97706" />
            <stop offset="70%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#FDE047" />
          </linearGradient>

          {/* Inner Dial Rich Dark Gradient */}
          <radialGradient id={`dial-bg-${idSuffix}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#140A24" />
            <stop offset="65%" stopColor="#0A0612" />
            <stop offset="100%" stopColor="#040206" />
          </radialGradient>

          {/* Glowing Neon Pink/Magenta Inner Ring */}
          <linearGradient id={`neon-pink-grad-${idSuffix}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#EC4899" />
            <stop offset="50%" stopColor="#F43F5E" />
            <stop offset="100%" stopColor="#D946EF" />
          </linearGradient>

          {/* Golden 3D Text Gradient */}
          <linearGradient id={`gold-text-${idSuffix}`} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#78350F" />
            <stop offset="35%" stopColor="#D97706" />
            <stop offset="70%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#FEF08A" />
          </linearGradient>

          {/* Neon Pink Shadow Filter */}
          <filter id={`neon-glow-${idSuffix}`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Dark Extrusion Depth Shadow for 3D "1C" */}
          <filter id={`text-depth-${idSuffix}`} x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#000000" floodOpacity="0.85" />
          </filter>
        </defs>

        {/* 1. Spikes Outer Ring (16 Long Sharp Rays, faceted in Left and Right halves for 3D realism) */}
        <g id="spikes-layer">
          {spikes.map((sp) => (
            <g key={sp.id}>
              {/* Left facet (Darker) */}
              <polygon
                points={`${sp.tip} ${sp.left} ${sp.anchor}`}
                fill={`url(#spike-left-${idSuffix})`}
              />
              {/* Right facet (Lighter/Highlight) */}
              <polygon
                points={`${sp.tip} ${sp.anchor} ${sp.right}`}
                fill={`url(#spike-right-${idSuffix})`}
              />
            </g>
          ))}
        </g>

        {/* 2. Gold Notches (16 Small Triangular Accents radiating outwards between spikes) */}
        <g id="gold-notches-layer">
          {goldNotches.map((notch) => (
            <polygon
              key={notch.id}
              points={notch.points}
              fill={`url(#gold-notch-${idSuffix})`}
            />
          ))}
        </g>

        {/* 3. Dark Outer Dial Frame */}
        <circle 
          cx="250" 
          cy="250" 
          r="166" 
          fill="none" 
          stroke={`url(#gold-notch-${idSuffix})`} 
          strokeWidth="2.5" 
        />
        <circle 
          cx="250" 
          cy="250" 
          r="164" 
          fill="#0D0B12" 
        />

        {/* 4. Precision Notched Tick Marks */}
        <g id="dial-ticks-layer" stroke={`url(#gold-notch-${idSuffix})`} opacity="0.8">
          {dialTicks.map((tick) => (
            <line
              key={tick.id}
              x1={tick.x1}
              y1={tick.y1}
              x2={tick.x2}
              y2={tick.y2}
              strokeWidth={tick.isMajor ? "1.8" : "0.8"}
              opacity={tick.isMajor ? "1" : "0.5"}
            />
          ))}
        </g>

        {/* 5. Inner Dial Background */}
        <circle 
          cx="250" 
          cy="250" 
          r="156" 
          fill={`url(#dial-bg-${idSuffix})`} 
        />

        {/* 6. Neon Glowing Pink/Magenta Ring */}
        <circle 
          cx="250" 
          cy="250" 
          r="134" 
          fill="none" 
          stroke={`url(#neon-pink-grad-${idSuffix})`} 
          strokeWidth="5.5" 
          filter={`url(#neon-glow-${idSuffix})`}
        />

        {/* Thin Outer Accent Border of the Neon Ring */}
        <circle 
          cx="250" 
          cy="250" 
          r="138" 
          fill="none" 
          stroke="#F43F5E" 
          strokeWidth="1" 
          opacity="0.5" 
        />

        {/* Thin Inner Pink Ring */}
        <circle 
          cx="250" 
          cy="250" 
          r="114" 
          fill="none" 
          stroke={`url(#neon-pink-grad-${idSuffix})`} 
          strokeWidth="1.2" 
          opacity="0.4" 
        />

        {/* 7. Centered Jaunty 3D Golden "1C" Monogram */}
        {/* Slightly rotated -6 degrees just like the uploaded asset */}
        <g transform="rotate(-5, 250, 250)" filter={`url(#text-depth-${idSuffix})`}>
          {/* Multiple offset layers to build physical 3D extrusion/shadow depth */}
          <text 
            x="248" 
            y="288" 
            textAnchor="middle" 
            fontFamily="system-ui, -apple-system, 'Space Grotesk', 'Outfit', sans-serif" 
            fontWeight="900" 
            fontSize="118" 
            letterSpacing="-1"
            fill="#1E072B"
            opacity="0.95"
          >
            1C
          </text>
          <text 
            x="246" 
            y="286" 
            textAnchor="middle" 
            fontFamily="system-ui, -apple-system, 'Space Grotesk', 'Outfit', sans-serif" 
            fontWeight="900" 
            fontSize="118" 
            letterSpacing="-1"
            fill="#3B072B"
          >
            1C
          </text>
          <text 
            x="244" 
            y="284" 
            textAnchor="middle" 
            fontFamily="system-ui, -apple-system, 'Space Grotesk', 'Outfit', sans-serif" 
            fontWeight="900" 
            fontSize="118" 
            letterSpacing="-1"
            fill="#5C0632"
          >
            1C
          </text>
          <text 
            x="242" 
            y="282" 
            textAnchor="middle" 
            fontFamily="system-ui, -apple-system, 'Space Grotesk', 'Outfit', sans-serif" 
            fontWeight="900" 
            fontSize="118" 
            letterSpacing="-1"
            fill="#830C4F"
          >
            1C
          </text>

          {/* Foreground Front Golden Face */}
          <text 
            x="240" 
            y="280" 
            textAnchor="middle" 
            fontFamily="system-ui, -apple-system, 'Space Grotesk', 'Outfit', sans-serif" 
            fontWeight="900" 
            fontSize="118" 
            letterSpacing="-1"
            fill={`url(#gold-text-${idSuffix})`}
            stroke="#5C2503"
            strokeWidth="1.5"
          >
            1C
          </text>
        </g>

        {/* Small Center Core Verification Pulsing Light Node (from previous design for continuity) */}
        {centerNodePulse && (
          <circle 
            cx="250" 
            cy="250" 
            r="3" 
            fill="#FFFFFF" 
            opacity="0.8"
            className="animate-pulse"
          />
        )}
      </svg>
    </div>
  );
};
