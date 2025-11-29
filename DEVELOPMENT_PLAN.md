# Vibe Agency Tycoon - План Разработки

**Статус:** 🚧 В разработке  
**Начало:** 29 ноября 2025  
**Последнее обновление:** 29 ноября 2025

---

## Прогресс

```
Общий прогресс: [░░░░░░░░░░░░░░░░░░░░] 0%

Фаза 0 - Подготовка:      [░░░░░░░░░░] 0%
Фаза 1 - Core Loop:       [░░░░░░░░░░] 0%
Фаза 2 - Физика и Feel:   [░░░░░░░░░░] 0%
Фаза 3 - Backend:         [░░░░░░░░░░] 0%
Фаза 4 - Экономика и AI:  [░░░░░░░░░░] 0%
Фаза 5 - Polish и Deploy: [░░░░░░░░░░] 0%
```

---

## Фаза 0: Инициализация Проекта

### 0.1 Структура и Инструменты
- [ ] Инициализировать Git репозиторий
- [ ] Создать базовую структуру monorepo
- [ ] Настроить Bun workspace
- [ ] Создать apps/client (Vite + React + TypeScript)
- [ ] Создать apps/server (Hono + TypeScript)
- [ ] Создать packages/shared (общие типы)
- [ ] Настроить TypeScript конфиги
- [ ] Настроить ESLint + Prettier
- [ ] Создать .gitignore
- [ ] Первый коммит: "Initial project setup"

### 0.2 Docker окружение
- [ ] Создать docker-compose.yml для dev
- [ ] Настроить PostgreSQL контейнер
- [ ] Настроить Redis контейнер
- [ ] Проверить подключение к БД
- [ ] Коммит: "Add Docker development environment"

### 0.3 Базовые зависимости Client
- [ ] Установить Three.js
- [ ] Установить @react-three/fiber
- [ ] Установить @react-three/drei
- [ ] Установить Rapier.js (@dimforge/rapier3d-compat)
- [ ] Установить bitECS
- [ ] Установить Zustand
- [ ] Установить Tailwind CSS
- [ ] Проверить что dev server запускается
- [ ] Коммит: "Add client dependencies"

### 0.4 Базовые зависимости Server
- [ ] Установить Hono
- [ ] Установить Drizzle ORM + drizzle-kit
- [ ] Установить postgres (драйвер)
- [ ] Установить ioredis
- [ ] Установить Zod
- [ ] Установить better-auth
- [ ] Проверить что server запускается
- [ ] Коммит: "Add server dependencies"

---

## Фаза 1: Core Game Loop (Прототип)

### 1.1 Базовая 3D сцена
- [ ] Создать GameCanvas компонент (React Three Fiber)
- [ ] Настроить изометрическую камеру (OrthographicCamera, 45°)
- [ ] Добавить базовое освещение (AmbientLight + DirectionalLight)
- [ ] Создать плоскость пола (PlaneGeometry)
- [ ] Добавить сетку для ориентации (GridHelper)
- [ ] Настроить camera controls (следование за игроком)
- [ ] Коммит: "Add basic 3D scene with isometric camera"

### 1.2 Персонаж игрока
- [ ] Создать Player entity (bitECS)
- [ ] Добавить компоненты: Position, Velocity, Player
- [ ] Создать визуальную модель игрока (простой куб/капсула)
- [ ] Реализовать MovementSystem
- [ ] Настроить скорость и ускорение
- [ ] Коммит: "Add player entity with movement system"

### 1.3 Управление (Desktop)
- [ ] Создать InputManager класс
- [ ] Реализовать KeyboardInput (WASD + стрелки)
- [ ] Связать input с MovementSystem
- [ ] Нормализовать диагональное движение
- [ ] Коммит: "Add keyboard input controls"

### 1.4 Игровые объекты - Source
- [ ] Создать IdeaBoard entity
- [ ] Добавить компонент Interactable
- [ ] Создать визуальную модель (стол/доска)
- [ ] Реализовать зону взаимодействия (trigger)
- [ ] При входе в зону - генерировать ресурсы
- [ ] Коммит: "Add IdeaBoard (resource source)"

