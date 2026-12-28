import { GameView, type Puff } from './view';
import { buildLevel, LEVEL_COUNT, mulberry32, type EnemyDef, type LevelDef, type PlatformDef, type Point } from './levels';
import { Input } from './input';
import { sfx } from './sfx';
import { pauseMusic, resumeMusic, startMusic, stopMusic } from './music';

export type GameState = 'ready' | 'playing' | 'paused' | 'dying' | 'flagslide' | 'levelclear' | 'gameover' | 'won';

export interface HudData {
  state: GameState;
  level: number;
  levelCount: number;
  levelName: string;
  subtitle: string;
  score: number;
  lives: number;
  coins: number;
  totalCoins: number;
  time: number;
  multiplier: number;
  bonus: number;
  progress: number;
  message: string;
  accent: string;
}

// Player physics constants
const HW = 0.3; // half width
const BASE_PH = 1.0;
const GROWN_PH = 1.7;
const GRAVITY = 38;
const JUMP_V = 14.5;
const DOUBLE_JUMP_V = 12;
const MAX_FALL = 28;
const MAX_SPEED = 8.5;
const RUN_SPEED = 12.5;
const GROUND_ACC = 70;
const AIR_ACC = 38;
const COYOTE = 0.1;
const JUMP_BUFFER = 0.12;
const VOID_Y = -14;
const START_LIVES = 3;

interface Plat {
  def: PlatformDef;
  x: number;
  dx: number;
  baseX: number;
  w: number;
  h: number;
  top: number;
  used: boolean;
  bump: number;
}

interface Enemy {
  def: EnemyDef;
  x: number;
  y: number;
  dir: number;
  alive: boolean;
  deadT: number;
  phase: number;
}

interface Coin {
  x: number;
  y: number;
  taken: boolean;
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const approach = (v: number, t: number, maxD: number) =>
  v < t ? Math.min(v + maxD, t) : Math.max(v - maxD, t);

export class GameEngine {
  readonly input = new Input();

  private view: GameView;
  private level!: LevelDef;
  private levelIndex = 0;
  private plats: Plat[] = [];
  private enemies: Enemy[] = [];
  private spikes: { x: number; y: number }[] = [];
  private coins: Coin[] = [];
  private cps: Point[] = [];
  private goalX = 0;

  private state: GameState = 'ready';
  private stateT = 0;
  private score = 0;
  private lives = START_LIVES;
  private coinCount = 0;
  private timeLeft = 0;
  private multiplier = 1;
  private bonus = 0;
  private message = '';
  private messageT = 0;
  private platTime = 0;
  private clock = 0;
  private activeCp = -1;
  private stride = 0;
  private slideFrom = 0;
  private shake = 0;
  private puffs: Puff[] = [];

  private p = {
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    grounded: false,
    gp: null as Plat | null,
    coyote: 0,
    jumpBuf: 0,
    airJumps: 1,
    facing: 1,
    invuln: 0,
    big: false,
  };

  private listener: (h: HudData) => void;
  private lastEmit = 0;
  private rafId = 0;
  private last = performance.now();
  private disposed = false;

  constructor(container: HTMLElement, listener: (h: HudData) => void) {
    this.listener = listener;
    this.view = new GameView(container);
  }

  // ---------- Public API ----------

  startCampaign() {
    sfx.unlock();
    this.lives = START_LIVES;
    this.score = 0;
    this.p.big = false;
    this.loadLevel(0);
    this.playLevelMusic();
    this.setState('playing');
    this.last = performance.now();
    if (!this.rafId) this.rafId = requestAnimationFrame(this.frame);
  }

  togglePause() {
    if (this.state === 'playing') {
      pauseMusic();
      this.setState('paused');
    } else if (this.state === 'paused') {
      resumeMusic();
      this.setState('playing');
    }
  }

  quitToMenu() {
    stopMusic();
    cancelAnimationFrame(this.rafId);
    this.rafId = 0;
    this.setState('ready');
  }

