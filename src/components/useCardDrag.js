import { useLayoutEffect, useRef, useState } from 'react';
import { nextTreeTarget } from '../data/attachments.js';
import { treeRegions } from './boardView.js';
import { pinToPixels, pixelsToPin } from './branchPlacement.js';

function overPaint(face, x, y) {
  const transform = face?.getScreenCTM();
  if (!transform) return false;
  const local = new DOMPoint(x, y).matrixTransform(transform.inverse());
  return face.isPointInFill(local);
}

function pointerTarget(gesture, hit) {
  const { x, y, scroller } = gesture;
  const jump = hit?.closest('[data-tree-jump]');
  if (jump && !jump.disabled && jump.closest('.study') === gesture.board.closest('.study')) {
    const status = jump.dataset.treeJump;
    // The star shortcut scrolls to the actual gold. Only the gold completes.
    return status !== 'done' && status !== gesture.task.status ? { status, jump: true } : null;
  }
  const bounds = scroller.getBoundingClientRect();
  if (x < bounds.left || x > bounds.right || y < bounds.top + gesture.headerHeight || y > bounds.bottom) return null;
  if (overPaint(gesture.starFace, x, y)) return gesture.task.status === 'done' ? null : { status: 'done' };
  // Decorations, text, gaps between ornaments, and the side of the scene all
  // belong to their section. Resolve its precise pin position only on release.
  for (const region of gesture.regions) {
    const rect = region.getBoundingClientRect();
    if (y >= rect.top && y < rect.bottom) return { status: region.dataset.status };
  }
  // In the upper sky the exposed green crown is a continuation of the city
  // branches. The sky between the green and gold silhouettes stays empty.
  if (gesture.crownFaces.some(face => overPaint(face, x, y))) return { status: 'progress' };
  return null;
}

function sameTarget(a, b) {
  return a?.status === b?.status && a?.x === b?.x && a?.y === b?.y && a?.jump === b?.jump;
}

// Pin coordinates are taken from the same SVG cord as the hanging ornament,
// even if every active section is empty and the pickup begins on a star name.
function measureOrnament(article) {
  const rect = article.getBoundingClientRect();
  const glass = article.querySelector('.ornament-glass').getBoundingClientRect();
  return {
    x: glass.left - rect.left + glass.width * 89 / 160,
    y: glass.top - rect.top + glass.height / 176,
    gripX: rect.width / 2, gripY: glass.top - rect.top + glass.height * .6,
  };
}

function keyboardPin(gesture, target = gesture.target) {
  if (target.status === 'done') {
    const node = gesture.task.status === 'done' ? gesture.article : gesture.starFace;
    const rect = node.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height * .45 };
  }
  const field = gesture.fields[target.status];
  const rect = field.node.getBoundingClientRect();
  const pin = pinToPixels(field.geometry ?? rect, target);
  return { x: rect.left + pin.x, y: rect.top + pin.y };
}

function locateOverlay(gesture, overlay) {
  if (!overlay) return;
  gesture.cord ??= measureOrnament(overlay);
  gesture.grabX ??= gesture.cord.gripX;
  gesture.grabY ??= gesture.cord.gripY;
  let left = gesture.x - gesture.grabX;
  let top = gesture.y - gesture.grabY;
  if (gesture.keyboard) {
    const point = keyboardPin(gesture);
    left = point.x - (gesture.target.status === 'done' ? gesture.grabX : gesture.cord.x);
    top = point.y - (gesture.target.status === 'done' ? gesture.grabY : gesture.cord.y);
  }
  // A fixed overlay uses viewport coordinates, including at edges. Clamping
  // the entire picture makes its grip slip away from the pointer.
  const dpr = window.devicePixelRatio || 1;
  overlay.style.left = Math.round(left * dpr) / dpr + 'px';
  overlay.style.top = Math.round(top * dpr) / dpr + 'px';
}

