import { createWorld, IWorld } from 'bitecs';

export interface ServerInfo {
  eid: number;
  inputX: number;
  inputZ: number;
  outputX: number;
  outputZ: number;
}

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
  // Server interactions
  serverDeposit: { serverEid: number; playerEid: number } | null;
  serverPickup: { serverEid: number; playerEid: number } | null;
  // Server registry
  servers: ServerInfo[];
  // Callbacks
  onStackChange?: (count: number, capacity: number, resourceType: number) => void;
  onDeliver?: (amount: number, reward: number) => void;
  onServerUpdate?: (serverEid: number, inputQueue: number, outputQueue: number, progress: number) => void;
  // Wobble data
  stackWobble: { offsetX: number; offsetZ: number }[];
  // Current resource type being carried (0 = RawPrompt, 1 = CleanCode)
  playerResourceType: number;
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
  world.serverDeposit = null;
  world.serverPickup = null;
  world.servers = [];
  world.stackWobble = [];
  world.playerResourceType = 0; // Start with RawPrompt type
  
  return world;
}
