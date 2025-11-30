// Legacy upgrades system - deprecated, use tools.ts instead
// This file is kept for backward compatibility

import { getEffectValue, type EffectType } from './tools';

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

// Legacy UPGRADES object for backward compatibility
export const UPGRADES: Record<string, Upgrade> = {
  moveSpeed: {
    id: 'moveSpeed',
    name: 'Cursor IDE',
    description: 'Move faster around the office',
    icon: '🖥️',
    baseCost: 500,
    costMultiplier: 2,
    maxLevel: 4,
    effect: (level) => [1.0, 1.3, 1.6, 2.0][level] || 1.0,
    effectDescription: (level) => `x${[1.0, 1.3, 1.6, 2.0][level] || 1.0} speed`,
  },
  
  stackCapacity: {
    id: 'stackCapacity',
    name: 'V0 UI Gen',
    description: 'Carry more resources',
    icon: '🎨',
    baseCost: 600,
    costMultiplier: 2.5,
    maxLevel: 3,
    effect: (level) => [5, 8, 12][level] || 5,
    effectDescription: (level) => `${[5, 8, 12][level] || 5} max stack`,
  },
  
  pickupSpeed: {
    id: 'pickupSpeed',
    name: 'Lovable',
    description: 'Pick up resources faster',
    icon: '💜',
    baseCost: 700,
    costMultiplier: 2,
    maxLevel: 4,
    effect: (level) => [1.0, 1.4, 1.8, 2.5][level] || 1.0,
    effectDescription: (level) => `x${[1.0, 1.4, 1.8, 2.5][level] || 1.0} pickup`,
  },
  
  vibeMultiplier: {
    id: 'vibeMultiplier',
    name: 'Claude LLM',
    description: 'Earn more $VIBE per delivery',
    icon: '🤖',
    baseCost: 800,
    costMultiplier: 3,
    maxLevel: 3,
    effect: (level) => [1.0, 1.5, 2.5][level] || 1.0,
    effectDescription: (level) => `x${[1.0, 1.5, 2.5][level] || 1.0} $VIBE`,
  },
  
  autoCollect: {
    id: 'autoCollect',
    name: 'Replit Cloud',
    description: 'Auto-collect nearby resources',
    icon: '☁️',
    baseCost: 800,
    costMultiplier: 2.5,
    maxLevel: 3,
    effect: (level) => [0, 1.0, 2.5][level] || 0,
    effectDescription: (level) => `${[0, 1.0, 2.5][level] || 0} range`,
  },
};

// Legacy functions for backward compatibility
export function getUpgradeCost(upgrade: Upgrade, currentLevel: number): number {
  return Math.floor(upgrade.baseCost * Math.pow(upgrade.costMultiplier, currentLevel));
}

export function canAffordUpgrade(vibeCoins: number, upgrade: Upgrade, currentLevel: number): boolean {
  if (currentLevel >= upgrade.maxLevel) return false;
  return vibeCoins >= getUpgradeCost(upgrade, currentLevel);
}

// Helper to get effect from subscriptions (new system)
export function getSubscriptionEffect(subscriptions: Record<string, string>, effectType: EffectType): number {
  return getEffectValue(subscriptions, effectType);
}
