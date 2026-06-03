document.addEventListener('DOMContentLoaded', () => {
    // --- STATE ---
    let tasks = JSON.parse(localStorage.getItem('taskflow_tasks')) || [];
    let currentFilter = 'all';

    // --- ELEMENTS ---
    const taskInput = document.getElementById('taskInput');
    const dateInput = document.getElementById('dateInput');
    const addBtn = document.getElementById('addBtn');
    const taskList = document.getElementById('taskList');
    const searchInput = document.getElementById('searchInput');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const emptyState = document.getElementById('emptyState');

    // --- FUNCTIONS ---

    function saveTasks() {
        localStorage.setItem('taskflow_tasks', JSON.stringify(tasks));
        renderTasks();
    }

    function addTask() {
        const text = taskInput.value.trim();
        const date = dateInput.value;

        if (text === '') {
            alert('Please enter a task first!');
            return;
        }

        const newTask = {
            id: Date.now(),
            text: text,
            completed: false,
            dueDate: date,
            createdAt: new Date().toISOString()
        };

        tasks.unshift(newTask);
        saveTasks();
        
        taskInput.value = '';
        dateInput.value = '';
        taskInput.focus();
    }

    function deleteTask(id) {
        if (confirm('Delete this task?')) {
            tasks = tasks.filter(t => t.id !== id);
            saveTasks();
        }
    }

    function toggleComplete(id) {
        const task = tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            saveTasks();
        }
    }

    function getDateStatus(dateString) {
        if (!dateString) return null;

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const dueDate = new Date(dateString);
        dueDate.setHours(0, 0, 0, 0);

        const diffTime = dueDate - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays < 0) return 'overdue';
        if (diffDays === 0) return 'due-today';
        if (diffDays === 1) return 'due-tomorrow';
        if (diffDays <= 3) return 'due-soon';
        return 'normal';
    }

    function formatDate(dateString) {
        const date = new Date(dateString);
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        today.setHours(0, 0, 0, 0);
        tomorrow.setHours(0, 0, 0, 0);
        const due = new Date(dateString);
        due.setHours(0, 0, 0, 0);

        if (due.getTime() === today.getTime()) return 'Today';
        if (due.getTime() === tomorrow.getTime()) return 'Tomorrow';

        const options = { day: 'numeric', month: 'short' };
        return date.toLocaleDateString('en-US', options);
    }

    function renderTasks() {
        taskList.innerHTML = '';
        
        let filteredTasks = tasks.filter(task => {
            if (currentFilter === 'active' && task.completed) return false;
            if (currentFilter === 'completed' && !task.completed) return false;
            
            const searchText = searchInput.value.toLowerCase();
            if (searchText && !task.text.toLowerCase().includes(searchText)) return false;
            
            return true;
        });

        if (filteredTasks.length === 0) {
            emptyState.style.display = 'block';
        } else {
            emptyState.style.display = 'none';
        }

        filteredTasks.forEach(task => {
            const li = document.createElement('li');
            
            let statusClass = '';
            let dateStatus = null;
            
            if (task.dueDate && !task.completed) {
                dateStatus = getDateStatus(task.dueDate);
                if (dateStatus === 'overdue') statusClass = 'overdue';
                else if (dateStatus === 'due-soon' || dateStatus === 'due-today' || dateStatus === 'due-tomorrow') statusClass = 'due-soon';
            }
            
            if (task.completed) statusClass += ' completed';
            
            li.className = `task-item ${statusClass}`.trim();
            
            let dateBadge = '';
            if (task.dueDate) {
                const formattedDate = formatDate(task.dueDate);
                let badgeClass = 'task-date';
                let icon = '';
                
                if (dateStatus === 'overdue') {
                    badgeClass += ' overdue';
                    icon = '<i class="fas fa-exclamation-triangle"></i> ';
                } else if (dateStatus === 'due-today') {
                    badgeClass += ' overdue';
                    icon = '<i class="fas fa-clock"></i> ';
                } else if (dateStatus === 'due-tomorrow' || dateStatus === 'due-soon') {
                    badgeClass += ' due-soon';
                    icon = '<i class="fas fa-bell"></i> ';
                }
                
                dateBadge = `<span class="${badgeClass}">${icon}${formattedDate}</span>`;
            }

            li.innerHTML = `
                <div class="task-content">
                    <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
                    <span class="task-text">${task.text}</span>
                    ${dateBadge}
                </div>
                <div class="task-actions">
                    <button class="action-btn btn-delete"><i class="fas fa-trash"></i></button>
                </div>
            `;

            const checkbox = li.querySelector('.task-checkbox');
            const deleteBtn = li.querySelector('.btn-delete');
            const taskContent = li.querySelector('.task-content');

            checkbox.addEventListener('change', () => toggleComplete(task.id));
            taskContent.addEventListener('click', (e) => {
                if (!e.target.closest('.task-actions')) {
                    toggleComplete(task.id);
                }
            });
            deleteBtn.addEventListener('click', () => deleteTask(task.id));

            taskList.appendChild(li);
        });
    }

    // --- EVENT LISTENERS ---

    addBtn.addEventListener('click', addTask);

    taskInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') addTask();
    });

    searchInput.addEventListener('input', renderTasks);

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderTasks();
        });
    });

    // Init
    renderTasks();
});