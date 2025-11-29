import { defineQuery, defineSystem } from 'bitecs';
import { Position, Player, Stack } from '../components';
import { GameWorld } from '../World';
import { GAME_CONSTANTS } from '@vibe/shared';
import { useGameStore } from '../../store/gameStore';

const playerQuery = defineQuery([Position, Player, Stack]);

export const stackSystem = defineSystem((world: GameWorld) => {
  const players = playerQuery(world);

  for (const playerEid of players) {
    // Handle resource spawning
    if (world.spawnResource && world.spawnForPlayer === playerEid) {
      const currentCount = Stack.count[playerEid];
      const capacity = Stack.capacity[playerEid];
      
      if (currentCount < capacity) {
        Stack.count[playerEid] = currentCount + 1;
        
        // Notify UI
        if (world.onStackChange) {
          world.onStackChange(Stack.count[playerEid], capacity);
        }
      }
      
      world.spawnResource = false;
      world.spawnForPlayer = -1;
    }

    // Handle resource delivery
    if (world.deliverResources && world.deliverFromPlayer === playerEid) {
      const currentCount = Stack.count[playerEid];
      
      if (currentCount > 0) {
        const delivered = currentCount;
        Stack.count[playerEid] = 0;
        
        // Calculate reward with vibe multiplier upgrade
        const vibeMultiplier = useGameStore.getState().getUpgradeEffect('vibeMultiplier');
        const reward = Math.floor(delivered * GAME_CONSTANTS.BASE_VIBE_PER_CODE * vibeMultiplier);
        
        // Notify UI
        if (world.onDeliver) {
          world.onDeliver(delivered, reward);
        }
        if (world.onStackChange) {
          world.onStackChange(0, Stack.capacity[playerEid]);
        }
      }
      
      world.deliverResources = false;
      world.deliverFromPlayer = -1;
    }
  }

  return world;
});
