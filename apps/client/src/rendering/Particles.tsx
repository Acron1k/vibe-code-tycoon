import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface ParticleSystemProps {
  position: [number, number, number];
  count?: number;
  color?: string;
  active?: boolean;
  type?: 'pickup' | 'deliver' | 'ambient';
}

export function ParticleSystem({ 
  position, 
  count = 20, 
  color = '#06b6d4',
  active = false,
}: ParticleSystemProps) {
  const meshRef = useRef<THREE.Points>(null);
  const startTime = useRef(0);
  
  const particles = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    const lifetimes = new Float32Array(count);
    
    for (let i = 0; i < count; i++) {
      // Random positions in a small sphere
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.random() * 0.5;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = Math.random() * 0.5;
      positions[i * 3 + 2] = Math.sin(angle) * radius;
      
      // Upward velocities with spread
      velocities[i * 3] = (Math.random() - 0.5) * 2;
      velocities[i * 3 + 1] = Math.random() * 3 + 2;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 2;
      
      lifetimes[i] = Math.random();
    }
    
    return { positions, velocities, lifetimes };
  }, [count]);

  useFrame((state) => {
    if (!meshRef.current || !active) return;
    
    const geometry = meshRef.current.geometry;
    const posAttr = geometry.attributes.position;
    const time = state.clock.elapsedTime - startTime.current;
    
    if (time > 1) {
      // Reset after 1 second
      startTime.current = state.clock.elapsedTime;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const radius = Math.random() * 0.5;
        posAttr.setXYZ(
          i,
          Math.cos(angle) * radius,
          Math.random() * 0.5,
          Math.sin(angle) * radius
        );
      }
    } else {
      // Animate particles
      for (let i = 0; i < count; i++) {
        const x = posAttr.getX(i) + particles.velocities[i * 3] * 0.02;
        const y = posAttr.getY(i) + particles.velocities[i * 3 + 1] * 0.02;
        const z = posAttr.getZ(i) + particles.velocities[i * 3 + 2] * 0.02;
        posAttr.setXYZ(i, x, y, z);
      }
    }
    
    posAttr.needsUpdate = true;
  });

  if (!active) return null;

  return (
    <points ref={meshRef} position={position}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={particles.positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        color={color}
        size={0.1}
        transparent
        opacity={0.8}
        sizeAttenuation
      />
    </points>
  );
}

// Simple sparkle effect for pickup/delivery
export function SparkleEffect({ 
  position, 
  color = '#fbbf24',
  scale = 1 
}: { 
  position: [number, number, number];
  color?: string;
  scale?: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.elapsedTime;
    meshRef.current.scale.setScalar(scale * (1 + Math.sin(t * 10) * 0.2));
    meshRef.current.rotation.y = t * 2;
  });

  return (
    <mesh ref={meshRef} position={position}>
      <octahedronGeometry args={[0.15]} />
      <meshBasicMaterial color={color} transparent opacity={0.8} />
    </mesh>
  );
}
