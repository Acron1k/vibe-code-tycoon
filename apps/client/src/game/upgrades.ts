export interface Upgrade {
  id: string;
  name: string;
  description: string;
  icon: string;
  baseCost: number;
  costMultiplier: number;
  maxLevel: number;
  effect: (level: number) => number;
  effectDescription: (level: number) => string;
}

export const UPGRADES: Record<string, Upgrade> = {
  moveSpeed: {
    id: 'moveSpeed',
    name: 'Caffeine Boost',
    description: 'Move faster around the office',
    icon: '☕',
    baseCost: 50,
    costMultiplier: 1.5,
    maxLevel: 10,
    effect: (level) => 1 + level * 0.15, // +15% per level
    effectDescription: (level) => `+${level * 15}% speed`,
  },
  
  stackCapacity: {
    id: 'stackCapacity',
    name: 'Bigger Backpack',
    description: 'Carry more resources',
    icon: '🎒',
    baseCost: 100,
    costMultiplier: 2,
    maxLevel: 10,
    effect: (level) => 5 + level * 2, // +2 capacity per level
    effectDescription: (level) => `${5 + level * 2} max stack`,
  },
  
  pickupSpeed: {
    id: 'pickupSpeed',
    name: 'Quick Hands',
    description: 'Pick up resources faster',
    icon: '✋',
    baseCost: 75,
    costMultiplier: 1.6,
    maxLevel: 10,
    effect: (level) => 1 + level * 0.2, // +20% per level
    effectDescription: (level) => `+${level * 20}% pickup speed`,
  },
  
  vibeMultiplier: {
    id: 'vibeMultiplier',
    name: 'Vibe Amplifier',
    description: 'Earn more $VIBE per delivery',
    icon: '📈',
    baseCost: 200,
    costMultiplier: 2.5,
    maxLevel: 10,
    effect: (level) => 1 + level * 0.25, // +25% per level
    effectDescription: (level) => `+${level * 25}% $VIBE`,
  },
  
  autoCollect: {
    id: 'autoCollect',
    name: 'Magnetic Personality',
    description: 'Auto-collect nearby resources',
    icon: '🧲',
    baseCost: 500,
    costMultiplier: 3,
    maxLevel: 5,
    effect: (level) => level * 0.5, // Collection radius
    effectDescription: (level) => `${level * 0.5} range`,
  },
};

export function getUpgradeCost(upgrade: Upgrade, currentLevel: number): number {
  return Math.floor(upgrade.baseCost * Math.pow(upgrade.costMultiplier, currentLevel));
}

export function canAffordUpgrade(vibeCoins: number, upgrade: Upgrade, currentLevel: number): boolean {
  if (currentLevel >= upgrade.maxLevel) return false;
  return vibeCoins >= getUpgradeCost(upgrade, currentLevel);
}
