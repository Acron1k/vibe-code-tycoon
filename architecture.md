# Vibe Agency Tycoon - Техническая Архитектура

**Версия:** 1.0  
**Дата:** 29 ноября 2025  
**Тип проекта:** Solo-разработка, Хакатон  
**Платформа:** WebGL Browser Game (Desktop + Mobile)

---

## 1. Обзор Архитектуры

```
┌─────────────────────────────────────────────────────────────────┐
│                         КЛИЕНТ (Browser)                        │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │   React UI  │  │  Three.js   │  │   Rapier Physics (WASM) │  │
│  │  (Overlays) │  │  (Renderer) │  │      (Web Worker)       │  │
│  └─────────────┘  └─────────────┘  └─────────────────────────┘  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │              Game Engine (ECS + State Management)           ││
│  │                   bitECS + Zustand                          ││
│  └─────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ REST API / WebSocket
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                         СЕРВЕР (VPS Ubuntu)                     │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │    Nginx    │  │  Hono.js    │  │      PostgreSQL         │  │
│  │   (Proxy)   │  │  (Backend)  │  │    (Game Data + Auth)   │  │
│  └─────────────┘  └─────────────┘  └─────────────────────────┘  │
│  ┌─────────────┐  ┌─────────────────────────────────────────┐   │
│  │    Redis    │  │              Docker Compose             │   │
│  │(Leaderboard)│  │         (Orchestration)                 │   │
│  └─────────────┘  └─────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 2. Технологический Стек

### 2.1 Frontend (Game Client)

| Категория | Технология | Версия | Обоснование |
|-----------|------------|--------|-------------|
| **Runtime** | Bun | 1.1+ | Быстрее Node.js в 4x, нативная поддержка TypeScript |
| **Build Tool** | Vite | 6.0 | Мгновенный HMR, оптимизированные production builds |
| **Language** | TypeScript | 5.6+ | Строгая типизация, лучший DX |
| **3D Engine** | Three.js | r170+ | Стандарт WebGL, огромная экосистема |
| **Physics** | @dimforge/rapier3d | 0.14+ | WASM, 3-5x быстрее JS-альтернатив |
| **ECS** | bitECS | 0.3+ | Высокая производительность, простой API |
| **State** | Zustand | 5.0+ | Минимальный boilerplate, отличная типизация |
| **UI Framework** | React | 19.0 | Компонентный подход для UI overlays |
| **Styling** | Tailwind CSS | 4.0 | Utility-first, быстрая разработка |
| **3D UI** | drei | 9.x | React компоненты для Three.js |

### 2.2 Backend (Game Server)

| Категория | Технология | Версия | Обоснование |
|-----------|------------|--------|-------------|
| **Runtime** | Bun | 1.1+ | Единый runtime для front и back |
| **Framework** | Hono | 4.x | Ультра-быстрый, Edge-ready, отличный DX |
| **ORM** | Drizzle | 0.35+ | Type-safe, SQL-like синтаксис, быстрый |
| **Database** | PostgreSQL | 16 | Надежность, JSON поддержка |
| **Cache** | Redis | 7.x | Лидерборды, сессии, rate limiting |
| **Auth** | better-auth | 1.x | Современная альтернатива NextAuth для любых фреймворков |
| **Validation** | Zod | 3.x | Runtime валидация с TypeScript типами |

### 2.3 Infrastructure (VPS Ubuntu)

| Категория | Технология | Обоснование |
|-----------|------------|-------------|
| **Containerization** | Docker + Compose | Изолированные окружения, простой деплой |
| **Reverse Proxy** | Nginx | SSL терминация, статика, load balancing |
| **SSL** | Let's Encrypt (Certbot) | Бесплатные сертификаты |
| **Process Manager** | Docker (restart: always) | Автоматический перезапуск |

---

## 3. Структура Проекта (Monorepo)

```
vibe-agency-tycoon/
├── package.json                 # Workspace root
├── bun.lockb                    # Bun lockfile
├── docker-compose.yml           # Локальная разработка
├── docker-compose.prod.yml      # Production
│
├── apps/
│   ├── client/                  # Frontend Game
│   │   ├── public/
│   │   │   └── assets/          # 3D модели, текстуры, аудио
│   │   ├── src/
│   │   │   ├── main.tsx         # Entry point
│   │   │   ├── App.tsx          # React root
│   │   │   │
│   │   │   ├── engine/          # Game Engine Core
│   │   │   │   ├── Engine.ts    # Main game loop
│   │   │   │   ├── World.ts     # ECS World setup
│   │   │   │   └── systems/     # ECS Systems
│   │   │   │       ├── MovementSystem.ts
│   │   │   │       ├── PhysicsSystem.ts
│   │   │   │       ├── StackingSystem.ts
│   │   │   │       ├── AIAgentSystem.ts
│   │   │   │       └── RenderSystem.ts
│   │   │   │
│   │   │   ├── components/      # ECS Components (bitECS)
│   │   │   │   ├── Transform.ts
│   │   │   │   ├── Velocity.ts
│   │   │   │   ├── Stackable.ts
│   │   │   │   ├── AIAgent.ts
│   │   │   │   └── Interactable.ts
│   │   │   │
│   │   │   ├── entities/        # Entity factories
│   │   │   │   ├── Player.ts
│   │   │   │   ├── ResourceCube.ts
│   │   │   │   ├── Server.ts
│   │   │   │   └── Agent.ts
│   │   │   │
│   │   │   ├── rendering/       # Three.js визуализация
│   │   │   │   ├── SceneManager.ts
│   │   │   │   ├── CameraController.ts
│   │   │   │   ├── shaders/
│   │   │   │   │   ├── GlitchShader.glsl
│   │   │   │   │   └── GlassmorphismShader.glsl
│   │   │   │   └── effects/
│   │   │   │       └── ParticleSystem.ts
│   │   │   │
│   │   │   ├── physics/         # Rapier integration
│   │   │   │   ├── PhysicsWorld.ts
│   │   │   │   ├── CollisionGroups.ts
│   │   │   │   └── worker/
│   │   │   │       └── physics.worker.ts
│   │   │   │
│   │   │   ├── input/           # Input handling
│   │   │   │   ├── InputManager.ts
│   │   │   │   ├── KeyboardInput.ts
│   │   │   │   └── TouchInput.ts  # Floating joystick
│   │   │   │
│   │   │   ├── store/           # Zustand stores
│   │   │   │   ├── gameStore.ts     # Game state ($VIBE, level, etc)
│   │   │   │   ├── uiStore.ts       # UI state (modals, menus)
│   │   │   │   └── authStore.ts     # Auth state
│   │   │   │
│   │   │   ├── ui/              # React UI Components
│   │   │   │   ├── components/
│   │   │   │   │   ├── HUD.tsx
│   │   │   │   │   ├── FloatingJoystick.tsx
│   │   │   │   │   ├── UpgradePanel.tsx
│   │   │   │   │   └── LeaderboardModal.tsx
│   │   │   │   ├── screens/
│   │   │   │   │   ├── AuthScreen.tsx
│   │   │   │   │   ├── MainMenuScreen.tsx
│   │   │   │   │   └── GameScreen.tsx
│   │   │   │   └── layouts/
│   │   │   │       └── GameLayout.tsx
│   │   │   │
│   │   │   ├── api/             # API client
│   │   │   │   ├── client.ts    # Fetch wrapper
│   │   │   │   ├── auth.ts
│   │   │   │   ├── progress.ts
│   │   │   │   └── leaderboard.ts
│   │   │   │
│   │   │   ├── utils/
│   │   │   │   ├── math.ts
│   │   │   │   ├── formatters.ts  # K, M, B, T number formatting
│   │   │   │   └── constants.ts
│   │   │   │
│   │   │   └── types/
│   │   │       └── index.ts
│   │   │
│   │   ├── index.html
│   │   ├── vite.config.ts
│   │   ├── tsconfig.json
│   │   ├── tailwind.config.ts
│   │   └── package.json
│   │
│   └── server/                  # Backend API
│       ├── src/
│       │   ├── index.ts         # Entry point
│       │   ├── app.ts           # Hono app setup
│       │   │
│       │   ├── routes/
│       │   │   ├── auth.ts      # /api/auth/*
│       │   │   ├── progress.ts  # /api/progress/*
│       │   │   ├── leaderboard.ts
│       │   │   └── analytics.ts
│       │   │
│       │   ├── db/
│       │   │   ├── schema.ts    # Drizzle schema
│       │   │   ├── index.ts     # DB connection
│       │   │   └── migrations/
│       │   │
│       │   ├── services/
│       │   │   ├── auth.service.ts
│       │   │   ├── progress.service.ts
│       │   │   ├── leaderboard.service.ts
│       │   │   └── analytics.service.ts
│       │   │
│       │   ├── middleware/
│       │   │   ├── auth.ts
│       │   │   ├── rateLimit.ts
│       │   │   └── cors.ts
│       │   │
│       │   └── utils/
│       │       └── redis.ts
│       │
│       ├── drizzle.config.ts
│       ├── tsconfig.json
│       ├── Dockerfile
│       └── package.json
│
├── packages/                    # Shared packages
│   └── shared/
│       ├── src/
│       │   ├── types.ts         # Shared TypeScript types
│       │   ├── constants.ts     # Game constants
│       │   └── validation.ts    # Zod schemas
│       ├── tsconfig.json
│       └── package.json
│
└── deploy/
    ├── nginx/
    │   └── nginx.conf
    ├── scripts/
    │   ├── deploy.sh
    │   └── backup.sh
    └── Dockerfile.client
