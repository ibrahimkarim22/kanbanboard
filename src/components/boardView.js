export const treeRegions = [
  { status: 'done', title: 'Completed', icon: 'sprig' },
  { status: 'progress', title: 'In Progress', icon: 'hourglass', empty: 'Move a task here when you begin.' },
  { status: 'todo', title: 'To Do', icon: 'feather', empty: 'Unwrap the gift below to add a task.' },
];

// Both the level shortcut and a held ornament should arrive at the painted
// star. Its position in the sky changes as completed names expand it.
export function centeredSceneOffset(viewport, element) {
  const bounds = element.getBoundingClientRect();
  const header = parseFloat(getComputedStyle(viewport).scrollPaddingTop);
  return viewport.scrollTop + bounds.top - viewport.getBoundingClientRect().top +
    bounds.height / 2 - (viewport.clientHeight + header) / 2;
}

const editableFields = ['id', 'title', 'description', 'status', 'priority', 'tag'];

export function sameTaskContent(original, current) {
  return Boolean(original && current && editableFields.every(key => original[key] === current[key]));
}

export function newlyCompleted(previous, current) {
  const alreadyDone = new Set(previous.filter(task => task.status === 'done').map(task => task.id));
  return current.filter(task => task.status === 'done' && !alreadyDone.has(task.id)).map(task => task.id);
}
