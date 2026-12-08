import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { moveOnTree, suggestPosition, treeLayout } from '../data/attachments.js';
import Dialog from './Dialog.jsx';
import TaskActions from './TaskActions.jsx';
import TaskOrnament from './TaskOrnament.jsx';
import TreeCanopy, { TreeGifts } from './TreeCanopy.jsx';
import BranchField from './BranchField.jsx';
import { pixelsToPin, placePin, projectVisiblePins } from './branchPlacement.js';
import TreeEnvironment from './TreeEnvironment.jsx';
import OutdoorSnow from './OutdoorSnow.jsx';
import OutdoorSky from './OutdoorSky.jsx';
import TreeRailway from './TreeRailway.jsx';
import { ZoneLabel } from './TreeGuide.jsx';
import useCardDrag from './useCardDrag.js';
import useSceneryVisibility from './useSceneryVisibility.js';
import { treeRegions, newlyCompleted, sameTaskContent } from './boardView.js';

const cityRegion = treeRegions.find(region => region.status === 'progress');
const roomRegion = treeRegions.find(region => region.status === 'todo');

function TreeZone({ status, visible, total, highlighted, ambient, children }) {
  const heading = 'heading-' + status;
  return <section id={'region-' + status} className={status === 'done' ? 'tree-zone' : 'tree-zone tree-region'}
    data-zone={status} data-status={status} data-drop-target={highlighted || undefined} aria-labelledby={heading} tabIndex={-1}>
    {status !== 'done' && <TreeEnvironment status={status} />}
    {status === 'todo' && <TreeRailway ambient={ambient}/>}
    {status === 'todo' && <div className="room-falloff" aria-hidden="true"/>}
    <ZoneLabel status={status} count={visible === total ? total : `${visible}/${total}`} />
    <div className="zone-tree">{children}</div>
    {status === 'todo' && <div className="room-firelight" aria-hidden="true">
      <div className="room-firelight-cast room-firelight-pulse"/>
    </div>}
  </section>;
}

function allowMotion(board) {
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches && !board.closest('[data-ambient="off"]');
}

function visibleLanding(board, status) {
  const node = board.querySelector('#region-' + status + ' .ornament-field');
  if (!node) return null;
  const scene = board.closest('.scene-scroll');
  const port = scene.getBoundingClientRect();
  const rect = node.getBoundingClientRect();
  const top = status === 'progress' ? board.querySelector('.star-foliage').getBoundingClientRect().top : rect.top;
  return top <= port.bottom && rect.bottom >= port.top ? { node, scene, top: rect.top } : null;
}

function settleOrnament(board, id, from) {
  const ornament = document.getElementById('task-handle-' + id)?.closest('.task-ornament');
  if (!ornament || !from || !allowMotion(board)) return;
  const to = ornament.getBoundingClientRect();
  const viewport = board.closest('.scene-scroll')?.getBoundingClientRect();
  if (viewport && (to.bottom < viewport.top || to.top > viewport.bottom)) return;
  const dx = from.left - to.left;
  const dy = from.top - to.top;
  // A navigation drop may land several screens away. Keep that landing local.
  const close = Math.hypot(dx, dy) < Math.max(220, to.height * 1.6);
  const x = close ? dx : 0;
  const y = close ? dy : -12;
  ornament.animate?.([
    { transform: 'translate(' + x + 'px,' + y + 'px)' },
    { transform: 'translate(0, 0)' },
  ], { duration: 185, easing: 'cubic-bezier(.18,.78,.32,1)' });
}

