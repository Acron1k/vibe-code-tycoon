export type EffectType = 'moveSpeed' | 'vibeMultiplier' | 'stackCapacity' | 'pickupSpeed' | 'autoCollect' | 'maxAgents';

export interface ToolEffect {
  type: EffectType;
  value: number;
}

export interface ToolTier {
  id: string;
  name: string;
  cost: number;
  requiredLevel: number;
  effect: ToolEffect;
}

export interface AITool {
  id: string;
  name: string;
  icon: string;
  category: 'ide' | 'llm' | 'ui' | 'agent';
  description: string;
  tiers: ToolTier[];
}

export const AI_TOOLS: Record<string, AITool> = {
  cursor: {
    id: 'cursor',
    name: 'Cursor',
    icon: '🖥️',
    category: 'ide',
    description: 'The IDE for vibe coders. Faster movement speed.',
    tiers: [
      { id: 'free', name: 'Free', cost: 0, requiredLevel: 1, effect: { type: 'moveSpeed', value: 1.0 } },
      { id: 'pro', name: 'Pro', cost: 500, requiredLevel: 2, effect: { type: 'moveSpeed', value: 1.3 } },
      { id: 'pro_plus', name: 'Pro Plus', cost: 1500, requiredLevel: 6, effect: { type: 'moveSpeed', value: 1.6 } },
      { id: 'ultra', name: 'Ultra', cost: 5000, requiredLevel: 10, effect: { type: 'moveSpeed', value: 2.0 } },
    ],
  },

  claude: {
    id: 'claude',
    name: 'Claude',
    icon: '🤖',
    category: 'llm',
    description: 'Premium LLM by Anthropic. More $VIBE per delivery.',
    tiers: [
      { id: 'free', name: 'Free', cost: 0, requiredLevel: 1, effect: { type: 'vibeMultiplier', value: 1.0 } },
      { id: 'pro', name: 'Pro', cost: 800, requiredLevel: 3, effect: { type: 'vibeMultiplier', value: 1.5 } },
      { id: 'opus', name: 'Opus', cost: 4000, requiredLevel: 8, effect: { type: 'vibeMultiplier', value: 2.5 } },
    ],
  },

  v0: {
    id: 'v0',
    name: 'V0',
    icon: '🎨',
    category: 'ui',
    description: 'UI generator by Vercel. Bigger stack capacity.',
    tiers: [
      { id: 'free', name: 'Free', cost: 0, requiredLevel: 1, effect: { type: 'stackCapacity', value: 5 } },
      { id: 'premium', name: 'Premium', cost: 600, requiredLevel: 3, effect: { type: 'stackCapacity', value: 8 } },
      { id: 'team', name: 'Team', cost: 2000, requiredLevel: 7, effect: { type: 'stackCapacity', value: 12 } },
    ],
  },

  lovable: {
    id: 'lovable',
    name: 'Lovable',
    icon: '💜',
    category: 'ui',
    description: 'Rapid prototyping tool. Faster resource pickup.',
    tiers: [
      { id: 'free', name: 'Free', cost: 0, requiredLevel: 1, effect: { type: 'pickupSpeed', value: 1.0 } },
      { id: 'pro_25', name: 'Pro $25', cost: 700, requiredLevel: 4, effect: { type: 'pickupSpeed', value: 1.4 } },
      { id: 'pro_50', name: 'Pro $50', cost: 1800, requiredLevel: 6, effect: { type: 'pickupSpeed', value: 1.8 } },
      { id: 'pro_100', name: 'Pro $100', cost: 4500, requiredLevel: 9, effect: { type: 'pickupSpeed', value: 2.5 } },
    ],
  },

  replit: {
    id: 'replit',
    name: 'Replit',
    icon: '☁️',
    category: 'ide',
    description: 'Cloud IDE with AI. Auto-collect nearby resources.',
    tiers: [
      { id: 'starter', name: 'Starter', cost: 0, requiredLevel: 1, effect: { type: 'autoCollect', value: 0 } },
      { id: 'core', name: 'Core', cost: 800, requiredLevel: 4, effect: { type: 'autoCollect', value: 1.0 } },
      { id: 'teams', name: 'Teams', cost: 2500, requiredLevel: 8, effect: { type: 'autoCollect', value: 2.5 } },
    ],
  },

  kiro: {
    id: 'kiro',
    name: 'Kiro',
    icon: '🏭',
    category: 'agent',
    description: 'AI agents by Factory. Hire more AI workers.',
    tiers: [
      { id: 'free', name: 'Free', cost: 0, requiredLevel: 1, effect: { type: 'maxAgents', value: 1 } },
      { id: 'pro', name: 'Pro', cost: 500, requiredLevel: 3, effect: { type: 'maxAgents', value: 3 } },
      { id: 'pro_plus', name: 'Pro+', cost: 1200, requiredLevel: 6, effect: { type: 'maxAgents', value: 5 } },
    ],
  },
};

export function getToolsByCategory(category: AITool['category']): AITool[] {
  return Object.values(AI_TOOLS).filter((tool) => tool.category === category);
}

export function getCurrentTier(tool: AITool, tierId: string): ToolTier | undefined {
  return tool.tiers.find((t) => t.id === tierId);
}

export function getNextTier(tool: AITool, currentTierId: string): ToolTier | undefined {
  const currentIndex = tool.tiers.findIndex((t) => t.id === currentTierId);
  if (currentIndex === -1 || currentIndex >= tool.tiers.length - 1) return undefined;
  return tool.tiers[currentIndex + 1];
}

export function canUpgradeTier(
  tool: AITool,
  currentTierId: string,
  playerLevel: number,
  vibeCoins: number
): { canUpgrade: boolean; reason?: string; nextTier?: ToolTier } {
  const nextTier = getNextTier(tool, currentTierId);
  
  if (!nextTier) {
    return { canUpgrade: false, reason: 'MAX' };
  }
  
  if (playerLevel < nextTier.requiredLevel) {
    return { canUpgrade: false, reason: `Requires Lvl ${nextTier.requiredLevel}`, nextTier };
  }
  
  if (vibeCoins < nextTier.cost) {
    return { canUpgrade: false, reason: 'Not enough $VIBE', nextTier };
  }
  
  return { canUpgrade: true, nextTier };
}

export function getEffectValue(
  subscriptions: Record<string, string>,
  effectType: EffectType
): number {
  let value = effectType === 'stackCapacity' ? 5 : effectType === 'maxAgents' ? 1 : effectType === 'autoCollect' ? 0 : 1;
  
  for (const [toolId, tierId] of Object.entries(subscriptions)) {
    const tool = AI_TOOLS[toolId];
    if (!tool) continue;
    
    const tier = tool.tiers.find((t) => t.id === tierId);
    if (!tier || tier.effect.type !== effectType) continue;
    
    value = tier.effect.value;
  }
  
  return value;
}

export const TOOL_CATEGORIES = [
  { id: 'ide', name: 'IDEs', icon: '💻' },
  { id: 'llm', name: 'LLMs', icon: '🧠' },
  { id: 'ui', name: 'UI Tools', icon: '🎨' },
  { id: 'agent', name: 'Agents', icon: '🤖' },
] as const;
