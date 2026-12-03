const fs = require('node:fs');
const path = require('node:path');

const DEFAULT_SIZE = { width: 1260, height: 820 };
const MIN_SIZE = { width: 760, height: 600 };

// A saved position is reused only if a usable part of the window lands on a connected display.
function visibleOnDisplays(bounds, displays) {
  return displays.some(({ workArea: area }) => {
    const width = Math.min(bounds.x + bounds.width, area.x + area.width) - Math.max(bounds.x, area.x);
    const height = Math.min(bounds.y + bounds.height, area.y + area.height) - Math.max(bounds.y, area.y);
    return width >= 160 && height >= 120;
  });
}

function restoreWindowState(saved, displays = []) {
  const number = value => Number.isFinite(value) ? Math.round(value) : null;
  const source = saved && typeof saved === 'object' ? saved : {};
  const width = number(source.width), height = number(source.height), x = number(source.x), y = number(source.y);
  const size = width && height ? { width: Math.max(MIN_SIZE.width, Math.min(width, 10000)), height: Math.max(MIN_SIZE.height, Math.min(height, 10000)) } : { ...DEFAULT_SIZE };
  const state = { ...size, maximized: source.maximized === true };
  if (x !== null && y !== null && visibleOnDisplays({ x, y, ...size }, displays)) Object.assign(state, { x, y });
  return state;
}

function loadWindowState(file, displays) {
  try { return restoreWindowState(JSON.parse(fs.readFileSync(file, 'utf8')), displays); }
  catch { return restoreWindowState(null, displays); }
}

function saveWindowState(file, window) {
  try {
    const bounds = window.getNormalBounds();
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify({ ...bounds, maximized: window.isMaximized() }));
  } catch { /* Lembrar a janela é conveniência; nunca impede o app de fechar. */ }
}

module.exports = { DEFAULT_SIZE, MIN_SIZE, visibleOnDisplays, restoreWindowState, loadWindowState, saveWindowState };
