import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Play,
  Maximize2,
  Minimize2,
  RotateCcw,
  Gamepad2,
  AlertTriangle,
  ExternalLink,
  Trophy,
  Flag,
} from 'lucide-react';
import type { CatalogResponse, GameItem } from '../types/game';
import { GameCard } from './GameCard';

interface BrowserGamesHubProps {
  initialActiveGame?: GameItem | null;
  onSelectGame: (gameId: string) => void;
}

// ============================================================================
// 1. NEON PULSE BREAKOUT (HTML5 Canvas)
// ============================================================================
const BreakoutCanvas: React.FC<{ onScore: (s: number) => void }> = ({ onScore }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const [resetKey, setResetKey] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 720;
    const H = 420;
    let paddleX = W / 2 - 55;
    const paddleW = 110;
    const paddleH = 12;
    let ballX = W / 2;
    let ballY = H - 55;
    let dx = 3.6;
    let dy = -3.6;
    let score = 0;
    let active = true;

    const cols = 9;
    const rows = 4;
    const bricks: { x: number; y: number; alive: boolean; color: string }[] = [];
    const palette = ['#8B5CF6', '#3B82F6', '#EC4899', '#6366F1'];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        bricks.push({
          x: 24 + c * 75,
          y: 36 + r * 30,
          alive: true,
          color: palette[r % palette.length],
        });
      }
    }

    const keys = { left: false, right: false };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
    };
    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const relX = ((e.clientX - rect.left) / rect.width) * W;
      paddleX = Math.max(0, Math.min(W - paddleW, relX - paddleW / 2));
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    canvas.addEventListener('pointermove', onPointerMove);

    let rafId = 0;
    const loop = () => {
      if (!active) return;
      ctx.fillStyle = '#080912';
      ctx.fillRect(0, 0, W, H);

      if (keys.left) paddleX = Math.max(0, paddleX - 7);
      if (keys.right) paddleX = Math.min(W - paddleW, paddleX + 7);

      // Draw bricks
      let remaining = 0;
      for (const b of bricks) {
        if (!b.alive) continue;
        remaining++;
        ctx.fillStyle = b.color;
        ctx.fillRect(b.x, b.y, 66, 20);
        if (ballX > b.x && ballX < b.x + 66 && ballY > b.y && ballY < b.y + 20) {
          dy = -dy;
          b.alive = false;
          score += 100;
          onScore(score);
        }
      }

      if (remaining === 0) {
        setWon(true);
        active = false;
        return;
      }

      // Draw paddle
      ctx.fillStyle = '#A78BFA';
      ctx.fillRect(paddleX, H - 24, paddleW, paddleH);

      // Draw ball
      ctx.beginPath();
      ctx.arc(ballX, ballY, 7, 0, Math.PI * 2);
      ctx.fillStyle = '#F472B6';
      ctx.fill();

      ballX += dx;
      ballY += dy;

      if (ballX < 7 || ballX > W - 7) dx = -dx;
      if (ballY < 7) dy = -dy;
      if (ballY > H - 28 && ballX >= paddleX && ballX <= paddleX + paddleW && dy > 0) {
        const hitOffset = (ballX - (paddleX + paddleW / 2)) / (paddleW / 2);
        dx = hitOffset * 5.2;
        dy = -Math.abs(dy);
      } else if (ballY > H) {
        setGameOver(true);
        active = false;
        return;
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      active = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      canvas.removeEventListener('pointermove', onPointerMove);
    };
  }, [resetKey, onScore]);

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center">
      <canvas
        ref={canvasRef}
        width={720}
        height={420}
        className="w-full max-w-[720px] aspect-[720/420] rounded-xl border border-white/10 bg-[#080912] cursor-none touch-none"
      />
      {(gameOver || won) && (
        <div className="absolute inset-0 bg-black/75 flex flex-col items-center justify-center gap-3 rounded-xl">
          <div className="font-display text-2xl font-bold text-white">
            {won ? 'Победа! Все блоки разрушены' : 'Игра окончена'}
          </div>
          <button
            type="button"
            onClick={() => {
              setGameOver(false);
              setWon(false);
              onScore(0);
              setResetKey((k) => k + 1);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Сыграть ещё
          </button>
        </div>
      )}
      <div className="mt-2 text-xs text-slate-400">
        Управление: перемещайте мышь/палец по экрану или используйте стрелки ← →
      </div>
    </div>
  );
};

