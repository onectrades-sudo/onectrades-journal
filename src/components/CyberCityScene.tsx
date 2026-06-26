import React, { useRef, useEffect, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Sparkles as DreiSparkles } from '@react-three/drei';
import * as THREE from 'three';

interface TradeTile {
  id?: string;
  date: string;
  day: string;
  pair: string;
  result: string; // "win" | "loss" | "breakeven"
  risk: number | string;
  rr: number | string;
  strategy?: string;
  tf?: string;
  psych?: string;
  mistake?: string;
  notes?: string;
  link?: string;
  originalIndex: number;
  type: 'citadel' | 'barracks' | 'burning';
  titleEn: string;
  titleAm: string;
}

interface CyberCitySceneProps {
  filteredTiles: TradeTile[];
  selectedTile: TradeTile | null;
  setSelectedTile: (tile: TradeTile | null) => void;
  hoveredBuildingId: string | null;
  setHoveredBuildingId: (id: string | null) => void;
  scale: number;
  xOffset: number;
  yOffset: number;
  resetKey: number;
  t: (key: string) => string;
}

// -------------------------------------------------------------
// Component: Elegant Window Grids for Skyscraper Facades
// Pre-calculates positions to ensure absolute react re-render stability
// -------------------------------------------------------------
const SkyscraperWindows: React.FC<{
  width: number;
  height: number;
  depth: number;
  glowColor: string;
  buildingId: string;
}> = ({ width, height, depth, glowColor, buildingId }) => {
  const windowList = useMemo(() => {
    const list: { pos: [number, number, number]; r: [number, number, number]; w: number; h: number; col: string }[] = [];
    const rows = Math.floor(height * 2.8);
    const cols = 3;
    const stepY = height / (rows + 1);
    
    // Deterministic random generator based on building ID to keep layouts stable
    let seed = buildingId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const pseudoRandom = () => {
      const x = Math.sin(seed++) * 10000;
      return x - Math.floor(x);
    };

    for (let r = 1; r <= rows; r++) {
      const y = r * stepY;
      // Skip row segments randomly
      if (pseudoRandom() < 0.2) continue;

      for (let c = 0; c < cols; c++) {
        if (pseudoRandom() < 0.35) continue; // unlit window slot

        const offset = (c - 1) * (width * 0.26);
        const winW = width * 0.16;
        const winH = stepY * 0.55;
        const colVal = pseudoRandom() > 0.35 ? glowColor : '#ffffff';

        // Front Face (z = depth/2 + 0.015)
        list.push({
          pos: [offset, y, depth / 2 + 0.015],
          r: [0, 0, 0],
          w: winW,
          h: winH,
          col: colVal
        });

        // Back Face (z = -depth/2 - 0.015)
        list.push({
          pos: [offset, y, -depth / 2 - 0.015],
          r: [0, Math.PI, 0],
          w: winW,
          h: winH,
          col: colVal
        });

        // Left Face (x = -width/2 - 0.015)
        list.push({
          pos: [-width / 2 - 0.015, y, offset],
          r: [0, -Math.PI / 2, 0],
          w: winW,
          h: winH,
          col: colVal
        });

        // Right Face (x = width/2 + 0.015)
        list.push({
          pos: [width / 2 + 0.015, y, offset],
          r: [0, Math.PI / 2, 0],
          w: winW,
          h: winH,
          col: colVal
        });
      }
    }
    return list;
  }, [width, height, depth, glowColor, buildingId]);

  return (
    <group>
      {windowList.map((win, idx) => (
        <mesh key={idx} position={win.pos} rotation={win.r}>
          <planeGeometry args={[win.w, win.h]} />
          <meshBasicMaterial color={win.col} />
        </mesh>
      ))}
    </group>
  );
};

// -------------------------------------------------------------
// Component: Corner Neon Strips
// Renders long thin neon lines on tower corners
// -------------------------------------------------------------
const VerticalNeonStrips: React.FC<{
  width: number;
  height: number;
  depth: number;
  color: string;
}> = ({ width, height, depth, color }) => {
  const offsetW = width / 2 + 0.01;
  const offsetD = depth / 2 + 0.01;

  return (
    <group>
      {/* Front Left Corner */}
      <mesh position={[-offsetW, height / 2, offsetD]}>
        <boxGeometry args={[0.03, height, 0.03]} />
        <meshBasicMaterial color={color} />
      </mesh>
      {/* Front Right Corner */}
      <mesh position={[offsetW, height / 2, offsetD]}>
        <boxGeometry args={[0.03, height, 0.03]} />
        <meshBasicMaterial color={color} />
      </mesh>
      {/* Back Left Corner */}
      <mesh position={[-offsetW, height / 2, -offsetD]}>
        <boxGeometry args={[0.03, height, 0.03]} />
        <meshBasicMaterial color={color} />
      </mesh>
      {/* Back Right Corner */}
      <mesh position={[offsetW, height / 2, -offsetD]}>
        <boxGeometry args={[0.03, height, 0.03]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </group>
  );
};

// -------------------------------------------------------------
// Component: StarField (Distant space stars)
// -------------------------------------------------------------
const StarField: React.FC = () => {
  const count = 380;
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 90 + Math.random() * 40;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos((Math.random() * 1.8) - 0.9); // concentrate around horizons / upper sky
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = Math.abs(r * Math.sin(phi) * Math.sin(theta)) + 1.0;
      arr[i * 3 + 2] = r * Math.cos(phi);
    }
    return arr;
  }, []);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#ffffff"
        size={0.4}
        sizeAttenuation={true}
        transparent
        opacity={0.88}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