export default function TaskBoard({ tasks, visibleTasks = tasks, onNewTask, onEditTask, onMoveTask, onDeleteTask, disabled = false, recovery, wake, ambient, children }) {
  const board = useRef(null);
  useSceneryVisibility(board, '#region-todo');
  const fields = useRef({});
  const crownBounds = useRef(null);
  const landing = useRef(null);
  const focusAfterMove = useRef(null);
  const moveLock = useRef(false);
  const [menu, setMenu] = useState(null);
  const [remove, setRemove] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [inFlight, setInFlight] = useState(null);
  const previousTasks = useRef(null);
  const preview = inFlight?.base === tasks ? inFlight.preview : null;
  const displayTasks = preview?.tasks ?? tasks;
  const attachments = preview?.attachments ?? recovery.attachments;
  const layout = useMemo(() => treeLayout(displayTasks, attachments), [displayTasks, attachments]);
  const matches = useMemo(() => new Set(visibleTasks.map(task => task.id)), [visibleTasks]);
  const completedTasks = useMemo(() => displayTasks.filter(task => task.status === 'done' && matches.has(task.id)).reverse(),
    [displayTasks, matches]);
  const [celebrating, setCelebrating] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const locked = disabled || Boolean(inFlight) || Boolean(deleting);
  const menuTask = menu && visibleTasks.find(task => task.id === menu.id);
  const neighbors = menuTask ? layout.regions[menuTask.status].filter(task => matches.has(task.id)) : [];
  if (menuTask?.status === 'done') neighbors.reverse();
  const menuIndex = neighbors.findIndex(task => task.id === menuTask?.id);
  const deleteRecovery = remove && recovery.canRetry && (recovery.pending || !recovery.ready);
  const staleDelete = remove && recovery.ready && !sameTaskContent(remove, tasks.find(item => item.id === remove.id));
  const deleteError = staleDelete
    ? 'This task changed elsewhere. Review its latest version before deleting it.'
    : deleteRecovery ? recovery.error : error;

  useLayoutEffect(() => {
    const crown = board.current.querySelector('#region-done');
    const scene = board.current.closest('.scene-scroll');
    crownBounds.current = crown.getBoundingClientRect();
    const observer = new ResizeObserver(() => {
      const previous = crownBounds.current;
      const rect = crown.getBoundingClientRect();
      const growth = rect.height - previous.height;
      // Editing or completing from a branch can resize the star above the
      // viewport. Keep the branch in place while the offscreen crown changes.
      if (growth && rect.width === previous.width && rect.bottom - growth <= scene.getBoundingClientRect().top) {
        scene.scrollBy({ top: growth, behavior: 'instant' });
      }
      crownBounds.current = rect;
    });
    observer.observe(crown);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    const previous = previousTasks.current;
    previousTasks.current = recovery.ready ? tasks : null;
    // Opening an account or reloading after a conflict establishes a fresh baseline.
    if (!recovery.ready || !previous || previous === tasks) return;
    const completed = newlyCompleted(previous, tasks);
    if (completed.length) setCelebrating(completed);
  }, [tasks, recovery.ready]);

  useLayoutEffect(() => {
    const intent = landing.current;
    if (intent) {
      // A changing star can move the section beneath a stationary pointer.
      const anchor = intent.anchor;
      if (anchor?.node.isConnected) {
        const align = () => {
          const delta = anchor.node.getBoundingClientRect().top - anchor.top;
          if (Math.abs(delta) >= 1) anchor.scene.scrollBy({ top: delta, behavior: 'instant' });
          crownBounds.current = board.current.querySelector('#region-done').getBoundingClientRect();
        };
        align();
        if (intent.source === 'done') {
          // The star measures its remaining names after the move, in a child
          // layout pass. Account for that shrink even when part of the star
          // and the destination branch are on screen together.
          let scroll = anchor.scene.scrollTop;
          const shell = board.current.querySelector('.star-shell');
          requestAnimationFrame(function followSize() {
            if (!anchor.node.isConnected || anchor.scene.scrollTop !== scroll) return;
            align();
            scroll = anchor.scene.scrollTop;
            if (shell.getAnimations().length) requestAnimationFrame(followSize);
          });
        }
      }
      intent.anchor = null;
      const handle = document.getElementById('task-handle-' + intent.id);
      const atDestination = handle?.closest('.tree-region')?.dataset.status === intent.status;
      if (atDestination && intent.from) {
        settleOrnament(board.current, intent.id, intent.from);
        intent.from = null;
      }
      if (!inFlight && !recovery.pending) landing.current = null;
    }
    const next = focusAfterMove.current;
    if (!next || locked) return;
    const trigger = (!next.keyboard && document.getElementById('task-menu-' + next.id))
      || document.getElementById('task-handle-' + next.id);
    focusAfterMove.current = null;
    const rect = trigger?.getBoundingClientRect();
    const port = board.current.closest('.scene-scroll').getBoundingClientRect();
    const visible = rect && rect.top >= port.top && rect.bottom <= port.bottom;
    const target = (trigger && (next.keyboard || visible)) ? trigger : document.getElementById('region-' + next.source);
    target?.focus({ preventScroll: true });
  });

  useEffect(() => {
    if (!celebrating.length) return;
    const timer = setTimeout(() => setCelebrating([]), 3100);
    return () => clearTimeout(timer);
  }, [celebrating]);

  useEffect(() => {
    if (!recovery.error && !disabled) setError('');
  }, [recovery.error, disabled]);

  const closeMenu = useCallback((restore = true) => {
    if (restore) menu?.anchor.focus({ preventScroll: true });
    setMenu(null);
  }, [menu]);

  function openActions(id, anchor, mode = 'activate') {
    if (locked || remove || board.current?.hasAttribute('data-lifting')) return;
    setMenu(current => current?.anchor === anchor && (current.mode === mode || mode === 'hover')
      ? current : { id, anchor, mode });
  }

  function resolvePoint(status, clientX, clientY, task) {
    const field = fields.current[status];
    const rect = field?.node.getBoundingClientRect();
    const displayPins = projectVisiblePins(field?.geometry, layout.regions[status], layout.byId);
    const others = layout.regions[status].filter(other => other.id !== task.id)
      .map(other => displayPins.get(other.id));
    const preferred = rect && Number.isFinite(clientX) && Number.isFinite(clientY)
      ? pixelsToPin(field.geometry ?? rect, { x: clientX - rect.left, y: clientY - rect.top })
      : suggestPosition(status, others, task.id);
    return placePin(field?.geometry, preferred, others);
  }

  async function move(task, status, beforeId = null, focus = false, position, from, swapId) {
    if (locked || moveLock.current) return false;
    const destination = status === 'done' ? undefined : position ?? resolvePoint(status, null, null, task);
    moveLock.current = true;
    closeMenu(false);
    setError('');
    const intent = { id: task.id, source: task.status, status, from, anchor: from && visibleLanding(board.current, status) };
    landing.current = intent;
    try {
      // Land the ornament immediately. Show its brass pin after confirmation.
      const preview = from && moveOnTree({ tasks, attachments: recovery.attachments }, task.id, status, beforeId, destination, swapId);
      setInFlight({ id: task.id, base: tasks, preview });
      await onMoveTask(task.id, status, beforeId, destination, swapId);
      if (focus && focus !== 'jump') {
        focusAfterMove.current = { ...intent, keyboard: focus === 'handle' };
      }
      const region = treeRegions.find(item => item.status === status);
      setMessage(status === 'done' ? task.title + ' collected by the star.'
        : task.title + ' hung in ' + region.title + '.');
      return true;
    } catch (cause) {
      intent.from = null;
      if (from && board.current) intent.anchor = visibleLanding(board.current, status);
      setError(cause.message || 'The task could not be moved. Please try again.');
      return false;
    } finally {
      moveLock.current = false;
      setInFlight(null);
    }
  }

  function reorder(direction) {
    const neighbor = neighbors[menuIndex + direction];
    if (neighbor) move(menuTask, menuTask.status, null, true, layout.byId.get(neighbor.id), null, neighbor.id);
  }

  async function confirmDelete() {
    if (!remove || locked || staleDelete) return;
    const task = remove;
    setDeleting(task.id);
    setError('');
    try {
      if (allowMotion(board.current)) await new Promise(resolve => setTimeout(resolve, 170));
      await onDeleteTask(task.id);
      setRemove(null);
      setMessage(`${task.title} deleted.`);
      requestAnimationFrame(() => document.getElementById(`region-${task.status}`)?.focus({ preventScroll: true }));
    } catch (cause) {
      setError(cause.message || 'The task could not be deleted. Please try again.');
    } finally {
      setDeleting(null);
    }
  }

  async function retryDeletion() {
    if (deleting || recovery.saving) return;
    const retryingSave = recovery.pending;
    const task = remove;
    setDeleting(task.id);
    setError('');
    try {
      const recovered = await recovery.retry();
      if (recovered && retryingSave) {
        setRemove(null);
        setMessage(`${task.title} deleted.`);
        requestAnimationFrame(() => document.getElementById(`region-${task.status}`)?.focus({ preventScroll: true }));
      }
    } finally {
      setDeleting(null);
    }
  }

  const drag = useCardDrag({
    board, fields, tasks, locked, onMove: move, announce: setMessage, closeMenu, openActions, resolvePoint,
    getPosition: id => layout.byId.get(id),
  });
  const dragged = drag.lift?.task.id;
  const target = drag.lift?.target;

  function renderActiveRegion({ status, title, empty }) {
    const occupants = layout.regions[status];
    const visible = occupants.filter(task => matches.has(task.id)).length;
    return <TreeZone status={status} visible={visible} total={occupants.length} highlighted={target?.status === status} ambient={ambient}>
      <BranchField registry={fields} tasks={occupants} positions={layout.byId} savingPin={preview ? inFlight.id : null}
        {...{ status, title, matches, dragged, deleting, locked, menu, openActions, drag }} />
      {!visible && <p className="region-empty">{occupants.length ? 'No matching tasks.' : empty}</p>}
      {status === 'todo' && <TreeGifts onNewTask={() => onNewTask('todo')} disabled={locked} />}
    </TreeZone>;
  }

  return <div className="task-board" ref={board} data-lifting={drag.lift ? true : undefined} data-drag-region={target?.status} tabIndex={-1}>
    <span className="sr-only" id="task-drag-instructions">Drag anywhere in an active level to hang an ornament, or onto the gold star to complete it. Press Space to pick up a completed name or an ornament cap. Up and Down change levels. Shift and the arrow keys adjust the pin position. Press Space or Enter to drop, or Escape to cancel.</span>
    <div className="tree-stage">
      <div className="outdoor-zones">
        <OutdoorSky />
        <TreeZone status="done" visible={completedTasks.length} total={layout.regions.done.length}>
          <TreeCanopy wake={wake} celebrating={celebrating} completedTasks={completedTasks}
            totalCompleted={layout.regions.done.length} highlighted={target?.status === 'done' && drag.lift?.task.status !== 'done'}
            draggedId={dragged}
            onPointerDown={drag.pointerDown} onPickUp={drag.pickUp}
            disabled={locked} onEditTask={onEditTask} menuId={menu?.id}
            onActions={openActions} />
        </TreeZone>
        {renderActiveRegion(cityRegion)}
        <OutdoorSnow ambient={ambient} />
      </div>
      {renderActiveRegion(roomRegion)}
      {children}
    </div>
    {drag.lift && createPortal(<div ref={drag.overlay} className="task-drag-overlay" data-drag-overlay="" style={{ width: drag.lift.width }} aria-hidden="true" inert>
      <TaskOrnament task={drag.lift.task} preview />
      {target?.status === 'done' && drag.lift.task.status !== 'done' && <span className="star-drop-reward">Drop to complete</span>}
    </div>, board.current.closest('.study'))}
    <span className="board-live" role="status">{message}</span>
    {error && !remove && !recovery.error && <p className="task-form-error" role="alert">{error}</p>}
    {menuTask && <TaskActions key={menu.id} anchor={menu.anchor} mode={menu.mode} task={menuTask} onClose={closeMenu} onEdit={() => { closeMenu(); onEditTask(menuTask); }} onMove={status => move(menuTask, status, null, true)} onReorder={reorder} hasPrevious={menuIndex > 0} hasNext={menuIndex < neighbors.length - 1} onDelete={() => { closeMenu(); setError(''); setRemove(menuTask); }} />}
    {remove && <Dialog title="Delete task?" onClose={() => { if (!deleting) { setRemove(null); setError(''); } }}>
      <p className="delete-description">Remove <strong>“{remove.title}”</strong> from your tree? This action is permanent.</p>
      {deleteError && <p className="task-form-error" role="alert">{deleteError}</p>}
      <div className="task-form-actions">
        <button className="task-secondary" type="button" data-initial-focus disabled={Boolean(deleting)} onClick={() => {
          if (recovery.pending) recovery.discardPending();
          setRemove(null);
          setError('');
        }}>Keep task</button>
        {deleteRecovery
          ? <button className="task-destructive" type="button" disabled={Boolean(deleting) || recovery.saving} onClick={retryDeletion}>{recovery.pending ? 'Retry deletion' : 'Reload tree'}</button>
          : <button className="task-destructive" type="button" disabled={locked || staleDelete} onClick={confirmDelete}>{deleting ? 'Deleting…' : 'Delete task'}</button>}
      </div>
    </Dialog>}
  </div>;
}
