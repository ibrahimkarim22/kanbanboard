import { useState } from 'react';
import { treeRegions, sameTaskContent } from './boardView.js';
import Dialog from './Dialog.jsx';
import Icon from './Icon.jsx';

export default function TaskEditor({ task = null, currentTask, status = 'todo', onClose, onSave, recovery }) {
  const [title, setTitle] = useState(task?.title ?? '');
  const [description, setDescription] = useState(task?.description ?? '');
  const [priority, setPriority] = useState(task?.priority ?? 'medium');
  const [region, setRegion] = useState(task?.status ?? status);
  const [tag, setTag] = useState(task?.tag ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const busy = saving || recovery.saving;
  const recoverable = recovery.canRetry && (recovery.pending || !recovery.ready);
  const stale = task && recovery.ready && !sameTaskContent(task, currentTask);
  const unavailable = busy || recoverable || !recovery.ready;
  const message = stale
    ? 'This task changed elsewhere. Copy any draft text you want to keep, then reopen the task to review the latest version.'
    : recoverable ? recovery.error : error;
  const cancelLabel = recovery.pending ? 'Back to tree' : stale || recoverable ? 'Discard draft' : 'Cancel';

  async function retry() {
    if (busy) return;
    const retryingSave = recovery.pending;
    setSaving(true);
    setError('');
    try {
      const recovered = await recovery.retry();
      if (recovered && retryingSave) onClose();
    } finally {
      setSaving(false);
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (unavailable || stale) return;
    if (!title.trim()) {
      setError('Give your task a title.');
      event.currentTarget.elements.title.focus();
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave({ title: title.trim(), description: description.trim(), priority, status: region, tag: tag.trim() });
      onClose();
    } catch (cause) {
      setError(cause.message || 'Your task could not be saved. Please try again.');
      setSaving(false);
    }
  }

  return <Dialog title={task ? 'Edit task' : 'New task'} onClose={() => { if (!busy) onClose(); }}>
    <form className="task-form" onSubmit={submit}>
      <fieldset disabled={busy || recovery.pending} className="task-fields">
        <label>Task title<textarea name="title" required data-initial-focus rows={Math.min(5, Math.max(1, Math.ceil((task?.title.length || 0) / 34)))} value={title}
          onChange={event => setTitle(event.target.value.replace(/[\r\n]+/g, ' '))}
          onKeyDown={event => {
            if (event.key === 'Enter' && !event.nativeEvent.isComposing) { event.preventDefault(); event.currentTarget.form.requestSubmit(); }
          }} placeholder="What would you like to do?" /></label>
        <label><span>Description <small>(optional)</small></span><textarea name="description" rows="3" value={description} onChange={event => setDescription(event.target.value)} /></label>
        <div className="task-field-pair">
          <label>Priority<select value={priority} onChange={event => setPriority(event.target.value)}>
            <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
          </select></label>
          <label>Tree region<select value={region} onChange={event => setRegion(event.target.value)}>
            {treeRegions.map(item => <option key={item.status} value={item.status}>{item.title}</option>)}
          </select></label>
        </div>
        <label><span>Label <small>(optional)</small></span><input name="tag" value={tag} onChange={event => setTag(event.target.value)} placeholder="e.g. Research" /></label>
      </fieldset>
      {message && <p role="alert" className="task-form-error">{message}</p>}
      <div className="task-form-actions">
        <button type="button" className="task-secondary" onClick={onClose} disabled={busy}>
          {cancelLabel}
        </button>
        {recoverable
          ? <button type="button" className="task-primary" disabled={busy} onClick={retry}>{recovery.pending ? 'Retry save' : 'Reload tree'}</button>
          : <button type="submit" className="task-primary" disabled={unavailable || stale}>
            <Icon name="feather" size={17} />{busy ? 'Saving…' : task ? 'Save changes' : 'Create task'}
          </button>}
      </div>
    </form>
  </Dialog>;
}
