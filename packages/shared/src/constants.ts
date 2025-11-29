// Game Balance Constants
export const GAME_CONSTANTS = {
  // Stack
  INITIAL_STACK_CAPACITY: 5,
  MAX_STACK_CAPACITY: 100,
  
  // Player
  PLAYER_BASE_SPEED: 5,
  
  // Economy
  BASE_VIBE_PER_CODE: 10,
  UPGRADE_COST_MULTIPLIER: 1.12,
  PRESTIGE_THRESHOLD: 1000000, // 1M $VIBE
  
  // Servers
  SERVER_PROCESS_TIME: 3000, // ms
  GLITCH_SPAWN_CHANCE: 0.1,
  
  // Agents
  AGENT_BASE_SPEED: 3,
  AGENT_SPEED_PER_LEVEL: 0.5,
  
  // Timing
  AUTO_SAVE_INTERVAL: 30000, // 30 seconds
  IDLE_INCOME_INTERVAL: 1000, // 1 second
} as const;

// Zone Names
export const ZONES = {
  GARAGE: 'garage',
  COWORKING: 'coworking',
  OFFICE_A: 'office_a',
  HEADQUARTERS: 'headquarters',
} as const;

// Upgrade Types
export const UPGRADE_TYPES = {
  STACK_CAPACITY: 'stack_capacity',
  PLAYER_SPEED: 'player_speed',
  SERVER_SPEED: 'server_speed',
  AGENT_SPEED: 'agent_speed',
  VIBE_MULTIPLIER: 'vibe_multiplier',
} as const;
