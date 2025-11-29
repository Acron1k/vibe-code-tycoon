import { defineQuery, defineSystem } from 'bitecs';
import { Position, Velocity, Player, Rotation } from '../components';
import { GameWorld } from '../World';

const playerQuery = defineQuery([Position, Velocity, Player, Rotation]);

export const movementSystem = defineSystem((world: GameWorld) => {
  const { direction } = world.input;
  const dt = world.time.delta;
  
  const entities = playerQuery(world);
  
  for (const eid of entities) {
    const speed = Player.speed[eid];
    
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