```

---

## 4. Архитектура Game Engine

### 4.1 Game Loop (Fixed Timestep)

```typescript
// engine/Engine.ts
export class Engine {
  private lastTime = 0;
  private accumulator = 0;
  private readonly FIXED_TIMESTEP = 1000 / 60; // 60 FPS physics

  public start() {
    this.lastTime = performance.now();
    requestAnimationFrame(this.loop.bind(this));
  }

  private loop(currentTime: number) {
    const deltaTime = currentTime - this.lastTime;
    this.lastTime = currentTime;
    this.accumulator += deltaTime;

    // Fixed timestep для физики
    while (this.accumulator >= this.FIXED_TIMESTEP) {
      this.fixedUpdate(this.FIXED_TIMESTEP);
      this.accumulator -= this.FIXED_TIMESTEP;
    }

    // Variable timestep для рендеринга
    const alpha = this.accumulator / this.FIXED_TIMESTEP;
    this.render(alpha);

    requestAnimationFrame(this.loop.bind(this));
  }

  private fixedUpdate(dt: number) {
    // ECS Systems update
    inputSystem(world);
    movementSystem(world, dt);
    physicsSystem(world, dt);
    stackingSystem(world);
    aiAgentSystem(world, dt);
    economySystem(world);
  }

  private render(alpha: number) {
    renderSystem(world, alpha); // Интерполяция позиций
  }
}
```

### 4.2 ECS Architecture (bitECS)

```typescript
// components/index.ts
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

