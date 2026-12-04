export function filterTasks(tasks, search, priority) {
  const query = search.trim().toLocaleLowerCase()
  return tasks.filter(task => {
    const matchesPriority = priority === 'all' || task.priority === priority
    return matchesPriority && [task.title, task.description, task.tag].some(
      value => (value ?? '').toLocaleLowerCase().includes(query),
    )
  })
}
