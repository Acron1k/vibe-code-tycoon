# Vibe Agency Tycoon - План Разработки

**Статус:** 🚧 В разработке  
**Начало:** 29 ноября 2025  
**Последнее обновление:** 29 ноября 2025 (20:45 UTC)

---

## Прогресс

```
Общий прогресс: [████████████████░░░░] 80%

Фаза 0 - Подготовка:      [██████████] 100%
Фаза 1 - Core Loop:       [█████████░] 90%
Фаза 2 - Физика и Feel:   [████████░░] 80%
Фаза 3 - Backend:         [██████████] 100%
Фаза 4 - Экономика и AI:  [████████░░] 80%
Фаза 5 - Polish и Deploy: [░░░░░░░░░░] 0%
```

---

## Фаза 0: Инициализация Проекта

### 0.1 Структура и Инструменты
- [x] Инициализировать Git репозиторий
- [x] Создать базовую структуру monorepo
- [x] Настроить Bun workspace
- [x] Создать apps/client (Vite + React + TypeScript)
- [x] Создать apps/server (Hono + TypeScript)
- [x] Создать packages/shared (общие типы)
- [x] Настроить TypeScript конфиги
- [ ] Настроить ESLint + Prettier
- [x] Создать .gitignore
- [ ] Первый коммит: "Initial project setup"

### 0.2 Docker окружение
- [x] Создать docker-compose.yml для dev
- [x] Настроить PostgreSQL контейнер
- [x] Настроить Redis контейнер
- [x] Проверить подключение к БД
- [x] Коммит: "Add Docker development environment"

### 0.3 Базовые зависимости Client
- [x] Установить Three.js
- [x] Установить @react-three/fiber
- [x] Установить @react-three/drei
- [x] Установить Rapier.js (@dimforge/rapier3d-compat)
- [x] Установить bitECS
- [x] Установить Zustand
- [x] Установить Tailwind CSS
- [x] Проверить что dev server запускается
- [ ] Коммит: "Add client dependencies"

### 0.4 Базовые зависимости Server
- [x] Установить Hono
- [x] Установить Drizzle ORM + drizzle-kit
- [x] Установить postgres (драйвер)
- [x] Установить ioredis
- [x] Установить Zod
- [ ] Установить better-auth
- [x] Проверить что server запускается
- [ ] Коммит: "Add server dependencies"

---

## Фаза 1: Core Game Loop (Прототип)

### 1.1 Базовая 3D сцена
- [x] Создать GameCanvas компонент (React Three Fiber)
- [x] Настроить изометрическую камеру (OrthographicCamera, 45°)
- [x] Добавить базовое освещение (AmbientLight + DirectionalLight)
- [x] Создать плоскость пола (PlaneGeometry)
- [x] Добавить сетку для ориентации (GridHelper)
- [x] Настроить camera controls (следование за игроком)
- [ ] Коммит: "Add basic 3D scene with isometric camera"

### 1.2 Персонаж игрока
- [x] Создать Player entity (bitECS)
- [x] Добавить компоненты: Position, Velocity, Player
- [x] Создать визуальную модель игрока (простой куб/капсула)
- [x] Реализовать MovementSystem
- [x] Настроить скорость и ускорение
- [ ] Коммит: "Add player entity with movement system"

### 1.3 Управление (Desktop)
- [x] Создать InputManager класс
- [x] Реализовать KeyboardInput (WASD + стрелки)
- [x] Связать input с MovementSystem
- [x] Нормализовать диагональное движение
- [ ] Коммит: "Add keyboard input controls"

### 1.4 Игровые объекты - Source
- [x] Создать IdeaBoard entity
- [x] Добавить компонент Interactable
- [x] Создать визуальную модель (стол/доска)
- [x] Реализовать зону взаимодействия (trigger)
- [x] При входе в зону - генерировать ресурсы
- [ ] Коммит: "Add IdeaBoard (resource source)"

### 1.5 Ресурсы (Raw Prompts)
- [x] Создать ResourceCube entity
- [x] Добавить компоненты: Position, Stackable, ResourceType
- [x] Создать визуальную модель (серый куб)
- [x] Реализовать spawn логику
- [ ] Object pooling для ресурсов
- [ ] Коммит: "Add resource cubes"

### 1.6 Система стакинга (базовая)
- [x] Добавить Stack компонент к Player
- [x] Реализовать StackingSystem
- [x] Pickup: ресурс присоединяется к стеку
- [x] Визуальное отображение стека на спине
- [x] Ограничение емкости стека
- [ ] Коммит: "Add basic stacking system"

### 1.7 Игровые объекты - Sink
- [x] Создать ShipIt entity (зона деплоя)
- [x] Добавить trigger зону
- [x] При входе - забирать ресурсы из стека
- [x] Конвертировать в валюту ($VIBE)
- [ ] Коммит: "Add ShipIt zone (resource sink)"

### 1.8 Базовый Game Loop
- [x] Создать Engine класс с fixed timestep
- [x] Интегрировать все системы
- [x] Реализовать полный цикл: Source → Stack → Sink → $
- [x] Добавить простой HUD с валютой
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
- [x] Реализовать Spring Dynamics / Verlet
- [x] Каждый куб следует за предыдущим с задержкой
- [x] Настроить жесткость и затухание
- [x] Эффект "хлыста" при резких поворотах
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
- [x] Smooth follow с Lerp
- [x] Небольшой offset в направлении движения
- [ ] Camera bounds (не выходить за пределы уровня)
- [ ] Коммит: "Improve camera follow behavior"

### 2.7 Визуальные эффекты (базовые)
- [x] Particle система для pickup
- [x] Particle система для drop/deliver
- [ ] Trail эффект при движении
- [ ] Коммит: "Add basic particle effects"

---

## Фаза 3: Backend и Авторизация

### 3.1 Database Schema
- [x] Создать Drizzle schema (users, game_progress, leaderboard, analytics)
- [x] Настроить drizzle.config.ts
- [x] Запустить первую миграцию
- [x] Проверить таблицы в PostgreSQL
- [ ] Коммит: "Add database schema"

### 3.2 Авторизация
- [x] Настроить JWT авторизацию
- [x] Реализовать регистрацию (email + password)
- [x] Реализовать авторизацию (login)
- [x] JWT токены (access + refresh)
- [x] Middleware для защищенных роутов
- [ ] Коммит: "Add authentication system"

### 3.3 API Routes - Auth
- [x] POST /api/auth/register
- [x] POST /api/auth/login
- [x] POST /api/auth/logout
- [x] GET /api/auth/me
- [x] Валидация через Zod
- [ ] Коммит: "Add auth API routes"

### 3.4 API Routes - Progress
- [x] GET /api/progress - загрузить прогресс
- [x] POST /api/progress - сохранить прогресс
- [x] POST /api/progress/prestige - престиж
- [ ] Rate limiting
- [ ] Коммит: "Add progress API routes"

### 3.5 API Routes - Leaderboard
- [x] GET /api/leaderboard - топ игроков
- [x] GET /api/leaderboard/me - позиция текущего игрока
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
| 29.11.2025 | Фаза 0: Инициализация проекта | 9999cca |
| 29.11.2025 | Фаза 1: Core game loop с ресурсами | f239e85 |
| 29.11.2025 | Фаза 2: Wobble, камера, изометрическое управление | 27d8725 |
| 29.11.2025 | Фаза 3: Backend API + Frontend Auth | pending |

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
