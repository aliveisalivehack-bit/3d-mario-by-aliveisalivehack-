// Unified keyboard + touch input. Touch buttons call setTouch(); keyboard
// events are tracked on the window.

const LEFT_KEYS = ['ArrowLeft', 'KeyA'];
const RIGHT_KEYS = ['ArrowRight', 'KeyD'];
const JUMP_KEYS = ['Space', 'ArrowUp', 'KeyW'];
const RUN_KEYS = ['ShiftLeft', 'ShiftRight', 'KeyK', 'KeyX'];
const GAME_KEYS = new Set([...LEFT_KEYS, ...RIGHT_KEYS, ...JUMP_KEYS, ...RUN_KEYS]);

export type TouchName = 'left' | 'right' | 'jump' | 'run';

export class Input {
  private keys = new Set<string>();
  private touch = new Set<TouchName>();
  private jumpQueued = false;
  private enabled = false;

  constructor() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
  }

  private onKeyDown = (e: KeyboardEvent) => {
    if (!this.enabled || e.ctrlKey || e.altKey || e.metaKey || !GAME_KEYS.has(e.code)) return;
    if (e.code === 'Space' && e.target instanceof HTMLButtonElement) return;
    e.preventDefault();
    if (e.repeat) return;
    this.keys.add(e.code);
    if (JUMP_KEYS.includes(e.code)) this.jumpQueued = true;
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private onBlur = () => {
    this.keys.clear();
    this.touch.clear();
    this.jumpQueued = false;
  };

  private held(codes: string[], name: TouchName) {
    return codes.some((c) => this.keys.has(c)) || this.touch.has(name);
  }

  /** -1 (left) .. 1 (right) */
  axis(): number {
    let a = 0;
    if (this.held(LEFT_KEYS, 'left')) a -= 1;
    if (this.held(RIGHT_KEYS, 'right')) a += 1;
    return a;
  }

  runHeld(): boolean {
    return this.held(RUN_KEYS, 'run');
  }

  jumpHeld(): boolean {
    return this.held(JUMP_KEYS, 'jump');
  }

  consumeJump(): boolean {
    const v = this.jumpQueued;
    this.jumpQueued = false;
    return v;
  }

  enable(active: boolean) {
    this.enabled = active;
    if (!active) this.onBlur();
  }

  setTouch(name: TouchName, down: boolean) {
    if (!this.enabled) return;
    if (down) {
      if (name === 'jump' && !this.touch.has('jump')) this.jumpQueued = true;
      this.touch.add(name);
    } else {
      this.touch.delete(name);
    }
  }

  dispose() {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
  }
}