export const Stack = defineComponent({
  items: [Types.ui32, 50], // Max 50 items
  count: Types.ui8,
  capacity: Types.ui8,
});

export const AIAgent = defineComponent({
  state: Types.ui8, // 0=Idle, 1=MoveToSource, 2=Collect, 3=MoveToSink, 4=Drop
  targetEntity: Types.ui32,
  speed: Types.f32,
});

export const Interactable = defineComponent({
  type: Types.ui8, // 0=IdeaBoard, 1=Server, 2=ShipIt, 3=Upgrade
  isActive: Types.ui8,
  cooldown: Types.f32,
});
```

### 4.3 Physics Integration (Rapier + Web Worker)

```typescript
// physics/PhysicsWorld.ts
import RAPIER from '@dimforge/rapier3d-compat';

export class PhysicsWorld {
  private world!: RAPIER.World;
  private bodies: Map<number, RAPIER.RigidBody> = new Map();

  async init() {
    await RAPIER.init();
    this.world = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
  }

  createDynamicBody(eid: number, position: Vector3, shape: 'box' | 'sphere') {
    const bodyDesc = RAPIER.RigidBodyDesc.dynamic()
      .setTranslation(position.x, position.y, position.z);
    
    const body = this.world.createRigidBody(bodyDesc);
    
    const colliderDesc = shape === 'box' 
      ? RAPIER.ColliderDesc.cuboid(0.5, 0.5, 0.5)
      : RAPIER.ColliderDesc.ball(0.5);
    
    this.world.createCollider(colliderDesc, body);
    this.bodies.set(eid, body);
    
    return body;
  }

