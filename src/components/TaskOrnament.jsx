import { memo, useId } from 'react';
import Icon from './Icon.jsx';

// The same task keeps its paint when picked up or taken back out of the star.
const glassColors = [
  { fill: '#bd3546', edge: '#671d31', ink: '#fffaf1' },
  { fill: '#2d62a9', edge: '#193c74', ink: '#fffaf1' },
  { fill: '#fff9ee', edge: '#a49a89', ink: '#283947' },
];
const roundGlass = 'M80 50C114 50 139 73 139 106c0 33-25 58-59 58s-59-25-59-58c0-33 25-56 59-56Z';

function paintForTask(id) {
  let hash = 5381;
  for (const c of id) hash = (Math.imul(hash, 33) + c.codePointAt(0)) >>> 0;
  return glassColors[hash % glassColors.length];
}

const Glass = memo(function Glass({ paint }) {
  const uid = 'glass-' + useId().replace(/[^a-z0-9_-]/gi, '');
  return <svg className="ornament-glass" viewBox="0 0 160 176" fill="none" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={uid + '-brass'}>
        <stop stopColor="#b87532"/><stop offset=".25" stopColor="#ffeea7"/><stop offset=".46" stopColor="#edbf62"/><stop offset=".8" stopColor="#b87b35"/><stop offset="1" stopColor="#f7cb74"/>
      </linearGradient>
    </defs>
    <path d="M90 1C85 13 74 21 79 36" stroke="#5f472f" strokeOpacity=".5" strokeWidth="2.6" strokeLinecap="round"/>
    <path d="M89 1c-5 13-15 21-10 35" stroke="#f8d895" strokeWidth="1.3" strokeLinecap="round"/>
    <path className="ornament-ball" d={roundGlass} fill={paint.fill} stroke={paint.edge} strokeWidth="1.6"/>
    <path d="M76 39c-4-10 1-13 4-13 6 0 9 8 3 13" stroke="#efc76f" strokeWidth="2.3"/>
    <path d="M68 38q12-4 24 0l2 16-6-2-4 3-4-2-5 2-4-3-5 2Z" fill={`url(#${uid}-brass)`} stroke="#9d642c" strokeWidth=".9"/>
    <path d="M71 41h18m-17 4-.6 5m5-6-.3 6m5-6v6m5-6 .4 5" stroke="#8e612f" strokeWidth="1.25" opacity=".85"/>
  </svg>;
});

export default function TaskOrnament({ task, disabled, onEdit, onActions, menuOpen, onPointerDown, onPickUp, dragging, deleting, celebrating, preview = false }) {
  const paint = paintForTask(task.id);
  function activateGrip(event) {
    if (event.detail === 0) onPickUp(task, event.currentTarget);
    else onEdit(task);
  }
  const ornament = <article className="task-ornament" data-dragging={dragging || undefined}
      data-celebrating={celebrating || undefined} data-deleting={deleting || undefined}
      onPointerDown={preview ? undefined : event => onPointerDown(event, task)}
      onDragStart={event => event.preventDefault()} aria-label={task.title}>
    <h3>
      <button type="button" className="ornament-open" style={{ color: paint.ink }} onClick={preview ? undefined : () => onEdit(task)} disabled={disabled} title={preview ? undefined : task.title} aria-label={`Edit ${task.title}`}>
        <Glass paint={paint} />
        <span className="ornament-caption">
          <span className="ornament-rest-title">{task.title}</span>
        </span>
      </button>
    </h3>
    <button id={preview ? undefined : `task-handle-${task.id}`} type="button" className="task-drag-handle"
      aria-label={`Move ${task.title}`} aria-describedby="task-drag-instructions" title="Drag to move this ornament"
      disabled={disabled} onClick={preview ? undefined : activateGrip}>
      <svg viewBox="0 0 14 15" width="13" height="14" fill="currentColor" aria-hidden="true">
        {[3,7.5,12].map(y => <g key={y}><circle cx="4.5" cy={y} r="1.35"/><circle cx="9.5" cy={y} r="1.35"/></g>)}
      </svg>
    </button>
    <button id={preview ? undefined : `task-options-${task.id}`} type="button" className="task-options"
      aria-label={`Actions for ${task.title}`} aria-haspopup="menu" aria-expanded={menuOpen} aria-controls={menuOpen ? 'task-actions' : undefined}
      disabled={disabled} onClick={preview ? undefined : event => onActions(task.id, event.currentTarget)}>
      <Icon name="dots" size={16} />
    </button>
  </article>;
  if (preview) return ornament;
  return <div className="task-slot" data-card-id={task.id}>{ornament}</div>;
}