  private playLevelMusic() {
    startMusic(this.level.decorSeed, 110 + this.levelIndex * 10);
  }

  dispose() {
    this.disposed = true;
    stopMusic();
    cancelAnimationFrame(this.rafId);
    this.input.dispose();
    this.view.dispose();
  }

  private loadLevel(i: number) {
    this.levelIndex = i;
    const L = this.level = buildLevel(i);
    this.timeLeft = L.timeLimit;
    this.coinCount = 0;
    this.activeCp = -1;
    this.multiplier = 1;
    this.bonus = 0;
    this.goalX = L.goal.x;
    this.stride = 0;
    this.platTime = 0;
    this.shake = 0;
    this.puffs = [];
    this.message = '';
    this.messageT = 0;
    const rnd = mulberry32(L.decorSeed);
    this.plats = L.platforms.map(def => ({
      def, x: def.x, dx: 0, baseX: def.x, w: def.w, h: def.h, top: def.y, used: false, bump: 0,
    }));
    this.enemies = L.enemies.map(def => ({
      def, x: def.x, y: def.y, dir: rnd() < .5 ? -1 : 1, alive: true, deadT: 0, phase: rnd() * Math.PI * 2,
    }));
    this.spikes = L.spikes;
    this.coins = L.coins.map(c => ({ ...c, taken: false }));
    this.cps = L.checkpoints;
    this.spawnHero(L.spawn.x, L.spawn.y);
    this.p.invuln = 0;
    this.view.load(L);
  }

  private spawnHero(x: number, y: number) {
    const p = this.p;
    p.x = x;
    p.y = y;
    p.vx = 0;
    p.vy = 0;
    p.coyote = 0;
    p.jumpBuf = 0;
    p.airJumps = 1;
    p.facing = 1;
    p.gp = this.plats.find(pl => pl.top === y && Math.abs(pl.x - x) < pl.w / 2) ?? null;
    p.grounded = !!p.gp;
  }

  private respawn() {
    const L = this.level;
    const cp = this.activeCp >= 0 ? this.cps[this.activeCp] : null;
    this.spawnHero(cp ? cp.x : L.spawn.x, (cp ? cp.y : L.spawn.y) + 0.6);
    this.p.invuln = 2.5;
    if (this.timeLeft <= 0) this.timeLeft = L.timeLimit;
    this.p.big = false;
    this.setState('playing');
  }

  // ---------- Effects ----------

  private burst(x: number, y: number, color: number, n: number, spread = 6) {
    for (let i = 0; i < n; i++) {
      const vx = (Math.random() - .5) * spread;
      const vy = Math.random() * spread * .8 + 1;
      this.puffs.push({ x, y, color, life: .6, vx, vy });
    }
  }

  private updatePuffs(dt: number) {
    if (!this.puffs.length) return;
    this.puffs = this.puffs.filter(q => {
      q.life -= dt;
      q.vy -= 18 * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      return q.life > 0;
    });
  }

  // ---------- Game flow ----------

  private setState(s: GameState) {
    this.state = s;
    this.input.enable(s === 'playing');
    this.emit(true);
  }

  private flash(msg: string) {
    this.message = msg;
    this.messageT = 1.4;
  }

  private hitBlock(pl: Plat) {
    pl.used = true;
    pl.bump = 1;
    if (pl.def.item === 'grow') {
      this.p.big = true;
      // Make room for the new height below the block before resolving side contacts.
      this.p.y = pl.top - pl.h - GROWN_PH;
      this.score += 1000;
      this.flash('Bloom! Pip grew!');
      this.burst(pl.x, pl.top + 0.6, 0x5be38a, 14, 8);
      sfx.powerup();
    } else {
      this.score += 200;
      this.flash('+200');
      this.burst(pl.x, pl.top + 0.6, 0xffb938, 10, 6);
      sfx.coin();
    }
  }

