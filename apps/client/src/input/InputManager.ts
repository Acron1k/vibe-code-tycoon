export class InputManager {
  public direction = { x: 0, y: 0 };
  public interact = false;
  
  private keys = new Set<string>();
  private touchActive = false;
  private touchOrigin = { x: 0, y: 0 };
  private touchCurrent = { x: 0, y: 0 };
  
  private readonly DEAD_ZONE = 10;
  private readonly MAX_DISTANCE = 60;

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
    this.direction.x = 0;
    this.direction.y = 0;

    // Touch input (priority)
    if (this.touchActive) {
      const dx = this.touchCurrent.x - this.touchOrigin.x;
      const dy = this.touchCurrent.y - this.touchOrigin.y;
      const distance = Math.hypot(dx, dy);

      if (distance > this.DEAD_ZONE) {
        const clampedDistance = Math.min(distance, this.MAX_DISTANCE);
        const normalizedDistance = clampedDistance / this.MAX_DISTANCE;
        
        this.direction.x = (dx / distance) * normalizedDistance;
        this.direction.y = -(dy / distance) * normalizedDistance;
      }
      return;
    }

    // Keyboard input
    if (this.keys.has('ArrowLeft') || this.keys.has('KeyA')) this.direction.x -= 1;
    if (this.keys.has('ArrowRight') || this.keys.has('KeyD')) this.direction.x += 1;
    if (this.keys.has('ArrowUp') || this.keys.has('KeyW')) this.direction.y += 1;
    if (this.keys.has('ArrowDown') || this.keys.has('KeyS')) this.direction.y -= 1;

    // Normalize diagonal
    const length = Math.hypot(this.direction.x, this.direction.y);
    if (length > 1) {
      this.direction.x /= length;
      this.direction.y /= length;
    }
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