// -------------------------------------------------------------
// Component: Horizon Skybox & Glowing Backdrops (Sunset Red Gradient)
// -------------------------------------------------------------
const HorizonSkybox: React.FC = () => {
  return (
    <group>
      {/* 4 Large outer glowing backdrops displaying deep purple/fuschia gradient at night */}
      {/* North */}
      <mesh position={[0, 15, -85]} rotation={[0, 0, 0]}>
        <planeGeometry args={[250, 90]} />
        <meshBasicMaterial color="#0b0314" side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -5, -84.9]}>
        <planeGeometry args={[250, 45]} />
        <meshBasicMaterial color="#ff2d00" transparent opacity={0.16} side={THREE.DoubleSide} />
      </mesh>

      {/* South */}
      <mesh position={[0, 15, 85]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[250, 90]} />
        <meshBasicMaterial color="#0b0314" side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -5, 84.9]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[250, 45]} />
        <meshBasicMaterial color="#ff2d00" transparent opacity={0.16} side={THREE.DoubleSide} />
      </mesh>

      {/* East */}
      <mesh position={[85, 15, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[250, 90]} />
        <meshBasicMaterial color="#0b0314" side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[84.9, -5, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[250, 45]} />
        <meshBasicMaterial color="#ff2d00" transparent opacity={0.16} side={THREE.DoubleSide} />
      </mesh>

      {/* West */}
      <mesh position={[-85, 15, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[250, 90]} />
        <meshBasicMaterial color="#0b0314" side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[-84.9, -5, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[250, 45]} />
        <meshBasicMaterial color="#ff2d00" transparent opacity={0.16} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

// -------------------------------------------------------------
// Component: Cyber Wind Rain (Downward falling blue/turquoise drops)
// -------------------------------------------------------------
const CyberRain: React.FC = () => {
  const count = 400;
  const posArr = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 55;
      arr[i * 3 + 1] = Math.random() * 26;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 55;
    }
    return arr;
  }, []);

  const pointsRef = useRef<THREE.Points>(null);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    const geo = pointsRef.current.geometry;
    const posAttr = geo.getAttribute('position') as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;

    const speed = 14.5;
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] -= speed * delta; // Fall vertically
      arr[i * 3] += Math.sin(state.clock.getElapsedTime() * 0.5 + i) * 0.03 * delta; // small wind sway

      if (arr[i * 3 + 1] < 0) {
        arr[i * 3 + 1] = 22 + Math.random() * 4; // Spawn high in atmosphere
        arr[i * 3] = (Math.random() - 0.5) * 55;
        arr[i * 3 + 2] = (Math.random() - 0.5) * 55;
      }
    }
    posAttr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[posArr, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#00f3ff"
        size={0.14}
        sizeAttenuation={true}
        transparent
        opacity={0.55}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

// -------------------------------------------------------------
// Component: Citadel Skyscraper (Disciplined Wins)
// Grand, photorealistic cyber monolith with multi-deck neon lights
// -------------------------------------------------------------
const CitadelBuilding: React.FC<{
  tile: TradeTile;
  isActive: boolean;
  isHovered: boolean;
  onSelect: () => void;
}> = ({ tile, isActive, isHovered, onSelect }) => {
  const rrValue = parseFloat(String(tile.rr)) || 1.5;
  // Significantly taller skyscrapers to create high-density realistic skylines
  const height = Math.min(Math.max(rrValue * 2.8, 6.0), 12.0);

  return (
    <group onClick={(e) => { e.stopPropagation(); onSelect(); }}>
      {/* Lower Base Block */}
      <mesh position={[0, height * 0.25, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.5, height * 0.5, 1.5]} />
        <meshStandardMaterial color="#060914" roughness={0.15} metalness={0.9} />
      </mesh>
      
      {/* Glowing Neon windows for lower block */}
      <SkyscraperWindows width={1.5} height={height * 0.5} depth={1.5} glowColor="#ff0055" buildingId={`cit_base_${tile.originalIndex}`} />

      {/* Gold aesthetic structural separator band */}
      <mesh position={[0, height * 0.5, 0]} castShadow>
        <boxGeometry args={[1.56, 0.12, 1.56]} />
        <meshStandardMaterial color="#c5a880" roughness={0.05} metalness={0.98} />
      </mesh>

      {/* Sleek Upper Tower Step */}
      <mesh position={[0, height * 0.75, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.1, height * 0.5, 1.1]} />
        <meshStandardMaterial color="#090e24" roughness={0.1} metalness={0.95} />
      </mesh>

      {/* Glowing Neon cyan windows on the upper stem */}
      <group position={[0, height * 0.5, 0]}>
        <SkyscraperWindows width={1.1} height={height * 0.5} depth={1.1} glowColor="#00f3ff" buildingId={`cit_up_${tile.originalIndex}`} />
      </group>

      {/* Corner neon strips */}
      <VerticalNeonStrips width={1.51} height={height * 0.5} depth={1.51} color="#ff0055" />
      <group position={[0, height * 0.5, 0]}>
        <VerticalNeonStrips width={1.11} height={height * 0.5} depth={1.11} color="#00f3ff" />
      </group>

      {/* Top Cap tech crown */}
      <mesh position={[0, height * 0.99, 0]} castShadow>
        <boxGeometry args={[0.75, 0.12, 0.75]} />
        <meshStandardMaterial color="#00f3ff" emissive="#00f3ff" emissiveIntensity={isHovered ? 2.8 : 0.8} />
      </mesh>

      {/* Central Spire Assembly */}
      <mesh position={[0, height * 1.1, 0]}>
        <cylinderGeometry args={[0.015, 0.03, height * 0.22, 6]} />
        <meshStandardMaterial color="#ffffff" metalness={0.9} />
      </mesh>

      {/* Flashing aircraft light beacon */}
      <mesh position={[0, height * 1.21, 0]}>
        <sphereGeometry args={[0.075, 6, 6]} />
        <meshBasicMaterial color={isHovered ? "#ff0055" : "#00ffcc"} />
      </mesh>
      <pointLight position={[0, height * 1.21, 0]} color="#00ffcc" intensity={1.6} distance={4} decay={2.0} />

      {/* Air conditioning unit box details */}
      <mesh position={[0.42, height * 0.51, 0.42]} castShadow>
        <boxGeometry args={[0.26, 0.18, 0.26]} />
        <meshStandardMaterial color="#2d3748" metalness={0.5} roughness={0.6} />
      </mesh>
      <mesh position={[0.42, height * 0.59, 0.42]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.02, 5]} />
        <meshStandardMaterial color="#050505" roughness={0.8} />
      </mesh>

      {/* Floating high-intensity holographic statistics banner */}
      <group position={[0.92, height * 0.65, 0]} rotation={[0, Math.PI / 2, 0]}>
        <mesh>
          <planeGeometry args={[0.74, 1.4]} />
          <meshStandardMaterial color="#110022" opacity={0.7} transparent emissive="#ff0055" emissiveIntensity={0.6} side={THREE.DoubleSide} />
        </mesh>
        {/* Futuristic holographic grid detail (Replaces Text component to prevent sandbox/CORS worker crashes) */}
        <mesh position={[0, 0, 0.012]}>
          <ringGeometry args={[0.15, 0.22, 4]} />
          <meshBasicMaterial color="#00f3ff" side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.2, 0.01]}>
          <boxGeometry args={[0.4, 0.02, 0.01]} />
          <meshBasicMaterial color="#ff0055" />
        </mesh>
        <mesh position={[0, -0.2, 0.01]}>
          <boxGeometry args={[0.4, 0.02, 0.01]} />
          <meshBasicMaterial color="#ff0055" />
        </mesh>
      </group>
    </group>
  );
};

