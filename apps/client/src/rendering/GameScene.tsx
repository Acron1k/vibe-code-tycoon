import { useRef, useEffect, useMemo, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useGLTF, Text, Float } from '@react-three/drei';
import * as THREE from 'three';
import { inputManager } from '../input/InputManager';
import { createGameWorld } from '../engine/World';
import { createPlayer } from '../entities/createPlayer';
import { createIdeaBoard } from '../entities/createIdeaBoard';
import { createShipIt } from '../entities/createShipIt';
import { createServer } from '../entities/createServer';
import { movementSystem, interactionSystem, stackSystem, wobbleSystem, agentSystem, serverSystem } from '../engine/systems';
import { Position, Rotation, Stack, Agent } from '../engine/components';
import { useGameStore } from '../store/gameStore';
import { SparkleEffect } from './Particles';
import { createAgent } from '../entities/createAgent';
import { defineQuery } from 'bitecs';
import { soundManager } from '../audio/SoundManager';

// Preload GLB models
useGLTF.preload('/assets/models/characters/player.glb');
useGLTF.preload('/assets/models/stations/idea-board.glb');
useGLTF.preload('/assets/models/stations/ship-it.glb');
useGLTF.preload('/assets/models/stations/llm-server.glb');
useGLTF.preload('/assets/models/resources/raw-prompt.glb');
useGLTF.preload('/assets/models/resources/clean-code.glb');

// Create world and entities once
const world = createGameWorld();
const playerEid = createPlayer(world);
createIdeaBoard(world, -5, 0);
createShipIt(world, 8, 0);
createServer(world, { x: 0, z: -5, level: 1 });

// Agent tracking
const agentQuery = defineQuery([Position, Agent, Stack, Rotation]);
const agentMeshes = new Map<number, THREE.Group>();
const AGENT_COLORS = ['#64748b', '#8b5cf6', '#f59e0b', '#ef4444'];

// Player model component
function PlayerModel({ stackRef, resourceType, isMoving }: { stackRef: React.RefObject<THREE.Group>; resourceType: number; isMoving: boolean }) {
  const { scene, animations } = useGLTF('/assets/models/characters/player.glb');
  const { scene: rawPromptScene } = useGLTF('/assets/models/resources/raw-prompt.glb');
  const { scene: cleanCodeScene } = useGLTF('/assets/models/resources/clean-code.glb');
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const actionsRef = useRef<Record<string, THREE.AnimationAction>>({});
  
  const clonedScene = useMemo(() => {
    const clone = scene.clone();
    clone.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    return clone;
  }, [scene]);

  // Setup animations
  useEffect(() => {
    if (animations.length > 0) {
      mixerRef.current = new THREE.AnimationMixer(clonedScene);
      animations.forEach((clip) => {
        const action = mixerRef.current!.clipAction(clip);
        actionsRef.current[clip.name] = action;
      });
      console.log('Available animations:', animations.map(a => a.name));
    }
    return () => {
      mixerRef.current?.stopAllAction();
    };
  }, [animations, clonedScene]);

  // Play animations based on state
  useEffect(() => {
    const actions = actionsRef.current;
    const actionNames = Object.keys(actions);
    if (actionNames.length === 0) return;
    
    // Try to find walk/run/idle animations
    const walkAction = actions['walk'] || actions['Walk'] || actions['run'] || actions['Run'] || actions['walking'] || actions['running'];
    const idleAction = actions['idle'] || actions['Idle'] || actions['stand'] || actions['Stand'];
    
    if (isMoving && walkAction) {
      walkAction.reset().fadeIn(0.2).play();
      idleAction?.fadeOut(0.2);
    } else if (!isMoving && idleAction) {
      idleAction.reset().fadeIn(0.2).play();
      walkAction?.fadeOut(0.2);
    } else if (actionNames.length > 0) {
      // Fallback: play first animation if moving
      const firstAction = actions[actionNames[0]];
      if (isMoving) {
        firstAction.reset().fadeIn(0.2).play();
      } else {
        firstAction.fadeOut(0.2);
      }
    }
  }, [isMoving]);

  // Update animation mixer
  useFrame((_, delta) => {
    mixerRef.current?.update(delta);
  });

  const rawPromptClone = useMemo(() => {
    const clone = rawPromptScene.clone();
    clone.traverse((child) => {
      if (child instanceof THREE.Mesh) child.castShadow = true;
    });
    return clone;
  }, [rawPromptScene]);

  const cleanCodeClone = useMemo(() => {
    const clone = cleanCodeScene.clone();
    clone.traverse((child) => {
      if (child instanceof THREE.Mesh) child.castShadow = true;
    });
    return clone;
  }, [cleanCodeScene]);

  // Pre-create stack items using GLB models
  const stackItems = useMemo(() => {
    return Array.from({ length: 10 }, (_, i) => (
      <group key={i} position={[0, 1.8 + i * 0.45, -0.5]} visible={false}>
        <primitive 
          object={resourceType === 1 ? cleanCodeClone.clone() : rawPromptClone.clone()} 
          scale={0.5} 
        />
      </group>
    ));
  }, [resourceType, rawPromptClone, cleanCodeClone]);

  return (
    <>
      {/* Rotate player model 90 degrees to face forward */}
      <group rotation={[0, -Math.PI / 2, 0]}>
        <primitive object={clonedScene} scale={6} />
      </group>
      <group ref={stackRef}>
        {stackItems}
      </group>
    </>
  );
}

