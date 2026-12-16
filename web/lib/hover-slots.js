// Shows an editing affordance when the pointer is over an image, even when a
// decorative overlay or a layout container sits on top of that image.
const slots = new Set();
let frame = 0;
let last = { x: -1, y: -1 };

function tick() {
  frame = 0;
  for (const slot of slots) {
    const rect = slot.el.getBoundingClientRect();
    const inside =
      last.x >= rect.left && last.x <= rect.right && last.y >= rect.top && last.y <= rect.bottom;
    slot.set(inside ? { x: last.x, y: last.y } : null);
  }
}

function onMove(event) {
  last = { x: event.clientX, y: event.clientY };
  if (frame) return;
  frame = requestAnimationFrame(tick);
}

export function watchImage(el, set) {
  const slot = { el, set };
  slots.add(slot);
  if (slots.size === 1) window.addEventListener('pointermove', onMove, { passive: true });
  return () => {
    slots.delete(slot);
    set(null);
    if (!slots.size) {
      window.removeEventListener('pointermove', onMove);
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    }
  };
}