// -------------------------------------------------------------
// Component: Barracks Skyscraper (Disciplined Losses)
// Cyber Fortress outpost with multiple defense sections & rotating radar
// -------------------------------------------------------------
const BarracksBuilding: React.FC<{
  tile: TradeTile;
  isActive: boolean;
  isHovered: boolean;
  onSelect: () => void;
}> = ({ tile, isActive, isHovered, onSelect }) => {
  const rrValue = parseFloat(String(tile.rr)) || 1.0;
  const height = Math.min(Math.max(rrValue * 2.4, 5.0), 10.0);
  const radarRef = useRef<THREE.Group>(null);

  // Rotate surveillance radar
  useFrame(({ clock }) => {
    if (radarRef.current) {
      radarRef.current.rotation.y = clock.getElapsedTime() * 1.6;
    }
  });

  return (
    <group onClick={(e) => { e.stopPropagation(); onSelect(); }}>
      {/* Heavy Base Tower block */}
      <mesh position={[0, height * 0.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.4, height * 0.7, 1.4]} />
        <meshStandardMaterial color="#121820" roughness={0.25} metalness={0.85} />
      </mesh>

      {/* Detailed Amber window lights on safety barracks */}
      <SkyscraperWindows width={1.4} height={height * 0.7} depth={1.4} glowColor="#ffaa00" buildingId={`bar_base_${tile.originalIndex}`} />

      {/* Outer steel reinforcement bracket collars */}
      <mesh position={[0, 0.25, 0]} castShadow>
        <boxGeometry args={[1.5, 0.25, 1.5]} />
        <meshStandardMaterial color="#343d46" roughness={0.4} metalness={0.7} />
      </mesh>
      <mesh position={[0, height * 0.7, 0]} castShadow>
        <boxGeometry args={[1.25, 0.12, 1.25]} />
        <meshStandardMaterial color="#2d3748" metalness={0.8} />
      </mesh>

      {/* High-tech communication deck */}
      <mesh position={[0, height * 0.85, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.9, height * 0.3, 0.9]} />
        <meshStandardMaterial color="#1a202c" metalness={0.9} />
      </mesh>

      {/* Heavy pink and cyan warning strips running vertically on barracks */}
      <VerticalNeonStrips width={1.41} height={height * 0.7} depth={1.41} color="#00f3ff" />
      <group position={[0, height * 0.7, 0]}>
        <VerticalNeonStrips width={1.26} height={0.3} depth={1.26} color="#ff0055" />
      </group>

      {/* Rotating Cyber Surveillance Assembly */}
      <group ref={radarRef} position={[0, height * 0.99, 0]}>
        <mesh position={[0, 0.1, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 0.22, 6]} />
          <meshStandardMaterial color="#050510" />
        </mesh>
        {/* Radar Bowl reflector mesh */}
        <mesh position={[0.18, 0.22, 0]} rotation={[0, 0, -Math.PI / 4]}>
          <boxGeometry args={[0.32, 0.06, 0.35]} />
          <meshBasicMaterial color="#00f3ff" />
        </mesh>
      </group>

      {/* Vertical protection laser beam shooting high up */}
      <mesh position={[0, height * 0.8, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.1, 1.15, 4]} />
        <meshBasicMaterial color="#00f3ff" side={THREE.DoubleSide} />
      </mesh>

      {/* Defensive Alert stats screen panel */}
      <group position={[0, height * 0.45, 0.76]} rotation={[0, 0, 0]}>
        <mesh>
          <planeGeometry args={[0.74, 0.45]} />
          <meshStandardMaterial color="#001a11" opacity={0.8} transparent emissive="#00f3ff" emissiveIntensity={1.2} />
        </mesh>
        {/* High-tech military radar grid overlay (Refines panel detail & secures sandbox compatibility) */}
        <mesh position={[0, 0, 0.012]}>
          <boxGeometry args={[0.25, 0.018, 0.01]} />
          <meshBasicMaterial color="#00f3ff" />
        </mesh>
        <mesh position={[0, 0, 0.012]}>
          <boxGeometry args={[0.018, 0.25, 0.01]} />
          <meshBasicMaterial color="#00f3ff" />
        </mesh>
        <mesh position={[0, 0, 0.015]}>
          <ringGeometry args={[0.08, 0.12, 8]} />
          <meshBasicMaterial color="#ffaa00" side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
};

// -------------------------------------------------------------
// Component: Burning Ruins Tower (Emotional Losses & Mistakes)
// Taller volcanic fractured wreckage with glowing core & sparklers
// -------------------------------------------------------------
const RuinBuilding: React.FC<{
  tile: TradeTile;
  isActive: boolean;
  isHovered: boolean;
  onSelect: () => void;
}> = ({ tile, isActive, isHovered, onSelect }) => {
  const lightRef = useRef<THREE.PointLight>(null);

  // Flame fluctuation engine
  useFrame(({ clock }) => {
    if (lightRef.current) {
      lightRef.current.intensity = 2.4 + Math.sin(clock.getElapsedTime() * 15) * 0.45 + Math.random() * 0.2;
    }
  });

  return (
    <group onClick={(e) => { e.stopPropagation(); onSelect(); }}>
      {/* Fractured core skyscraper column (Tilted master pillar) */}
      <mesh position={[-0.2, 1.4, -0.15]} rotation={[0.16, 0.08, -0.22]} castShadow>
        <boxGeometry args={[0.7, 2.8, 0.7]} />
        <meshStandardMaterial color="#130f11" roughness={0.95} metalness={0.05} />
      </mesh>

      {/* Glowing magma veins carved down the main pillar */}
      <mesh position={[-0.2, 1.4, 0.22]} rotation={[0.16, 0.08, -0.22]}>
        <planeGeometry args={[0.15, 2.6]} />
        <meshBasicMaterial color="#ff2a00" />
      </mesh>

      {/* Secondary fractured concrete stump */}
      <mesh position={[0.3, 0.7, 0.25]} rotation={[1.05, 0.4, 0.48]} castShadow>
        <boxGeometry args={[0.6, 1.5, 0.6]} />
        <meshStandardMaterial color="#201a1c" roughness={0.9} />
      </mesh>

      {/* Burning volcano plate at the immediate base */}
      <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.6, 1.6]} />
        <meshStandardMaterial color="#050505" emissive="#ff2200" emissiveIntensity={isActive ? 3.5 : 1.8} roughness={0.9} />
      </mesh>

      {/* Twisted bent rebar steel poles pointing out */}
      <mesh position={[0.12, 1.6, 0.12]} rotation={[0.1, -0.2, -0.05]}>
        <cylinderGeometry args={[0.012, 0.012, 1.1, 4]} />
        <meshStandardMaterial color="#2d2d2d" metalness={0.9} roughness={0.1} />
      </mesh>
      <mesh position={[-0.1, 2.4, 0.05]} rotation={[0.35, 0.15, -0.12]}>
        <cylinderGeometry args={[0.01, 0.01, 0.9, 4]} />
        <meshStandardMaterial color="#1a1a1a" metalness={0.9} />
      </mesh>

      {/* Dynamic fire flickers */}
      <pointLight ref={lightRef} position={[0, 1.2, 0]} color="#f43f5e" distance={5} decay={1.4} />

      {/* Rising orange plasma sparklers */}
      <DreiSparkles
        count={28}
        scale={[1.6, 2.4, 1.6]}
        position={[0, 1.6, 0]}
        color="#ff4400"
        size={3.8}
        speed={1.8}
        noise={[0.2, 0.5, 0.2]}
      />

      {/* Floating glitching alert diagnostic screen */}
      <group position={[0, 2.9, 0]} rotation={[0, Math.PI / 4, 0]}>
        <mesh>
          <planeGeometry args={[1.0, 0.46]} />
          <meshStandardMaterial color="#250005" opacity={0.92} transparent emissive="#ff0055" emissiveIntensity={isHovered ? 2.8 : 1.5} />
        </mesh>
        {/* Warning hazard icons & glitchy fracture cross (Ensures perfect sandbox compatibility) */}
        <mesh position={[0, 0, 0.01]} rotation={[0, 0, Math.PI]}>
          <ringGeometry args={[0.12, 0.16, 3]} />
          <meshBasicMaterial color="#ff0055" side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[-0.25, 0, 0.012]} rotation={[0, 0, Math.PI / 4]}>
          <boxGeometry args={[0.15, 0.03, 0.01]} />
          <meshBasicMaterial color="#ff4400" />
        </mesh>
        <mesh position={[-0.25, 0, 0.012]} rotation={[0, 0, -Math.PI / 4]}>
          <boxGeometry args={[0.15, 0.03, 0.01]} />
          <meshBasicMaterial color="#ff4400" />
        </mesh>
        <mesh position={[0.25, 0, 0.012]} rotation={[0, 0, Math.PI / 4]}>
          <boxGeometry args={[0.15, 0.03, 0.01]} />
          <meshBasicMaterial color="#ff4400" />
        </mesh>
        <mesh position={[0.25, 0, 0.012]} rotation={[0, 0, -Math.PI / 4]}>
          <boxGeometry args={[0.15, 0.03, 0.01]} />
          <meshBasicMaterial color="#ff4400" />
        </mesh>
      </group>
    </group>
  );
};

