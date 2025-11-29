import { addEntity, addComponent } from 'bitecs';
import { Position, Interactable, InteractableType } from '../engine/components';
import { GameWorld } from '../engine/World';

export function createShipIt(world: GameWorld, x: number, z: number): number {
  const eid = addEntity(world);
  
  addComponent(world, Position, eid);
  addComponent(world, Interactable, eid);
  
  Position.x[eid] = x;
  Position.y[eid] = 0;
  Position.z[eid] = z;
  
  Interactable.type[eid] = InteractableType.SHIP_IT;
  Interactable.isActive[eid] = 0;
  Interactable.cooldown[eid] = 0;
  Interactable.maxCooldown[eid] = 0.1;
  
  return eid;
}
