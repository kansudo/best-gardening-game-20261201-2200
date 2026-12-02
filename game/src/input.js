// Input: mouse over the beds and keyboard shortcuts for tools and the day.
// Clicking a plot uses the selected tool on it.
import { plotAt } from './render.js';

export function attachInput(canvas, handlers) {
  const ui = { hover: -1, cursor: null, mouseIn: false };

  function canvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  canvas.addEventListener('mousemove', (e) => {
    const p = canvasPos(e);
    ui.cursor = p;
    ui.mouseIn = true;
    ui.hover = plotAt(p.x, p.y);
  });
  canvas.addEventListener('mouseleave', () => {
    ui.mouseIn = false;
    ui.hover = -1;
    ui.cursor = null;
  });
  canvas.addEventListener('click', (e) => {
    const p = canvasPos(e);
    const idx = plotAt(p.x, p.y);
    if (idx >= 0) handlers.usePlot(idx);
  });

  window.addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    if (e.code === 'Space') {
      e.preventDefault();
      handlers.endDay();
    } else if (e.key === '1') handlers.selectTool('seed');
    else if (e.key === '2') handlers.selectTool('water');
    else if (e.key === '3') handlers.selectTool('harvest');
    else if (e.key === '4') handlers.selectTool('shovel');
  });

  return ui;
}
