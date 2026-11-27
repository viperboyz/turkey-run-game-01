// Turkey Run — keyboard, mouse and touch input. One job: turn raw events
// into a small, stable input state the game loop can read each frame.

export class Input {
  constructor(canvas) {
    this.jumpHeld = false;
    this.jumpPressed = false; // edge-triggered: true for one frame
    this.duckHeld = false;
    this.leftHeld = false;
    this.rightHeld = false;
    this.pausePressed = false;
    this.mutePressed = false;
    this.restartPressed = false;
    this.anyPressed = false;
    this.pointerX = 0;
    this.pointerY = 0;
    this.pointerPressed = false;
    this._keys = new Set();

    window.addEventListener('keydown', (e) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }
      if (e.repeat) return;
      this._keys.add(e.code);
      this._applyKeys();
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') this.jumpPressed = true;
      if (e.code === 'KeyP' || e.code === 'Escape') this.pausePressed = true;
      if (e.code === 'KeyM') this.mutePressed = true;
      if (e.code === 'KeyR') this.restartPressed = true;
      this.anyPressed = true;
    });
    window.addEventListener('keyup', (e) => {
      this._keys.delete(e.code);
      this._applyKeys();
    });
    window.addEventListener('blur', () => {
      this._keys.clear();
      this._applyKeys();
    });

    const press = (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX ?? (e.touches && e.touches[0].clientX)) - rect.left;
      const y = (e.clientY ?? (e.touches && e.touches[0].clientY)) - rect.top;
      this.pointerX = (x / rect.width) * canvas.width;
      this.pointerY = (y / rect.height) * canvas.height;
      this.pointerPressed = true;
      this.jumpPressed = true; // a tap is a jump, like Space
      this.anyPressed = true;
    };
    canvas.addEventListener('pointerdown', press);
  }

  _applyKeys() {
    const k = this._keys;
    this.jumpHeld = k.has('Space') || k.has('ArrowUp') || k.has('KeyW');
    this.duckHeld = k.has('ArrowDown') || k.has('KeyS');
    this.leftHeld = k.has('ArrowLeft') || k.has('KeyA');
    this.rightHeld = k.has('ArrowRight') || k.has('KeyD');
  }

  // Call at the end of each frame: edges live for exactly one frame.
  endFrame() {
    this.jumpPressed = false;
    this.pausePressed = false;
    this.mutePressed = false;
    this.restartPressed = false;
    this.pointerPressed = false;
    this.anyPressed = false;
  }
}