// IdeaBoard model component
function IdeaBoardModel({ groupRef }: { groupRef: React.RefObject<THREE.Group> }) {
  const { scene } = useGLTF('/assets/models/stations/idea-board.glb');
  
  const clonedScene = useMemo(() => {
    const clone = scene.clone();
    clone.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.material instanceof THREE.MeshStandardMaterial) {
          child.material = child.material.clone();
        }
      }
    });
    return clone;
  }, [scene]);

  return (
    <group ref={groupRef}>
      <primitive object={clonedScene} scale={6} />
    </group>
  );
}

// ShipIt model component
function ShipItModel({ groupRef }: { groupRef: React.RefObject<THREE.Group> }) {
  const { scene } = useGLTF('/assets/models/stations/ship-it.glb');
  
  const clonedScene = useMemo(() => {
    const clone = scene.clone();
    clone.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.material instanceof THREE.MeshStandardMaterial) {
          child.material = child.material.clone();
        }
      }
    });
    return clone;
  }, [scene]);

  return (
    <group ref={groupRef}>
      <primitive object={clonedScene} scale={6} />
    </group>
  );
}

// LLM Server model component
function LLMServerModel({ groupRef }: { groupRef: React.RefObject<THREE.Group> }) {
  const { scene } = useGLTF('/assets/models/stations/llm-server.glb');
  
  const clonedScene = useMemo(() => {
    const clone = scene.clone();
    clone.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.material instanceof THREE.MeshStandardMaterial) {
          child.material = child.material.clone();
        }
      }
    });
    return clone;
  }, [scene]);

  return (
    <group ref={groupRef}>
      <primitive object={clonedScene} scale={6} />
    </group>
  );
}

