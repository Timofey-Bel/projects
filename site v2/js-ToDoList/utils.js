import { doneSvg, pinnedSvg, delSvg, editSvg } from "./svg.js"

export function getTasksLocalStorage() {
    const tasksJSON = localStorage.getItem('tasks')
    return tasksJSON ? JSON.parse(tasksJSON) : []
}

export function setTasksLocalStorage(tasks) {
    localStorage.setItem('tasks', JSON.stringify(tasks))
}

export function generateUniqueId() {
    const timestap = Date.now()
    const randomPart = Math.floor(Math.random() * 10000)
    const randomPartTwo = Math.floor(Math.random() * 10000)
    return timestap + randomPart + randomPartTwo
}

export function updateListTasks() {
    document.querySelector('.output').textContent = ''
    const arrayTasksLS = getTasksLocalStorage()
    renderTasks(arrayTasksLS)
}


function renderTasks(tasks) {
    if (!tasks || !tasks.length) return;

    tasks.sort((a, b) => {
        if (a.done !== b.done) {
            return a.done ? 1 : -1;
        }
        if (a.pinned !== b.pinned) {
            return a.pinned ? -1 : 1;
        }
        return a.position - b.position;
    })
    .forEach((value, i) => {
        const { id, task, pinned, done } = value;
        const item = 
            `
            <div class="task ${done ? 'done' : ''} ${pinned ? 'pinned' : ''}" data-task-id="${id}" draggable="true">
                <p class="task__text">${task}</p>
                <span class="task__index ${done ? 'none' : ''}">${i + 1}</span>
                <div class="task__btns">
                    <button class="task__done ${done ? 'active' : ''}">${doneSvg}</button>
                    <button class="task__pinned ${pinned ? 'active' : ''}">${pinnedSvg}</button>
                    <button class="task__edit">${editSvg}</button>
                    <button class="task__del">${delSvg}</button>
                </div>
            </div>
            `
        document.querySelector('.output').insertAdjacentHTML('beforeend', item)
    });

    activationDrag()

}

function activationDrag() { 
    const tasks = [...document.querySelectorAll('.task')]
    
    tasks.forEach(item => {
        item.addEventListener('dragstart', () => {
            setTimeout(() => item.classList.add('dragging'), 0)
        })
        item.addEventListener('dragend', () => {
            item.classList.remove('dragging')
            if (tasks.length > 1) {
                savePositionTask()
            }
        })
    })
}

function savePositionTask() {
    const arrayTasksLS = getTasksLocalStorage()
    const tasks = [...document.querySelectorAll('.task')]
    
    tasks.forEach((item, i) => {
        const id = Number(item.dataset.taskId)
        const index = arrayTasksLS.findIndex(value => value.id === id)
        if (index !== -1) {
            arrayTasksLS[index].position = i
        }
    })

    setTasksLocalStorage(arrayTasksLS)
    updateListTasks()
}

export function initSortableList(event) {
    event.preventDefault()

    const output = document.querySelector('.output')
    const draggingItem = document.querySelector('.dragging')
    let siblings = [...output.querySelectorAll('.task:not(.dragging)')]

    let nextSibling = siblings.find(siblings => {
        return event.clientY <= siblings.offsetTop + siblings.offsetHeight / 2
    })
    output.insertBefore(draggingItem, nextSibling)

}

const todos = getTasksLocalStorage()

// Функция для поиска по списку дел
function searchTodos(query) {
    
  const lowerCaseQuery = query.trim().toLowerCase();
  // Фильтруем массив todos, оставляя только те элементы, которые содержат подстроку запроса
  const results = todos.filter(todo => todo.task.toLowerCase().includes(lowerCaseQuery));

  return results;
}

const searchInput = document.getElementById("searchInput"); // Получаем элемент поля ввода
const resultsContainer = document.querySelector('.form__textarea');

searchInput.addEventListener("keydown", (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    e.stopPropagation()
    if (searchInput.value.trim().length < 1) {
      updateListTasks()  
    }
  }
filterTasks()
});

function filterTasks() {
    if (searchInput.value.trim().length < 1) {
    return;
  } 
  const query = searchInput.value;
  const searchResults = searchTodos(query);
  document.querySelector('.output').innerHTML = ''
  renderTasks(searchResults);
    if (searchInput.value.trim().length < 1) {
       renderTasks(searchResults); 
    }
    
}

function displayResults(results) {
  resultsContainer.innerHTML = ""; // Очищаем предыдущие результаты
  if (results.length > 0) {
    results.forEach(result => {
      const listItem = document.createElement("li");
      listItem.textContent = result;
      resultsContainer.appendChild(listItem);
    });
  } else {
    resultsContainer.textContent = "Ничего не найдено";
  }
}

document.querySelector('.searchLogo').addEventListener('click', function() {
  filterTasks()
})

document.querySelector('.clear-btn').addEventListener('click', function() {
  searchInput.value = '';
  updateListTasks();
  searchInput.focus();
})