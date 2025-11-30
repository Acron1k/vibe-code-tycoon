import { useMemo } from 'react';
import * as THREE from 'three';
import { Text } from '@react-three/drei';

interface ZoneProps {
  position: [number, number, number];
  size: [number, number];
  color: string;
  name: string;
  locked?: boolean;
  cost?: number;
}

// Office zone component
function Zone({ position, size, color, locked, cost }: ZoneProps) {
  return (
    <group position={position}>
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
        <planeGeometry args={size} />
        <meshStandardMaterial 
          color={locked ? '#1e293b' : color} 
          roughness={0.85} 
          metalness={0.05}
          opacity={locked ? 0.5 : 1}
          transparent={locked}
        />
      </mesh>
      
      {/* Zone border */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[Math.min(size[0], size[1]) / 2 - 0.3, Math.min(size[0], size[1]) / 2, 4]} />
        <meshStandardMaterial color={color} opacity={0.3} transparent />
      </mesh>
      
      {/* Lock overlay */}
      {locked && (
        <group position={[0, 0.5, 0]}>
          <Text
            fontSize={0.8}
            color="#ef4444"
            anchorX="center"
            anchorY="middle"
          >
            🔒
          </Text>
          <Text
            position={[0, -0.6, 0]}
            fontSize={0.3}
            color="#94a3b8"
            anchorX="center"
          >
            {cost?.toLocaleString()} $VIBE
          </Text>
        </group>
      )}
    </group>
  );
}

// Wall segment
function Wall({ start, end, height = 3 }: { start: [number, number]; end: [number, number]; height?: number }) {
  const length = Math.sqrt(Math.pow(end[0] - start[0], 2) + Math.pow(end[1] - start[1], 2));
  const angle = Math.atan2(end[1] - start[1], end[0] - start[0]);
  const midX = (start[0] + end[0]) / 2;
  const midZ = (start[1] + end[1]) / 2;
  
  return (
    <mesh position={[midX, height / 2, midZ]} rotation={[0, -angle, 0]} castShadow receiveShadow>
      <boxGeometry args={[length, height, 0.2]} />
      <meshStandardMaterial color="#334155" roughness={0.9} />
    </mesh>
  );
}

// Decorative plant
function Plant({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Pot */}
      <mesh position={[0, 0.25, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.25, 0.5, 8]} />
        <meshStandardMaterial color="#78716c" roughness={0.9} />
      </mesh>
      {/* Plant */}
      <mesh position={[0, 0.7, 0]} castShadow>
        <sphereGeometry args={[0.4, 8, 6]} />
        <meshStandardMaterial color="#22c55e" roughness={0.8} />
      </mesh>
    </group>
  );
}

// Couch/Sofa
function Couch({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* Base */}
      <mesh position={[0, 0.25, 0]} castShadow>
        <boxGeometry args={[2, 0.5, 0.8]} />
        <meshStandardMaterial color="#6366f1" roughness={0.8} />
      </mesh>
      {/* Back */}
      <mesh position={[0, 0.6, -0.3]} castShadow>
        <boxGeometry args={[2, 0.7, 0.2]} />
        <meshStandardMaterial color="#4f46e5" roughness={0.8} />
      </mesh>
      {/* Armrests */}
      <mesh position={[-0.9, 0.45, 0]} castShadow>
        <boxGeometry args={[0.2, 0.4, 0.8]} />
        <meshStandardMaterial color="#4f46e5" roughness={0.8} />
      </mesh>
      <mesh position={[0.9, 0.45, 0]} castShadow>
        <boxGeometry args={[0.2, 0.4, 0.8]} />
        <meshStandardMaterial color="#4f46e5" roughness={0.8} />
      </mesh>
    </group>
  );
}

// Coffee table
function CoffeeTable({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.3, 0]} castShadow>
        <boxGeometry args={[1, 0.05, 0.6]} />
        <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.5} />
      </mesh>
      {/* Legs */}
      {[[-0.4, -0.25], [0.4, -0.25], [-0.4, 0.25], [0.4, 0.25]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.15, z]} castShadow>
          <cylinderGeometry args={[0.03, 0.03, 0.3, 8]} />
          <meshStandardMaterial color="#71717a" metalness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