  private startFlagSlide() {
    const p = this.p;
    const L = this.level;
    p.x = L.goal.x - 0.37;
    p.vx = 0;
    p.vy = 0;
    p.grounded = false;
    p.gp = null;
    this.slideFrom = p.y;
    const frac = clamp((p.y - L.goal.y) / 4.5, 0, 1);
    const pts = Math.round((100 + 900 * frac) / 50) * 50;
    this.score += pts;
    this.flash(`Flag bonus +${pts}`);
    sfx.coin();
    this.stateT = 1.2;
    this.setState('flagslide');
  }

  private hurt(msg: string, fatal = false) {
    if (!fatal && this.p.big) {
      // A grown Pip shrinks instead of dying
      this.p.big = false;
      this.p.invuln = 1.6;
      this.flash('Shrank!');
      this.burst(this.p.x, this.p.y + 0.8, 0xff8a65, 10);
      this.shake = 0.25;
      sfx.hurt();
      return;
    }
    this.lives--;
    this.multiplier = 1;
    this.flash(msg);
    this.burst(this.p.x, this.p.y + 0.6, 0xff5577, 14);
    this.shake = 0.5;
    sfx.hurt();
    this.stateT = 1.4;
    this.setState('dying');
  }

  private levelClear() {
    this.bonus = Math.max(0, Math.round(this.timeLeft)) * 20;
    this.score += this.bonus;
    this.stateT = 3.5;
    const cols = [0xffd34a, 0xff8fb1, 0x7be3ff, 0x5be38a];
    for (let i = 0; i < 4; i++) this.burst(this.p.x + (i - 1.5), this.p.y + 3, cols[i], 12, 10);
    sfx.clear();
    this.setState('levelclear');
  }

  // ---------- Main loop ----------

  private frame = (now: number) => {
    if (this.disposed) return;
    const frozen = this.state === 'paused' || this.state === 'won' || this.state === 'gameover';
    const dt = frozen ? 0 : clamp((now - this.last) / 1000, 0, .083);
    this.last = now;
    if (dt) this.update(dt);
    this.view.draw({
      p: this.p, plats: this.plats, enemies: this.enemies, coins: this.coins, puffs: this.puffs,
      activeCp: this.activeCp, state: this.state, stateT: this.stateT, clock: this.clock,
      stride: this.stride, shake: this.shake,
    }, dt);
    if (dt) this.emit(false);
    this.rafId = requestAnimationFrame(this.frame);
  };

  private update(dt: number) {
    this.clock += dt;
    this.shake = Math.max(0, this.shake - dt);

    switch (this.state) {
      case 'playing': {
        // Cap substeps so a dropped rendering frame cannot skip a collision.
        const steps = Math.max(1, Math.ceil(dt * 180));
        const sdt = dt / steps;
        for (let i = 0; i < steps && this.state === 'playing'; i++) this.physics(sdt);
        break;
      }
      case 'dying': {
        this.stateT -= dt;
        if (this.stateT <= 0) {
          if (this.lives <= 0) {
            stopMusic();
            sfx.over();
            this.setState('gameover');
          } else {
            this.respawn();
          }
        }
        break;
      }
      case 'flagslide': {
        this.stateT -= dt;
        const k = 1 - Math.max(this.stateT, 0) / 1.2;
        this.p.y = this.slideFrom + (this.level.goal.y - this.slideFrom) * k;
        if (this.stateT <= 0) this.levelClear();
        break;
      }
      case 'levelclear': {
        this.stateT -= dt;
        if (this.stateT <= 0) {
          if (this.levelIndex + 1 < LEVEL_COUNT) {
            this.loadLevel(this.levelIndex + 1);
            this.playLevelMusic();
            this.setState('playing');
          } else {
            stopMusic();
            this.setState('won');
          }
        }
        break;
      }
    }

    if (this.messageT > 0) {
      this.messageT -= dt;
      if (this.messageT <= 0) this.message = '';
    }

    this.updatePuffs(dt);
  }

  private physics(dt: number) {
    const p = this.p;
    const inp = this.input;
    const feetBefore = p.y;
    const PH = p.big ? GROWN_PH : BASE_PH;

    this.platTime += dt;
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.hurt('Out of time!', true);
      return;
    }
    if (p.invuln > 0) p.invuln -= dt;