### 1.5 Ресурсы (Raw Prompts)
- [ ] Создать ResourceCube entity
- [ ] Добавить компоненты: Position, Stackable, ResourceType
- [ ] Создать визуальную модель (серый куб)
- [ ] Реализовать spawn логику
- [ ] Object pooling для ресурсов
- [ ] Коммит: "Add resource cubes"

### 1.6 Система стакинга (базовая)
- [ ] Добавить Stack компонент к Player
- [ ] Реализовать StackingSystem
- [ ] Pickup: ресурс присоединяется к стеку
- [ ] Визуальное отображение стека на спине
- [ ] Ограничение емкости стека
- [ ] Коммит: "Add basic stacking system"

### 1.7 Игровые объекты - Sink
- [ ] Создать ShipIt entity (зона деплоя)
- [ ] Добавить trigger зону
- [ ] При входе - забирать ресурсы из стека
- [ ] Конвертировать в валюту ($VIBE)
- [ ] Коммит: "Add ShipIt zone (resource sink)"

### 1.8 Базовый Game Loop
- [ ] Создать Engine класс с fixed timestep
- [ ] Интегрировать все системы
- [ ] Реализовать полный цикл: Source → Stack → Sink → $
- [ ] Добавить простой HUD с валютой
- [ ] Коммит: "Complete basic game loop"

---

## Фаза 2: Физика и Game Feel

### 2.1 Интеграция Rapier.js
- [ ] Инициализировать Rapier World
- [ ] Создать PhysicsWorld wrapper класс
- [ ] Добавить статические коллайдеры для пола и стен
- [ ] Синхронизация Rapier → ECS позиций
- [ ] Коммит: "Integrate Rapier physics engine"

### 2.2 Физика персонажа
- [ ] Создать kinematic rigid body для игрока
- [ ] Collision detection с окружением
- [ ] Корректное скольжение вдоль стен
- [ ] Коммит: "Add player physics collider"

### 2.3 Wobble эффект стека
- [ ] Реализовать Spring Dynamics / Verlet
- [ ] Каждый куб следует за предыдущим с задержкой
- [ ] Настроить жесткость и затухание
- [ ] Эффект "хлыста" при резких поворотах
- [ ] Коммит: "Add wobble effect to stack"

### 2.4 Мобильное управление
- [ ] Создать TouchInput класс
- [ ] Реализовать Floating Joystick
- [ ] Dead zone для предотвращения случайных движений
- [ ] Визуальное отображение джойстика
- [ ] Коммит: "Add touch controls (floating joystick)"

### 2.5 Адаптивный UI
- [ ] Определение типа устройства
- [ ] Показывать джойстик только на touch устройствах
- [ ] Адаптивный размер HUD элементов
- [ ] Тестирование на разных разрешениях
- [ ] Коммит: "Add responsive input detection"

### 2.6 Улучшение камеры
- [ ] Smooth follow с Lerp
- [ ] Небольшой offset в направлении движения
- [ ] Camera bounds (не выходить за пределы уровня)
- [ ] Коммит: "Improve camera follow behavior"

### 2.7 Визуальные эффекты (базовые)
- [ ] Particle система для pickup
- [ ] Particle система для drop/deliver
- [ ] Trail эффект при движении
- [ ] Коммит: "Add basic particle effects"

---

## Фаза 3: Backend и Авторизация

### 3.1 Database Schema
- [ ] Создать Drizzle schema (users, game_progress, leaderboard, analytics)
- [ ] Настроить drizzle.config.ts
- [ ] Запустить первую миграцию
- [ ] Проверить таблицы в PostgreSQL
- [ ] Коммит: "Add database schema"

### 3.2 Авторизация
- [ ] Настроить better-auth
- [ ] Реализовать регистрацию (email + password)
- [ ] Реализовать авторизацию (login)
- [ ] JWT токены
- [ ] Middleware для защищенных роутов
- [ ] Коммит: "Add authentication system"

### 3.3 API Routes - Auth
- [ ] POST /api/auth/register
- [ ] POST /api/auth/login
- [ ] POST /api/auth/logout
- [ ] GET /api/auth/me
- [ ] Валидация через Zod
- [ ] Коммит: "Add auth API routes"