// Coffee machine
function CoffeeMachine({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Body */}
      <mesh position={[0, 0.4, 0]} castShadow>
        <boxGeometry args={[0.4, 0.6, 0.3]} />
        <meshStandardMaterial color="#27272a" roughness={0.3} metalness={0.7} />
      </mesh>
      {/* Top */}
      <mesh position={[0, 0.75, 0]} castShadow>
        <boxGeometry args={[0.35, 0.1, 0.25]} />
        <meshStandardMaterial color="#18181b" roughness={0.2} metalness={0.8} />
      </mesh>
      {/* Light */}
      <mesh position={[0.15, 0.5, 0.16]}>
        <sphereGeometry args={[0.03, 8, 8]} />
        <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={2} />
      </mesh>
    </group>
  );
}

// Water cooler
function WaterCooler({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Base */}
      <mesh position={[0, 0.4, 0]} castShadow>
        <boxGeometry args={[0.4, 0.8, 0.4]} />
        <meshStandardMaterial color="#e5e7eb" roughness={0.5} />
      </mesh>
      {/* Bottle */}
      <mesh position={[0, 1, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.12, 0.5, 12]} />
        <meshStandardMaterial color="#3b82f6" opacity={0.6} transparent roughness={0.1} />
      </mesh>
    </group>
  );
}

// Storage shelf with boxes
function StorageShelf({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Shelf frame */}
      <mesh position={[0, 1, 0]} castShadow>
        <boxGeometry args={[2, 2, 0.5]} />
        <meshStandardMaterial color="#78716c" roughness={0.9} />
      </mesh>
      {/* Shelves */}
      {[0.3, 1, 1.7].map((y, i) => (
        <mesh key={i} position={[0, y, 0]} castShadow>
          <boxGeometry args={[1.9, 0.05, 0.45]} />
          <meshStandardMaterial color="#57534e" roughness={0.8} />
        </mesh>
      ))}
      {/* Boxes */}
      {[
        [0.5, 0.5, 0, '#f59e0b'],
        [-0.5, 0.5, 0, '#3b82f6'],
        [0, 1.2, 0, '#22c55e'],
        [0.6, 1.2, 0, '#ef4444'],
        [-0.3, 1.9, 0, '#8b5cf6'],
      ].map(([x, y, z, color], i) => (
        <mesh key={i} position={[x as number, y as number, z as number]} castShadow>
          <boxGeometry args={[0.35, 0.3, 0.3]} />
          <meshStandardMaterial color={color as string} roughness={0.7} />
        </mesh>
      ))}
    </group>
  );
}

// Meeting table
function MeetingTable({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Table top */}
      <mesh position={[0, 0.75, 0]} castShadow>
        <boxGeometry args={[3, 0.1, 1.5]} />
        <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.3} />
      </mesh>
      {/* Legs */}
      {[[-1.3, -0.6], [1.3, -0.6], [-1.3, 0.6], [1.3, 0.6]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.35, z]} castShadow>
          <cylinderGeometry args={[0.05, 0.05, 0.7, 8]} />
          <meshStandardMaterial color="#71717a" metalness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

// Office chair
function OfficeChair({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* Seat */}
      <mesh position={[0, 0.45, 0]} castShadow>
        <boxGeometry args={[0.5, 0.1, 0.5]} />
        <meshStandardMaterial color="#3b82f6" roughness={0.8} />
      </mesh>
      {/* Back */}
      <mesh position={[0, 0.8, -0.2]} castShadow>
        <boxGeometry args={[0.5, 0.6, 0.08]} />
        <meshStandardMaterial color="#2563eb" roughness={0.8} />
      </mesh>
      {/* Base */}
      <mesh position={[0, 0.2, 0]} castShadow>
        <cylinderGeometry args={[0.25, 0.25, 0.1, 12]} />
        <meshStandardMaterial color="#27272a" metalness={0.7} />
      </mesh>
      {/* Pole */}
      <mesh position={[0, 0.3, 0]} castShadow>
        <cylinderGeometry args={[0.03, 0.03, 0.2, 8]} />
        <meshStandardMaterial color="#52525b" metalness={0.8} />
      </mesh>
    </group>
  );
}