// ============================================================================
// 2. CYBER SNAKE ARENA (HTML5 Canvas)
// ============================================================================
const SnakeCanvas: React.FC<{ onScore: (s: number) => void }> = ({ onScore }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dirRef = useRef<{ x: number; y: number }>({ x: 1, y: 0 });
  const [dead, setDead] = useState(false);
  const [resetKey, setResetKey] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cols = 28;
    const rows = 18;
    const cell = 24;
    let snake = [
      { x: 8, y: 9 },
      { x: 7, y: 9 },
      { x: 6, y: 9 },
    ];
    dirRef.current = { x: 1, y: 0 };
    let food = { x: 18, y: 9 };
    let score = 0;

    const onKey = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
      }
      const d = dirRef.current;
      if ((e.key === 'ArrowUp' || e.key === 'w') && d.y === 0) dirRef.current = { x: 0, y: -1 };
      if ((e.key === 'ArrowDown' || e.key === 's') && d.y === 0) dirRef.current = { x: 0, y: 1 };
      if ((e.key === 'ArrowLeft' || e.key === 'a') && d.x === 0) dirRef.current = { x: -1, y: 0 };
      if ((e.key === 'ArrowRight' || e.key === 'd') && d.x === 0) dirRef.current = { x: 1, y: 0 };
    };
    window.addEventListener('keydown', onKey);

    const timer = window.setInterval(() => {
      const head = {
        x: (snake[0].x + dirRef.current.x + cols) % cols,
        y: (snake[0].y + dirRef.current.y + rows) % rows,
      };
      if (snake.some((seg) => seg.x === head.x && seg.y === head.y)) {
        setDead(true);
        window.clearInterval(timer);
        return;
      }

      const nextSnake = [head, ...snake];
      if (head.x === food.x && head.y === food.y) {
        score += 50;
        onScore(score);
        food = {
          x: Math.floor(Math.random() * cols),
          y: Math.floor(Math.random() * rows),
        };
      } else {
        nextSnake.pop();
      }
      snake = nextSnake;

      ctx.fillStyle = '#080912';
      ctx.fillRect(0, 0, cols * cell, rows * cell);

      // Grid lines
      ctx.strokeStyle = 'rgba(255,255,255,0.03)';
      for (let x = 0; x <= cols; x++) {
        ctx.beginPath();
        ctx.moveTo(x * cell, 0);
        ctx.lineTo(x * cell, rows * cell);
        ctx.stroke();
      }
      for (let y = 0; y <= rows; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * cell);
        ctx.lineTo(cols * cell, y * cell);
        ctx.stroke();
      }

      // Food
      ctx.fillStyle = '#EC4899';
      ctx.fillRect(food.x * cell + 3, food.y * cell + 3, cell - 6, cell - 6);

      // Snake
      snake.forEach((seg, idx) => {
        ctx.fillStyle = idx === 0 ? '#60A5FA' : '#8B5CF6';
        ctx.fillRect(seg.x * cell + 2, seg.y * cell + 2, cell - 4, cell - 4);
      });
    }, 105);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [resetKey, onScore]);

  return (
    <div className="relative w-full flex flex-col items-center">
      <canvas
        ref={canvasRef}
        width={672}
        height={432}
        className="w-full max-w-[672px] aspect-[672/432] rounded-xl border border-white/10 bg-[#080912]"
      />
      {/* Touch/Mouse directional buttons */}
      <div className="mt-3 flex items-center gap-2 sm:hidden">
        <button type="button" onClick={() => dirRef.current.x === 0 && (dirRef.current = { x: -1, y: 0 })} className="px-4 py-2 bg-white/10 rounded-lg text-xs">←</button>
        <button type="button" onClick={() => dirRef.current.y === 0 && (dirRef.current = { x: 0, y: -1 })} className="px-4 py-2 bg-white/10 rounded-lg text-xs">↑</button>
        <button type="button" onClick={() => dirRef.current.y === 0 && (dirRef.current = { x: 0, y: 1 })} className="px-4 py-2 bg-white/10 rounded-lg text-xs">↓</button>
        <button type="button" onClick={() => dirRef.current.x === 0 && (dirRef.current = { x: 1, y: 0 })} className="px-4 py-2 bg-white/10 rounded-lg text-xs">→</button>
      </div>
      {dead && (
        <div className="absolute inset-0 bg-black/75 flex flex-col items-center justify-center gap-3 rounded-xl">
          <div className="font-display text-2xl font-bold text-white">Столкновение!</div>
          <button
            type="button"
            onClick={() => {
              setDead(false);
              onScore(0);
              setResetKey((k) => k + 1);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-semibold cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Начать заново
          </button>
        </div>
      )}
      <div className="mt-2 text-xs text-slate-400">
        Управление: клавиши WASD или стрелки
      </div>
    </div>
  );
};

// ============================================================================
// 3. ORBITAL ASTEROID DEFENSE (HTML5 Canvas)
// ============================================================================
const OrbitalDefenseCanvas: React.FC<{ onScore: (s: number) => void }> = ({ onScore }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [lost, setLost] = useState(false);
  const [resetKey, setResetKey] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 720;
    const H = 420;
    const cx = W / 2;
    const cy = H / 2;
    let angle = 0;
    let score = 0;
    let active = true;

    const bullets: { x: number; y: number; vx: number; vy: number }[] = [];
    const rocks: { x: number; y: number; vx: number; vy: number; r: number }[] = [];

    const spawnRock = () => {
      const side = Math.floor(Math.random() * 4);
      let x = 0;
      let y = 0;
      if (side === 0) { x = Math.random() * W; y = -20; }
      else if (side === 1) { x = W + 20; y = Math.random() * H; }
      else if (side === 2) { x = Math.random() * W; y = H + 20; }
      else { x = -20; y = Math.random() * H; }
      const ang = Math.atan2(cy - y, cx - x);
      const spd = 1.2 + Math.random() * 1.1;
      rocks.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, r: 12 + Math.random() * 10 });
    };

    const shoot = (targetAngle: number) => {
      bullets.push({
        x: cx + Math.cos(targetAngle) * 20,
        y: cy + Math.sin(targetAngle) * 20,
        vx: Math.cos(targetAngle) * 8,
        vy: Math.sin(targetAngle) * 8,
      });
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * W;
      const py = ((e.clientY - rect.top) / rect.height) * H;
      angle = Math.atan2(py - cy, px - cx);
    };
    const onPointerDown = (e: PointerEvent) => {
      onPointerMove(e);
      shoot(angle);
    };

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerdown', onPointerDown);

    const spawner = window.setInterval(spawnRock, 900);
    let rafId = 0;

    const loop = () => {
      if (!active) return;
      ctx.fillStyle = '#070812';
      ctx.fillRect(0, 0, W, H);

      // Station core
      ctx.beginPath();
      ctx.arc(cx, cy, 18, 0, Math.PI * 2);
      ctx.fillStyle = '#3B82F6';
      ctx.fill();

      // Turret barrel
      ctx.strokeStyle = '#EC4899';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * 28, cy + Math.sin(angle) * 28);
      ctx.stroke();

      // Bullets
      for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i];
        b.x += b.vx;
        b.y += b.vy;
        ctx.fillStyle = '#A78BFA';
        ctx.beginPath();
        ctx.arc(b.x, b.y, 4, 0, Math.PI * 2);
        ctx.fill();
        if (b.x < -10 || b.x > W + 10 || b.y < -10 || b.y > H + 10) bullets.splice(i, 1);
      }

      // Rocks
      for (let i = rocks.length - 1; i >= 0; i--) {
        const r = rocks[i];
        r.x += r.vx;
        r.y += r.vy;
        ctx.fillStyle = '#6366F1';
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
        ctx.fill();

        if (Math.hypot(r.x - cx, r.y - cy) < r.r + 18) {
          setLost(true);
          active = false;
          return;
        }

        for (let j = bullets.length - 1; j >= 0; j--) {
          const b = bullets[j];
          if (Math.hypot(r.x - b.x, r.y - b.y) < r.r + 4) {
            rocks.splice(i, 1);
            bullets.splice(j, 1);
            score += 75;
            onScore(score);
            break;
          }
        }
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      active = false;
      clearInterval(spawner);
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
    };
  }, [resetKey, onScore]);

  return (
    <div className="relative w-full flex flex-col items-center">
      <canvas
        ref={canvasRef}
        width={720}
        height={420}
        className="w-full max-w-[720px] aspect-[720/420] rounded-xl border border-white/10 bg-[#070812] cursor-crosshair"
      />
      {lost && (
        <div className="absolute inset-0 bg-black/75 flex flex-col items-center justify-center gap-3 rounded-xl">
          <div className="font-display text-2xl font-bold text-white">Станция повреждена!</div>
          <button
            type="button"
            onClick={() => {
              setLost(false);
              onScore(0);
              setResetKey((k) => k + 1);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-semibold cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Новая волна
          </button>
        </div>
      )}
      <div className="mt-2 text-xs text-slate-400">
        Управление: наводите курсор/палец и кликайте для выстрела
      </div>
    </div>
  );
};

// ============================================================================
// 4. NEON 2048 MATRIX
// ============================================================================
const Game2048: React.FC<{ onScore: (s: number) => void }> = ({ onScore }) => {
  const spawnTile = (board: number[][]) => {
    const empty: [number, number][] = [];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (board[r][c] === 0) empty.push([r, c]);
      }
    }
    if (empty.length === 0) return board;
    const [r, c] = empty[Math.floor(Math.random() * empty.length)];
    const next = board.map((row) => [...row]);
    next[r][c] = Math.random() < 0.9 ? 2 : 4;
    return next;
  };

  const initBoard = () => {
    let b = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
    b = spawnTile(b);
    b = spawnTile(b);
    return b;
  };

  const [board, setBoard] = useState<number[][]>(initBoard);

  const slideRow = (row: number[]): { next: number[]; gained: number } => {
    const nonZero = row.filter((v) => v !== 0);
    const merged: number[] = [];
    let gained = 0;
    for (let i = 0; i < nonZero.length; i++) {
      if (i + 1 < nonZero.length && nonZero[i] === nonZero[i + 1]) {
        const val = nonZero[i] * 2;
        merged.push(val);
        gained += val;
        i++;
      } else {
        merged.push(nonZero[i]);
      }
    }
    while (merged.length < 4) merged.push(0);
    return { next: merged, gained };
  };

  const move = useCallback(
    (dir: 'left' | 'right' | 'up' | 'down') => {
      setBoard((prev) => {
        let work = prev.map((r) => [...r]);
        const rotateCCW = (m: number[][]) =>
          m[0].map((_, idx) => m.map((row) => row[3 - idx]));
        const rotateCW = (m: number[][]) =>
          m[0].map((_, idx) => m.map((row) => row[idx]).reverse());

        if (dir === 'right') work = work.map((r) => [...r].reverse());
        if (dir === 'up') work = rotateCCW(work);
        if (dir === 'down') work = rotateCW(work);

        let gainedTotal = 0;
        let changed = false;
        const slid = work.map((row) => {
          const { next, gained } = slideRow(row);
          gainedTotal += gained;
          if (next.some((v, idx) => v !== row[idx])) changed = true;
          return next;
        });

        let restored = slid;
        if (dir === 'right') restored = slid.map((r) => [...r].reverse());
        if (dir === 'up') restored = rotateCW(slid);
        if (dir === 'down') restored = rotateCCW(slid);

        if (!changed) return prev;
        if (gainedTotal > 0) {
          onScore(restored.flat().reduce((a, b) => a + b, 0));
        }
        return spawnTile(restored);
      });
    },
    [onScore]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); move('left'); }
      if (e.key === 'ArrowRight') { e.preventDefault(); move('right'); }
      if (e.key === 'ArrowUp') { e.preventDefault(); move('up'); }
      if (e.key === 'ArrowDown') { e.preventDefault(); move('down'); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [move]);

  const tileColor = (val: number) => {
    if (val === 0) return 'bg-[#121524] text-transparent';
    if (val <= 4) return 'bg-violet-950/80 text-violet-200 border-violet-500/30';
    if (val <= 16) return 'bg-blue-900/80 text-blue-100 border-blue-400/40';
    if (val <= 64) return 'bg-violet-600 text-white border-violet-400';
    if (val <= 256) return 'bg-pink-600 text-white border-pink-400';
    return 'bg-gradient-to-br from-violet-500 to-pink-500 text-white border-white/40';
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="grid grid-cols-4 gap-2.5 p-3 rounded-2xl bg-[#0A0C15] border border-white/10">
        {board.flat().map((val, idx) => (
          <div
            key={idx}
            className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl border flex items-center justify-center font-display text-xl font-bold tabular-nums transition-all ${tileColor(
              val
            )}`}
          >
            {val || ''}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => move('left')} className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold cursor-pointer">←</button>
        <button type="button" onClick={() => move('up')} className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold cursor-pointer">↑</button>
        <button type="button" onClick={() => move('down')} className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold cursor-pointer">↓</button>
        <button type="button" onClick={() => move('right')} className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold cursor-pointer">→</button>
        <button
          type="button"
          onClick={() => {
            setBoard(initBoard());
            onScore(0);
          }}
          className="px-3.5 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white cursor-pointer"
        >
          Сброс
        </button>
      </div>
    </div>
  );
};

// ============================================================================
// 5. VELOCITY DRIFT 2D (HTML5 Canvas)
// ============================================================================
const VelocityDriftCanvas: React.FC<{ onScore: (s: number) => void }> = ({ onScore }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const laneRef = useRef(1);
  const [crashed, setCrashed] = useState(false);
  const [resetKey, setResetKey] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 420;
    const H = 420;
    const lanes = [85, 210, 335];
    laneRef.current = 1;
    let score = 0;
    let active = true;
    const obstacles: { lane: number; y: number }[] = [];

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') laneRef.current = Math.max(0, laneRef.current - 1);
      if (e.key === 'ArrowRight' || e.key === 'd') laneRef.current = Math.min(2, laneRef.current + 1);
    };
    window.addEventListener('keydown', onKey);

    const spawner = window.setInterval(() => {
      obstacles.push({ lane: Math.floor(Math.random() * 3), y: -50 });
    }, 800);

    let rafId = 0;
    let stripeOffset = 0;
    const loop = () => {
      if (!active) return;
      ctx.fillStyle = '#090B14';
      ctx.fillRect(0, 0, W, H);

      stripeOffset = (stripeOffset + 6) % 40;
      ctx.strokeStyle = 'rgba(139,92,246,0.35)';
      ctx.lineWidth = 3;
      ctx.setLineDash([20, 20]);
      ctx.lineDashOffset = -stripeOffset;
      [147, 273].forEach((x) => {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // Player car
      const px = lanes[laneRef.current] - 20;
      const py = H - 80;
      ctx.fillStyle = '#3B82F6';
      ctx.fillRect(px, py, 40, 62);
      ctx.fillStyle = '#93C5FD';
      ctx.fillRect(px + 6, py + 10, 28, 16);

      // Obstacles
      for (let i = obstacles.length - 1; i >= 0; i--) {
        const ob = obstacles[i];
        ob.y += 5.2;
        const ox = lanes[ob.lane] - 20;
        ctx.fillStyle = '#EC4899';
        ctx.fillRect(ox, ob.y, 40, 60);

        if (ob.lane === laneRef.current && ob.y + 56 > py && ob.y < py + 58) {
          setCrashed(true);
          active = false;
          return;
        }
        if (ob.y > H + 20) {
          obstacles.splice(i, 1);
          score += 25;
          onScore(score);
        }
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      active = false;
      clearInterval(spawner);
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKey);
    };
  }, [resetKey, onScore]);

  return (
    <div className="relative flex flex-col items-center gap-3">
      <canvas
        ref={canvasRef}
        width={420}
        height={420}
        className="w-full max-w-[420px] aspect-square rounded-xl border border-white/10 bg-[#090B14]"
      />
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => (laneRef.current = Math.max(0, laneRef.current - 1))} className="px-5 py-2 rounded-lg bg-white/10 text-xs font-semibold cursor-pointer">← Влево</button>
        <button type="button" onClick={() => (laneRef.current = Math.min(2, laneRef.current + 1))} className="px-5 py-2 rounded-lg bg-white/10 text-xs font-semibold cursor-pointer">Вправо →</button>
      </div>
      {crashed && (
        <div className="absolute inset-0 bg-black/75 flex flex-col items-center justify-center gap-3 rounded-xl">
          <div className="font-display text-2xl font-bold text-white">Авария на трассе!</div>
          <button
            type="button"
            onClick={() => {
              setCrashed(false);
              onScore(0);
              setResetKey((k) => k + 1);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-semibold cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Ещё заезд
          </button>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 6. TACTICAL MINESWEEPER PRO
// ============================================================================
const TacticalMinesweeper: React.FC<{ onScore: (s: number) => void }> = ({ onScore }) => {
  const SIZE = 9;
  const MINES = 10;

  interface Cell {
    mine: boolean;
    revealed: boolean;
    flagged: boolean;
    adj: number;
  }

  const buildEmpty = (): Cell[][] =>
    Array.from({ length: SIZE }, () =>
      Array.from({ length: SIZE }, () => ({ mine: false, revealed: false, flagged: false, adj: 0 }))
    );

  const [grid, setGrid] = useState<Cell[][]>(buildEmpty);
  const [initialized, setInitialized] = useState(false);
  const [flagMode, setFlagMode] = useState(false);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');

  const plantMines = (safeR: number, safeC: number, base: Cell[][]) => {
    const next = base.map((row) => row.map((c) => ({ ...c })));
    let placed = 0;
    while (placed < MINES) {
      const r = Math.floor(Math.random() * SIZE);
      const c = Math.floor(Math.random() * SIZE);
      if ((r === safeR && c === safeC) || next[r][c].mine) continue;
      next[r][c].mine = true;
      placed++;
    }
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (next[r][c].mine) continue;
        let cnt = 0;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && next[nr][nc].mine) cnt++;
          }
        }
        next[r][c].adj = cnt;
      }
    }
    return next;
  };

  const revealCell = (r: number, c: number) => {
    if (status !== 'playing') return;
    let work = grid.map((row) => row.map((cell) => ({ ...cell })));
    if (flagMode) {
      if (!work[r][c].revealed) {
        work[r][c].flagged = !work[r][c].flagged;
        setGrid(work);
      }
      return;
    }
    if (work[r][c].flagged || work[r][c].revealed) return;
    if (!initialized) {
      work = plantMines(r, c, work);
      setInitialized(true);
    }

    if (work[r][c].mine) {
      work.forEach((row) => row.forEach((cell) => { if (cell.mine) cell.revealed = true; }));
      setGrid(work);
      setStatus('lost');
      return;
    }

    const flood = (sr: number, sc: number) => {
      const stack = [[sr, sc]];
      while (stack.length) {
        const [cr, cc] = stack.pop()!;
        if (cr < 0 || cr >= SIZE || cc < 0 || cc >= SIZE) continue;
        const cell = work[cr][cc];
        if (cell.revealed || cell.flagged || cell.mine) continue;
        cell.revealed = true;
        if (cell.adj === 0) {
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              if (dr !== 0 || dc !== 0) stack.push([cr + dr, cc + dc]);
            }
          }
        }
      }
    };

    flood(r, c);
    const revealedSafe = work.flat().filter((cell) => cell.revealed && !cell.mine).length;
    onScore(revealedSafe * 20);
    if (revealedSafe === SIZE * SIZE - MINES) {
      setStatus('won');
    }
    setGrid(work);
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setFlagMode((v) => !v)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
            flagMode ? 'bg-pink-600 border-pink-400 text-white' : 'bg-white/5 border-white/10 text-slate-300'
          }`}
        >
          <Flag className="w-3.5 h-3.5" />
          {flagMode ? 'Режим флага' : 'Открытие клеток'}
        </button>
        <button
          type="button"
          onClick={() => {
            setGrid(buildEmpty());
            setInitialized(false);
            setStatus('playing');
            onScore(0);
          }}
          className="px-3 py-1.5 rounded-lg bg-violet-600 text-white text-xs font-semibold cursor-pointer"
        >
          Новая партия
        </button>
      </div>

      <div className="grid grid-cols-9 gap-1 p-2.5 rounded-xl bg-[#0A0C15] border border-white/10">
        {grid.map((row, r) =>
          row.map((cell, c) => (
            <button
              key={`${r}-${c}`}
              type="button"
              onClick={() => revealCell(r, c)}
              onContextMenu={(e) => {
                e.preventDefault();
                if (!cell.revealed && status === 'playing') {
                  const next = grid.map((rw) => rw.map((cl) => ({ ...cl })));
                  next[r][c].flagged = !next[r][c].flagged;
                  setGrid(next);
                }
              }}
              className={`w-8 h-8 sm:w-9 sm:h-9 rounded-md font-mono text-xs font-bold flex items-center justify-center transition-colors cursor-pointer ${
                cell.revealed
                  ? cell.mine
                    ? 'bg-rose-600 text-white'
                    : 'bg-[#171A2B] text-blue-300'
                  : cell.flagged
                  ? 'bg-pink-600/30 border border-pink-500/50 text-pink-300'
                  : 'bg-[#22263C] hover:bg-[#2C314D] text-white'
              }`}
            >
              {cell.revealed ? (cell.mine ? 'X' : cell.adj || '') : cell.flagged ? 'F' : ''}
            </button>
          ))
        )}
      </div>

      {status !== 'playing' && (
        <div className="text-sm font-semibold text-white">
          {status === 'won' ? 'Победа! Все мины обезврежены!' : 'Взрыв! Попробуйте снова.'}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// MAIN BROWSER GAMES HUB
// ============================================================================
export const BrowserGamesHub: React.FC<BrowserGamesHubProps> = ({
  initialActiveGame,
  onSelectGame,
}) => {
  const [browserCatalog, setBrowserCatalog] = useState<GameItem[]>([]);
  const [activeGame, setActiveGame] = useState<GameItem | null>(initialActiveGame || null);
  const [playing, setPlaying] = useState(Boolean(initialActiveGame?.builtinEngineId));
  const [loadingGame, setLoadingGame] = useState(false);
  const [playerError, setPlayerError] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch('/api/catalog?browserOnly=true&limit=60')
      .then((r) => r.json())
      .then((res: CatalogResponse) => {
        const items = res.items || [];
        setBrowserCatalog(items);
        if (!activeGame) {
          const firstBuiltin = items.find((g) => Boolean(g.builtinEngineId));
          if (firstBuiltin) setActiveGame(firstBuiltin);
        }
      })
      .catch(() => {});
  }, [activeGame]);

  useEffect(() => {
    if (initialActiveGame) {
      setActiveGame(initialActiveGame);
      launchGame(initialActiveGame);
    }
  }, [initialActiveGame]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const launchGame = (game: GameItem) => {
    setPlayerError(null);
    setScore(0);
    setActiveGame(game);
    setLoadingGame(true);
    window.setTimeout(() => {
      setLoadingGame(false);
      if (game.builtinEngineId) {
        setPlaying(true);
      } else {
        setPlaying(false);
        setPlayerError(
          'Эта веб-игра размещена на внешнем сервере издателя, который ограничивает встраивание в сторонние окна. Используйте кнопку «Открыть на сайте издателя» ниже.'
        );
      }
    }, 350);
  };

  const toggleFullscreen = async () => {
    if (!stageRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await stageRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      setPlayerError('Полноэкранный режим не поддерживается текущим окном браузера.');
    }
  };

  const builtinGames = browserCatalog.filter((g) => Boolean(g.builtinEngineId));
  const externalWebGames = browserCatalog.filter((g) => !g.builtinEngineId);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      {/* Header Banner */}
      <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-[#0F111C]">
        <img
          src="/src/assets/images/browser_arcade_hub_1797583978473.jpg"
          alt="Браузерные игры GAMEZONE"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#07070C] via-[#07070C]/85 to-transparent" />
        <div className="relative p-6 sm:p-10 max-w-2xl">
          <div className="text-xs font-medium text-blue-400 mb-2">
            Запуск без установки · HTML5 Canvas & WebGL
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
            Браузерные игры GAMEZONE
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-300 leading-relaxed">
            Играйте прямо на сайте в наши встроенные аркады и головоломки с полноэкранным режимом, или переходите в лицензионные онлайн-игры от партнёров.
          </p>
        </div>
      </div>

      {/* Built-in Interactive Player Stage */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 space-y-2.5">
          <h2 className="font-display text-lg font-bold text-white mb-3 flex items-center gap-2">
            <Gamepad2 className="w-5 h-5 text-violet-400" />
            Встроенные игры (Instant Play)
          </h2>
          {builtinGames.map((bg) => {
            const selected = activeGame?.id === bg.id;
            return (
              <button
                key={bg.id}
                type="button"
                onClick={() => launchGame(bg)}
                className={`w-full p-3.5 rounded-xl border text-left transition-all flex items-center justify-between gap-3 cursor-pointer ${
                  selected
                    ? 'bg-violet-600/20 border-violet-500 text-white'
                    : 'bg-[#10121D] border-white/8 text-slate-300 hover:border-white/20'
                }`}
              >
                <div className="min-w-0">
                  <div className="font-display font-semibold text-sm truncate">
                    {bg.title}
                  </div>
                  <div className="text-xs text-slate-400 truncate mt-0.5">
                    {bg.genres.join(' · ')}
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-violet-600 text-white text-xs font-semibold shrink-0">
                  <Play className="w-3 h-3 fill-white" />
                  Играть
                </span>
              </button>
            );
          })}
        </div>

        <div
          ref={stageRef}
          className="lg:col-span-8 bg-[#0B0D16] border border-white/12 rounded-2xl p-4 sm:p-6 flex flex-col justify-between min-h-[520px]"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/8">
            <div>
              <h3 className="font-display text-lg font-bold text-white">
                {activeGame?.title || 'Выберите игру слева'}
              </h3>
              <p className="text-xs text-slate-400">
                {activeGame?.description}
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#141726] border border-white/10 text-xs font-mono tabular-nums text-amber-300">
                <Trophy className="w-3.5 h-3.5" />
                Счёт: {score}
              </div>
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label="Полноэкранный режим"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-200 cursor-pointer"
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                {isFullscreen ? 'Выйти' : 'Полный экран'}
              </button>
            </div>
          </div>

          <div className="flex-1 flex items-center justify-center py-6">
            {loadingGame ? (
              <div className="text-center space-y-3">
                <div className="w-10 h-10 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto" />
                <div className="text-sm text-slate-300">Загрузка игрового движка...</div>
              </div>
            ) : playerError ? (
              <div className="max-w-md text-center space-y-4 p-6 rounded-xl bg-rose-500/10 border border-rose-500/30">
                <AlertTriangle className="w-8 h-8 text-rose-400 mx-auto" />
                <p className="text-sm text-rose-200">{playerError}</p>
                {activeGame?.externalPlayUrl && (
                  <a
                    href={activeGame.externalPlayUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-600 text-white text-xs font-semibold"
                  >
                    Открыть на сайте издателя
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            ) : !playing || !activeGame ? (
              <div className="text-center space-y-4">
                <p className="text-sm text-slate-400">
                  Нажмите кнопку ниже для запуска выбранной игры
                </p>
                {activeGame && (
                  <button
                    type="button"
                    onClick={() => launchGame(activeGame)}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-white" />
                    Играть в {activeGame.title}
                  </button>
                )}
              </div>
            ) : (
              <>
                {activeGame.builtinEngineId === 'neon-breakout' && <BreakoutCanvas onScore={setScore} />}
                {activeGame.builtinEngineId === 'cyber-snake' && <SnakeCanvas onScore={setScore} />}
                {activeGame.builtinEngineId === 'orbital-defense' && <OrbitalDefenseCanvas onScore={setScore} />}
                {activeGame.builtinEngineId === 'hexa-2048' && <Game2048 onScore={setScore} />}
                {activeGame.builtinEngineId === 'velocity-drift' && <VelocityDriftCanvas onScore={setScore} />}
                {activeGame.builtinEngineId === 'tactical-minesweeper' && <TacticalMinesweeper onScore={setScore} />}
              </>
            )}
          </div>
        </div>
      </section>

      {/* External Authorized Browser Games Catalog */}
      {externalWebGames.length > 0 && (
        <section>
          <div className="mb-5">
            <h2 className="font-display text-2xl font-bold text-white">
              Официальные браузерные MMORPG и стратегии
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Бесплатные проекты от издателей с поддержкой игры через браузер
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {externalWebGames.map((g) => (
              <GameCard
                key={g.id}
                game={g}
                onSelect={onSelectGame}
                onPlayBrowser={launchGame}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
