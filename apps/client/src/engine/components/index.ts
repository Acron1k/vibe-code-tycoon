import { defineComponent, Types } from 'bitecs';

export const Position = defineComponent({
  x: Types.f32,
  y: Types.f32,
  z: Types.f32,
});

export const Velocity = defineComponent({
  x: Types.f32,
  y: Types.f32,
  z: Types.f32,
});

export const Rotation = defineComponent({
  y: Types.f32, // Only Y rotation for top-down movement
});

export const Player = defineComponent({
  speed: Types.f32,
  isMoving: Types.ui8,
});

export const Stack = defineComponent({
  count: Types.ui8,
  capacity: Types.ui8,
});

export const Stackable = defineComponent({
  type: Types.ui8, // 0 = RawPrompt, 1 = CleanCode
  isStacked: Types.ui8,
  stackIndex: Types.ui8,
});

export const Interactable = defineComponent({
  type: Types.ui8, // 0 = IdeaBoard, 1 = Server, 2 = ShipIt
  isActive: Types.ui8,
  cooldown: Types.f32,
  maxCooldown: Types.f32,
});

export const MeshRef = defineComponent({
  id: Types.ui32, // Reference to Three.js mesh
});

// AI Agent component
export const Agent = defineComponent({
  type: Types.ui8,      // 0 = Junior, 1 = Senior, 2 = Lead, 3 = Architect
  state: Types.ui8,     // FSM state: 0 = Idle, 1 = MovingToSource, 2 = Collecting, 3 = MovingToSink, 4 = Delivering
  speed: Types.f32,
  targetX: Types.f32,
  targetZ: Types.f32,
  waitTimer: Types.f32, // Timer for collection/delivery
});

// Agent FSM States
export const AgentState = {
  IDLE: 0,
  MOVING_TO_SOURCE: 1,
  COLLECTING: 2,
  MOVING_TO_SINK: 3,
  DELIVERING: 4,
} as const;

// Server (LLM Processor) component
export const Server = defineComponent({
  inputQueue: Types.ui8,     // Raw Prompts waiting to be processed
  outputQueue: Types.ui8,    // Clean Code ready to be picked up
  maxQueue: Types.ui8,       // Max queue size
  processingTime: Types.f32, // Time to process one item
  processTimer: Types.f32,   // Current processing progress
  isProcessing: Types.ui8,   // Is currently processing
  level: Types.ui8,          // Server upgrade level (affects speed/capacity)
});

// Interactable types
export const InteractableType = {
  IDEA_BOARD: 0,
  SERVER_INPUT: 1,
  SERVER_OUTPUT: 2,
  SHIP_IT: 3,
} as const;

// Resource types
export const ResourceType = {
  RAW_PROMPT: 0,
  CLEAN_CODE: 1,
} as const;