// Whiteboard
function Whiteboard({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Frame */}
      <mesh position={[0, 1.5, 0]} castShadow>
        <boxGeometry args={[2.5, 1.5, 0.1]} />
        <meshStandardMaterial color="#e5e7eb" roughness={0.3} />
      </mesh>
      {/* Board surface */}
      <mesh position={[0, 1.5, 0.06]}>
        <planeGeometry args={[2.3, 1.3]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.1} />
      </mesh>
      {/* Marker tray */}
      <mesh position={[0, 0.7, 0.1]} castShadow>
        <boxGeometry args={[1.5, 0.1, 0.15]} />
        <meshStandardMaterial color="#a1a1aa" metalness={0.5} />
      </mesh>
    </group>
  );
}

// Server rack
function ServerRack({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Rack frame */}
      <mesh position={[0, 1, 0]} castShadow>
        <boxGeometry args={[0.8, 2, 0.6]} />
        <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.3} />
      </mesh>
      {/* Server units */}
      {[0.3, 0.6, 0.9, 1.2, 1.5].map((y, i) => (
        <group key={i}>
          <mesh position={[0, y, 0.31]} castShadow>
            <boxGeometry args={[0.7, 0.2, 0.02]} />
            <meshStandardMaterial color="#27272a" metalness={0.6} />
          </mesh>
          {/* LEDs */}
          {[-0.25, -0.1, 0.05, 0.2].map((x, j) => (
            <mesh key={j} position={[x, y, 0.33]}>
              <sphereGeometry args={[0.02, 8, 8]} />
              <meshStandardMaterial 
                color={j % 2 === 0 ? '#22c55e' : '#3b82f6'} 
                emissive={j % 2 === 0 ? '#22c55e' : '#3b82f6'} 
                emissiveIntensity={2} 
              />
            </mesh>
          ))}
        </group>
      ))}
      {/* Blinking status light */}
      <pointLight position={[0, 1.7, 0.4]} intensity={0.3} color="#22c55e" distance={2} />
    </group>
  );
}

