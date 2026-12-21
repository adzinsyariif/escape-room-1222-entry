// input.js — mouse and keyboard, translated into logical 1280x720 room coordinates.
// main.js owns what a click means; this file only reports where and what key.

import { HOTSPOTS } from './room-art.js';

export const VIEW = { w: 1280, h: 720 };

// Smallest hotspot containing the point wins, so door locks beat the whole door.
export function hotspotAt(x, y) {
  let best = null;
  for (const h of HOTSPOTS) {
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
      if (!best || h.w * h.h < best.w * best.h) best = h;
    }
  }
  return best;
}

export function fitCanvas(canvas) {
  const scale = Math.min(window.innerWidth / VIEW.w, window.innerHeight / VIEW.h);
  const cssW = Math.floor(VIEW.w * scale), cssH = Math.floor(VIEW.h * scale);
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(cssW * dpr);
  canvas.height = Math.floor(cssH * dpr);
  canvas.style.width = `${cssW}px`;
  canvas.style.height = `${cssH}px`;
  canvas.style.position = 'fixed';
  canvas.style.left = `${Math.floor((window.innerWidth - cssW) / 2)}px`;
  canvas.style.top = `${Math.floor((window.innerHeight - cssH) / 2)}px`;
  return { scaleX: canvas.width / VIEW.w, scaleY: canvas.height / VIEW.h };
}

export function attachInput(canvas, handlers) {
  const toLogical = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) / rect.width * VIEW.w,
      y: (event.clientY - rect.top) / rect.height * VIEW.h,
    };
  };
  canvas.addEventListener('pointermove', (event) => {
    const p = toLogical(event);
    handlers.onHover(p.x, p.y);
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = toLogical(event);
    handlers.onClick(p.x, p.y);
  });
  window.addEventListener('keydown', (event) => {
    if (['Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) event.preventDefault();
    handlers.onKey(event.key, event);
  });
}
