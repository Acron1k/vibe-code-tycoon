import { create } from 'zustand';
import { api } from '../api/client';
import { UPGRADES, getUpgradeCost } from '../game/upgrades';
import { AI_TOOLS, getEffectValue, type EffectType } from '../game/tools';
import { AGENT_TYPES } from '../game/agents';
import { soundManager } from '../audio/SoundManager';

interface GameState {
  // Currencies
  vibeCoins: number;
  gpuCredits: number;
  legacyCode: number;
  
  // Progress
  currentLevel: number;
  totalCodeShipped: number;
  prestigeCount: number;
  
  // Subscriptions (new system) & Legacy upgrades
  subscriptions: Record<string, string>; // toolId -> tierId
  upgrades: Record<string, number>; // Legacy, kept for compatibility
  agents: Array<{ id: string; type: string; level: number; speed: number }>;
  unlockedZones: string[];
  
  // Stack
  stackCount: number;
  stackCapacity: number;
  resourceType: number; // 0 = RawPrompt, 1 = CleanCode
  
  // Save state
  isDirty: boolean;
  lastSaveAt: number;
  
  // Actions
  addVibeCoins: (amount: number) => void;
  shipCode: (amount: number) => void;
  setStackCount: (count: number) => void;
  setStackCapacity: (capacity: number) => void;
  setResourceType: (type: number) => void;
  
  // Upgrades (legacy)
  purchaseUpgrade: (upgradeId: string) => boolean;
  getUpgradeEffect: (upgradeId: string) => number;
  
  // Subscriptions (new AI tools system)
  purchaseSubscription: (toolId: string, tierId: string) => boolean;
  getSubscriptionEffect: (effectType: EffectType) => number;
  getCurrentTier: (toolId: string) => string;
  
  // Agents
  hireAgent: (agentType: string) => boolean;
  onAgentHired?: (agentType: string) => void;
  
  // Zones
  unlockZone: (zoneId: string) => boolean;
  
  // Persistence
  loadProgress: () => Promise<void>;
  saveProgress: () => Promise<void>;
  resetProgress: () => void;
}

const AUTOSAVE_INTERVAL = 30000; // 30 seconds

// Default subscriptions - all tools start at free tier
const DEFAULT_SUBSCRIPTIONS: Record<string, string> = {
  cursor: 'free',
  claude: 'free',
  v0: 'free',
  lovable: 'free',
  replit: 'starter',
  kiro: 'free',
};