### 3.4 API Routes - Progress
- [ ] GET /api/progress - загрузить прогресс
- [ ] POST /api/progress - сохранить прогресс
- [ ] POST /api/progress/prestige - престиж
- [ ] Rate limiting
- [ ] Коммит: "Add progress API routes"

### 3.5 API Routes - Leaderboard
- [ ] GET /api/leaderboard - топ игроков
- [ ] GET /api/leaderboard/me - позиция текущего игрока
- [ ] Redis Sorted Set интеграция
- [ ] Коммит: "Add leaderboard API routes"

### 3.6 API Routes - Analytics
- [ ] POST /api/analytics/event
- [ ] Batch события
- [ ] Асинхронная запись в БД
- [ ] Коммит: "Add analytics API routes"

### 3.7 Frontend - Auth Flow
- [ ] Создать AuthScreen компонент
- [ ] Форма регистрации
- [ ] Форма логина
- [ ] Zustand store для auth state
- [ ] Redirect после успешной авторизации
- [ ] Коммит: "Add auth UI"

### 3.8 Frontend - API Client
- [ ] Создать fetch wrapper с auth headers
- [ ] Обработка ошибок
- [ ] Auto-refresh токенов
- [ ] API методы для progress/leaderboard
- [ ] Коммит: "Add API client"

### 3.9 Автосохранение
- [ ] Сохранение каждые 30 секунд
- [ ] Сохранение при важных событиях
- [ ] Сохранение перед закрытием вкладки
- [ ] Индикатор сохранения в UI
- [ ] Коммит: "Add auto-save functionality"

### 3.10 Загрузка прогресса
- [ ] Загрузка при старте игры
- [ ] Восстановление состояния игры
- [ ] Обработка новых игроков
- [ ] Коммит: "Add progress loading"

---

## Фаза 4: Экономика и Геймплей

### 4.1 Система валют
- [ ] Zustand store для валют ($VIBE, GPU Credits, Legacy)
- [ ] Форматирование чисел (K, M, B, T, aa...)
- [ ] UI отображение валют в HUD
- [ ] Звуковые/визуальные эффекты при получении
- [ ] Коммит: "Add currency system"

### 4.2 Серверы (LLM Processing)
- [ ] Создать Server entity
- [ ] Input zone (принимает Raw Prompts)
- [ ] Processing time (конвертация)
- [ ] Output zone (Clean Code)
- [ ] Визуальная индикация статуса
- [ ] Коммит: "Add server processing stations"

### 4.3 Механика глитчей
- [ ] Glitch entity (искаженные полигоны)
- [ ] Генерация глитчей при перегреве сервера
- [ ] Блокировка сервера при накоплении
- [ ] Визуальный Glitch Shader
- [ ] Коммит: "Add glitch mechanic"

### 4.4 Механика очистки (Vibe Wand)
- [ ] Активация инструмента очистки
- [ ] Ray casting для определения цели
- [ ] Прогресс очистки
- [ ] Визуальный эффект "разглаживания"
- [ ] Конвертация глитча в ресурс
- [ ] Коммит: "Add cleaning mechanic (Vibe Wand)"

### 4.5 Система апгрейдов
- [ ] Upgrades store в Zustand
- [ ] Формула стоимости (экспоненциальный рост)
- [ ] Типы апгрейдов: скорость, емкость стека, скорость сервера
- [ ] UI панель апгрейдов
- [ ] Коммит: "Add upgrade system"

### 4.6 Diegetic UI (3D интерфейс)
- [ ] 3D price tags над объектами
- [ ] Прогресс-бары в мире
- [ ] Напольные панели для покупок
- [ ] Коммит: "Add diegetic UI elements"

### 4.7 AI Агенты (базовые)
- [ ] AIAgent entity
- [ ] FSM: Idle → MoveToSource → Collect → MoveToSink → Drop
- [ ] Навигация к целям
- [ ] Визуальная модель агента
- [ ] Коммит: "Add basic AI agents"

