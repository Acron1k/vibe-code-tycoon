import { defineQuery, defineSystem } from 'bitecs';
import { Position, Velocity, Agent, AgentState, Stack, Rotation } from '../components';
import { GameWorld } from '../World';
import { useGameStore } from '../../store/gameStore';

const agentQuery = defineQuery([Position, Velocity, Agent, Stack, Rotation]);

// Station positions (same as in entities)
const SOURCE_POS = { x: -5, z: -5 }; // IdeaBoard
const SINK_POS = { x: 5, z: 5 };     // ShipIt

const ARRIVAL_THRESHOLD = 0.5;
const COLLECT_TIME = 1.0; // seconds
const DELIVER_TIME = 0.5;

export const agentSystem = defineSystem((world: GameWorld) => {
  const dt = world.time.delta;
  const agents = agentQuery(world);

  for (const eid of agents) {
    const state = Agent.state[eid];
    const speed = Agent.speed[eid];
    const px = Position.x[eid];
    const pz = Position.z[eid];
    const stackCount = Stack.count[eid];
    const stackCapacity = Stack.capacity[eid];

    switch (state) {
      case AgentState.IDLE: {
        // Start working - go to source
        Agent.state[eid] = AgentState.MOVING_TO_SOURCE;
        Agent.targetX[eid] = SOURCE_POS.x;
        Agent.targetZ[eid] = SOURCE_POS.z;
        break;
      }

      case AgentState.MOVING_TO_SOURCE: {
        const dx = Agent.targetX[eid] - px;
        const dz = Agent.targetZ[eid] - pz;
        const dist = Math.hypot(dx, dz);

        if (dist < ARRIVAL_THRESHOLD) {
          // Arrived at source
          Velocity.x[eid] = 0;
          Velocity.z[eid] = 0;
          Agent.state[eid] = AgentState.COLLECTING;
          Agent.waitTimer[eid] = COLLECT_TIME;
        } else {
          // Move towards source
          Velocity.x[eid] = (dx / dist) * speed;
          Velocity.z[eid] = (dz / dist) * speed;
          Rotation.y[eid] = Math.atan2(dx, dz);
        }
        break;
      }

      case AgentState.COLLECTING: {
        Agent.waitTimer[eid] -= dt;
        
        if (Agent.waitTimer[eid] <= 0) {
          // Collect resource
          if (stackCount < stackCapacity) {
            Stack.count[eid] = stackCount + 1;
          }
          
          // If full, go to sink; otherwise keep collecting
          if (Stack.count[eid] >= stackCapacity) {
            Agent.state[eid] = AgentState.MOVING_TO_SINK;
            Agent.targetX[eid] = SINK_POS.x;
            Agent.targetZ[eid] = SINK_POS.z;
          } else {
            Agent.waitTimer[eid] = COLLECT_TIME;
          }
        }
        break;
      }

      case AgentState.MOVING_TO_SINK: {
        const dx = Agent.targetX[eid] - px;
        const dz = Agent.targetZ[eid] - pz;
        const dist = Math.hypot(dx, dz);

        if (dist < ARRIVAL_THRESHOLD) {
          // Arrived at sink
          Velocity.x[eid] = 0;
          Velocity.z[eid] = 0;
          Agent.state[eid] = AgentState.DELIVERING;
          Agent.waitTimer[eid] = DELIVER_TIME;
        } else {
          // Move towards sink
          Velocity.x[eid] = (dx / dist) * speed;
          Velocity.z[eid] = (dz / dist) * speed;
          Rotation.y[eid] = Math.atan2(dx, dz);
        }
        break;
      }

      case AgentState.DELIVERING: {
        Agent.waitTimer[eid] -= dt;
        
        if (Agent.waitTimer[eid] <= 0) {
          // Deliver all resources
          const delivered = Stack.count[eid];
          Stack.count[eid] = 0;
          
          // Add reward to player (via store)
          if (delivered > 0) {
            const vibeMultiplier = useGameStore.getState().getSubscriptionEffect('vibeMultiplier');
            const reward = Math.floor(delivered * 10 * vibeMultiplier); // 10 vibe per code
            useGameStore.getState().addVibeCoins(reward);
          }
          
          // Go back to source
          Agent.state[eid] = AgentState.MOVING_TO_SOURCE;
          Agent.targetX[eid] = SOURCE_POS.x;
          Agent.targetZ[eid] = SOURCE_POS.z;
        }
        break;
      }
    }

    // Update position
    Position.x[eid] += Velocity.x[eid] * dt;
    Position.z[eid] += Velocity.z[eid] * dt;
  }

  return world;
});