export function Office({ unlockedZones }: { unlockedZones: string[] }) {
  // Main office floor with procedural pattern
  const floorTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    
    // Base color
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, 512, 512);
    
    // Grid pattern
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    const gridSize = 64;
    for (let i = 0; i <= 512; i += gridSize) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(4, 4);
    return texture;
  }, []);

  return (
    <group>
      {/* ============ MAIN OFFICE AREA ============ */}
      {/* Main floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2]} receiveShadow>
        <planeGeometry args={[25, 20]} />
        <meshStandardMaterial map={floorTexture} roughness={0.85} />
      </mesh>
      
      {/* Outer void */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]}>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial color="#020617" />
      </mesh>

      {/* ============ WALLS ============ */}
      {/* Back wall */}
      <Wall start={[-12.5, -8]} end={[12.5, -8]} />
      {/* Left wall */}
      <Wall start={[-12.5, -8]} end={[-12.5, 12]} />
      {/* Right wall */}
      <Wall start={[12.5, -8]} end={[12.5, 12]} />
      {/* Front wall with gap */}
      <Wall start={[-12.5, 12]} end={[-3, 12]} />
      <Wall start={[3, 12]} end={[12.5, 12]} />
      
      {/* ============ LOCKED ZONES ============ */}
      
      {/* Zone 1: Storage (bottom-left) */}
      <group position={[-18, 0, 5]}>
        <Zone 
          position={[0, 0, 0]} 
          size={[8, 10]} 
          color="#78350f"
          name="STORAGE"
          locked={!unlockedZones.includes('storage')}
          cost={10000}
        />
        {!unlockedZones.includes('storage') && (
          <Wall start={[-4, -5]} end={[-4, 5]} height={3} />
        )}
        {/* Storage content when unlocked */}
        {unlockedZones.includes('storage') && (
          <>
            <StorageShelf position={[-2, 0, 2]} />
            <StorageShelf position={[2, 0, 2]} />
            <StorageShelf position={[-2, 0, -2]} />
            <StorageShelf position={[2, 0, -2]} />
            <Plant position={[0, 0, 0]} />
          </>
        )}
      </group>
      
      {/* Zone 2: Meeting Room (top-left) */}
      <group position={[-18, 0, -8]}>
        <Zone 
          position={[0, 0, 0]} 
          size={[8, 8]} 
          color="#1e40af"
          name="MEETING"
          locked={!unlockedZones.includes('meeting')}
          cost={25000}
        />
        {/* Meeting room content when unlocked */}
        {unlockedZones.includes('meeting') && (
          <>
            <MeetingTable position={[0, 0, 0]} />
            <OfficeChair position={[-1, 0, 1]} rotation={0} />
            <OfficeChair position={[0, 0, 1]} rotation={0} />
            <OfficeChair position={[1, 0, 1]} rotation={0} />
            <OfficeChair position={[-1, 0, -1]} rotation={Math.PI} />
            <OfficeChair position={[0, 0, -1]} rotation={Math.PI} />
            <OfficeChair position={[1, 0, -1]} rotation={Math.PI} />
            <Whiteboard position={[0, 0, -3.5]} />
            <Plant position={[-3, 0, 3]} />
            <Plant position={[3, 0, 3]} />
          </>
        )}
      </group>
      
      {/* Zone 3: Server Farm (top) */}
      <group position={[0, 0, -15]}>
        <Zone 
          position={[0, 0, 0]} 
          size={[20, 8]} 
          color="#0f766e"
          name="SERVER FARM"
          locked={!unlockedZones.includes('serverfarm')}
          cost={50000}
        />
        {/* Server farm content when unlocked */}
        {unlockedZones.includes('serverfarm') && (
          <>
            <ServerRack position={[-6, 0, 0]} />
            <ServerRack position={[-4, 0, 0]} />
            <ServerRack position={[-2, 0, 0]} />
            <ServerRack position={[2, 0, 0]} />
            <ServerRack position={[4, 0, 0]} />
            <ServerRack position={[6, 0, 0]} />
            {/* Ambient server glow */}
            <pointLight position={[0, 1, 2]} intensity={0.5} color="#22d3ee" distance={8} />
            <pointLight position={[-5, 1, 0]} intensity={0.3} color="#22c55e" distance={5} />
            <pointLight position={[5, 1, 0]} intensity={0.3} color="#3b82f6" distance={5} />
          </>
        )}
      </group>

      {/* ============ LOUNGE AREA (always unlocked) ============ */}
      <group position={[9, 0, 8]}>
        <Couch position={[0, 0, 0]} rotation={Math.PI} />
        <CoffeeTable position={[0, 0, 1.2]} />
        <Plant position={[1.5, 0, -0.5]} />
      </group>
      
      {/* ============ BREAK AREA ============ */}
      <group position={[-9, 0, 8]}>
        <CoffeeMachine position={[0, 0, 0]} />
        <WaterCooler position={[1, 0, 0]} />
        <Plant position={[-1, 0, 0.5]} />
      </group>

      {/* ============ SCATTERED PLANTS ============ */}
      <Plant position={[-11, 0, -6]} />
      <Plant position={[11, 0, -6]} />
      <Plant position={[-11, 0, 10]} />
      <Plant position={[11, 0, 10]} />
      <Plant position={[0, 0, 10]} />
      
      {/* ============ AMBIENT DECORATIONS ============ */}
      {/* Corner accent lights */}
      {[[-11, -6], [11, -6], [-11, 10], [11, 10]].map(([x, z], i) => (
        <group key={`light-${i}`} position={[x, 0, z]}>
          <pointLight intensity={0.4} color="#8b5cf6" distance={6} />
        </group>
      ))}
      
      {/* Ceiling lights */}
      {[[-5, 0], [5, 0], [0, -5], [0, 5]].map(([x, z], i) => (
        <group key={`ceiling-${i}`} position={[x, 4, z]}>
          <pointLight intensity={0.6} color="#f8fafc" distance={10} decay={2} />
          <mesh>
            <boxGeometry args={[1, 0.1, 1]} />
            <meshStandardMaterial color="#f8fafc" emissive="#f8fafc" emissiveIntensity={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
