import assert from 'node:assert/strict';
import test from 'node:test';
import { sameTaskContent, newlyCompleted } from '../src/components/boardView.js';

test('an unchanged reloaded task can still be edited, but a concurrent change or deletion blocks stale edits', () => {
  const task = { id: 'one', title: 'Old title', description: '', priority: 'low', status: 'todo', tag: 'Study' };
  assert.equal(sameTaskContent(task, { ...task }), true);
  for (const key of Object.keys(task)) {
    assert.equal(sameTaskContent(task, { ...task, [key]: 'changed' }), false);
  }
  assert.equal(sameTaskContent(task, undefined), false);
});

test('completion is recognized for an edited status and skipped for existing completed tasks', () => {
  const previous = [{ id: 'old', status: 'done' }, { id: 'edited', status: 'progress' }];
  const next = [{ id: 'old', status: 'done' }, { id: 'edited', status: 'done' }];
  assert.deepEqual(newlyCompleted(previous, next), ['edited']);
  assert.deepEqual(newlyCompleted(next, next), []);
});
