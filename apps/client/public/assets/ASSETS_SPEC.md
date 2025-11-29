# 3D Assets Specification

## Структура папок
```
models/
├── characters/
│   ├── player.glb
│   └── agents/
│       ├── junior.glb
│       └── senior.glb
├── resources/
│   ├── raw-prompt.glb
│   ├── clean-code.glb
│   └── glitch.glb
├── stations/
│   ├── idea-board.glb
│   ├── llm-server.glb
│   └── ship-it.glb
├── props/
│   ├── desk.glb
│   ├── coffee-machine.glb
│   └── server-rack.glb
└── effects/
    └── vibe-wand.glb
```

## Технические требования

| Параметр | Значение |
|----------|----------|
| Формат | `.glb` (GLTF Binary) |
| Полигонов | 100-1000 max |
| Текстуры | 512x512 или 1024x1024 |
| Материалы | PBR (metallic-roughness) |
| Y-up axis | Да |

## Цветовая палитра

- **Cyan (Player):** #06b6d4
- **Purple (IdeaBoard):** #a855f7
- **Green (ShipIt):** #22c55e
- **Blue (Server):** #3b82f6
- **Red (Glitch):** #ef4444
- **Gray (RawPrompt):** #64748b

## Промпты для генерации

### Player
```
Low-poly stylized 3D character, friendly rounded humanoid with oversized head, 
wearing cyan hoodie with glowing neon lines, no face, small body, flat backpack 
platform on back. Cyberpunk minimal style. Color: cyan #06b6d4. 
Game-ready, 500-1000 polygons.
```

### Raw Prompt (Resource)
```
Low-poly 3D cube with rounded edges, gray color #64748b, semi-transparent areas,
glitchy noise texture on faces, question marks or dots pattern. 
Data block style. 100-200 polygons.
```

### Clean Code (Resource)
```
Low-poly 3D crystal cube, bright cyan #22d3ee with neon glow effect,
beveled edges, geometric patterns on surface, emissive material.
Clean futuristic style. 100-200 polygons.
```

### Idea Board (Station)
```
Modern whiteboard/kanban board on stand, purple #a855f7 frame, white board surface,
colorful sticky notes, lightbulb icon on top, glowing edge when active.
Minimalist office style. 2x2 meters. 300-500 polygons.
```

### Ship It Zone (Station)
```
Futuristic upload platform with arch/portal frame, green #22c55e base,
golden accents, upload arrow icon, "SHIP IT" text or rocket icon,
teleportation effect area. 2x2 meters. 400-600 polygons.
```

### LLM Server (Station)
```
Futuristic server rack, dark gray body with blue LED lights #3b82f6,
cooling fans, blinking indicators, small screen with loading animation,
cables at bottom. Tech style. 1.5x2x1 meters. 500-800 polygons.
```
