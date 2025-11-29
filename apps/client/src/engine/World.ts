import { createWorld, IWorld } from 'bitecs';

export interface GameWorld extends IWorld {
  time: {
    delta: number;
    elapsed: number;
  };
  input: {
    direction: { x: number; y: number };
    interact: boolean;
  };
  // Interaction signals
  spawnResource: boolean;
  spawnForPlayer: number;
  deliverResources: boolean;
  deliverFromPlayer: number;
  // Callbacks
  onStackChange?: (count: number, capacity: number) => void;
  onDeliver?: (amount: number, reward: number) => void;
  // Wobble data
  stackWobble: { offsetX: number; offsetZ: number }[];
}

export function createGameWorld(): GameWorld {
  const world = createWorld() as GameWorld;
  
  world.time = {
    delta: 0,
    elapsed: 0,
  };
  
  world.input = {
    direction: { x: 0, y: 0 },
    interact: false,
  };
  
  world.spawnResource = false;
  world.spawnForPlayer = -1;
  world.deliverResources = false;
  world.deliverFromPlayer = -1;
  world.stackWobble = [];
  
  return world;
}
