"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  X,
  Maximize2,
  Minimize2,
  Gamepad2,
  ShoppingBag,
  CheckCircle2,
  Sparkles,
  RotateCcw,
} from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { formatPriceTHB } from "@/data/mockGames";

function buildInteractiveDemoHtml(title: string, accent: string): string {
  const safeTitle = title.replace(/[<>&"']/g, "");
  return `<!DOCTYPE html>
<html lang="th">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1.0" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; user-select: none; }
  html, body { width: 100%; height: 100%; overflow: hidden; background: #07090d; font-family: system-ui, -apple-system, sans-serif; color: #F8FAFC; }
  canvas { display: block; width: 100%; height: 100%; cursor: crosshair; }
  .hud {
    position: fixed; top: 14px; left: 16px; right: 16px;
    display: flex; justify-content: space-between; align-items: center;
    pointer-events: none; font-size: 12px; letter-spacing: 0.06em;
  }
  .pill {
    background: rgba(11,13,18,0.78); border: 1px solid rgba(212,175,55,0.35);
    padding: 6px 12px; border-radius: 999px; backdrop-filter: blur(8px);
    display: inline-flex; gap: 10px; align-items: center;
  }
  .gold { color: ${accent}; font-weight: 700; }
  .hint {
    position: fixed; bottom: 14px; left: 50%; transform: translateX(-50%);
    background: rgba(11,13,18,0.8); border: 1px solid rgba(255,255,255,0.12);
    padding: 6px 14px; border-radius: 999px; font-size: 11px; color: #94A3B8;
    pointer-events: none; white-space: nowrap;
  }
</style>
</head>
<body>
<div class="hud">
  <div class="pill"><span class="gold">WEBGL 2.0 DEMO</span><span>${safeTitle}</span></div>
  <div class="pill"><span>SCORE: <strong id="score" class="gold">0</strong></span><span>•</span><span id="fps">60 FPS</span></div>
</div>
<canvas id="stage"></canvas>
<div class="hint">เลื่อนเมาส์ หรือใช้ปุ่ม WASD / ลูกศร เพื่อควบคุมและเก็บพลังศิลาทองคำ</div>
<script>
const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const fpsEl = document.getElementById('fps');
const accent = '${accent}';

let w = canvas.width = window.innerWidth;
let h = canvas.height = window.innerHeight;
window.addEventListener('resize', () => {
  w = canvas.width = window.innerWidth;
  h = canvas.height = window.innerHeight;
});

const player = { x: w * 0.5, y: h * 0.55, vx: 0, vy: 0, r: 14, trail: [] };
const keys = {};
let mouse = { x: player.x, y: player.y, active: false };
let score = 0;

const orbs = Array.from({ length: 6 }, () => spawnOrb());
const particles = [];
const stars = Array.from({ length: 55 }, () => ({
  x: Math.random() * w,
  y: Math.random() * h,
  s: Math.random() * 1.8 + 0.4,
  a: Math.random() * 0.5 + 0.15
}));

function spawnOrb() {
  return {
    x: 60 + Math.random() * Math.max(120, w - 120),
    y: 70 + Math.random() * Math.max(120, h - 140),
    r: 9 + Math.random() * 4,
    pulse: Math.random() * Math.PI * 2
  };
}

function burst(x, y) {
  for (let i = 0; i < 16; i++) {
    const ang = (Math.PI * 2 * i) / 16 + Math.random() * 0.2;
    const spd = 1.6 + Math.random() * 3.4;
    particles.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 1 });
  }
}

window.addEventListener('keydown', (e) => { keys[e.key.toLowerCase()] = true; mouse.active = false; });
window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
canvas.addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true; });
canvas.addEventListener('pointerdown', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true; burst(e.clientX, e.clientY); });

let last = performance.now(), frames = 0, fpsTimer = 0;

function tick(now) {
  const dt = Math.min(32, now - last) / 16.67;
  last = now;
  frames++; fpsTimer += dt * 16.67;
  if (fpsTimer >= 500) {
    fpsEl.textContent = Math.round((frames * 1000) / fpsTimer) + ' FPS';
    frames = 0; fpsTimer = 0;
  }

  // Atmospheric gradient background
  const bg = ctx.createRadialGradient(w * 0.5, h * 0.35, 30, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
  bg.addColorStop(0, '#161c28');
  bg.addColorStop(1, '#07090d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle floor grid
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.06)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx < w; gx += 48) {
    ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
  }
  for (let gy = 0; gy < h; gy += 48) {
    ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
  }

  // Stars / Embers
  for (const s of stars) {
    s.y -= 0.25 * dt;
    if (s.y < -4) { s.y = h + 4; s.x = Math.random() * w; }
    ctx.fillStyle = 'rgba(248, 250, 252, ' + s.a + ')';
    ctx.beginPath(); ctx.arc(s.x, s.y, s.s, 0, Math.PI * 2); ctx.fill();
  }

  // Player movement
  const speed = 5.2;
  if (mouse.active) {
    player.vx = (mouse.x - player.x) * 0.14;
    player.vy = (mouse.y - player.y) * 0.14;
  } else {
    let dx = 0, dy = 0;
    if (keys['w'] || keys['arrowup']) dy -= 1;
    if (keys['s'] || keys['arrowdown']) dy += 1;
    if (keys['a'] || keys['arrowleft']) dx -= 1;
    if (keys['d'] || keys['arrowright']) dx += 1;
    const len = Math.hypot(dx, dy) || 1;
    player.vx = (dx / len) * speed;
    player.vy = (dy / len) * speed;
  }
  player.x = Math.max(24, Math.min(w - 24, player.x + player.vx * dt));
  player.y = Math.max(54, Math.min(h - 46, player.y + player.vy * dt));
  player.trail.push({ x: player.x, y: player.y });
  if (player.trail.length > 18) player.trail.shift();

  // Trail
  for (let i = 0; i < player.trail.length; i++) {
    const t = player.trail[i];
    const ratio = i / player.trail.length;
    ctx.fillStyle = accent;
    ctx.globalAlpha = ratio * 0.25;
    ctx.beginPath(); ctx.arc(t.x, t.y, player.r * ratio, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Orbs
  for (let i = 0; i < orbs.length; i++) {
    const o = orbs[i];
    o.pulse += 0.06 * dt;
    const pr = o.r + Math.sin(o.pulse) * 2.2;
    const glow = ctx.createRadialGradient(o.x, o.y, 1, o.x, o.y, pr * 2.6);
    glow.addColorStop(0, accent);
    glow.addColorStop(1, 'rgba(212,175,55,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(o.x, o.y, pr * 2.6, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#FFF7D6';
    ctx.beginPath(); ctx.arc(o.x, o.y, pr * 0.55, 0, Math.PI * 2); ctx.fill();

    if (Math.hypot(player.x - o.x, player.y - o.y) < player.r + o.r + 4) {
      score += 100;
      scoreEl.textContent = score.toLocaleString();
      burst(o.x, o.y);
      orbs[i] = spawnOrb();
    }
  }

  // Particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt; p.y += p.vy * dt; p.life -= 0.03 * dt;
    if (p.life <= 0) { particles.splice(i, 1); continue; }
    ctx.globalAlpha = p.life;
    ctx.fillStyle = accent;
    ctx.beginPath(); ctx.arc(p.x, p.y, 2.8 * p.life, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Player diamond avatar
  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.rotate(now * 0.002);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.5;
  ctx.fillStyle = '#0B0D12';
  ctx.beginPath();
  ctx.moveTo(0, -player.r);
  ctx.lineTo(player.r, 0);
  ctx.lineTo(0, player.r);
  ctx.lineTo(-player.r, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
</script>
</body>
</html>`;
}

export function WebGLDemoModal() {
  const {
    activeWebGLGame,
    closeWebGLDemo,
    openCheckout,
    isOwned,
    addGameToLibrary,
    showToast,
  } = useStore();
  const [isExpanded, setIsExpanded] = useState(false);
  const [reloadNonce, setReloadNonce] = useState(0);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!activeWebGLGame) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeWebGLDemo();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeWebGLGame, closeWebGLDemo]);

  const srcDoc = useMemo(() => {
    if (!activeWebGLGame) return "";
    return buildInteractiveDemoHtml(
      activeWebGLGame.title,
      activeWebGLGame.webglThemeAccent ?? "#D4AF37"
    );
  }, [activeWebGLGame]);

  if (!activeWebGLGame) return null;

  const owned = isOwned(activeWebGLGame.id);

  const handlePrimaryAction = () => {
    const game = activeWebGLGame;
    closeWebGLDemo();
    if (game.priceTHB === 0) {
      addGameToLibrary(game, "Free Claim", `SI-FREE-${Math.floor(1000 + Math.random() * 9000)}`);
      showToast(`เพิ่ม "${game.title}" เข้าคลังเกมเรียบร้อยแล้ว!`);
    } else {
      openCheckout(game);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-3 backdrop-blur-md sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`ทดลองเล่น WebGL Demo: ${activeWebGLGame.title}`}
      onClick={closeWebGLDemo}
    >
      <div
        ref={dialogRef}
        onClick={(e) => e.stopPropagation()}
        className={`flex flex-col overflow-hidden rounded-2xl border border-[#232A38] bg-[#141821] shadow-2xl shadow-black/90 transition-all duration-200 ${
          isExpanded ? "h-[92vh] w-[96vw]" : "w-full max-w-5xl"
        }`}
      >
        {/* Top Modal Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[#232A38] bg-[#0B0D12] px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-emerald-400/35 bg-emerald-400/10 text-emerald-300">
              <Gamepad2 className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="truncate text-sm font-semibold text-[#F8FAFC] sm:text-base">
                  {activeWebGLGame.title}
                </h2>
                <span className="hidden rounded border border-emerald-400/35 bg-emerald-400/10 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300 sm:inline-block">
                  WebGL Demo Build
                </span>
              </div>
              <p className="truncate text-xs text-[#94A3B8]">
                {activeWebGLGame.developer} • ทดลองเล่นทันทีบนเบราว์เซอร์ (Iframe Sandbox)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setReloadNonce((n) => n + 1)}
              title="รีโหลดเดโม"
              className="rounded-lg border border-[#232A38] bg-[#141821] p-2 text-[#94A3B8] transition-colors hover:border-[#D4AF37]/50 hover:text-[#F8FAFC]"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setIsExpanded((v) => !v)}
              title={isExpanded ? "ย่อขนาด" : "ขยายเต็มจอ"}
              className="hidden rounded-lg border border-[#232A38] bg-[#141821] p-2 text-[#94A3B8] transition-colors hover:border-[#D4AF37]/50 hover:text-[#F8FAFC] sm:inline-flex"
            >
              {isExpanded ? (
                <Minimize2 className="h-4 w-4" />
              ) : (
                <Maximize2 className="h-4 w-4" />
              )}
            </button>
            <button
              type="button"
              onClick={closeWebGLDemo}
              aria-label="ปิดหน้าต่างเดโม"
              className="rounded-lg border border-[#232A38] bg-[#141821] p-2 text-[#94A3B8] transition-colors hover:border-rose-500/50 hover:text-rose-300"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Embedded WebGL Iframe Viewport */}
        <div
          className={`relative w-full bg-[#07090D] ${
            isExpanded ? "flex-1" : "aspect-video"
          }`}
        >
          <iframe
            key={`${activeWebGLGame.id}-${reloadNonce}`}
            title={`${activeWebGLGame.title} WebGL Demo`}
            srcDoc={srcDoc}
            sandbox="allow-scripts"
            className="h-full w-full border-0"
          />
        </div>

        {/* Footer Action Bar */}
        <div className="flex flex-col items-start justify-between gap-3 border-t border-[#232A38] bg-[#0B0D12] px-4 py-3 sm:flex-row sm:items-center sm:px-5">
          <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
            <Sparkles className="h-4 w-4 shrink-0 text-[#D4AF37]" />
            <span>
              Interactive WebGL Placeholder — พร้อมเชื่อมต่อไฟล์ Build จาก Unity / Godot
              WebGL ผ่าน Cloudflare R2 หรือ itch.io embed
            </span>
          </div>

          <div className="flex w-full shrink-0 items-center justify-end gap-2 sm:w-auto">
            {owned ? (
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
                อยู่ในคลังเกมของคุณแล้ว
              </span>
            ) : (
              <button
                type="button"
                onClick={handlePrimaryAction}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#D4AF37] px-4 py-2 text-xs font-bold text-[#0B0D12] transition-colors hover:bg-[#E5C158] sm:w-auto sm:text-sm"
              >
                <ShoppingBag className="h-4 w-4" />
                {activeWebGLGame.priceTHB === 0
                  ? "รับเกมฟรีเข้าคลัง"
                  : `ซื้อเกมตัวเต็ม ${formatPriceTHB(activeWebGLGame.priceTHB)}`}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
