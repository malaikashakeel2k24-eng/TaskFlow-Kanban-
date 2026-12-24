const statuses = ['todo', 'doing', 'done'];

let tasks = [
  { id: 1, title: 'Design Kanban Wireframe', priority: 'high', status: 'todo' },
  { id: 2, title: 'Setup GitHub Repository', priority: 'medium', status: 'todo' },
  { id: 3, title: 'Add JavaScript Interactivity', priority: 'high', status: 'doing' },
  { id: 4, title: 'Complete Week 1 HTML & CSS', priority: 'low', status: 'done' }
];

const board = document.getElementById('board');
const addTaskForm = document.getElementById('add-task-form');
const titleInput = document.getElementById('task-title-input');
const priorityInput = document.getElementById('task-priority-input');

function render() {
  statuses.forEach(status => {
    const listEl = document.getElementById(`list-${status}`);
    const countEl = document.getElementById(`count-${status}`);
    listEl.innerHTML = '';

    const filteredTasks = tasks.filter(task => task.status === status);
    countEl.textContent = filteredTasks.length;

    filteredTasks.forEach(task => {
      const statusIndex = statuses.indexOf(task.status);
      const canMoveLeft = statusIndex > 0;
      const canMoveRight = statusIndex < statuses.length - 1;

      const card = document.createElement('article');
      card.className = 'task-card';
      card.innerHTML = `
        <span class="priority priority-${task.priority}">
          ${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
        </span>
        <h3 class="task-title">${task.title}</h3>
        <div class="card-actions">
          <div class="move-btns">
            ${canMoveLeft ? `<button class="action-btn" data-action="left" data-id="${task.id}">← Left</button>` : ''}
            ${canMoveRight ? `<button class="action-btn" data-action="right" data-id="${task.id}">Right →</button>` : ''}
          </div>
          <button class="action-btn delete-btn" data-action="delete" data-id="${task.id}">Delete</button>
        </div>
      `;
      listEl.appendChild(card);
    });
  });
}

// Add new task
addTaskForm.addEventListener('submit', event => {
  event.preventDefault();
  const title = titleInput.value.trim();

  if (!title) {
    alert('Please enter a task title!');
    return;
  }

  tasks.push({
    id: Date.now(),
    title: title,
    priority: priorityInput.value,
    status: 'todo'
  });

  titleInput.value = '';
  render();
});

// Event delegation for Move Left, Move Right, and Delete
board.addEventListener('click', event => {
  const btn = event.target.closest('button[data-action]');
  if (!btn) return;

  const action = btn.dataset.action;
  const id = Number(btn.dataset.id);
  const taskIndex = tasks.findIndex(t => t.id === id);
  if (taskIndex === -1) return;

  if (action === 'delete') {
    if (confirm('Are you sure you want to delete this task?')) {
      tasks.splice(taskIndex, 1);
      render();
    }
  } else if (action === 'left' || action === 'right') {
    const currentStatusIndex = statuses.indexOf(tasks[taskIndex].status);
    const nextIndex = action === 'right' ? currentStatusIndex + 1 : currentStatusIndex - 1;

    if (nextIndex >= 0 && nextIndex < statuses.length) {
      tasks[taskIndex].status = statuses[nextIndex];
      render();
    }
  }
});

// Initial render
render();
