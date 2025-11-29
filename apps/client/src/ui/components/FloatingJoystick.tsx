import { useEffect, useState } from 'react';
import { inputManager } from '../../input/InputManager';

interface JoystickState {
  origin: { x: number; y: number };
  current: { x: number; y: number };
}

export function FloatingJoystick() {
  const [joystick, setJoystick] = useState<JoystickState | null>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      const pos = inputManager.getJoystickPosition();
      setJoystick(pos);
    }, 16); // ~60fps

    return () => clearInterval(interval);
  }, []);

  if (!joystick) return null;

  const dx = joystick.current.x - joystick.origin.x;
  const dy = joystick.current.y - joystick.origin.y;
  const distance = Math.min(Math.hypot(dx, dy), 60);
  const angle = Math.atan2(dy, dx);
  
  const knobX = Math.cos(angle) * distance;
  const knobY = Math.sin(angle) * distance;

  return (
    <div className="pointer-events-none md:hidden">
      {/* Outer ring */}
      <div
        className="absolute w-32 h-32 rounded-full border-2 border-white/30 bg-white/10"
        style={{
          left: joystick.origin.x - 64,
          top: joystick.origin.y - 64,
        }}
      />
      
      {/* Inner knob */}
      <div
        className="absolute w-12 h-12 rounded-full bg-white/50"
        style={{
          left: joystick.origin.x + knobX - 24,
          top: joystick.origin.y + knobY - 24,
        }}
      />
    </div>
  );
}