  step(dt: number) {
    this.world.step();
  }

  syncToECS(world: World) {
    for (const [eid, body] of this.bodies) {
      const pos = body.translation();
      Position.x[eid] = pos.x;
      Position.y[eid] = pos.y;
      Position.z[eid] = pos.z;
    }
  }
}
```

---

## 5. Input System (Desktop + Mobile)

### 5.1 Unified Input Manager

```typescript
// input/InputManager.ts
export class InputManager {
  private keyboard: KeyboardInput;
  private touch: TouchInput;
  
  public direction = { x: 0, y: 0 }; // Normalized -1 to 1

  constructor(canvas: HTMLCanvasElement) {
    this.keyboard = new KeyboardInput();
    this.touch = new TouchInput(canvas);
  }

  update() {
    // Приоритет: touch > keyboard
    if (this.touch.isActive) {
      this.direction = this.touch.direction;
    } else {
      this.direction = this.keyboard.direction;
    }
  }
}

// input/KeyboardInput.ts
export class KeyboardInput {
  private keys = new Set<string>();
  public direction = { x: 0, y: 0 };

  constructor() {
    window.addEventListener('keydown', (e) => this.keys.add(e.code));
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
  }

  update() {
    this.direction.x = 0;
    this.direction.y = 0;

    if (this.keys.has('ArrowLeft') || this.keys.has('KeyA')) this.direction.x -= 1;
    if (this.keys.has('ArrowRight') || this.keys.has('KeyD')) this.direction.x += 1;
    if (this.keys.has('ArrowUp') || this.keys.has('KeyW')) this.direction.y += 1;
    if (this.keys.has('ArrowDown') || this.keys.has('KeyS')) this.direction.y -= 1;

    // Normalize diagonal movement
    const length = Math.hypot(this.direction.x, this.direction.y);
    if (length > 1) {
      this.direction.x /= length;
      this.direction.y /= length;
    }
  }
}

// input/TouchInput.ts - Floating Joystick
export class TouchInput {
  public isActive = false;
  public direction = { x: 0, y: 0 };
  
  private origin = { x: 0, y: 0 };
  private readonly DEAD_ZONE = 10;
  private readonly MAX_DISTANCE = 50;

  constructor(canvas: HTMLCanvasElement) {
    canvas.addEventListener('touchstart', this.onTouchStart.bind(this));
    canvas.addEventListener('touchmove', this.onTouchMove.bind(this));
    canvas.addEventListener('touchend', this.onTouchEnd.bind(this));
  }

  private onTouchStart(e: TouchEvent) {
    const touch = e.touches[0];
    this.origin = { x: touch.clientX, y: touch.clientY };
    this.isActive = true;
  }

  private onTouchMove(e: TouchEvent) {
    if (!this.isActive) return;
    e.preventDefault();

    const touch = e.touches[0];
    const dx = touch.clientX - this.origin.x;
    const dy = touch.clientY - this.origin.y;
    const distance = Math.hypot(dx, dy);

    if (distance < this.DEAD_ZONE) {
      this.direction = { x: 0, y: 0 };
      return;
    }

    const clampedDistance = Math.min(distance, this.MAX_DISTANCE);
    const normalizedDistance = clampedDistance / this.MAX_DISTANCE;

    this.direction.x = (dx / distance) * normalizedDistance;
    this.direction.y = -(dy / distance) * normalizedDistance; // Инверсия Y
  }