// -------------------------------------------------------------
// Component: Realistic Matte Asphalt Ground with Vivid Emissive Crosslanes
// -------------------------------------------------------------
const CityGround: React.FC<{
  columns: number;
  spacing: number;
  setSelectedTile: (val: null) => void;
}> = ({ columns, spacing, setSelectedTile }) => {
  const size = Math.max(20, (columns + 3) * spacing);

  // Draw bright, photorealistic pink and cyan glowing lane networks
  return (
    <group position={[0, -0.01, 0]}>
      {/* Matte obsidian slate asphalt platform */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow onClick={() => setSelectedTile(null)}>
        <planeGeometry args={[size * 1.8, size * 1.8]} />
        <meshStandardMaterial color="#04050a" roughness={0.98} metalness={0.95} />
      </mesh>

      {/* Glowing highway arrays */}
      {Array.from({ length: columns + 1 }).map((_, idx) => {
        const coord = (idx - columns / 2) * spacing;
        return (
          <group key={idx}>
            {/* Bright Neon Pink Highway Band */}
            <mesh position={[0, 0.006, coord]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[size * 1.8, 0.28]} />
              <meshBasicMaterial color="#ff0055" transparent opacity={0.8} />
            </mesh>
            {/* Bright Neon Cyan Highway Band */}
            <mesh position={[coord, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.28, size * 1.8]} />
              <meshBasicMaterial color="#00f3ff" transparent opacity={0.8} />
            </mesh>
          </group>
        );
      })}

      {/* Cyber intersection junction circles */}
      {Array.from({ length: columns + 1 }).map((_, xIdx) => {
        const xCoord = (xIdx - columns / 2) * spacing;
        return Array.from({ length: columns + 1 }).map((_, zIdx) => {
          const zCoord = (zIdx - columns / 2) * spacing;
          return (
            <group key={`${xIdx}-${zIdx}`}>
              <mesh position={[xCoord, 0.012, zCoord]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.18, 0.24, 8]} />
                <meshBasicMaterial color="#ff0055" transparent opacity={0.9} />
              </mesh>
              <mesh position={[xCoord, 0.011, zCoord]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.07, 6]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </group>
          );
        });
      })}
    </group>
  );
};