export function GameScene() {
  const playerRef = useRef<THREE.Group>(null);
  const stackRef = useRef<THREE.Group>(null!);
  const ideaBoardGroupRef = useRef<THREE.Group>(null!);
  const shipItGroupRef = useRef<THREE.Group>(null!);
  const serverGroupRef = useRef<THREE.Group>(null!);
  const agentsRef = useRef<THREE.Group>(null);
  const { camera } = useThree();
  
  // Smooth camera state
  const cameraPos = useRef(new THREE.Vector3(10, 10, 10));
  const cameraLookAt = useRef(new THREE.Vector3(0, 0, 0));
  
  // Particle effects state
  const [pickupEffect, setPickupEffect] = useState(false);
  const [deliverEffect, setDeliverEffect] = useState(false);
  const [isPlayerMoving, setIsPlayerMoving] = useState(false);
  
  const { setStackCount, setStackCapacity, setResourceType, shipCode, resourceType } = useGameStore();

  // Setup callbacks
  useEffect(() => {
    world.onStackChange = (count, capacity, resourceType) => {
      setStackCount(count);
      setStackCapacity(capacity);
      setResourceType(resourceType);
      // Trigger pickup effect and sound
      if (count > 0) {
        soundManager.playPickup();
        setPickupEffect(true);
        setTimeout(() => setPickupEffect(false), 300);
      }
    };
    world.onDeliver = (amount) => {
      shipCode(amount);
      soundManager.playDeliver();
      // Trigger deliver effect
      setDeliverEffect(true);
      setTimeout(() => setDeliverEffect(false), 500);
    };
    
    // Initialize UI with current values
    setStackCount(Stack.count[playerEid]);
    setStackCapacity(Stack.capacity[playerEid]);
    
    // Setup agent hiring callback
    useGameStore.setState({
      onAgentHired: (agentType: string) => {
        const angle = Math.random() * Math.PI * 2;
        const radius = 2 + Math.random() * 2;
        createAgent(world, {
          type: agentType as 'junior' | 'senior' | 'lead' | 'architect',
          x: Math.cos(angle) * radius,
          z: Math.sin(angle) * radius,
        });
      },
    });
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
    wobbleSystem(world);
    agentSystem(world);
    serverSystem(world);
    
    // Track player movement for animations
    const moving = Math.abs(world.input.direction.x) > 0.1 || Math.abs(world.input.direction.y) > 0.1;
    setIsPlayerMoving(moving);
    
    // Sync Three.js mesh with ECS
    if (playerRef.current) {
      playerRef.current.position.x = Position.x[playerEid];
      playerRef.current.position.y = Position.y[playerEid];
      playerRef.current.position.z = Position.z[playerEid];
      playerRef.current.rotation.y = Rotation.y[playerEid];
      
      // Smooth camera follow (isometric best practice: follow position only)
      const CAMERA_SMOOTHNESS = 0.08;
      const CAMERA_OFFSET_X = 10;
      const CAMERA_OFFSET_Y = 10;
      const CAMERA_OFFSET_Z = 10;
      
      // Target is simply player position + fixed offset
      const targetX = Position.x[playerEid] + CAMERA_OFFSET_X;
      const targetZ = Position.z[playerEid] + CAMERA_OFFSET_Z;
      
      // Smooth interpolation (Lerp)
      cameraPos.current.x += (targetX - cameraPos.current.x) * CAMERA_SMOOTHNESS;
      cameraPos.current.y = CAMERA_OFFSET_Y; // Fixed height
      cameraPos.current.z += (targetZ - cameraPos.current.z) * CAMERA_SMOOTHNESS;
      camera.position.copy(cameraPos.current);
      
      // Look-at follows player with same smoothness
      cameraLookAt.current.x += (Position.x[playerEid] - cameraLookAt.current.x) * CAMERA_SMOOTHNESS;
      cameraLookAt.current.y = 0;
      cameraLookAt.current.z += (Position.z[playerEid] - cameraLookAt.current.z) * CAMERA_SMOOTHNESS;
      camera.lookAt(cameraLookAt.current);
    }
    
    // Update stack visualization with wobble
    if (stackRef.current) {
      const count = Stack.count[playerEid];
      const wobble = world.stackWobble;
      
      stackRef.current.children.forEach((child, i) => {
        child.visible = i < count;
        if (i < count && wobble[i]) {
          // Apply wobble offset
          child.position.x = wobble[i].offsetX;
          child.position.z = -0.3 + wobble[i].offsetZ;
        }
      });
    }
    
    // Sync agent meshes
    if (agentsRef.current) {
      const agentEids = agentQuery(world);
      for (const eid of agentEids) {
        if (!agentMeshes.has(eid)) {
          // Create mesh for new agent
          const agentType = Agent.type[eid];
          const group = new THREE.Group();
          const bodyGeom = new THREE.CapsuleGeometry(0.25, 0.4, 8, 16);
          const bodyMat = new THREE.MeshStandardMaterial({ color: AGENT_COLORS[agentType] });
          const body = new THREE.Mesh(bodyGeom, bodyMat);
          body.castShadow = true;
          group.add(body);
          const hatGeom = new THREE.ConeGeometry(0.1, 0.2, 8);
          const hatMat = new THREE.MeshStandardMaterial({ color: '#22d3ee' });
          const hat = new THREE.Mesh(hatGeom, hatMat);
          hat.position.y = 0.5;
          group.add(hat);
          agentMeshes.set(eid, group);
          agentsRef.current.add(group);
        }
        const mesh = agentMeshes.get(eid);
        if (mesh) {
          mesh.position.set(Position.x[eid], 0.5, Position.z[eid]);
          mesh.rotation.y = Rotation.y[eid];
        }
      }
    }
    
    // Visual feedback for interaction zones
    if (ideaBoardGroupRef.current) {
      const px = Position.x[playerEid];
      const pz = Position.z[playerEid];
      const dist = Math.hypot(px - (-5), pz - 0);
      const isNear = dist < 2;
      ideaBoardGroupRef.current.traverse((child) => {
        if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
          child.material.emissive.setHex(isNear ? 0x7c3aed : 0x000000);
          child.material.emissiveIntensity = isNear ? 0.3 : 0;
        }
      });
    }
    
    if (shipItGroupRef.current) {
      const px = Position.x[playerEid];
      const pz = Position.z[playerEid];
      const dist = Math.hypot(px - 8, pz - 0);
      const isNear = dist < 2;
      shipItGroupRef.current.traverse((child) => {
        if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
          child.material.emissive.setHex(isNear ? 0x16a34a : 0x000000);
          child.material.emissiveIntensity = isNear ? 0.3 : 0;
        }
      });
    }
    
    if (serverGroupRef.current) {
      const px = Position.x[playerEid];
      const pz = Position.z[playerEid];
      const serverInfo = world.servers[0];
      if (serverInfo) {
        const inputDist = Math.hypot(px - serverInfo.inputX, pz - serverInfo.inputZ);
        const outputDist = Math.hypot(px - serverInfo.outputX, pz - serverInfo.outputZ);
        const isNearInput = inputDist < 1.5;
        const isNearOutput = outputDist < 1.5;
        serverGroupRef.current.traverse((child) => {
          if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
            if (isNearInput || isNearOutput) {
              child.material.emissive.setHex(isNearInput ? 0xf59e0b : 0x10b981);
              child.material.emissiveIntensity = 0.3;
            } else {
              child.material.emissive.setHex(0x000000);
              child.material.emissiveIntensity = 0;
            }
          }
        });
      }
    }
  });

  return (
    <>
      {/* Improved Lighting */}
      <ambientLight intensity={0.3} color="#e0f2fe" />
      <directionalLight
        position={[15, 20, 10]}
        intensity={1.2}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={50}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
        color="#fff7ed"
      />
      {/* Fill light from opposite side */}
      <directionalLight position={[-10, 10, -10]} intensity={0.3} color="#a5b4fc" />
      {/* Rim light */}
      <pointLight position={[0, 8, 0]} intensity={0.5} color="#22d3ee" distance={30} />
      
      {/* Fog for atmosphere */}
      <fog attach="fog" args={['#0f172a', 15, 60]} />
      
      {/* Player */}
      <group ref={playerRef} position={[0, 0, 0]}>
        <PlayerModel stackRef={stackRef} resourceType={resourceType} isMoving={isPlayerMoving} />
      </group>
      
      {/* Agents */}
      <group ref={agentsRef} />
      
      {/* Office Floor - Main area */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color="#1e293b" roughness={0.8} metalness={0.1} />
      </mesh>
      
      {/* Floor border/accent */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <ringGeometry args={[14, 15, 64]} />
        <meshStandardMaterial color="#334155" roughness={0.9} />
      </mesh>
      
      {/* Outer floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.03, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#0f172a" roughness={1} />
      </mesh>
      
      {/* Subtle grid overlay */}
      <gridHelper args={[30, 30, '#475569', '#334155']} position={[0, 0.01, 0]} />
      
      {/* Decorative floor lights */}
      {[[-12, -12], [12, -12], [-12, 12], [12, 12]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <pointLight intensity={0.3} color="#8b5cf6" distance={8} />
          <mesh position={[0, 0.05, 0]}>
            <cylinderGeometry args={[0.3, 0.3, 0.1, 16]} />
            <meshStandardMaterial color="#8b5cf6" emissive="#8b5cf6" emissiveIntensity={0.5} />
          </mesh>
        </group>
      ))}
      
      {/* Idea Board (Source) - Purple */}
      <group position={[-5, 0, 0]}>
        <IdeaBoardModel groupRef={ideaBoardGroupRef} />
        {/* Floating label */}
        <Float speed={2} rotationIntensity={0} floatIntensity={0.3}>
          <Text
            position={[0, 5, 0]}
            fontSize={0.6}
            color="#a855f7"
            anchorX="center"
            anchorY="middle"
            outlineWidth={0.05}
            outlineColor="#1e1b4b"
          >
            IDEA BOARD
          </Text>
        </Float>
        {/* Interaction zone indicator */}
        <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.5, 3, 32]} />
          <meshBasicMaterial color="#a855f7" transparent opacity={0.25} />
        </mesh>
      </group>
      
      {/* LLM Server (Processing Station) - Cyan */}
      <group position={[0, 0, -5]}>
        <LLMServerModel groupRef={serverGroupRef} />
        {/* Floating label */}
        <Float speed={2} rotationIntensity={0} floatIntensity={0.3}>
          <Text
            position={[0, 5, 0]}
            fontSize={0.6}
            color="#22d3ee"
            anchorX="center"
            anchorY="middle"
            outlineWidth={0.05}
            outlineColor="#164e63"
          >
            LLM SERVER
          </Text>
        </Float>
        {/* Input zone indicator (left) */}
        <group position={[-2, 0, 0]}>
          <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.3, 1.5, 32]} />
            <meshBasicMaterial color="#f59e0b" transparent opacity={0.4} />
          </mesh>
          <Text position={[0, 0.3, 0]} fontSize={0.25} color="#f59e0b" anchorX="center">
            IN
          </Text>
        </group>
        {/* Output zone indicator (right) */}
        <group position={[2, 0, 0]}>
          <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.3, 1.5, 32]} />
            <meshBasicMaterial color="#10b981" transparent opacity={0.4} />
          </mesh>
          <Text position={[0, 0.3, 0]} fontSize={0.25} color="#10b981" anchorX="center">
            OUT
          </Text>
        </group>
      </group>
      
      {/* Ship It Zone (Sink) - Green */}
      <group position={[8, 0, 0]}>
        <ShipItModel groupRef={shipItGroupRef} />
        {/* Floating label */}
        <Float speed={2} rotationIntensity={0} floatIntensity={0.3}>
          <Text
            position={[0, 5, 0]}
            fontSize={0.6}
            color="#22c55e"
            anchorX="center"
            anchorY="middle"
            outlineWidth={0.05}
            outlineColor="#14532d"
          >
            SHIP IT!
          </Text>
        </Float>
        {/* Interaction zone indicator */}
        <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.5, 3, 32]} />
          <meshBasicMaterial color="#22c55e" transparent opacity={0.25} />
        </mesh>
        {/* Deliver effect */}
        {deliverEffect && <SparkleEffect position={[0, 1.5, 0]} color="#22c55e" scale={2} />}
      </group>
      
      {/* Office decorations - desks */}
      {[[-10, 5], [10, 5], [-10, -8], [10, -8]].map(([x, z], i) => (
        <group key={`desk-${i}`} position={[x, 0, z]}>
          {/* Simple desk */}
          <mesh position={[0, 0.4, 0]} castShadow>
            <boxGeometry args={[2, 0.1, 1]} />
            <meshStandardMaterial color="#475569" roughness={0.6} />
          </mesh>
          {/* Desk legs */}
          {[[-0.8, -0.4], [0.8, -0.4], [-0.8, 0.4], [0.8, 0.4]].map(([lx, lz], j) => (
            <mesh key={j} position={[lx, 0.2, lz]} castShadow>
              <boxGeometry args={[0.1, 0.4, 0.1]} />
              <meshStandardMaterial color="#334155" />
            </mesh>
          ))}
          {/* Monitor */}
          <mesh position={[0, 0.8, -0.2]} castShadow>
            <boxGeometry args={[0.8, 0.5, 0.05]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          <mesh position={[0, 0.8, -0.17]}>
            <planeGeometry args={[0.7, 0.4]} />
            <meshBasicMaterial color="#0ea5e9" />
          </mesh>
        </group>
      ))}
      
      {/* Pickup effect at IdeaBoard */}
      {pickupEffect && (
        <group position={[-5, 2, 0]}>
          <SparkleEffect position={[0, 0, 0]} color="#a855f7" scale={1.5} />
        </group>
      )}
    </>
  );
}