    // Moving platforms sway; a rider is carried along by the platform's delta
    for (const pl of this.plats) {
      if (pl.bump > 0) pl.bump = Math.max(0, pl.bump - dt * 4.8);
      if (pl.def.moveX) {
        const nx = pl.baseX + pl.def.moveX * Math.sin(this.platTime * (pl.def.speed ?? 1) + (pl.def.phase ?? 0));
        pl.dx = nx - pl.x;
        pl.x = nx;
      }
    }
    if (p.grounded && p.gp) p.x += p.gp.dx;

    // Horizontal control
    const ax = inp.axis();
    const maxSpeed = inp.runHeld() ? RUN_SPEED : MAX_SPEED;
    p.vx = approach(p.vx, ax * maxSpeed, (p.grounded ? GROUND_ACC : AIR_ACC) * dt);
    if (Math.abs(ax) > 0.05) p.facing = ax > 0 ? 1 : -1;

    // Jump: coyote time, buffering, and one mid-air double jump
    if (p.grounded) p.coyote = COYOTE;
    else p.coyote -= dt;
    if (inp.consumeJump()) p.jumpBuf = JUMP_BUFFER;
    else p.jumpBuf -= dt;
    if (p.jumpBuf > 0) {
      if (p.grounded || p.coyote > 0) {
        p.vy = JUMP_V;
        p.grounded = false;
        p.gp = null;
        p.coyote = 0;
        p.jumpBuf = 0;
        p.airJumps = 1;
        this.burst(p.x, p.y, 0xffffff, 5, 3);
        sfx.jump();
      } else if (p.airJumps > 0) {
        p.vy = DOUBLE_JUMP_V;
        p.airJumps--;
        p.jumpBuf = 0;
        this.burst(p.x, p.y + 0.5, 0x7be3ff, 6, 4);
        sfx.jump(1.35);
      }
    }

    // Gravity (short hop if jump is released early)
    if (!p.grounded) {
      let g = GRAVITY;
      if (p.vy > 0 && !inp.jumpHeld()) g *= 2.2;
      p.vy = Math.max(p.vy - g * dt, -MAX_FALL);
    }

    // Horizontal collision
    p.x += p.vx * dt;
    for (const pl of this.plats) {
      const top = pl.top;
      const bot = top - pl.h;
      if (!(p.y < top - 0.02 && p.y + PH > bot + 0.02)) continue;
      const left = pl.x - pl.w / 2;
      const right = pl.x + pl.w / 2;
      if (p.x + HW <= left || p.x - HW >= right) continue;
      p.x = p.x < pl.x ? left - HW : right + HW;
      p.vx = 0;
    }

    // Vertical collision
    if (p.grounded) {
      const gp = p.gp;
      if (gp && p.x + HW > gp.x - gp.w / 2 && p.x - HW < gp.x + gp.w / 2) {
        p.y = gp.top;
        p.vy = 0;
      } else {
        p.grounded = false;
        p.gp = null;
      }
    }
    if (!p.grounded) {
      const prevY = p.y;
      const impact = p.vy;
      p.y += p.vy * dt;
      for (const pl of this.plats) {
        const left = pl.x - pl.w / 2;
        const right = pl.x + pl.w / 2;
        if (p.x + HW <= left + 0.02 || p.x - HW >= right - 0.02) continue;
        const top = pl.top;
        const bot = top - pl.h;
        if (p.vy <= 0 && prevY >= top - 0.05 && p.y <= top) {
          p.y = top;
          p.vy = 0;
          p.grounded = true;
          p.gp = pl;
          p.airJumps = 1;
          this.multiplier = 1;
          if (impact < -8) this.burst(p.x, top, 0xf5e6c8, 6, 4);
          break;
        } else if (p.vy > 0 && prevY + PH <= bot + 0.02 && p.y + PH > bot) {
          p.y = bot - PH;
          p.vy = 0;
          if (pl.def.block && !pl.used) this.hitBlock(pl);
        }
      }
    }

