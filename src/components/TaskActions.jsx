import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { treeRegions } from './boardView.js';
import Icon from './Icon.jsx';

export default function TaskActions({ anchor, mode, task, onClose, onEdit, onMove, onReorder, onDelete, hasPrevious, hasNext }) {
  const menu = useRef(null);
  const [placement, setPlacement] = useState(null);

  useLayoutEffect(() => {
    const panel = menu.current;
    const ornament = anchor.closest('.task-ornament');
    const surface = ornament || anchor;
    const ball = anchor.querySelector('.ornament-ball');
    const scene = anchor.closest('.scene-scroll');
    let leaveTimer;
    const place = () => {
      if (!anchor.isConnected) { onClose(false); return; }
      const rect = (ball || anchor).getBoundingClientRect();
      const { width, height } = panel.getBoundingClientRect();
      const gutter = 6, margin = 8;
      const maxX = document.documentElement.clientWidth - margin - width;
      const maxY = window.innerHeight - margin - height;
      let left, top, side;
      if (ornament && (rect.right + gutter <= maxX || rect.left - gutter - width >= margin)) {
        const right = rect.right + gutter <= maxX;
        side = right ? 'right' : 'left';
        left = right ? rect.right + gutter : rect.left - gutter - width;
        top = rect.top + (rect.height - height) / 2;
      } else {
        const below = rect.bottom + gutter <= maxY || rect.top < window.innerHeight - rect.bottom;
        side = below ? 'below' : 'above';
        left = rect.left + (rect.width - width) / 2;
        top = below ? rect.bottom + gutter : rect.top - gutter - height;
      }
      setPlacement({ side, style: {
        left: Math.max(margin, Math.min(left, maxX)),
        top: Math.max(margin, Math.min(top, maxY)),
      } });
    };
    place();
    if (mode === 'activate') panel.querySelector('button').focus({ preventScroll: true });
    function dismissOutside(event) {
      if (!panel.contains(event.target) && !surface.contains(event.target)) onClose(false);
    }
    function escape(event) {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      onClose(panel.contains(document.activeElement));
    }
    const stay = () => clearTimeout(leaveTimer);
    const leave = () => {
      stay();
      leaveTimer = setTimeout(() => onClose(false), 280);
    };
    const dismissOnScroll = () => onClose(false);
    if (mode === 'hover') {
      for (const node of [surface, panel]) {
        node.addEventListener('pointerenter', stay);
        node.addEventListener('pointerleave', leave);
      }
    }
    document.addEventListener('keydown', escape);
    document.addEventListener('pointerdown', dismissOutside);
    document.addEventListener('focusin', dismissOutside);
    window.addEventListener('resize', place);
    scene?.addEventListener('scroll', dismissOnScroll);
    return () => {
      stay();
      for (const node of [surface, panel]) {
        node.removeEventListener('pointerenter', stay);
        node.removeEventListener('pointerleave', leave);
      }
      document.removeEventListener('keydown', escape);
      document.removeEventListener('pointerdown', dismissOutside);
      document.removeEventListener('focusin', dismissOutside);
      window.removeEventListener('resize', place);
      scene?.removeEventListener('scroll', dismissOnScroll);
    };
  }, [anchor, mode, onClose]);

  function navigate(event) {
    if (event.key === 'Tab') {
      onClose(true);
      return;
    }
    const buttons = Array.from(menu.current.querySelectorAll('button:enabled'));
    const index = buttons.indexOf(document.activeElement);
    const next = { ArrowDown: (index + 1) % buttons.length, ArrowUp: (index - 1 + buttons.length) % buttons.length, Home: 0, End: buttons.length - 1 };
    if (Object.hasOwn(next, event.key)) {
      event.preventDefault();
      buttons[next[event.key]].focus();
    }
  }

  const action = (icon, label, callback, disabled = false, destructive = false) =>
    <button type="button" role="menuitem" tabIndex={-1} key={label} disabled={disabled} className={destructive ? 'destructive' : ''} onClick={callback}>
      <Icon name={icon} size={15} />{label}
    </button>;

  return createPortal(<div ref={menu} className="task-actions-flyout" data-side={placement?.side} style={placement?.style}>
    <div id="task-actions" role="menu" aria-label={`Actions for ${task.title}`} className="task-actions-menu" onKeyDown={navigate}>
    {action('edit', 'Edit task', onEdit)}
    <div role="separator" />
    {treeRegions.filter(region => region.status !== task.status).map(region => action(region.icon, `Move to ${region.title}`, () => onMove(region.status)))}
    {action('arrow-up', 'Move earlier', () => onReorder(-1), !hasPrevious)}
    {action('arrow-down', 'Move later', () => onReorder(1), !hasNext)}
    <div role="separator" />
    {action('trash', 'Delete task', onDelete, false, true)}
    </div>
  </div>, anchor.closest('.study') || document.body);
}
