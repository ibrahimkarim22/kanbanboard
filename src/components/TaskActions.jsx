import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { treeRegions } from './boardView.js';
import Icon from './Icon.jsx';

export default function TaskActions({ anchor, task, onClose, onEdit, onMove, onReorder, onDelete, hasPrevious, hasNext }) {
  const menu = useRef(null);
  const [position, setPosition] = useState({});

  useLayoutEffect(() => {
    const place = () => {
      const rect = anchor.getBoundingClientRect();
      const popup = menu.current.getBoundingClientRect();
      const below = rect.bottom + 4;
      const top = below + popup.height < window.innerHeight - 8 ? below : Math.max(8, rect.top - popup.height - 4);
      setPosition({ top, left: Math.max(8, Math.min(window.innerWidth - popup.width - 8, rect.right - popup.width)) });
    };
    place();
    menu.current.querySelector('button').focus({ preventScroll: true });
    function dismiss(event) {
      if (!menu.current?.contains(event.target) && !anchor.contains(event.target)) onClose(false);
    }
    document.addEventListener('pointerdown', dismiss);
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [anchor, onClose]);

  function navigate(event) {
    if (event.key === 'Tab' || event.key === 'Escape') {
      if (event.key === 'Escape') event.preventDefault();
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

  return createPortal(<div ref={menu} id="task-actions" role="menu" aria-label={`Actions for ${task.title}`} className="task-actions-menu" style={position} onKeyDown={navigate}>
    {action('edit', 'Edit task', onEdit)}
    <div role="separator" />
    {treeRegions.filter(region => region.status !== task.status).map(region => action(region.icon, `Move to ${region.title}`, () => onMove(region.status)))}
    {action('arrow-up', 'Move earlier', () => onReorder(-1), !hasPrevious)}
    {action('arrow-down', 'Move later', () => onReorder(1), !hasNext)}
    <div role="separator" />
    {action('trash', 'Delete task', onDelete, false, true)}
  </div>, anchor.closest('.study') || document.body);
}
