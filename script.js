let tasks = JSON.parse(localStorage.getItem("taskflow")) || [];

/* ========== SCREEN CONTROL ========== */
function enterApp() {
  document.getElementById("homeScreen").classList.add("hidden");
  document.getElementById("appScreen").classList.remove("hidden");

  renderTasks();
  updateHomeStats();
  checkReminders(); // NEW
}

/* ========== SAVE ========== */
function save() {
  localStorage.setItem("taskflow", JSON.stringify(tasks));
  updateHomeStats();
}

/* ========== ADD TASK (WITH DATE) ========== */
function addTask() {
  const input = document.getElementById("taskInput");
  const dateInput = document.getElementById("taskDate");

  const text = input.value.trim();
  const date = dateInput.value;

  if (!text) return;

  tasks.push({
    id: Date.now(),
    text,
    completed: false,
    date: date || null,
    reminded: false
  });

  input.value = "";
  dateInput.value = "";

  save();
  renderTasks();
}

/* ========== TOGGLE COMPLETE ========== */
function toggleTask(id) {
  tasks = tasks.map(t =>
    t.id === id ? { ...t, completed: !t.completed } : t
  );

  save();
  renderTasks();
}

/* ========== DELETE TASK ========== */
function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  save();
  renderTasks();
}

/* ========== RENDER TASKS ========== */
function renderTasks() {
  const list = document.getElementById("taskList");
  list.innerHTML = "";

  tasks.forEach(task => {
    const li = document.createElement("li");

    li.innerHTML = `
      <span style="text-decoration:${task.completed ? 'line-through' : 'none'}">
        ${task.text}
        ${task.date ? `<small> (Due: ${task.date})</small>` : ""}
      </span>

      <div>
        <button onclick="toggleTask(${task.id})">✔</button>
        <button onclick="deleteTask(${task.id})">❌</button>
      </div>
    `;

    list.appendChild(li);
  });
}

/* ========== HOME STATS ========== */
function updateHomeStats() {
  document.getElementById("totalTasks").innerText = tasks.length;

  document.getElementById("completedTasks").innerText =
    tasks.filter(t => t.completed).length;

  document.getElementById("pendingTasks").innerText =
    tasks.filter(t => !t.completed).length;
}

/* ========== REMINDER SYSTEM ========== */
function checkReminders() {
  const today = new Date().toISOString().split("T")[0];

  tasks.forEach(task => {
    if (
      task.date &&
      task.date === today &&
      !task.completed &&
      !task.reminded
    ) {
      alert(`Reminder: "${task.text}" is due today!`);
      task.reminded = true;
    }
  });

  save();
}

/* INIT */
updateHomeStats();