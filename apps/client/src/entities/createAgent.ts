import { addEntity, addComponent } from 'bitecs';
import { Position, Velocity, Rotation, Agent, Stack, AgentState } from '../engine/components';
import { GameWorld } from '../engine/World';

export interface AgentConfig {
  type: 'junior' | 'senior' | 'lead' | 'architect';
  x?: number;
  z?: number;
}

const AGENT_STATS = {
  junior: { speed: 2.5, capacity: 2, typeId: 0 },
  senior: { speed: 3.5, capacity: 4, typeId: 1 },
  lead: { speed: 4.0, capacity: 6, typeId: 2 },
  architect: { speed: 5.0, capacity: 10, typeId: 3 },
};

export function createAgent(world: GameWorld, config: AgentConfig): number {
  const eid = addEntity(world);
  const stats = AGENT_STATS[config.type];

  addComponent(world, Position, eid);
  Position.x[eid] = config.x ?? 0;
  Position.y[eid] = 0;
  Position.z[eid] = config.z ?? 0;

  addComponent(world, Velocity, eid);
  Velocity.x[eid] = 0;
  Velocity.y[eid] = 0;
  Velocity.z[eid] = 0;

  addComponent(world, Rotation, eid);
  Rotation.y[eid] = 0;

  addComponent(world, Agent, eid);
  Agent.type[eid] = stats.typeId;
  Agent.state[eid] = AgentState.IDLE;
  Agent.speed[eid] = stats.speed;
  Agent.targetX[eid] = 0;
  Agent.targetZ[eid] = 0;
  Agent.waitTimer[eid] = 0;

  addComponent(world, Stack, eid);
  Stack.count[eid] = 0;
  Stack.capacity[eid] = stats.capacity;

  return eid;
}
