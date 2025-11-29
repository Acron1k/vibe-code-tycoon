import { create } from 'zustand';

interface GameState {
  // Currencies
  vibeCoins: number;
  gpuCredits: number;
  legacyCode: number;
  
  // Progress
  currentLevel: number;
  totalCodeShipped: number;
  
  // Stack
  stackCount: number;
  stackCapacity: number;
  
  // Actions
  addVibeCoins: (amount: number) => void;
  shipCode: (amount: number) => void;
  setStackCount: (count: number) => void;
  setStackCapacity: (capacity: number) => void;
}

export const useGameStore = create<GameState>((set) => ({
  vibeCoins: 0,
  gpuCredits: 0,
  legacyCode: 0,
  currentLevel: 1,
  totalCodeShipped: 0,
  stackCount: 0,
  stackCapacity: 5,

  addVibeCoins: (amount) =>
    set((state) => ({ vibeCoins: state.vibeCoins + amount })),

  shipCode: (amount) =>
    set((state) => ({
      vibeCoins: state.vibeCoins + amount * 10, // 10 $VIBE per code
      totalCodeShipped: state.totalCodeShipped + amount,
    })),

  setStackCount: (count) => set({ stackCount: count }),
  setStackCapacity: (capacity) => set({ stackCapacity: capacity }),
}));