// -------------------------------------------------------------
// Component: Background Distant City Skylines (Depth & Scale)
// -------------------------------------------------------------
const DistanceCitadels: React.FC<{ columns: number; spacing: number }> = ({ columns, spacing }) => {
  const boundary = (columns * spacing) / 2 + 5.0;

  const backgroundTowers = [
    { pos: [boundary + 4, 0, boundary + 4] as [number, number, number], h: 14.5, color: "#060710", neon: "#ff0055" },
    { pos: [-(boundary + 4), 0, boundary + 4] as [number, number, number], h: 11.0, color: "#07080f", neon: "#00f3ff" },
    { pos: [boundary + 4, 0, -(boundary + 4)] as [number, number, number], h: 16.5, color: "#05060d", neon: "#00f3ff" },
    { pos: [-(boundary + 4), 0, -(boundary + 4)] as [number, number, number], h: 13.0, color: "#080911", neon: "#ff0055" },
  ];

  return (
    <group>
      {backgroundTowers.map((tower, idx) => (
        <group key={idx} position={tower.pos}>
          {/* Main Giant skyscraper column */}
          <mesh position={[0, tower.h / 2, 0]}>
            <boxGeometry args={[1.8, tower.h, 1.8]} />
            <meshStandardMaterial color={tower.color} roughness={0.4} metalness={0.9} />
          </mesh>

          {/* Long corner light bands */}
          <mesh position={[0.91, tower.h / 2, 0.91]}>
            <boxGeometry args={[0.04, tower.h * 0.9, 0.04]} />
            <meshBasicMaterial color={tower.neon} />
          </mesh>
          <mesh position={[-0.91, tower.h / 2, -0.91]}>
            <boxGeometry args={[0.04, tower.h * 0.9, 0.04]} />
            <meshBasicMaterial color={tower.neon} />
          </mesh>

          {/* Spires */}
          <mesh position={[0, tower.h + 0.9, 0]}>
            <cylinderGeometry args={[0.01, 0.03, 1.8, 4]} />
            <meshStandardMaterial color="#2d2d2d" />
          </mesh>
          <mesh position={[0, tower.h + 1.8, 0]}>
            <sphereGeometry args={[0.05, 4, 4]} />
            <meshBasicMaterial color={tower.neon} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

// -------------------------------------------------------------
// Component: Defensive Perimeter Wall Borders
// -------------------------------------------------------------
const PerimeterWalls: React.FC<{ columns: number; spacing: number }> = ({ columns, spacing }) => {
  const halfSize = (columns * spacing) / 2 + 1.8;
  const wallSegments = Math.ceil((halfSize * 2) / 2.0);

  return (
    <group>
      {/* North walls */}
      {Array.from({ length: wallSegments }).map((_, i) => {
        const xPos = -halfSize + i * 2.1;
        return (
          <group key={`n-${i}`} position={[xPos, 0.4, -halfSize]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[2.0, 0.8, 0.22]} />
              <meshStandardMaterial color="#0e131d" metalness={0.8} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.16, 0.12]}>
              <planeGeometry args={[1.9, 0.06]} />
              <meshBasicMaterial color="#ff0055" />
            </mesh>
          </group>
        );
      })}
      {/* South walls */}
      {Array.from({ length: wallSegments }).map((_, i) => {
        const xPos = -halfSize + i * 2.1;
        return (
          <group key={`s-${i}`} position={[xPos, 0.4, halfSize]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[2.0, 0.8, 0.22]} />
              <meshStandardMaterial color="#0e131d" metalness={0.8} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.16, -0.12]}>
              <planeGeometry args={[1.9, 0.06]} />
              <meshBasicMaterial color="#00f3ff" />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

// -------------------------------------------------------------
// Component: Volumetric Streetlights (Aesthetic cone illumination)
// -------------------------------------------------------------
const StreetLight: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  return (
    <group position={position}>
      {/* Tall Pole */}
      <mesh position={[0, 1.4, 0]}>
        <cylinderGeometry args={[0.032, 0.032, 2.8, 5]} />
        <meshStandardMaterial color="#10111a" roughness={0.5} />
      </mesh>
      {/* Arm */}
      <mesh position={[0.2, 2.8, 0]} rotation={[0, 0, -Math.PI / 18]}>
        <cylinderGeometry args={[0.02, 0.02, 0.4, 5]} />
        <meshStandardMaterial color="#10111a" roughness={0.5} />
      </mesh>

      {/* Golden Glowing Core bulb */}
      <mesh position={[0.38, 2.72, 0]}>
        <sphereGeometry args={[0.08, 6, 6]} />
        <meshBasicMaterial color="#ffc107" />
      </mesh>

      {/* Volumetric cone slice */}
      <mesh position={[0.38, 1.36, 0]}>
        <cylinderGeometry args={[0.01, 0.48, 2.7, 8, 1, true]} />
        <meshBasicMaterial color="#ffc107" transparent opacity={0.06} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>

      {/* Projective physical spotlight */}
      <spotLight
        position={[0.38, 2.7, 0]}
        intensity={3.5}
        distance={7.5}
        angle={Math.PI / 4.5}
        penumbra={0.7}
        color="#ffc107"
        castShadow
      />
    </group>
  );
};

// -------------------------------------------------------------
// Component: Cyber vehicles parked in streets
// -------------------------------------------------------------
const CyberVehicle: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  color?: string;
}> = ({ position, rotation = [0, 0, 0], color = "#ff0055" }) => {
  return (
    <group position={position} rotation={rotation}>
      {/* Sleek low sports design */}
      <mesh position={[0, 0.08, 0]} castShadow>
        <boxGeometry args={[0.62, 0.12, 0.38]} />
        <meshStandardMaterial color={color} roughness={0.05} metalness={0.9} />
      </mesh>
      <mesh position={[-0.08, 0.17, 0]} castShadow>
        <boxGeometry args={[0.34, 0.09, 0.3]} />
        <meshStandardMaterial color="#04050a" roughness={0.05} />
      </mesh>

      {/* Cyber cyan headlights */}
      <mesh position={[0.3, 0.09, 0.11]}>
        <sphereGeometry args={[0.03, 4, 4]} />
        <meshBasicMaterial color="#00f3ff" />
      </mesh>
      <mesh position={[0.3, 0.09, -0.11]}>
        <sphereGeometry args={[0.03, 4, 4]} />
        <meshBasicMaterial color="#00f3ff" />
      </mesh>

      {/* Blazing Red taillight laser */}
      <mesh position={[-0.3, 0.09, 0]}>
        <boxGeometry args={[0.015, 0.024, 0.22]} />
        <meshBasicMaterial color="#ff0055" />
      </mesh>

      <pointLight position={[0, 0.02, 0]} color={color} intensity={1.5} distance={1.2} decay={1.5} />
    </group>
  );
};

// -------------------------------------------------------------
// -------------------------------------------------------------
// Component: SVGIsoTower
// Draws detailed, responsive isometric vector towers for zero-lag fallback
// -------------------------------------------------------------
const SVGIsoTower: React.FC<{
  tile: TradeTile;
  cx: number;
  cy: number;
  isSelected: boolean;
  isHovered: boolean;
  onSelect: () => void;
  onHover: (id: string | null) => void;
}> = ({ tile, cx, cy, isSelected, isHovered, onSelect, onHover }) => {
  const rrVal = parseFloat(String(tile.rr)) || 1.5;
  const baseH = Math.min(Math.max(rrVal * 28, 65), 180);
  const w = 32;

  const bldId = `bld_${tile.originalIndex}`;

  let leftFill = "url(#goldLeftGrd)";
  let rightFill = "url(#goldRightGrd)";
  let topFill = "#f3e3cc";
  let glowColor = "#00f3ff";

  if (tile.type === 'citadel') {
    leftFill = "url(#goldLeftGrd)";
    rightFill = "url(#goldRightGrd)";
    topFill = "#f3e3cc";
    glowColor = "#00f3ff";
  } else if (tile.type === 'barracks') {
    leftFill = "url(#steelLeftGrd)";
    rightFill = "url(#steelRightGrd)";
    topFill = "#94a3b8";
    glowColor = "#eab308";
  } else {
    leftFill = "url(#ruinLeftGrd)";
    rightFill = "url(#ruinRightGrd)";
    topFill = "#291312";
    glowColor = "#ef4444";
  }

  const leftPolygonPoints = [
    `${cx - w},${cy}`,
    `${cx},${cy + w/2}`,
    `${cx},${cy + w/2 - baseH}`,
    `${cx - w},${cy - baseH}`
  ].join(' ');

  const rightPolygonPoints = [
    `${cx},${cy + w/2}`,
    `${cx + w},${cy}`,
    `${cx + w},${cy - baseH}`,
    `${cx},${cy + w/2 - baseH}`
  ].join(' ');

  const topPolygonPoints = [
    `${cx},${cy + w/2 - baseH}`,
    `${cx + w},${cy - baseH}`,
    `${cx},${cy - w/2 - baseH}`,
    `${cx - w},${cy - baseH}`
  ].join(' ');

  return (
    <g 
      onClick={(e) => { e.stopPropagation(); onSelect(); }}
      onMouseEnter={() => onHover(bldId)}
      onMouseLeave={() => onHover(null)}
      className="cursor-pointer transition-all duration-200"
    >
      {/* Target marker base plate */}
      <polygon 
        points={`${cx},${cy - w/2 - 5} ${cx + w + 6},${cy} ${cx},${cy + w/2 + 5} ${cx - w - 6},${cy}`}
        fill="none" 
        stroke={isSelected ? "#ff0055" : isHovered ? "#00f3ff" : "rgba(139, 92, 246, 0.15)"}
        strokeWidth={isSelected ? 2 : 1}
      />
      {isSelected && (
        <polygon 
          points={`${cx},${cy - w/2 - 2} ${cx + w + 3},${cy} ${cx},${cy + w/2 + 2} ${cx - w - 3},${cy}`}
          fill="rgba(255,0,85,0.15)"
        />
      )}

      {/* Faces */}
      <polygon points={leftPolygonPoints} fill={leftFill} />
      <polygon points={rightPolygonPoints} fill={rightFill} />
      <polygon points={topPolygonPoints} fill={topFill} stroke={glowColor} strokeWidth={0.5} strokeOpacity={0.4} />

      {/* Cyber Window grids on left face */}
      {Array.from({ length: Math.max(2, Math.floor(baseH / 22)) }).map((_, idx) => {
        const yOff = 12 + idx * 20;
        if (yOff >= baseH - 10) return null;
        return (
          <line
            key={`l-win-${idx}`}
            x1={cx - w + 6}
            y1={cy - baseH + yOff + 3}
            x2={cx - 6}
            y2={cy + w/2 - w/6 - baseH + yOff + 3}
            stroke={glowColor}
            strokeWidth={1.5}
            strokeOpacity={0.8}
          />
        );
      })}

      {/* Cyber Window grids on right face */}
      {Array.from({ length: Math.max(2, Math.floor(baseH / 22)) }).map((_, idx) => {
        const yOff = 12 + idx * 20;
        if (yOff >= baseH - 10) return null;
        return (
          <line
            key={`r-win-${idx}`}
            x1={cx + 6}
            y1={cy + w/2 - w/6 - baseH + yOff + 3}
            x2={cx + w - 6}
            y2={cy - baseH + yOff + 3}
            stroke={tile.type === 'citadel' ? '#ffffff' : glowColor}
            strokeWidth={1.5}
            strokeOpacity={0.7}
          />
        );
      })}

      {/* Top Antenna */}
      <line 
        x1={cx} 
        y1={cy - baseH} 
        x2={cx} 
        y2={cy - baseH - 15} 
        stroke={glowColor} 
        strokeWidth={1.5} 
      />
      <circle 
        cx={cx} 
        cy={cy - baseH - 15} 
        r={isHovered ? 4 : 2} 
        fill={isHovered ? "#ffffff" : glowColor} 
      />

      {/* Slices of ruins */}
      {tile.type === 'burning' && (
        <g>
          <line x1={cx - 10} y1={cy - baseH * 0.4} x2={cx - 4} y2={cy - baseH * 0.2} stroke="#f43f5e" strokeWidth={2} />
          <line x1={cx + 4} y1={cy - baseH * 0.7} x2={cx + 12} y2={cy - baseH * 0.5} stroke="#f43f5e" strokeWidth={1.5} />
          
          {/* Flame overlay */}
          <path 
            d={`M ${cx - 5} ${cy - baseH} Q ${cx} ${cy - baseH - 22} ${cx + 2} ${cy - baseH - 25} Q ${cx + 6} ${cy - baseH - 10} ${cx + 5} ${cy - baseH} Z`} 
            fill="url(#fireGradient)" 
          />
        </g>
      )}

      {/* Hover Card overlay info */}
      {isHovered && (
        <g transform={`translate(${cx}, ${cy - baseH - 28})`} style={{ pointerEvents: 'none' }}>
          <rect 
            x={-50} 
            y={-18} 
            width={100} 
            height={16} 
            rx={3} 
            fill="#060410" 
            stroke={glowColor} 
            strokeWidth={1} 
            opacity={0.92}
          />
          <text 
            x={0} 
            y={-7} 
            fill="#ffffff" 
            fontSize={8} 
            fontFamily="monospace" 
            fontWeight="bold" 
            textAnchor="middle"
          >
            {tile.pair} (+{tile.rr}R)
          </text>
        </g>
      )}
    </g>
  );
};

// -------------------------------------------------------------
// Main Component: CyberCityScene
// Handles dual-mode rendering: Cinematic 3D (WebGL) and 2D Vector (SVG)
// -------------------------------------------------------------
export const CyberCityScene: React.FC<CyberCitySceneProps> = ({
  filteredTiles,
  selectedTile,
  setSelectedTile,
  hoveredBuildingId,
  setHoveredBuildingId,
  scale,
  xOffset,
  yOffset,
  resetKey,
  t,
}) => {
  const controlsRef = useRef<any>(null);

  const columns = Math.ceil(Math.sqrt(filteredTiles.length || 1));
  const spacing = 4.0;

  // Sync resets
  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.reset();
    }
  }, [resetKey]);

  return (
    <div className="relative h-[510px] w-full bg-[#04020a] rounded-2xl overflow-hidden border border-purple-950/40 shadow-inner group flex justify-center items-center">
      
      {/* Top Left Status Watermark */}
      <div className="absolute top-2.5 left-3 text-[8px] text-pink-500/75 font-mono select-none uppercase tracking-widest pointer-events-none z-40">
        SYS_ATMOSPHERE: RAINY NIGHT_BLOOM_READY [CAM: CINEMATIC ORBIT]
      </div>

      {filteredTiles.length === 0 ? (
        <div className="flex flex-col justify-center items-center text-center p-6 space-y-4 z-10 w-full bg-[#04020a]">
          <span className="text-5xl animate-bounce">🏙️</span>
          <p className="text-xs text-gray-400 max-w-sm font-semibold">{t('emptyKingdom')}</p>
        </div>
      ) : (
        /* Immersive WebGL Cinema view */
        <Canvas
          camera={{ position: [-13 / scale, 11 / scale, 17 / scale], fov: 38 }}
          shadows={{ type: THREE.PCFShadowMap }}
          gl={{ antialias: true, toneMappingExposure: 1.15 }}
          className="absolute inset-0 w-full h-full"
        >
          {/* Cyber Dark purple cloud density fog */}
          <fog attach="fog" args={['#04020a', 15, 45]} />
          <color attach="background" args={['#04020a']} />

          {/* Moody purple neon ambient foundations */}
          <ambientLight color="#110922" intensity={2.8} />

          {/* Moonlight Core directional lights */}
          <directionalLight
            position={[16, 28, 12]}
            color="#2a3556"
            intensity={3.8}
            castShadow
            shadow-mapSize={[1024, 1024]}
            shadow-bias={-0.0004}
          />

          {/* Hot pink & electric cyan atmospheric pointLights to simulate local bounce bloom */}
          <pointLight position={[-16, 8, -16]} color="#00f3ff" intensity={2.5} distance={30} />
          <pointLight position={[16, 8, 16]} color="#ff0055" intensity={2.5} distance={30} />

          {/* 2. Sky Elements */}
          <StarField />
          <HorizonSkybox />

          {/* 5. Atmosphere Elements */}
          <CyberRain />

          {/* 4. Roads & Crossroads Grid */}
          <CityGround columns={columns} spacing={spacing} setSelectedTile={setSelectedTile} />

          {/* Background scenery details */}
          <PerimeterWalls columns={columns} spacing={spacing} />
          <DistanceCitadels columns={columns} spacing={spacing} />

          {/* Volumetric streetlights at crossroads */}
          {Array.from({ length: columns + 1 }).map((_, xIdx) => {
            const xCoord = (xIdx - columns / 2) * spacing;
            return Array.from({ length: columns + 1 }).map((_, zIdx) => {
              const zCoord = (zIdx - columns / 2) * spacing;
              if ((xIdx + zIdx) % 2 === 0) {
                return (
                  <StreetLight
                    key={`streetlight-${xIdx}-${zIdx}`}
                    position={[xCoord + spacing / 2 - 0.4, 0, zCoord + spacing / 2 - 0.4]}
                  />
                );
              }
              return null;
            });
          })}

          {/* Parked hover cyber vehicles */}
          {Array.from({ length: Math.max(3, columns + 1) }).map((_, k) => {
            const xPos = ((k % columns) - columns / 2) * spacing + 1.25;
            const zPos = (Math.floor(k / columns) - columns / 2) * spacing - 1.25;
            const colors = ["#ff0055", "#00f3ff", "#ffaa00"];
            return (
              <CyberVehicle
                key={`veh-${k}`}
                position={[xPos, 0, zPos]}
                rotation={[0, (k * Math.PI) / 2, 0]}
                color={colors[k % colors.length]}
              />
            );
          })}

          {/* Active Skyscrapers building matrix */}
          {filteredTiles.map((tile, i) => {
            const col = i % columns;
            const row = Math.floor(i / columns);

            const x = (col - (columns - 1) / 2) * spacing;
            const z = (row - (columns - 1) / 2) * spacing;

            const isSelected = selectedTile?.originalIndex === tile.originalIndex;
            const bldId = `bld_${tile.originalIndex}`;
            const isHovered = hoveredBuildingId === bldId;

            return (
              <group
                key={bldId}
                position={[x, 0, z]}
                onPointerOver={(e) => {
                  e.stopPropagation();
                  setHoveredBuildingId(bldId);
                }}
                onPointerOut={(e) => {
                  e.stopPropagation();
                  setHoveredBuildingId(null);
                }}
              >
                {/* Active Floor neon indicator base */}
                <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                  <planeGeometry args={[2.5, 2.5]} />
                  <meshStandardMaterial
                    color={isSelected ? "#ff0055" : isHovered ? "#00f3ff" : "#0d0e1b"}
                    emissive={isSelected ? "#ff0055" : isHovered ? "#00f3ff" : "#000000"}
                    emissiveIntensity={isSelected ? 1.4 : isHovered ? 0.8 : 0}
                    roughness={0.5}
                    metalness={0.6}
                  />
                </mesh>

                {/* Outer frame border */}
                <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                  <ringGeometry args={[1.2, 1.25, 4]} />
                  <meshBasicMaterial color={isSelected ? "#ff0055" : isHovered ? "#00f3ff" : "#1a1329"} />
                </mesh>

                {/* 1. Skyscrapers Classes */}
                {tile.type === 'citadel' ? (
                  <CitadelBuilding
                    tile={tile}
                    isActive={isSelected}
                    isHovered={isHovered}
                    onSelect={() => setSelectedTile(tile)}
                  />
                ) : tile.type === 'barracks' ? (
                  <BarracksBuilding
                    tile={tile}
                    isActive={isSelected}
                    isHovered={isHovered}
                    onSelect={() => setSelectedTile(tile)}
                  />
                ) : (
                  <RuinBuilding
                    tile={tile}
                    isActive={isSelected}
                    isHovered={isHovered}
                    onSelect={() => setSelectedTile(tile)}
                  />
                )}
              </group>
            );
          })}

          {/* User Camera Orbit controls with optimized speed & safety bounds */}
          <OrbitControls
            ref={controlsRef}
            enableZoom={true}
            enablePan={true}
            maxPolarAngle={Math.PI / 2.15} // locked slightly above the asphalt plane to preserve cinematic horizon views
            minDistance={4}
            maxDistance={32}
            target={[xOffset * 0.12, 0, yOffset * 0.12]}
          />
        </Canvas>
      )}
    </div>
  );
};

