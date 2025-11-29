import { defineQuery, defineSystem } from 'bitecs';
import { Position, Interactable, Player, Stack, InteractableType } from '../components';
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
        
        // IdeaBoard (Source) - gives RawPrompts
        if (type === InteractableType.IDEA_BOARD && stackCount < stackCapacity) {
          // Only collect if not carrying CleanCode (or empty)
          if (stackCount === 0 || world.playerResourceType === 0) {
            // Cooldown check
            if (Interactable.cooldown[intEid] <= 0) {
              Interactable.isActive[intEid] = 1;
              world.spawnResource = true;
              world.spawnForPlayer = playerEid;
              world.playerResourceType = 0; // Carrying RawPrompts
              Interactable.cooldown[intEid] = Interactable.maxCooldown[intEid];
            }
          }
        }
        
        // ShipIt (Sink) - takes resources and gives $VIBE
        if (type === InteractableType.SHIP_IT && stackCount > 0) {
          Interactable.isActive[intEid] = 1;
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