function edgeSpeed(scroller, y) {
  const viewport = window.visualViewport;
  const top = viewport?.offsetTop ?? 0;
  const height = viewport?.height ?? window.innerHeight;
  const band = Math.min(150, Math.max(80, height * .17));
  const edge = y < top + band ? -Math.min(1, (top + band - y) / band)
    : Math.max(0, Math.min(1, (y - (top + height - band)) / band));
  if (edge < 0 && scroller.scrollTop <= 0) return 0;
  if (edge > 0 && scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 1) return 0;
  return Math.sign(edge) * edge ** 2 * Math.min(4800, Math.max(2000, height * 4.4));
}

function animateReturn(gesture, from) {
  if (!from || !gesture.article.isConnected || !gesture.motion) return;
  const to = gesture.article.getBoundingClientRect();
  const viewport = gesture.scroller.getBoundingClientRect();
  if (to.bottom < viewport.top || to.top > viewport.bottom) return;
  if (gesture.task.status === 'done') {
    gesture.article.animate([{ opacity: .3 }, { opacity: 1 }], { duration: 150 });
    return;
  }
  const dx = from.left - to.left;
  const dy = from.top - to.top;
  if (Math.abs(dx) + Math.abs(dy) < 2) return;
  gesture.article.animate([
    { transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'translate(0,0)' },
  ], { duration: 200, easing: 'cubic-bezier(.2,.72,.3,1)' });
}

function guardReleaseClick(pointerId) {
  const controller = new AbortController();
  const options = { capture: true, signal: controller.signal };
  window.addEventListener('pointerdown', () => controller.abort(), options);
  window.addEventListener('click', event => {
    if (!event.detail || (event.pointerId != null && event.pointerId !== pointerId)) return;
    event.preventDefault();
    event.stopPropagation();
    controller.abort();
  }, options);
  window.addEventListener('pointerup', event => {
    if (event.pointerId === pointerId) setTimeout(() => controller.abort(), 350);
  }, options);
  return controller;
}