### 4.8 Найм агентов
- [ ] UI для найма
- [ ] Стоимость агентов
- [ ] Лимит агентов
- [ ] Список нанятых агентов
- [ ] Коммит: "Add agent hiring system"

### 4.9 Система зон офиса
- [ ] Zone entity
- [ ] Разблокировка за валюту
- [ ] Визуальное разграничение зон
- [ ] Прогрессия: Гараж → Коворкинг → Офис
- [ ] Коммит: "Add office zone system"

### 4.10 Престиж (Exit Strategy)
- [ ] Механика "продажи компании"
- [ ] Расчет Legacy Code
- [ ] Сброс прогресса
- [ ] Глобальный множитель дохода
- [ ] Confirmation modal
- [ ] Коммит: "Add prestige mechanic"

---

## Фаза 5: Polish и Deployment

### 5.1 Визуальный стиль
- [ ] Dark theme по умолчанию
- [ ] Цветовая палитра (Cyber Blue, Electric Purple)
- [ ] Glassmorphism для UI панелей
- [ ] Неоновые акценты
- [ ] Коммит: "Apply visual style (Warm Minimalism)"

### 5.2 UI Polish
- [ ] Анимации появления/исчезновения
- [ ] Hover эффекты
- [ ] Loading states
- [ ] Error states
- [ ] Коммит: "Polish UI animations"

### 5.3 Модальные окна
- [ ] Settings modal (звук, графика)
- [ ] Leaderboard modal
- [ ] Pause modal
- [ ] Confirmation modals
- [ ] Коммит: "Add modal windows"

### 5.4 Звуки и музыка
- [ ] Ambient музыка (loop)
- [ ] SFX: pickup, drop, purchase, levelup
- [ ] Настройки громкости
- [ ] Коммит: "Add audio system"

### 5.5 Адаптивное качество
- [ ] Определение возможностей устройства
- [ ] Low/Medium/High presets
- [ ] Отключение wobble на слабых устройствах
- [ ] Упрощение шейдеров
- [ ] Коммит: "Add adaptive quality settings"

### 5.6 Оптимизация производительности
- [ ] InstancedMesh для ресурсов
- [ ] Object pooling везде
- [ ] Texture compression (KTX2)
- [ ] Model compression (Draco)
- [ ] Bundle size < 15MB
- [ ] Коммит: "Performance optimizations"

### 5.7 Тестирование
- [ ] Desktop Chrome
- [ ] Desktop Firefox
- [ ] Desktop Safari
- [ ] Mobile Chrome (Android)
- [ ] Mobile Safari (iOS)
- [ ] Разные разрешения экрана
- [ ] Коммит: "Cross-browser testing fixes"

### 5.8 Docker Production
- [ ] Dockerfile для client (nginx + static)
- [ ] Dockerfile для server
- [ ] docker-compose.prod.yml
- [ ] Environment variables
- [ ] Коммит: "Add production Docker setup"

### 5.9 Nginx конфигурация
- [ ] SSL терминация (Let's Encrypt)
- [ ] Gzip compression
- [ ] WASM MIME types
- [ ] Static file caching
- [ ] API proxy
- [ ] Коммит: "Add Nginx configuration"

### 5.10 Deployment
- [ ] Настроить VPS (Ubuntu)
- [ ] Установить Docker
- [ ] Настроить домен (DNS)
- [ ] Получить SSL сертификат
- [ ] Deploy docker-compose
- [ ] Проверить production
- [ ] Коммит: "Production deployment"

### 5.11 Мониторинг
- [ ] Health check endpoints
- [ ] Error logging
- [ ] Basic analytics dashboard
- [ ] Коммит: "Add monitoring"

---

## Changelog

| Дата | Изменение | Коммит |
|------|-----------|--------|
| 29.11.2025 | Создание плана разработки | - |

---

## Заметки

_Здесь будут записываться важные решения, проблемы и их решения в процессе разработки._

---

## Правила работы

1. **После каждого изменения кода** - коммит с понятным сообщением
2. **После завершения задачи** - отметить чекбокс [x] в этом файле
3. **После завершения подраздела** - обновить прогресс-бар
4. **При возникновении проблем** - записать в Заметки
5. **При изменении архитектуры** - обновить architecture.md