export const useGameStore = create<GameState>((set, get) => ({
  vibeCoins: 10000, // DEV: Starting coins for testing
  gpuCredits: 0,
  legacyCode: 0,
  currentLevel: 1,
  totalCodeShipped: 0,
  prestigeCount: 0,
  subscriptions: { ...DEFAULT_SUBSCRIPTIONS },
  upgrades: {},
  agents: [],
  unlockedZones: ['garage'],
  stackCount: 0,
  stackCapacity: 5,
  resourceType: 0,
  isDirty: false,
  lastSaveAt: 0,

  addVibeCoins: (amount) =>
    set((state) => ({ vibeCoins: state.vibeCoins + amount, isDirty: true })),

  shipCode: (amount) =>
    set((state) => ({
      vibeCoins: state.vibeCoins + amount * 10,
      totalCodeShipped: state.totalCodeShipped + amount,
      isDirty: true,
    })),

  setStackCount: (count) => set({ stackCount: count }),
  setStackCapacity: (capacity) => set({ stackCapacity: capacity }),
  setResourceType: (type) => set({ resourceType: type }),

  purchaseUpgrade: (upgradeId) => {
    const state = get();
    const upgrade = UPGRADES[upgradeId];
    if (!upgrade) return false;
    
    const currentLevel = state.upgrades[upgradeId] || 0;
    if (currentLevel >= upgrade.maxLevel) return false;
    
    const cost = getUpgradeCost(upgrade, currentLevel);
    if (state.vibeCoins < cost) {
      soundManager.playError();
      return false;
    }
    
    set({
      vibeCoins: state.vibeCoins - cost,
      upgrades: { ...state.upgrades, [upgradeId]: currentLevel + 1 },
      isDirty: true,
    });
    
    // Update stack capacity if that's what was upgraded
    if (upgradeId === 'stackCapacity') {
      set({ stackCapacity: upgrade.effect(currentLevel + 1) });
    }
    
    soundManager.playPurchase();
    return true;
  },

  getUpgradeEffect: (upgradeId) => {
    const state = get();
    const upgrade = UPGRADES[upgradeId];
    if (!upgrade) return 1;
    const level = state.upgrades[upgradeId] || 0;
    return upgrade.effect(level);
  },

  // New subscription system methods
  purchaseSubscription: (toolId, tierId) => {
    const state = get();
    const tool = AI_TOOLS[toolId];
    if (!tool) return false;
    
    const currentTierId = state.subscriptions[toolId] || 'free';
    const targetTier = tool.tiers.find((t) => t.id === tierId);
    if (!targetTier) return false;
    
    // Check if already at this tier or higher
    const currentTierIndex = tool.tiers.findIndex((t) => t.id === currentTierId);
    const targetTierIndex = tool.tiers.findIndex((t) => t.id === tierId);
    if (targetTierIndex <= currentTierIndex) return false;
    
    // Check level requirement
    if (state.currentLevel < targetTier.requiredLevel) {
      soundManager.playError();
      return false;
    }
    
    // Check cost
    if (state.vibeCoins < targetTier.cost) {
      soundManager.playError();
      return false;
    }
    
    // Purchase subscription
    set({
      vibeCoins: state.vibeCoins - targetTier.cost,
      subscriptions: { ...state.subscriptions, [toolId]: tierId },
      isDirty: true,
    });
    
    // Update stack capacity if V0 was upgraded
    if (toolId === 'v0' && targetTier.effect.type === 'stackCapacity') {
      set({ stackCapacity: targetTier.effect.value });
    }
    
    soundManager.playPurchase();
    return true;
  },

  getSubscriptionEffect: (effectType) => {
    const state = get();
    return getEffectValue(state.subscriptions, effectType);
  },

  getCurrentTier: (toolId) => {
    const state = get();
    return state.subscriptions[toolId] || 'free';
  },

  hireAgent: (agentType) => {
    const state = get();
    const agentData = AGENT_TYPES[agentType];
    if (!agentData) return false;
    
    // Check max agents limit from Kiro subscription
    const maxAgents = getEffectValue(state.subscriptions, 'maxAgents');
    if (state.agents.length >= maxAgents) {
      soundManager.playError();
      return false;
    }
    
    if (state.vibeCoins < agentData.cost) {
      soundManager.playError();
      return false;
    }
    
    const newAgent = {
      id: `${agentType}-${Date.now()}`,
      type: agentType,
      level: 1,
      speed: agentData.speed,
    };
    
    set({
      vibeCoins: state.vibeCoins - agentData.cost,
      agents: [...state.agents, newAgent],
      isDirty: true,
    });
    
    soundManager.playPurchase();
    
    // Callback for spawning entity
    if (state.onAgentHired) {
      state.onAgentHired(agentType);
    }
    
    return true;
  },

  unlockZone: (zoneId) => {
    const state = get();
    
    // Zone costs
    const zoneCosts: Record<string, number> = {
      storage: 10000,
      meeting: 25000,
      serverfarm: 50000,
    };
    
    const cost = zoneCosts[zoneId];
    if (!cost) return false;
    
    if (state.unlockedZones.includes(zoneId)) return false;
    
    if (state.vibeCoins < cost) {
      soundManager.playError();
      return false;
    }
    
    set({
      vibeCoins: state.vibeCoins - cost,
      unlockedZones: [...state.unlockedZones, zoneId],
      isDirty: true,
    });
    
    soundManager.playLevelUp();
    return true;
  },

  loadProgress: async () => {
    if (!api.isAuthenticated()) return;
    
    try {
      const progress = await api.getProgress();
      set({
        vibeCoins: progress.vibeCoins,
        gpuCredits: progress.gpuCredits,
        legacyCode: progress.legacyCode,
        currentLevel: progress.currentLevel,
        totalCodeShipped: progress.totalCodeShipped,
        prestigeCount: progress.prestigeCount,
        subscriptions: (progress as any).subscriptions || { ...DEFAULT_SUBSCRIPTIONS },
        upgrades: progress.upgrades,
        agents: progress.agents,
        unlockedZones: progress.unlockedZones,
        isDirty: false,
        lastSaveAt: Date.now(),
      });
    } catch (err) {
      console.warn('Failed to load progress:', err);
    }
  },

  saveProgress: async () => {
    if (!api.isAuthenticated() || !get().isDirty) return;
    
    try {
      const state = get();
      await api.saveProgress({
        vibeCoins: state.vibeCoins,
        gpuCredits: state.gpuCredits,
        currentLevel: state.currentLevel,
        totalCodeShipped: state.totalCodeShipped,
        subscriptions: state.subscriptions,
        upgrades: state.upgrades,
        agents: state.agents,
        unlockedZones: state.unlockedZones,
      } as any);
      set({ isDirty: false, lastSaveAt: Date.now() });
    } catch (err) {
      console.warn('Failed to save progress:', err);
    }
  },

  resetProgress: () => set({
    vibeCoins: 0,
    gpuCredits: 0,
    currentLevel: 1,
    totalCodeShipped: 0,
    subscriptions: { ...DEFAULT_SUBSCRIPTIONS },
    upgrades: {},
    agents: [],
    unlockedZones: ['garage'],
    stackCount: 0,
    stackCapacity: 5,
    isDirty: true,
  }),
}));

// Autosave interval
let autosaveTimer: ReturnType<typeof setInterval> | null = null;

export function startAutosave() {
  if (autosaveTimer) return;
  autosaveTimer = setInterval(() => {
    useGameStore.getState().saveProgress();
  }, AUTOSAVE_INTERVAL);
}

export function stopAutosave() {
  if (autosaveTimer) {
    clearInterval(autosaveTimer);
    autosaveTimer = null;
  }
}
