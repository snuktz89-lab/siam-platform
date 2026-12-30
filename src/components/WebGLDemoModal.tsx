"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  X,
  Maximize2,
  Minimize2,
  Plus,
  Check,
  RotateCcw,
  ExternalLink,
} from "lucide-react";
import { useStore } from "@/components/StoreProvider";

function buildInteractiveDemoHtml(title: string, accent: string): string {
  const safeTitle = title.replace(/[<>&"']/g, "");
  return `<!DOCTYPE html>
<html lang="th">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1.0" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; user-select: none; }
  html, body { width: 100%; height: 100%; overflow: hidden; background: #09090B; font-family: system-ui, -apple-system, sans-serif; color: #FAFAFA; }
  canvas { display: block; width: 100%; height: 100%; cursor: crosshair; }
  .hud {
    position: fixed; top: 12px; left: 12px; right: 12px;
    display: flex; justify-content: space-between; align-items: center;
    pointer-events: none; font-size: 11px; letter-spacing: 0.06em;
  }
  .pill {
    background: rgba(9,9,11,0.85); border: 1px solid #27272A;
    padding: 5px 10px; border-radius: 2px;
    display: inline-flex; gap: 10px; align-items: center;
  }
  .accent { color: ${accent}; font-weight: 700; }
  .hint {
    position: fixed; bottom: 12px; left: 50%; transform: translateX(-50%);
    background: rgba(9,9,11,0.85); border: 1px solid #27272A;
    padding: 5px 12px; border-radius: 2px; font-size: 11px; color: #A1A1AA;
    pointer-events: none; white-space: nowrap;
  }
</style>
</head>
<body>
<div class="hud">
  <div class="pill"><span class="accent">WEBGL</span><span>${safeTitle}</span></div>
  <div class="pill"><span>SCORE <strong id="score" class="accent">0</strong></span><span>|</span><span id="fps">60 FPS</span></div>
</div>
<canvas id="stage"></canvas>
<div class="hint">เลื่อนเมาส์ หรือใช้ WASD / ปุ่มลูกศร เพื่อควบคุมและเก็บพลังงาน</div>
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

const player = { x: w * 0.5, y: h * 0.55, vx: 0, vy: 0, r: 13, trail: [] };
const keys = {};
let mouse = { x: player.x, y: player.y, active: false };
let score = 0;

const orbs = Array.from({ length: 6 }, () => spawnOrb());
const particles = [];
const stars = Array.from({ length: 45 }, () => ({
  x: Math.random() * w,
  y: Math.random() * h,
  s: Math.random() * 1.6 + 0.4,
  a: Math.random() * 0.4 + 0.1
}));

function spawnOrb() {
  return {
    x: 60 + Math.random() * Math.max(120, w - 120),
    y: 70 + Math.random() * Math.max(120, h - 140),
    r: 8 + Math.random() * 4,
    pulse: Math.random() * Math.PI * 2
  };
}

function burst(x, y) {
  for (let i = 0; i < 14; i++) {
    const ang = (Math.PI * 2 * i) / 14 + Math.random() * 0.2;
    const spd = 1.6 + Math.random() * 3.2;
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

  ctx.fillStyle = '#09090B';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx < w; gx += 48) {
    ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
  }
  for (let gy = 0; gy < h; gy += 48) {
    ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
  }

  for (const s of stars) {
    s.y -= 0.25 * dt;
    if (s.y < -4) { s.y = h + 4; s.x = Math.random() * w; }
    ctx.fillStyle = 'rgba(250, 250, 250, ' + s.a + ')';
    ctx.beginPath(); ctx.arc(s.x, s.y, s.s, 0, Math.PI * 2); ctx.fill();
  }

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
  player.y = Math.max(50, Math.min(h - 44, player.y + player.vy * dt));
  player.trail.push({ x: player.x, y: player.y });
  if (player.trail.length > 16) player.trail.shift();

  for (let i = 0; i < player.trail.length; i++) {
    const t = player.trail[i];
    const ratio = i / player.trail.length;
    ctx.fillStyle = accent;
    ctx.globalAlpha = ratio * 0.22;
    ctx.beginPath(); ctx.arc(t.x, t.y, player.r * ratio, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  for (let i = 0; i < orbs.length; i++) {
    const o = orbs[i];
    o.pulse += 0.06 * dt;
    const pr = o.r + Math.sin(o.pulse) * 2;
    const glow = ctx.createRadialGradient(o.x, o.y, 1, o.x, o.y, pr * 2.4);
    glow.addColorStop(0, accent);
    glow.addColorStop(1, 'rgba(255,90,31,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(o.x, o.y, pr * 2.4, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#FFF7D6';
    ctx.beginPath(); ctx.arc(o.x, o.y, pr * 0.55, 0, Math.PI * 2); ctx.fill();

    if (Math.hypot(player.x - o.x, player.y - o.y) < player.r + o.r + 4) {
      score += 100;
      scoreEl.textContent = score.toLocaleString();
      burst(o.x, o.y);
      orbs[i] = spawnOrb();
    }
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt; p.y += p.vy * dt; p.life -= 0.03 * dt;
    if (p.life <= 0) { particles.splice(i, 1); continue; }
    ctx.globalAlpha = p.life;
    ctx.fillStyle = accent;
    ctx.beginPath(); ctx.arc(p.x, p.y, 2.5 * p.life, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.rotate(now * 0.002);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.2;
  ctx.fillStyle = '#09090B';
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
  const { activeWebGLGame, closeWebGLDemo, isOwned, addGameToLibrary } =
    useStore();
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
      activeWebGLGame.webglThemeAccent ?? "#FF5A1F"
    );
  }, [activeWebGLGame]);

  if (!activeWebGLGame) return null;

  const owned = isOwned(activeWebGLGame.id);
  const externalPlayUrl =
    activeWebGLGame.webglDemoUrl &&
    /^https?:\/\//i.test(activeWebGLGame.webglDemoUrl)
      ? activeWebGLGame.webglDemoUrl
      : null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-3 backdrop-blur-sm sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={`เล่นเกมบนเว็บ: ${activeWebGLGame.title}`}
      onClick={closeWebGLDemo}
    >
      <div
        ref={dialogRef}
        onClick={(e) => e.stopPropagation()}
        className={`flex flex-col overflow-hidden rounded-[2px] border border-[#27272A] bg-[#121215] shadow-2xl shadow-black/90 ${
          isExpanded ? "h-[92vh] w-[96vw]" : "w-full max-w-5xl"
        }`}
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-3 border-b border-[#27272A] bg-[#09090B] px-4 py-2.5">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="truncate text-sm font-bold text-[#FAFAFA]">
                {activeWebGLGame.title}
              </h2>
              <span className="rounded-[2px] bg-[#27272A] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#FAFAFA]">
                เล่นฟรีบนเว็บ
              </span>
              {activeWebGLGame.hasInGamePurchases && (
                <span className="hidden rounded-[2px] bg-[#121215] px-1.5 py-0.5 text-[10px] font-medium text-[#A1A1AA] sm:inline-block">
                  มีการซื้อขายในเกม
                </span>
              )}
            </div>
            <p className="truncate text-[11px] text-[#A1A1AA]">
              {activeWebGLGame.developer}
            </p>
          </div>

          <div className="flex items-center gap-1">
            {externalPlayUrl && (
              <a
                href={externalPlayUrl}
                target="_blank"
                rel="noopener noreferrer"
                title="เปิดเกมในแท็บใหม่"
                className="inline-flex items-center gap-1 rounded-[2px] bg-[#121215] px-2 py-1.5 text-[11px] font-medium text-[#FAFAFA] hover:bg-[#27272A]"
              >
                <ExternalLink className="h-3.5 w-3.5 text-[#FF5A1F]" />
                <span className="hidden sm:inline">เปิดแท็บใหม่</span>
              </a>
            )}
            <button
              type="button"
              onClick={() => setReloadNonce((n) => n + 1)}
              title="รีโหลดเกม"
              className="rounded-[2px] bg-[#121215] p-1.5 text-[#A1A1AA] hover:bg-[#27272A] hover:text-[#FAFAFA]"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setIsExpanded((v) => !v)}
              title={isExpanded ? "ย่อขนาด" : "เต็มจอ"}
              className="hidden rounded-[2px] bg-[#121215] p-1.5 text-[#A1A1AA] hover:bg-[#27272A] hover:text-[#FAFAFA] sm:inline-flex"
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
              aria-label="ปิดหน้าต่าง"
              className="rounded-[2px] bg-[#121215] p-1.5 text-[#A1A1AA] hover:bg-[#27272A] hover:text-[#FAFAFA]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Iframe Viewport */}
        <div
          className={`relative w-full bg-[#09090B] ${
            isExpanded ? "flex-1" : "aspect-video"
          }`}
        >
          {externalPlayUrl ? (
            <iframe
              key={`${activeWebGLGame.id}-${reloadNonce}`}
              title={`${activeWebGLGame.title} WebGL`}
              src={externalPlayUrl}
              allow="fullscreen; autoplay; gamepad; pointer-lock"
              allowFullScreen
              className="h-full w-full border-0"
            />
          ) : (
            <iframe
              key={`${activeWebGLGame.id}-${reloadNonce}`}
              title={`${activeWebGLGame.title} WebGL`}
              srcDoc={srcDoc}
              sandbox="allow-scripts"
              className="h-full w-full border-0"
            />
          )}
        </div>

        {/* Footer Bar */}
        <div className="flex flex-col items-start justify-between gap-2.5 border-t border-[#27272A] bg-[#09090B] px-4 py-2.5 sm:flex-row sm:items-center">
          <p className="text-[11px] text-[#A1A1AA]">
            WebGL Instant Play — พร้อมเชื่อมต่อไฟล์ Unity / Godot WebGL Build
          </p>

          <div className="flex w-full shrink-0 justify-end sm:w-auto">
            {owned ? (
              <span className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#27272A] px-3 py-1.5 text-xs font-semibold text-[#FAFAFA]">
                <Check className="h-3.5 w-3.5 text-[#FF5A1F]" />
                อยู่ในคลังเกมแล้ว
              </span>
            ) : (
              <button
                type="button"
                onClick={() => void addGameToLibrary(activeWebGLGame)}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-[2px] bg-[#FF5A1F] px-4 py-2 text-xs font-bold text-[#09090B] transition-colors hover:bg-[#E04810] sm:w-auto"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>เพิ่มเข้าคลัง</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
