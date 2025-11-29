import { defineQuery, defineSystem } from 'bitecs';
import { Position, Interactable, Player, Stack } from '../components';
import { GameWorld } from '../World';

const playerQuery = defineQuery([Position, Player, Stack]);
const interactableQuery = defineQuery([Position, Interactable]);

const INTERACTION_RADIUS = 2.0;

export const interactionSystem = defineSystem((world: GameWorld) => {
  const players = playerQuery(world);
  const interactables = interactableQuery(world);

  for (const playerEid of players) {
    const px = Position.x[playerEid];
    const pz = Position.z[playerEid];
    const stackCount = Stack.count[playerEid];
    const stackCapacity = Stack.capacity[playerEid];

    // Check interaction with Sources (IdeaBoard) and Sinks (ShipIt)
    for (const intEid of interactables) {
      const ix = Position.x[intEid];
      const iz = Position.z[intEid];
      const dist = Math.hypot(px - ix, pz - iz);

      if (dist < INTERACTION_RADIUS) {
        const type = Interactable.type[intEid];
        
        // Type 0 = IdeaBoard (Source) - дает ресурсы
        if (type === 0 && stackCount < stackCapacity) {
          // Cooldown check
          if (Interactable.cooldown[intEid] <= 0) {
            Interactable.isActive[intEid] = 1;
            // Signal to spawn resource (handled by spawnSystem)
            world.spawnResource = true;
            world.spawnForPlayer = playerEid;
            Interactable.cooldown[intEid] = Interactable.maxCooldown[intEid];
          }
        }
        
        // Type 1 = ShipIt (Sink) - забирает ресурсы
        if (type === 1 && stackCount > 0) {
          Interactable.isActive[intEid] = 1;
          // Signal to deliver resources
          world.deliverResources = true;
          world.deliverFromPlayer = playerEid;
        }
      } else {
        Interactable.isActive[intEid] = 0;
      }
    }

    // Update cooldowns
    for (const intEid of interactables) {
      if (Interactable.cooldown[intEid] > 0) {
        Interactable.cooldown[intEid] -= world.time.delta;
      }
    }
  }

  return world;
});