  private onTouchEnd() {
    this.isActive = false;
    this.direction = { x: 0, y: 0 };
  }
}
```

---

## 6. Backend API Design

### 6.1 Database Schema (Drizzle)

```typescript
// db/schema.ts
import { pgTable, uuid, varchar, integer, timestamp, jsonb, real } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: varchar('email', { length: 255 }).unique().notNull(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  username: varchar('username', { length: 50 }).unique().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const gameProgress = pgTable('game_progress', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  
  // Валюты
  vibeCoins: integer('vibe_coins').default(0).notNull(),
  gpuCredits: integer('gpu_credits').default(0).notNull(),
  legacyCode: integer('legacy_code').default(0).notNull(),
  
  // Прогресс
  currentLevel: integer('current_level').default(1).notNull(),
  totalCodeShipped: integer('total_code_shipped').default(0).notNull(),
  prestigeCount: integer('prestige_count').default(0).notNull(),
  
  // Апгрейды (JSON для гибкости)
  upgrades: jsonb('upgrades').$type<Record<string, number>>().default({}).notNull(),
  
  // AI Агенты
  agents: jsonb('agents').$type<AgentData[]>().default([]).notNull(),
  
  // Офис
  unlockedZones: jsonb('unlocked_zones').$type<string[]>().default(['garage']).notNull(),
  
  // Время
  lastSaveAt: timestamp('last_save_at').defaultNow().notNull(),
  totalPlayTime: integer('total_play_time').default(0).notNull(), // секунды
});

export const leaderboard = pgTable('leaderboard', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  username: varchar('username', { length: 50 }).notNull(),
  
  // Метрики для рейтинга
  totalVibeEarned: integer('total_vibe_earned').default(0).notNull(),
  highestLevel: integer('highest_level').default(1).notNull(),
  fastestPrestige: integer('fastest_prestige').default(0), // секунды
  
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const analyticsEvents = pgTable('analytics_events', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id),
  sessionId: varchar('session_id', { length: 36 }).notNull(),
  
  eventType: varchar('event_type', { length: 50 }).notNull(),
  eventData: jsonb('event_data').$type<Record<string, unknown>>().default({}).notNull(),
  
  timestamp: timestamp('timestamp').defaultNow().notNull(),
});
```

### 6.2 API Routes (Hono)

```typescript
// routes/progress.ts
import { Hono } from 'hono';
import { authMiddleware } from '../middleware/auth';

const progress = new Hono();

// Загрузить прогресс
progress.get('/', authMiddleware, async (c) => {
  const userId = c.get('userId');
  const data = await progressService.getProgress(userId);
  return c.json(data);
});

// Сохранить прогресс (автосохранение каждые 30 сек)
progress.post('/', authMiddleware, async (c) => {
  const userId = c.get('userId');
  const body = await c.req.json();
  
  // Валидация через Zod
  const validated = progressSchema.parse(body);
  
  await progressService.saveProgress(userId, validated);
  return c.json({ success: true });
});

// Престиж (Exit Strategy)
progress.post('/prestige', authMiddleware, async (c) => {
  const userId = c.get('userId');
  const result = await progressService.prestige(userId);
  return c.json(result);
});

export default progress;
```

### 6.3 Leaderboard (Redis Sorted Sets)

```typescript
// services/leaderboard.service.ts
import { redis } from '../utils/redis';

const LEADERBOARD_KEY = 'leaderboard:total_vibe';

