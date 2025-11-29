import { defineQuery } from 'bitecs';
import { Position, Server, Stack, Player } from '../components';
import { GameWorld } from '../World';

const serverQuery = defineQuery([Position, Server]);
const playerQuery = defineQuery([Position, Player, Stack]);

const SERVER_INPUT_RADIUS = 1.5;
const SERVER_OUTPUT_RADIUS = 1.5;

export function serverSystem(world: GameWorld): void {
  const serverEids = serverQuery(world);
  const playerEids = playerQuery(world);
  const delta = world.time.delta;
  
  for (const serverEid of serverEids) {
    const serverInfo = world.servers.find(s => s.eid === serverEid);
    if (!serverInfo) continue;
    
    // Process queue
    if (Server.inputQueue[serverEid] > 0 && Server.outputQueue[serverEid] < Server.maxQueue[serverEid]) {
      Server.isProcessing[serverEid] = 1;
      Server.processTimer[serverEid] += delta;
      
      // Completed processing one item
      if (Server.processTimer[serverEid] >= Server.processingTime[serverEid]) {
        Server.processTimer[serverEid] = 0;
        Server.inputQueue[serverEid]--;
        Server.outputQueue[serverEid]++;
      }
    } else {
      Server.isProcessing[serverEid] = 0;
    }
    
    // Check player interactions with this server
    for (const playerEid of playerEids) {
      const px = Position.x[playerEid];
      const pz = Position.z[playerEid];
      
      // Check input zone (deposit raw prompts)
      const inputDist = Math.hypot(px - serverInfo.inputX, pz - serverInfo.inputZ);
      if (inputDist < SERVER_INPUT_RADIUS) {
        // Player is near input zone - deposit resources if carrying RawPrompts
        if (Stack.count[playerEid] > 0 && world.playerResourceType === 0) {
          const canDeposit = Server.maxQueue[serverEid] - Server.inputQueue[serverEid];
          if (canDeposit > 0) {
            const toDeposit = Math.min(Stack.count[playerEid], canDeposit);
            Stack.count[playerEid] -= toDeposit;
            Server.inputQueue[serverEid] += toDeposit;
            
            world.onStackChange?.(Stack.count[playerEid], Stack.capacity[playerEid], world.playerResourceType);
          }
        }
      }
      
      // Check output zone (pickup clean code)
      const outputDist = Math.hypot(px - serverInfo.outputX, pz - serverInfo.outputZ);
      if (outputDist < SERVER_OUTPUT_RADIUS) {
        // Player is near output zone - pickup clean code if has capacity
        if (Server.outputQueue[serverEid] > 0) {
          const canPickup = Stack.capacity[playerEid] - Stack.count[playerEid];
          if (canPickup > 0) {
            const toPickup = Math.min(Server.outputQueue[serverEid], canPickup);
            Server.outputQueue[serverEid] -= toPickup;
            Stack.count[playerEid] += toPickup;
            world.playerResourceType = 1; // Now carrying CleanCode
            
            world.onStackChange?.(Stack.count[playerEid], Stack.capacity[playerEid], world.playerResourceType);
          }
        }
      }
    }
    
    // Notify UI of server state
    const progress = Server.isProcessing[serverEid] 
      ? Server.processTimer[serverEid] / Server.processingTime[serverEid] 
      : 0;
    world.onServerUpdate?.(serverEid, Server.inputQueue[serverEid], Server.outputQueue[serverEid], progress);
  }
}
