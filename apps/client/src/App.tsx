import { Canvas } from '@react-three/fiber';
import { Suspense } from 'react';
import { GameScene } from './rendering/GameScene';
import { HUD } from './ui/components/HUD';
import { FloatingJoystick } from './ui/components/FloatingJoystick';

function App() {
  return (
    <div className="w-screen h-screen bg-slate-900 overflow-hidden">
      <Canvas
        camera={{ 
          position: [10, 10, 10], 
          fov: 50,
          near: 0.1,
          far: 1000 
        }}
        shadows
        gl={{ 
          antialias: true, 
          powerPreference: 'high-performance',
          alpha: false,
        }}
      >
        <Suspense fallback={null}>
          <GameScene />
        </Suspense>
      </Canvas>
      
      {/* UI Overlays */}
      <HUD />
      <FloatingJoystick />
    </div>
  );
}

export default App;
