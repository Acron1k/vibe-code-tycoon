import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';

function App() {
  return (
    <div className="w-screen h-screen bg-slate-900">
      <Canvas
        camera={{ position: [10, 10, 10], fov: 50 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1} />
        
        {/* Temporary test cube */}
        <mesh position={[0, 0.5, 0]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#06b6d4" />
        </mesh>
        
        {/* Floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
          <planeGeometry args={[20, 20]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        
        {/* Grid helper */}
        <gridHelper args={[20, 20, '#334155', '#1e293b']} />
        
        <OrbitControls />
      </Canvas>
      
      {/* HUD Overlay */}
      <div className="absolute top-4 left-4 text-white">
        <h1 className="text-2xl font-bold text-cyan-400">Vibe Agency Tycoon</h1>
        <p className="text-slate-400 text-sm">Press WASD to move (coming soon)</p>
      </div>
    </div>
  );
}

export default App;
