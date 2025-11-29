import { useRef, useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { inputManager } from '../input/InputManager';
import { createGameWorld } from '../engine/World';
import { createPlayer } from '../entities/createPlayer';
import { createIdeaBoard } from '../entities/createIdeaBoard';
import { createShipIt } from '../entities/createShipIt';
import { movementSystem, interactionSystem, stackSystem } from '../engine/systems';
import { Position, Rotation, Stack } from '../engine/components';
import { useGameStore } from '../store/gameStore';

// Create world and entities once
const world = createGameWorld();
const playerEid = createPlayer(world);
createIdeaBoard(world, -5, 0);
createShipIt(world, 5, 0);

export function GameScene() {
  const playerRef = useRef<THREE.Group>(null);
  const stackRef = useRef<THREE.Group>(null);
  const ideaBoardRef = useRef<THREE.Mesh>(null);
  const shipItRef = useRef<THREE.Mesh>(null);
  const { camera } = useThree();
  
  const { setStackCount, setStackCapacity, shipCode } = useGameStore();

  // Setup callbacks
  useEffect(() => {
    world.onStackChange = (count, capacity) => {
      setStackCount(count);
      setStackCapacity(capacity);
    };
    world.onDeliver = (amount) => {
      shipCode(amount);
    };
    
    // Initialize UI with current values
    setStackCount(Stack.count[playerEid]);
    setStackCapacity(Stack.capacity[playerEid]);
  }, []);
  
  // Game loop
  useFrame((_, delta) => {
    // Update input
    inputManager.update();
    world.input.direction = inputManager.direction;
    world.input.interact = inputManager.interact;
    world.time.delta = delta;
    world.time.elapsed += delta;
    
    // Run systems
    movementSystem(world);
    interactionSystem(world);
    stackSystem(world);
    
    // Sync Three.js mesh with ECS
    if (playerRef.current) {
      playerRef.current.position.x = Position.x[playerEid];
      playerRef.current.position.y = Position.y[playerEid];
      playerRef.current.position.z = Position.z[playerEid];
      playerRef.current.rotation.y = Rotation.y[playerEid];
      
      // Camera follow
      camera.position.x = Position.x[playerEid] + 10;
      camera.position.z = Position.z[playerEid] + 10;
      camera.lookAt(
        Position.x[playerEid],
        0,
        Position.z[playerEid]
      );
    }
    
    // Update stack visualization
    if (stackRef.current) {
      const count = Stack.count[playerEid];
      stackRef.current.children.forEach((child, i) => {
        child.visible = i < count;
      });
    }
    
    // Visual feedback for interaction zones
    if (ideaBoardRef.current) {
      const px = Position.x[playerEid];
      const pz = Position.z[playerEid];
      const dist = Math.hypot(px - (-5), pz - 0);
      const mat = ideaBoardRef.current.material as THREE.MeshStandardMaterial;
      mat.emissive.setHex(dist < 2 ? 0x7c3aed : 0x000000);
      mat.emissiveIntensity = dist < 2 ? 0.5 : 0;
    }
    
    if (shipItRef.current) {
      const px = Position.x[playerEid];
      const pz = Position.z[playerEid];
      const dist = Math.hypot(px - 5, pz - 0);
      const mat = shipItRef.current.material as THREE.MeshStandardMaterial;
      mat.emissive.setHex(dist < 2 ? 0x16a34a : 0x000000);
      mat.emissiveIntensity = dist < 2 ? 0.5 : 0;
    }
  });

  // Pre-create stack items
  const stackItems = useMemo(() => {
    return Array.from({ length: 10 }, (_, i) => (
      <mesh key={i} position={[0, 0.8 + i * 0.35, -0.3]} visible={false} castShadow>
        <boxGeometry args={[0.3, 0.3, 0.3]} />
        <meshStandardMaterial color="#94a3b8" />
      </mesh>
    ));
  }, []);

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.4} />
      <directionalLight
        position={[10, 15, 10]}
        intensity={1}
        castShadow
        shadow-mapSize={[2048, 2048]}
      />
      
      {/* Player */}
      <group ref={playerRef} position={[0, 0.5, 0]}>
        {/* Body */}
        <mesh castShadow>
          <capsuleGeometry args={[0.3, 0.6, 8, 16]} />
          <meshStandardMaterial color="#06b6d4" />
        </mesh>
        {/* Direction indicator */}
        <mesh position={[0, 0, -0.4]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.15, 0.3, 8]} />
          <meshStandardMaterial color="#0891b2" />
        </mesh>
        {/* Stack on back */}
        <group ref={stackRef}>
          {stackItems}
        </group>
      </group>
      
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      
      {/* Grid */}
      <gridHelper args={[50, 50, '#334155', '#1e293b']} />
      
      {/* Idea Board (Source) - Purple */}
      <group position={[-5, 0, 0]}>
        <mesh ref={ideaBoardRef} position={[0, 1, 0]} castShadow>
          <boxGeometry args={[2, 2, 0.2]} />
          <meshStandardMaterial color="#a855f7" />
        </mesh>
        {/* Interaction zone indicator */}
        <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.8, 2, 32]} />
          <meshBasicMaterial color="#a855f7" transparent opacity={0.3} />
        </mesh>
        {/* Label */}
        <mesh position={[0, 2.3, 0]}>
          <planeGeometry args={[2, 0.5]} />
          <meshBasicMaterial color="#a855f7" transparent opacity={0.8} />
        </mesh>
      </group>
      
      {/* Ship It Zone (Sink) - Green */}
      <group position={[5, 0, 0]}>
        <mesh ref={shipItRef} position={[0, 0.5, 0]} castShadow>
          <boxGeometry args={[2, 1, 2]} />
          <meshStandardMaterial color="#22c55e" />
        </mesh>
        {/* Interaction zone indicator */}
        <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.8, 2, 32]} />
          <meshBasicMaterial color="#22c55e" transparent opacity={0.3} />
        </mesh>
      </group>
    </>
  );
}
