import { defineQuery, defineSystem } from 'bitecs';
import { Position, Velocity, Player, Rotation } from '../components';
import { GameWorld } from '../World';
import { useGameStore } from '../../store/gameStore';

const playerQuery = defineQuery([Position, Velocity, Player, Rotation]);

export const movementSystem = defineSystem((world: GameWorld) => {
  const { direction } = world.input;
  const dt = world.time.delta;
  
  // Get speed multiplier from AI tool subscriptions (Cursor)
  const speedMultiplier = useGameStore.getState().getSubscriptionEffect('moveSpeed') || 1;
  
  const entities = playerQuery(world);
  
  for (const eid of entities) {
    const baseSpeed = Player.speed[eid] || 5;
    const speed = baseSpeed * speedMultiplier;
    
    // Set velocity based on input
    Velocity.x[eid] = direction.x * speed;
    Velocity.z[eid] = -direction.y * speed; // Inverted for isometric
    
    // Update position
    Position.x[eid] += Velocity.x[eid] * dt;
    Position.z[eid] += Velocity.z[eid] * dt;
    
    // Update rotation to face movement direction
    if (direction.x !== 0 || direction.y !== 0) {
      Rotation.y[eid] = Math.atan2(direction.x, -direction.y);
      Player.isMoving[eid] = 1;
    } else {
      Player.isMoving[eid] = 0;
    }
  }
  
  return world;
});
