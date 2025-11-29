import { addEntity, addComponent } from 'bitecs';
import { Position, Velocity, Player, Rotation, Stack, MeshRef } from '../engine/components';
import { GameWorld } from '../engine/World';
import { GAME_CONSTANTS } from '@vibe/shared';

export function createPlayer(world: GameWorld): number {
  const eid = addEntity(world);
  
  addComponent(world, Position, eid);
  addComponent(world, Velocity, eid);
  addComponent(world, Player, eid);
  addComponent(world, Rotation, eid);
  addComponent(world, Stack, eid);
  addComponent(world, MeshRef, eid);
  
  // Initialize values
  Position.x[eid] = 0;
  Position.y[eid] = 0.5; // Half height above ground
  Position.z[eid] = 0;
  
  Velocity.x[eid] = 0;
  Velocity.y[eid] = 0;
  Velocity.z[eid] = 0;
  
  Player.speed[eid] = GAME_CONSTANTS.PLAYER_BASE_SPEED;
  Player.isMoving[eid] = 0;
  
  Rotation.y[eid] = 0;
  
  Stack.count[eid] = 0;
  Stack.capacity[eid] = GAME_CONSTANTS.INITIAL_STACK_CAPACITY;
  
  return eid;
}