export default function useCardDrag({ board, fields, tasks, locked, resolvePoint, getPosition, onMove, announce, closeMenu, openActions }) {
  const active = useRef(null);
  const overlay = useRef(null);
  const clickGuard = useRef(null);
  const [lift, setLift] = useState(null);
  const handlers = useRef(null);
  useLayoutEffect(() => {
    handlers.current = { resolvePoint, onMove, announce, locked };
  });

  function release() {
    const gesture = active.current;
    if (!gesture) return;
    active.current = null;
    gesture.listeners.abort();
    cancelAnimationFrame(gesture.frame);
    const { capture, pointerId } = gesture;
    if (capture?.hasPointerCapture(pointerId)) capture.releasePointerCapture(pointerId);
    setLift(null);
  }

  function cancel(restoreFocus = true) {
    const gesture = active.current;
    const from = overlay.current?.getBoundingClientRect();
    release();
    if (!gesture?.lifted) return;
    if (gesture.keyboard && restoreFocus) {
      gesture.scroller.scrollTo({ top: gesture.originalScroll, behavior: 'instant' });
    } else {
      animateReturn(gesture, from);
    }
    handlers.current.announce('Move cancelled.');
    if (gesture.keyboard && restoreFocus && document.hasFocus()) {
      requestAnimationFrame(() => document.getElementById('task-handle-' + gesture.task.id)?.focus({ preventScroll: true }));
    }
  }

  function select(gesture, target) {
    if (gesture.lifted && sameTarget(target, gesture.target)) return;
    gesture.lifted = true;
    gesture.target = target;
    setLift({ task: gesture.task, width: gesture.width, target });
  }

  function finish(gesture, target) {
    if (!target || handlers.current.locked || (target.status === gesture.task.status &&
      (target.status === 'done' || (target.x === gesture.origin?.x && target.y === gesture.origin?.y)))) {
      cancel();
      return;
    }
    const position = target.status === 'done' ? undefined : { x: target.x, y: target.y };
    const from = overlay.current?.getBoundingClientRect();
    release();
    handlers.current.onMove(gesture.task, target.status, null, gesture.keyboard ? 'handle' : false, position, from);
  }

  function begin(task, article, extra) {
    const rect = article.getBoundingClientRect();
    article.getAnimations().forEach(animation => animation.cancel());
    const fromStar = task.status === 'done';
    const scroller = board.current.closest('.scene-scroll');
    const regions = [...board.current.querySelectorAll('.tree-region')];
    // In a narrower viewport the painted pin may have been projected inward.
    // Start keyboard movement from the visible cord, just as a pointer does.
    const pin = extra.keyboard && !fromStar ? article.closest('.hanging-task')?.querySelector('.hook-marker') : null;
    const pinRect = pin?.getBoundingClientRect();
    const field = fields.current[task.status];
    const fieldRect = pin && field.node.getBoundingClientRect();
    const origin = fieldRect?.width && fieldRect.height
      ? pixelsToPin(field.geometry ?? fieldRect, { x: pinRect.left - fieldRect.left, y: pinRect.top - fieldRect.top })
      : getPosition(task.id);
    const gesture = {
      task, article, board: board.current, scroller, originalScroll: scroller.scrollTop,
      headerHeight: parseFloat(getComputedStyle(scroller).scrollPaddingTop),
      regions, fields: fields.current, starFace: board.current.querySelector('[data-star-face]'),
      crownFaces: [...board.current.querySelectorAll('.star-foliage .tree-branch-face')], origin,
      listeners: new AbortController(), width: fromStar ? undefined : rect.width,
      cord: fromStar ? null : measureOrnament(article),
      grabX: fromStar || extra.keyboard ? null : extra.x - rect.left,
      grabY: fromStar || extra.keyboard ? null : extra.y - rect.top,
      motion: !window.matchMedia('(prefers-reduced-motion: reduce)').matches && !board.current.closest('[data-ambient="off"]'),
      frame: 0, target: null, ...extra,
    };
    active.current = gesture;
    const options = { signal: gesture.listeners.signal };
    window.addEventListener('blur', () => cancel(false), options);
    document.addEventListener('visibilitychange', () => { if (document.hidden) cancel(false); }, options);
    window.addEventListener('keydown', event => {
      if (event.key === 'Escape') { event.preventDefault(); cancel(); }
    }, options);
    return gesture;
  }

  function pointerDown(event, task) {
    if (locked || active.current || event.button !== 0 || !event.isPrimary || event.target.closest('.task-options')) return;
    const gesture = begin(task, event.currentTarget, { pointerId: event.pointerId, x: event.clientX, y: event.clientY });
    const options = { capture: true, signal: gesture.listeners.signal };
    const startX = gesture.x, startY = gesture.y;
    const pressedAt = event.timeStamp;
    const touch = event.pointerType === 'touch';
    const threshold = touch ? 9 : 6;
    const button = event.target.closest('button');
    // Capture on the pressed control immediately, so a fast first move cannot
    // leave the document before activation. A stationary press still clicks it.
    gesture.capture = button ?? event.currentTarget;
    gesture.capture.setPointerCapture(event.pointerId);
    let lastFrame = 0, velocity = 0, remainder = 0, wheelUntil = 0;
    let onStarShortcut = false, starTimer;
    gesture.listeners.signal.addEventListener('abort', () => clearTimeout(starTimer), { once: true });

    function schedule() {
      if (gesture.lifted && !gesture.frame) gesture.frame = requestAnimationFrame(paint);
    }
    function hoverShortcut(hit) {
      const onStep = Boolean(hit?.closest('[data-tree-jump="done"]'));
      if (onStarShortcut === onStep) return;
      onStarShortcut = onStep;
      clearTimeout(starTimer);
      if (onStep) starTimer = setTimeout(() => {
        const crown = gesture.starFace?.closest('#region-done');
        if (!crown) return;
        const scene = gesture.scroller;
        const star = gesture.starFace.getBoundingClientRect();
        const destination = star.height > scene.clientHeight
          ? star.top + star.height * .45 - scene.clientHeight / 2 : crown.getBoundingClientRect().top;
        scene.scrollTo({ top: scene.scrollTop + destination - scene.getBoundingClientRect().top,
          behavior: gesture.motion ? 'smooth' : 'instant' });
      }, 500);
    }
    function paint(time) {
      gesture.frame = 0;
      const { scroller, x, y } = gesture;
      const hit = document.elementFromPoint(x, y);
      hoverShortcut(hit);
      const speed = onStarShortcut ? 0 : edgeSpeed(scroller, y);
      const dt = lastFrame ? Math.min(45, time - lastFrame) : 16;
      lastFrame = time;
      if (speed && time >= wheelUntil) {
        if (Math.sign(speed) !== Math.sign(velocity)) { velocity = 0; remainder = 0; }
        velocity += (speed - velocity) * (1 - Math.exp(-dt / 60));
        const travel = velocity * dt / 1000 + remainder;
        const step = Math.trunc(travel);
        remainder = travel - step;
        if (step) scroller.scrollBy({ top: step, behavior: 'instant' });
      } else {
        velocity = 0;
        remainder = 0;
      }
      locateOverlay(gesture, overlay.current);
      select(gesture, pointerTarget(gesture, hit));
      if (speed) schedule();
    }

    window.addEventListener('pointermove', e => {
      if (e.pointerId !== gesture.pointerId) return;
      if (e.pointerType === 'mouse' && !(e.buttons & 1)) { cancel(false); return; }
      gesture.x = e.clientX;
      gesture.y = e.clientY;
      if (!gesture.lifted) {
        if (Math.hypot(e.clientX - startX, e.clientY - startY) < threshold) return;
        closeMenu(false);
        clickGuard.current?.abort();
        clickGuard.current = guardReleaseClick(gesture.pointerId);
        gesture.board.setPointerCapture(gesture.pointerId);
        gesture.capture = gesture.board;
        select(gesture, null);
        window.getSelection()?.removeAllRanges();
      }
      e.preventDefault();
      schedule();
    }, { ...options, passive: false });
    window.addEventListener('wheel', e => {
      if (!gesture.lifted || e.ctrlKey || !e.deltaY) return;
      e.preventDefault();
      const scene = gesture.scroller;
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? scene.clientHeight : 1;
      scene.scrollBy({ top: e.deltaY * unit, behavior: 'instant' });
      wheelUntil = performance.now() + 140;
      schedule();
    }, { ...options, passive: false });
    window.addEventListener('scroll', schedule, { ...options, passive: true });
    window.addEventListener('resize', schedule, options);
    window.addEventListener('pointercancel', e => { if (e.pointerId === gesture.pointerId) cancel(false); }, options);
    window.addEventListener('lostpointercapture', e => {
      if (e.pointerId !== gesture.pointerId || e.target !== gesture.capture || e.buttons === 0) return;
      // The original control hands capture to the stable board on activation.
      // If a browser releases capture early while the button is down, reacquire.
      if (!gesture.capture.hasPointerCapture(e.pointerId) && gesture.capture.isConnected) {
        gesture.capture.setPointerCapture(e.pointerId);
      }
    }, options);
    window.addEventListener('pointerup', e => {
      if (e.pointerId !== gesture.pointerId) return;
      if (!gesture.lifted) {
        const tap = touch && button && document.elementFromPoint(e.clientX, e.clientY)?.closest('button') === button
          && Math.hypot(e.clientX - startX, e.clientY - startY) < threshold;
        release();
        if (tap) {
          clickGuard.current?.abort();
          const guard = guardReleaseClick(gesture.pointerId);
          clickGuard.current = guard;
          setTimeout(() => guard.abort(), 450);
          if (task.status === 'done' && e.timeStamp - pressedAt >= 600) {
            requestAnimationFrame(() => { if (button.isConnected) openActions(task.id, button); });
          } else {
            const open = task.status === 'done' ? button : gesture.article.querySelector('.ornament-open');
            open?.click();
          }
        }
        return;
      }
      gesture.x = e.clientX;
      gesture.y = e.clientY;
      locateOverlay(gesture, overlay.current);
      const hit = document.elementFromPoint(gesture.x, gesture.y);
      const target = pointerTarget(gesture, hit);
      if (target && target.status !== 'done') {
        // A very fast move and release can land before React mounts the first
        // star-name preview. The pointer still proposes a valid pin location.
        const dx = gesture.cord ? gesture.cord.x - gesture.grabX : 0;
        const dy = gesture.cord ? gesture.cord.y - gesture.grabY : 0;
        const pinX = target.jump ? undefined : gesture.x + dx;
        const pinY = target.jump ? undefined : gesture.y + dy;
        Object.assign(target, handlers.current.resolvePoint(target.status, pinX, pinY, gesture.task));
      }
      finish(gesture, target);
    }, options);
  }

  function pickUp(task, handle) {
    if (locked || active.current) return;
    closeMenu(false);
    const gesture = begin(task, task.status === 'done' ? handle : handle.closest('.task-ornament'), { keyboard: true });
    select(gesture, { status: task.status, ...gesture.origin });
    gesture.board.focus({ preventScroll: true });
    announce(task.title + ' picked up. Up and Down change levels. Hold Shift and use the arrows to adjust its position.');
    const options = { signal: gesture.listeners.signal };
    window.addEventListener('pointerdown', () => cancel(false), { ...options, capture: true });
    window.addEventListener('focusin', e => { if (!gesture.board.contains(e.target)) cancel(false); }, options);
    gesture.scroller.addEventListener('scroll', () => locateOverlay(gesture, overlay.current), { ...options, passive: true });
    window.addEventListener('keydown', event => {
      if (event.key === 'Tab') { cancel(false); return; }
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (!event.repeat) finish(gesture, gesture.target);
        return;
      }
      if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      const next = nextTreeTarget(gesture.task, gesture.origin, gesture.target, event.key, event.shiftKey);
      if (sameTarget(next, gesture.target)) return;
      if (next.status !== 'done') {
        const project = target => {
          const point = keyboardPin(gesture, target);
          return handlers.current.resolvePoint(target.status, point.x, point.y, gesture.task);
        };
        let pin = project(next);
        if (next.status === 'progress' && event.shiftKey && ['ArrowUp', 'ArrowDown'].includes(event.key)) {
          // Repeated nudges must be able to cross the mobile heading, whose
          // letters leave a real gap between usable points on the same branch.
          const direction = event.key === 'ArrowUp' ? -1 : 1;
          let probe = next;
          while ((pin.y - gesture.target.y) * direction < .006) {
            const farther = nextTreeTarget(gesture.task, gesture.origin, probe, event.key, true);
            if (farther.y === probe.y) return;
            probe = farther;
            pin = project(probe);
          }
        }
        Object.assign(next, pin);
      }
      select(gesture, next);
      const region = treeRegions.find(item => item.status === next.status);
      handlers.current.announce(next.status === 'done' ? 'At the star. Press Space or Enter to complete this task.'
        : region.title + ', ' + Math.round(next.x * 100) + '% across and ' +
          (next.y < 0 ? Math.round(-next.y * 100) + '% up the crown.' : Math.round(next.y * 100) + '% down.'));
    }, options);
  }

  useLayoutEffect(() => {
    const gesture = active.current;
    if (!lift || !gesture) return;
    if (gesture.keyboard) {
      const scene = gesture.scroller;
      const point = keyboardPin(gesture);
      const rect = scene.getBoundingClientRect();
      if (point.y < rect.top + 65 || point.y > rect.bottom - 90) {
        scene.scrollBy({ top: point.y - (rect.top + rect.height / 2), behavior: gesture.motion ? 'smooth' : 'instant' });
      }
    }
    locateOverlay(gesture, overlay.current);
  }, [lift]);

  useLayoutEffect(() => {
    const gesture = active.current;
    if (!gesture) return;
    const live = tasks.find(task => task.id === gesture.task.id);
    if (!live || live.status !== gesture.task.status || !gesture.article.isConnected) cancel(false);
    else gesture.task = live;
  });
  useLayoutEffect(() => () => { release(); clickGuard.current?.abort(); }, []);
  return { lift, overlay, pointerDown, pickUp };
}
