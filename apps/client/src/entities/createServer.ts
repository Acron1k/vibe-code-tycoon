import { addEntity, addComponent } from 'bitecs';
import { Position, Server } from '../engine/components';
import { GameWorld } from '../engine/World';

export interface ServerConfig {
  x: number;
  z: number;
  level?: number;
}

export function createServer(world: GameWorld, config: ServerConfig): number {
  const eid = addEntity(world);
  const level = config.level ?? 1;
  
  addComponent(world, Position, eid);
  addComponent(world, Server, eid);
  
  Position.x[eid] = config.x;
  Position.y[eid] = 0;
  Position.z[eid] = config.z;
  
  // Server stats based on level
  Server.inputQueue[eid] = 0;
  Server.outputQueue[eid] = 0;
  Server.maxQueue[eid] = 3 + level * 2; // 5, 7, 9...
  Server.processingTime[eid] = 3 - level * 0.5; // 2.5s, 2s, 1.5s...
  Server.processTimer[eid] = 0;
  Server.isProcessing[eid] = 0;
  Server.level[eid] = level;
  
  // Register server in world for interaction system
  if (!world.servers) {
    world.servers = [];
  }
  world.servers.push({
    eid,
    inputX: config.x - 1.5, // Input zone on left side
    inputZ: config.z,
    outputX: config.x + 1.5, // Output zone on right side
    outputZ: config.z,
  });
  
  return eid;
}