export const leaderboardService = {
  async updateScore(userId: string, username: string, score: number) {
    // Redis ZADD для O(log N) обновления
    await redis.zadd(LEADERBOARD_KEY, score, `${userId}:${username}`);
  },

  async getTopPlayers(limit = 100) {
    // ZREVRANGE для топ игроков (по убыванию)
    const results = await redis.zrevrange(LEADERBOARD_KEY, 0, limit - 1, 'WITHSCORES');
    
    return results.reduce((acc, item, i) => {
      if (i % 2 === 0) {
        const [userId, username] = item.split(':');
        acc.push({ rank: i / 2 + 1, userId, username, score: 0 });
      } else {
        acc[acc.length - 1].score = parseInt(item);
      }
      return acc;
    }, [] as LeaderboardEntry[]);
  },

  async getPlayerRank(userId: string) {
    // ZREVRANK для позиции конкретного игрока
    const rank = await redis.zrevrank(LEADERBOARD_KEY, userId);
    return rank !== null ? rank + 1 : null;
  },
};
```

---

## 7. UI Architecture (React + Three.js)

### 7.1 Game Layout

```tsx
// ui/layouts/GameLayout.tsx
import { Canvas } from '@react-three/fiber';
import { Suspense } from 'react';
import { HUD } from '../components/HUD';
import { FloatingJoystick } from '../components/FloatingJoystick';
import { GameScene } from '../../rendering/GameScene';
import { useUIStore } from '../../store/uiStore';
import { SettingsModal } from '../components/SettingsModal';
import { LeaderboardModal } from '../components/LeaderboardModal';

