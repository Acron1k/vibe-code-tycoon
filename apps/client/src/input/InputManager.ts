// 45 degree rotation for isometric view
const ISO_ANGLE = Math.PI / 4; // 45 degrees
const COS_45 = Math.cos(ISO_ANGLE); // ~0.7071
const SIN_45 = Math.sin(ISO_ANGLE); // ~0.7071

export class InputManager {
  public direction = { x: 0, y: 0 };
  public interact = false;
  
  private keys = new Set<string>();
  private touchActive = false;
  private touchOrigin = { x: 0, y: 0 };
  private touchCurrent = { x: 0, y: 0 };
  
  private readonly DEAD_ZONE = 10;
  private readonly MAX_DISTANCE = 60;
  
  // Transform input to isometric coordinates
  private toIsometric(x: number, y: number): { x: number; y: number } {
    return {
      x: x * COS_45 - y * SIN_45,
      y: x * SIN_45 + y * COS_45,
    };
  }

  constructor() {
    this.setupKeyboard();
    this.setupTouch();
  }

  private setupKeyboard() {
    window.addEventListener('keydown', (e) => {
      this.keys.add(e.code);
      if (e.code === 'Space' || e.code === 'KeyE') {
        this.interact = true;
      }
    });
    
    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
      if (e.code === 'Space' || e.code === 'KeyE') {
        this.interact = false;
      }
    });
  }

  private setupTouch() {
    window.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        const touch = e.touches[0];
        this.touchOrigin = { x: touch.clientX, y: touch.clientY };
        this.touchCurrent = { ...this.touchOrigin };
        this.touchActive = true;
      }
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      if (this.touchActive && e.touches.length === 1) {
        const touch = e.touches[0];
        this.touchCurrent = { x: touch.clientX, y: touch.clientY };
      }
    }, { passive: true });

    window.addEventListener('touchend', () => {
      this.touchActive = false;
      this.touchOrigin = { x: 0, y: 0 };
      this.touchCurrent = { x: 0, y: 0 };
    });
  }

  update() {
    // Reset direction
    let rawX = 0;
    let rawY = 0;

    // Touch input (priority)
    if (this.touchActive) {
      const dx = this.touchCurrent.x - this.touchOrigin.x;
      const dy = this.touchCurrent.y - this.touchOrigin.y;
      const distance = Math.hypot(dx, dy);

      if (distance > this.DEAD_ZONE) {
        const clampedDistance = Math.min(distance, this.MAX_DISTANCE);
        const normalizedDistance = clampedDistance / this.MAX_DISTANCE;
        
        rawX = (dx / distance) * normalizedDistance;
        rawY = -(dy / distance) * normalizedDistance;
      }
      
      // Apply isometric transformation
      const iso = this.toIsometric(rawX, rawY);
      this.direction.x = iso.x;
      this.direction.y = iso.y;
      return;
    }

    // Keyboard input
    if (this.keys.has('ArrowLeft') || this.keys.has('KeyA')) rawX -= 1;
    if (this.keys.has('ArrowRight') || this.keys.has('KeyD')) rawX += 1;
    if (this.keys.has('ArrowUp') || this.keys.has('KeyW')) rawY += 1;
    if (this.keys.has('ArrowDown') || this.keys.has('KeyS')) rawY -= 1;

    // Normalize diagonal
    const length = Math.hypot(rawX, rawY);
    if (length > 1) {
      rawX /= length;
      rawY /= length;
    }
    
    // Apply isometric transformation
    const iso = this.toIsometric(rawX, rawY);
    this.direction.x = iso.x;
    this.direction.y = iso.y;
  }

  getJoystickPosition() {
    if (!this.touchActive) return null;
    return {
      origin: this.touchOrigin,
      current: this.touchCurrent,
    };
  }
}

export const inputManager = new InputManager();
