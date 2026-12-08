import { useRef } from 'react';
import OrnamentArtwork from './OrnamentArtwork.jsx';

export default function TaskOrnament({ task, disabled, onActions, menuOpen, onPointerDown, onPickUp, dragging, deleting, celebrating, preview = false }) {
  const face = useRef(null);
  function showActions(mode) {
    if (!preview && !disabled) onActions(task.id, face.current, mode);
  }

  const ornament = <article className="task-ornament" data-dragging={dragging || undefined}
      data-celebrating={celebrating || undefined} data-deleting={deleting || undefined}
      onPointerEnter={event => {
        if (event.pointerType !== 'touch' && !event.buttons) showActions('hover');
      }}
      onPointerDown={preview ? undefined : event => onPointerDown(event, task)}
      onDragStart={event => event.preventDefault()} aria-label={task.title}>
    <h3>
      <button ref={face} id={preview ? undefined : 'task-menu-' + task.id} type="button" className="ornament-open"
        disabled={disabled} aria-label={'Actions for ' + task.title} aria-haspopup="menu"
        aria-expanded={Boolean(menuOpen)} aria-controls={menuOpen ? 'task-actions' : undefined}
        onClick={() => showActions('activate')} onKeyDown={event => {
          if (event.key === 'ArrowDown') {
            event.preventDefault();
            showActions('activate');
          }
        }}>
        <OrnamentArtwork task={task}/>
      </button>
    </h3>
    <button id={preview ? undefined : 'task-handle-' + task.id} type="button" className="task-drag-handle"
      aria-label={'Move ' + task.title} aria-describedby="task-drag-instructions" title="Drag to move this ornament"
      disabled={disabled} onClick={preview ? undefined : event => {
        if (event.detail === 0) onPickUp(task, event.currentTarget);
        else showActions('activate');
      }}/>
  </article>;
  if (preview) return ornament;
  return <div className="task-slot" data-card-id={task.id}>{ornament}</div>;
}