export function GameLayout() {
  const { activeModal } = useUIStore();

  return (
    <div className="relative w-screen h-screen bg-slate-900">
      {/* Three.js Canvas */}
      <Canvas
        className="absolute inset-0"
        camera={{ position: [10, 10, 10], fov: 50 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <Suspense fallback={null}>
          <GameScene />
        </Suspense>
      </Canvas>

      {/* React UI Overlays */}
      <HUD />
      
      {/* Mobile Controls */}
      <FloatingJoystick />

      {/* Modals */}
      {activeModal === 'settings' && <SettingsModal />}
      {activeModal === 'leaderboard' && <LeaderboardModal />}
    </div>
  );
}
```

### 7.2 HUD Component

```tsx
// ui/components/HUD.tsx
import { useGameStore } from '../../store/gameStore';
import { formatNumber } from '../../utils/formatters';

export function HUD() {
  const { vibeCoins, gpuCredits, currentLevel } = useGameStore();

  return (
    <div className="absolute top-4 left-4 right-4 flex justify-between pointer-events-none">
      {/* Currencies */}
      <div className="flex flex-col gap-2">
        <div className="bg-slate-800/80 backdrop-blur-sm rounded-lg px-4 py-2 flex items-center gap-2">
          <span className="text-cyan-400 text-xl">$</span>
          <span className="text-white font-mono text-lg">
            {formatNumber(vibeCoins)}
          </span>
          <span className="text-slate-400 text-sm">VIBE</span>
        </div>
        
        <div className="bg-slate-800/80 backdrop-blur-sm rounded-lg px-4 py-2 flex items-center gap-2">
          <span className="text-purple-400 text-xl">⬡</span>
          <span className="text-white font-mono text-lg">
            {formatNumber(gpuCredits)}
          </span>
          <span className="text-slate-400 text-sm">GPU</span>
        </div>
      </div>

      {/* Level */}
      <div className="bg-slate-800/80 backdrop-blur-sm rounded-lg px-4 py-2">
        <span className="text-slate-400 text-sm">Level</span>
        <span className="text-white font-bold text-2xl ml-2">{currentLevel}</span>
      </div>

      {/* Menu Button */}
      <button 
        className="pointer-events-auto bg-slate-800/80 backdrop-blur-sm rounded-lg p-3 hover:bg-slate-700/80 transition"
        onClick={() => useUIStore.getState().openModal('settings')}
      >
        <MenuIcon className="w-6 h-6 text-white" />
      </button>
    </div>
  );
}
```

### 7.3 Number Formatting (K, M, B, T, aa, ab...)

```typescript
// utils/formatters.ts
const SUFFIXES = ['', 'K', 'M', 'B', 'T', 'aa', 'ab', 'ac', 'ad', 'ae', 'af'];

export function formatNumber(value: number): string {
  if (value < 1000) return Math.floor(value).toString();

  const tier = Math.floor(Math.log10(value) / 3);
  const suffix = SUFFIXES[tier] || `e${tier * 3}`;
  const scaled = value / Math.pow(1000, tier);

  return scaled.toFixed(scaled < 10 ? 2 : scaled < 100 ? 1 : 0) + suffix;
}
```

---

## 8. Deployment (Docker + VPS)

### 8.1 Docker Compose Production

```yaml
# docker-compose.prod.yml
version: '3.8'

services:
  client:
    build:
      context: .
      dockerfile: deploy/Dockerfile.client
    restart: always
    networks:
      - web

  server:
    build:
      context: ./apps/server
      dockerfile: Dockerfile
    restart: always
    environment:
      - DATABASE_URL=postgres://vibe:${DB_PASSWORD}@db:5432/vibeagency
      - REDIS_URL=redis://redis:6379
      - JWT_SECRET=${JWT_SECRET}
      - NODE_ENV=production
    depends_on:
      - db
      - redis
    networks:
      - web
      - internal

  db:
    image: postgres:16-alpine
    restart: always
    environment:
      - POSTGRES_USER=vibe
      - POSTGRES_PASSWORD=${DB_PASSWORD}
      - POSTGRES_DB=vibeagency
    volumes:
      - postgres_data:/var/lib/postgresql/data
    networks:
      - internal

  redis:
    image: redis:7-alpine
    restart: always
    volumes:
      - redis_data:/data
    networks:
      - internal

  nginx:
    image: nginx:alpine
    restart: always
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./deploy/nginx/nginx.conf:/etc/nginx/nginx.conf:ro
      - /etc/letsencrypt:/etc/letsencrypt:ro
    depends_on:
      - client
      - server
    networks:
      - web

volumes:
  postgres_data:
  redis_data:

networks:
  web:
  internal:
```

### 8.2 Nginx Configuration

```nginx
# deploy/nginx/nginx.conf
events {
    worker_connections 1024;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;

    # Gzip
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/wasm;
    gzip_min_length 1000;

    # WASM MIME type
    types {
        application/wasm wasm;
    }

    upstream api {
        server server:3000;
    }

    server {
        listen 80;
        server_name yourdomain.com;
        return 301 https://$server_name$request_uri;
    }

    server {
        listen 443 ssl http2;
        server_name yourdomain.com;

        ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
        ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

        # Static files (game client)
        location / {
            root /usr/share/nginx/html;
            try_files $uri $uri/ /index.html;
            
            # Cache static assets
            location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|wasm|glb|gltf)$ {
                expires 1y;
                add_header Cache-Control "public, immutable";
            }
        }

        # API proxy
        location /api/ {
            proxy_pass http://api/;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_cache_bypass $http_upgrade;
        }
    }
}
```

---

## 9. Оптимизация Производительности

### 9.1 Three.js Оптимизации

```typescript
// rendering/optimizations.ts

// 1. InstancedMesh для ресурсных кубов (1 draw call на все)
const cubeGeometry = new THREE.BoxGeometry(1, 1, 1);
const cubeMaterial = new THREE.MeshStandardMaterial({ color: 0x00ff00 });
const instancedCubes = new THREE.InstancedMesh(cubeGeometry, cubeMaterial, MAX_CUBES);

// 2. Object Pooling для частых spawn/despawn
class ObjectPool<T> {
  private available: T[] = [];
  private factory: () => T;

  constructor(factory: () => T, initialSize = 100) {
    this.factory = factory;
    for (let i = 0; i < initialSize; i++) {
      this.available.push(factory());
    }
  }

  acquire(): T {
    return this.available.pop() ?? this.factory();
  }

  release(obj: T) {
    this.available.push(obj);
  }
}

// 3. LOD (Level of Detail) для дальних объектов
const lod = new THREE.LOD();
lod.addLevel(highDetailMesh, 0);
lod.addLevel(mediumDetailMesh, 50);
lod.addLevel(lowDetailMesh, 100);

// 4. Frustum Culling (включен по умолчанию)
mesh.frustumCulled = true;
```

### 9.2 Адаптивное Качество

```typescript
// utils/qualitySettings.ts
export function detectDeviceCapability(): 'low' | 'medium' | 'high' {
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return 'low';

  const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
  const renderer = debugInfo 
    ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) 
    : '';

  // Простая эвристика
  const isMobile = /Android|iPhone|iPad/i.test(navigator.userAgent);
  const isLowEndGPU = /Mali|Adreno [0-4]/i.test(renderer);

  if (isMobile && isLowEndGPU) return 'low';
  if (isMobile) return 'medium';
  return 'high';
}

