import { defineQuery, defineSystem } from 'bitecs';
import { Position, Player, Stack, Velocity } from '../components';
import { GameWorld } from '../World';

const playerQuery = defineQuery([Position, Player, Stack, Velocity]);

// Spring physics constants
const SPRING_STIFFNESS = 15;
const SPRING_DAMPING = 4;
const MAX_OFFSET = 0.4;

interface StackItemState {
  offsetX: number;
  offsetZ: number;
  velocityX: number;
  velocityZ: number;
}

// Store wobble state for each stack item (max 20 items)
const stackStates: StackItemState[] = Array.from({ length: 20 }, () => ({
  offsetX: 0,
  offsetZ: 0,
  velocityX: 0,
  velocityZ: 0,
}));

let prevPlayerX = 0;
let prevPlayerZ = 0;

export const wobbleSystem = defineSystem((world: GameWorld) => {
  const dt = world.time.delta;
  const players = playerQuery(world);

  for (const playerEid of players) {
    const px = Position.x[playerEid];
    const pz = Position.z[playerEid];
    
    // Calculate player movement delta (impulse for wobble)
    const deltaX = px - prevPlayerX;
    const deltaZ = pz - prevPlayerZ;
    prevPlayerX = px;
    prevPlayerZ = pz;

    const stackCount = Stack.count[playerEid];
    
    // Update each stack item with spring physics
    for (let i = 0; i < stackCount; i++) {
      const state = stackStates[i];
      
      // The higher the item, the more it wobbles (cascade effect)
      const wobbleFactor = 1 + i * 0.3;
      
      // Target position is influenced by items below (chain effect)
      let targetX = 0;
      let targetZ = 0;
      
      if (i > 0) {
        // Follow the item below with some lag
        targetX = stackStates[i - 1].offsetX * 0.8;
        targetZ = stackStates[i - 1].offsetZ * 0.8;
      }
      
      // Add impulse from player movement (opposite direction for inertia)
      state.velocityX -= deltaX * wobbleFactor * 50;
      state.velocityZ -= deltaZ * wobbleFactor * 50;
      
      // Spring force towards target
      const forceX = (targetX - state.offsetX) * SPRING_STIFFNESS;
      const forceZ = (targetZ - state.offsetZ) * SPRING_STIFFNESS;
      
      // Apply spring force and damping
      state.velocityX += forceX * dt;
      state.velocityZ += forceZ * dt;
      state.velocityX *= (1 - SPRING_DAMPING * dt);
      state.velocityZ *= (1 - SPRING_DAMPING * dt);
      
      // Update position
      state.offsetX += state.velocityX * dt;
      state.offsetZ += state.velocityZ * dt;
      
      // Clamp to max offset
      state.offsetX = Math.max(-MAX_OFFSET, Math.min(MAX_OFFSET, state.offsetX));
      state.offsetZ = Math.max(-MAX_OFFSET, Math.min(MAX_OFFSET, state.offsetZ));
    }
    
    // Store wobble data in world for rendering
    world.stackWobble = stackStates.slice(0, stackCount).map(s => ({
      offsetX: s.offsetX,
      offsetZ: s.offsetZ,
    }));
  }

  return world;
});

export function getStackWobble(): { offsetX: number; offsetZ: number }[] {
  return stackStates;
}
