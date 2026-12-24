const statuses = ['todo', 'doing', 'done'];
const STORAGE_KEY = 'taskflow_tasks_v1';

// Load saved tasks or fallback to empty array
let tasks = [];
try {
  const saved = localStorage.getItem(STORAGE_KEY);
  tasks = saved ? JSON.parse(saved) : [];
} catch (error) {
  tasks = [];
}

let searchQuery = '';

const board = document.getElementById('board');
const addTaskForm = document.getElementById('add-task-form');
const titleInput = document.getElementById('task-title-input');
const priorityInput = document.getElementById('task-priority-input');
const searchInput = document.getElementById('search-input');
const importBtn = document.getElementById('import-btn');
const statusMessage = document.getElementById('status-message');

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function showStatus(text, isError = false) {
  statusMessage.textContent = text;
  statusMessage.className = isError ? 'status-message status-error' : 'status-message status-success';
}

function render() {
  const query = searchQuery.toLowerCase().trim();

  statuses.forEach(status => {
    const listEl = document.getElementById(`list-${status}`);
    const countEl = document.getElementById(`count-${status}`);
    listEl.innerHTML = '';

    const visibleTasks = tasks.filter(task => {
      const matchesStatus = task.status === status;
      const matchesSearch = task.title.toLowerCase().includes(query);
      return matchesStatus && matchesSearch;
    });

    countEl.textContent = visibleTasks.length;

    visibleTasks.forEach(task => {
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
    showStatus('Please enter a task title!', true);
    return;
  }

  tasks.push({
    id: Date.now(),
    title: title,
    priority: priorityInput.value,
    status: 'todo'
  });

  saveTasks();
  titleInput.value = '';
  showStatus('');
  render();
});

// Move and Delete tasks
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
      saveTasks();
      render();
    }
  } else if (action === 'left' || action === 'right') {
    const currentStatusIndex = statuses.indexOf(tasks[taskIndex].status);
    const nextIndex = action === 'right' ? currentStatusIndex + 1 : currentStatusIndex - 1;

    if (nextIndex >= 0 && nextIndex < statuses.length) {
      tasks[taskIndex].status = statuses[nextIndex];
      saveTasks();
      render();
    }
  }
});

// Live search filter
searchInput.addEventListener('input', event => {
  searchQuery = event.target.value;
  render();
});

// Import sample tasks from JSONPlaceholder API
importBtn.addEventListener('click', async () => {
  importBtn.disabled = true;
  importBtn.textContent = 'Importing...';
  showStatus('');

  try {
    const response = await fetch('https://jsonplaceholder.typicode.com/todos?_limit=5');
    if (!response.ok) {
      throw new Error('Failed to fetch sample tasks.');
    }

    const data = await response.json();
    const importedTasks = data.map((item, index) => ({
      id: Date.now() + index,
      title: item.title,
      priority: 'medium',
      status: item.completed ? 'done' : 'todo'
    }));

    tasks = [...tasks, ...importedTasks];
    saveTasks();
    render();
    showStatus('5 sample tasks imported successfully!');
  } catch (error) {
    showStatus('Could not import sample tasks. Please check your internet connection.', true);
  } finally {
    importBtn.disabled = false;
    importBtn.textContent = 'Import sample tasks';
  }
});

// Initial render
render();
