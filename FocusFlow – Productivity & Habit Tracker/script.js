// script.js
const habitInput = document.getElementById("habitInput");
const addHabitBtn = document.getElementById("addHabitBtn");
const habitList = document.getElementById("habitList");
const quote = document.getElementById("quote");
const progressFill = document.getElementById("progressFill");
const progressText = document.getElementById("progressText");
const startTimerBtn = document.getElementById("startTimerBtn");
const resetTimerBtn = document.getElementById("resetTimerBtn");
const timerDisplay = document.getElementById("timerDisplay");

let habits = JSON.parse(localStorage.getItem("habits")) || [];
let timerInterval = null;
let timeLeft = 25 * 60; // 25 minutes
let isTimerRunning = false;

const motivationalQuotes = [
  "“Focus on progress, not perfection.”",
  "“Small steps every day lead to big results.”",
  "“Discipline is the bridge between goals and accomplishment.”",
  "“Don’t watch the clock; do what it does. Keep going.”",
  "“Success is the sum of small efforts repeated daily.”"
];

function updateQuote() {
  const random = Math.floor(Math.random() * motivationalQuotes.length);
  quote.textContent = motivationalQuotes[random];
  quote.classList.add("fade-change");
  setTimeout(() => quote.classList.remove("fade-change"), 1000);
}
setInterval(updateQuote, 5000);

// --- Progress / Habits ---
function updateProgress() {
  const totalHabits = habits.length;
  const completedHabits = habits.filter(habit => habit.completed).length;
  const progress = totalHabits ? (completedHabits / totalHabits) * 100 : 0;
  progressFill.style.width = `${progress}%`;
  progressText.textContent = `${Math.round(progress)}% Complete`;
}

function saveHabits() {
  localStorage.setItem("habits", JSON.stringify(habits));
}

function renderHabits() {
  habitList.innerHTML = "";
  habits.forEach((habit, index) => {
    const div = document.createElement("div");
    div.className = "habit" + (habit.completed ? " completed" : "");
    // create editable span (but prevent editing when completed)
    const span = document.createElement("span");
    span.contentEditable = !habit.completed;
    span.textContent = habit.text;
    span.setAttribute("role", "textbox");
    span.addEventListener("blur", () => editHabit(index, span.textContent));
    span.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        span.blur();
      }
    });

    const controls = document.createElement("div");

    const toggleBtn = document.createElement("button");
    toggleBtn.textContent = habit.completed ? "Undo" : "Done";
    toggleBtn.addEventListener("click", () => toggleHabit(index));

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => deleteHabit(index));

    controls.appendChild(toggleBtn);
    controls.appendChild(deleteBtn);

    div.appendChild(span);
    div.appendChild(controls);
    habitList.appendChild(div);

    // small animation delay
    setTimeout(() => {
      div.style.opacity = "1";
      div.style.transform = "scale(1)";
    }, 100 + index * 30);
  });
  saveHabits();
  updateProgress();
}

function addHabit() {
  const text = habitInput.value.trim();
  if (text) {
    habits.push({ text, completed: false });
    habitInput.value = "";
    renderHabits();
  }
}

function editHabit(index, newText) {
  const text = newText.trim();
  if (text) {
    habits[index].text = text;
    renderHabits();
  } else {
    // if cleared, delete the habit
    deleteHabit(index);
  }
}

function toggleHabit(index) {
  habits[index].completed = !habits[index].completed;
  renderHabits();
}

function deleteHabit(index) {
  habits.splice(index, 1);
  renderHabits();
}

// allow Enter key to add habit
habitInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    addHabit();
  }
});

addHabitBtn.addEventListener("click", addHabit);

// --- Timer functions ---
function updateTimerDisplay() {
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  timerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

function startTimer() {
  if (!isTimerRunning) {
    // prevent duplicate intervals
    if (timerInterval) clearInterval(timerInterval);
    isTimerRunning = true;
    startTimerBtn.textContent = "Pause";
    startTimerBtn.setAttribute("aria-pressed", "true");
    timerInterval = setInterval(() => {
      timeLeft--;
      updateTimerDisplay();
      if (timeLeft <= 0) {
        clearInterval(timerInterval);
        timerInterval = null;
        isTimerRunning = false;
        startTimerBtn.textContent = "Start";
        startTimerBtn.setAttribute("aria-pressed", "false");
        timeLeft = 25 * 60;
        updateTimerDisplay();
        try { new Notification("Pomodoro session complete!"); } catch (e) {}
        alert("Pomodoro session complete!");
      }
    }, 1000);
  } else {
    clearInterval(timerInterval);
    timerInterval = null;
    isTimerRunning = false;
    startTimerBtn.textContent = "Start";
    startTimerBtn.setAttribute("aria-pressed", "false");
  }
}

function resetTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
  isTimerRunning = false;
  startTimerBtn.textContent = "Start";
  startTimerBtn.setAttribute("aria-pressed", "false");
  timeLeft = 25 * 60;
  updateTimerDisplay();
}

startTimerBtn.addEventListener("click", startTimer);
resetTimerBtn.addEventListener("click", resetTimer);

// initial render
updateTimerDisplay();
renderHabits();