export const QUALITY_PRESETS = {
  low: {
    shadowMapSize: 512,
    maxParticles: 100,
    enableWobble: false,
    enablePostProcessing: false,
    physicsSubsteps: 1,
  },
  medium: {
    shadowMapSize: 1024,
    maxParticles: 500,
    enableWobble: true,
    enablePostProcessing: false,
    physicsSubsteps: 2,
  },
  high: {
    shadowMapSize: 2048,
    maxParticles: 2000,
    enableWobble: true,
    enablePostProcessing: true,
    physicsSubsteps: 4,
  },
};
```

---

## 10. Порядок Разработки (Solo Dev Roadmap)

### Фаза 1: Прототип Core Loop (Неделя 1)
- [ ] Setup: Vite + TypeScript + Three.js + React
- [ ] Базовая сцена с изометрической камерой
- [ ] Персонаж + движение (клавиатура)
- [ ] Один Source (Idea Board) + один Sink (Ship It)
- [ ] Простой стакинг (без wobble)

### Фаза 2: Физика и Feel (Неделя 2)
- [ ] Интеграция Rapier.js
- [ ] Wobble эффект для стека
- [ ] Touch controls (floating joystick)
- [ ] Collision detection для pickup/drop

### Фаза 3: Backend MVP (Неделя 3)
- [ ] Hono API + PostgreSQL + Redis
- [ ] Регистрация/авторизация
- [ ] Сохранение/загрузка прогресса
- [ ] Базовый лидерборд

### Фаза 4: Экономика и AI (Неделя 4)
- [ ] Система валют ($VIBE, GPU Credits)
- [ ] Апгрейды и их влияние
- [ ] Первый AI агент
- [ ] Механика глитчей и очистки

### Фаза 5: Polish и Deploy (Неделя 5+)
- [ ] UI polish (glassmorphism, анимации)
- [ ] Звуки и музыка
- [ ] Docker deployment
- [ ] Тестирование на разных устройствах

---

## 11. Ключевые Зависимости (package.json)

```json
{
  "name": "vibe-agency-tycoon",
  "private": true,
  "workspaces": ["apps/*", "packages/*"],
  "scripts": {
    "dev": "bun run --filter ./apps/* dev",
    "build": "bun run --filter ./apps/* build",
    "db:push": "bun run --filter ./apps/server db:push",
    "db:migrate": "bun run --filter ./apps/server db:migrate"
  }
}
```

### Client Dependencies
```json
{
  "dependencies": {
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "three": "^0.170.0",
    "@react-three/fiber": "^8.17.0",
    "@react-three/drei": "^9.115.0",
    "@dimforge/rapier3d-compat": "^0.14.0",
    "bitecs": "^0.3.40",
    "zustand": "^5.0.0"
  },
  "devDependencies": {
    "vite": "^6.0.0",
    "typescript": "^5.6.0",
    "tailwindcss": "^4.0.0",
    "@types/three": "^0.170.0"
  }
}
```

### Server Dependencies
```json
{
  "dependencies": {
    "hono": "^4.6.0",
    "drizzle-orm": "^0.35.0",
    "postgres": "^3.4.0",
    "ioredis": "^5.4.0",
    "better-auth": "^1.0.0",
    "zod": "^3.23.0"
  },
  "devDependencies": {
    "drizzle-kit": "^0.28.0",
    "typescript": "^5.6.0"
  }
}
```

---

## Заключение

Данная архитектура оптимизирована для:
- **Solo-разработки**: Минимум boilerplate, максимум продуктивности
- **Хакатона**: Быстрый MVP с возможностью итераций
- **Производительности**: 60 FPS на мобильных устройствах
- **Масштабируемости**: Готова к росту после хакатона

Стек выбран с учетом трендов 2025 года и максимальной совместимости между компонентами (Bun везде, TypeScript везде, единый стиль).
