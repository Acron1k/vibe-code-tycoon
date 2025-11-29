export interface AgentType {
  id: string;
  name: string;
  description: string;
  icon: string;
  cost: number;
  speed: number;
  capacity: number;
}

export const AGENT_TYPES: Record<string, AgentType> = {
  junior: {
    id: 'junior',
    name: 'Junior Dev',
    description: 'Slow but cheap. Perfect for starting out.',
    icon: '🤖',
    cost: 500,
    speed: 2.5,
    capacity: 2,
  },
  senior: {
    id: 'senior',
    name: 'Senior Dev',
    description: 'Faster and carries more code.',
    icon: '🦾',
    cost: 2000,
    speed: 3.5,
    capacity: 4,
  },
  lead: {
    id: 'lead',
    name: 'Tech Lead',
    description: 'Experienced and efficient.',
    icon: '🧠',
    cost: 8000,
    speed: 4.0,
    capacity: 6,
  },
  architect: {
    id: 'architect',
    name: 'Architect',
    description: 'The ultimate coding machine.',
    icon: '👑',
    cost: 30000,
    speed: 5.0,
    capacity: 10,
  },
};

export function canAffordAgent(vibeCoins: number, agentType: AgentType): boolean {
  return vibeCoins >= agentType.cost;
}