    // Spikes
    for (const s of this.spikes) {
      if (p.x + HW > s.x - 0.38 && p.x - HW < s.x + 0.38 && p.y < s.y + 0.5 && p.y + PH > s.y + 0.05) {
        if (p.invuln <= 0) {
          this.hurt('Ouch! Spikes');
          return;
        }
      }
    }

    // Enemies
    const t = this.platTime;
    for (const e of this.enemies) {
      if (!e.alive) {
        e.deadT -= dt;
        continue;
      }
      const d = e.def;
      if (d.flying) e.y = d.y + Math.sin(t * 2.2 + e.phase) * (d.amp ?? 0.5);
      e.x += e.dir * d.speed * dt;
      if (e.x < d.left) {
        e.x = d.left;
        e.dir = 1;
      } else if (e.x > d.right) {
        e.x = d.right;
        e.dir = -1;
      }

      if (p.x + HW > e.x - 0.34 && p.x - HW < e.x + 0.34 && p.y < e.y + 0.7 && p.y + PH > e.y) {
        const stomp = !d.flying && p.vy < 0 && feetBefore > e.y + 0.45;
        if (stomp) {
          e.alive = false;
          e.deadT = 0.5;
          p.vy = JUMP_V * 0.6;
          p.grounded = false;
          p.gp = null;
          p.airJumps = 1;
          const pts = 200 * this.multiplier;
          this.score += pts;
          this.flash(`+${pts}${this.multiplier > 1 ? ` (x${this.multiplier})` : ''}`);
          this.burst(e.x, e.y + 0.4, 0x8e44ad, 12);
          sfx.stomp(this.multiplier);
          this.multiplier = Math.min(this.multiplier + 1, 8);
        } else if (p.invuln <= 0) {
          this.hurt(d.flying ? 'Caught by a Wisp!' : 'Bonked by a Gloop!');
          return;
        }
      }
    }

    // Coins
    for (const c of this.coins) {
      if (c.taken) continue;
      if (Math.abs(c.x - p.x) < 0.55 && c.y > p.y - 0.3 && c.y < p.y + PH + 0.2) {
        c.taken = true;
        this.coinCount++;
        this.score += 100;
        this.burst(c.x, c.y, 0xffd34a, 6, 4);
        sfx.coin();
      }
    }

    // Checkpoints
    for (let i = this.activeCp + 1; i < this.cps.length; i++) {
      const cp = this.cps[i];
      if (p.x >= cp.x) {
        this.activeCp = i;
        this.flash('Checkpoint!');
        this.burst(cp.x, cp.y + 1.4, 0x3ddc84, 10, 5);
        sfx.checkpoint();
      }
    }

    // Goal and falling out of the world
    if (p.x + HW >= this.goalX - 0.07 && p.y >= this.level.goal.y - .03) {
      this.startFlagSlide();
      return;
    }
    if (p.y < VOID_Y) {
      this.hurt('You fell!', true);
      return;
    }

    if (p.grounded && Math.abs(p.vx) > 0.3) this.stride += dt * Math.abs(p.vx) * 1.4;
  }

  // ---------- HUD ----------

  private emit(force: boolean) {
    const now = performance.now();
    if (!force && now - this.lastEmit < 100) return;
    this.lastEmit = now;
    this.listener(this.snapshot());
  }

  private snapshot(): HudData {
    const L = this.level;
    return {
      state: this.state,
      level: this.levelIndex + 1,
      levelCount: LEVEL_COUNT,
      levelName: L.name,
      subtitle: L.subtitle,
      score: this.score,
      lives: Math.max(0, this.lives),
      coins: this.coinCount,
      totalCoins: L.coins.length,
      time: Math.ceil(this.timeLeft),
      multiplier: this.multiplier,
      bonus: this.bonus,
      progress: clamp((this.p.x - L.spawn.x) / (this.goalX - L.spawn.x - .37), 0, 1),
      message: this.message,
      accent: '#' + L.accent.toString(16).padStart(6, '0'),
    };
  }
}
