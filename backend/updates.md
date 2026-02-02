📋 GRADIA CALENDAR & TASK SYSTEM - COMPLETE SPECIFICATION
Implementation Guide for AI Agent
This document contains complete specifications for implementing the Calendar-Dashboard integration, Task Timer system, and Enhanced Weekly Reports with PDF export.

📌 TABLE OF CONTENTS

Calendar-Dashboard Integration
Task Timer System (Countdown Mode)
Enhanced Weekly Reports
API Endpoint Updates Required
Database Schema Updates
Frontend Implementation Details
Testing Checklist


1. CALENDAR-DASHBOARD INTEGRATION
1.1 Shared Data Source
Backend API Endpoints:
GET    /api/tasks                    - Fetch all user tasks
POST   /api/tasks                    - Create new task
GET    /api/tasks/calendar           - Get tasks for date range
POST   /api/tasks/:id/complete       - Mark task complete
PUT    /api/tasks/:id                - Update task
DELETE /api/tasks/:id                - Delete task
POST   /api/tasks/:id/start          - Start task timer (NEW)
POST   /api/tasks/:id/pause          - Pause task timer (NEW)
POST   /api/tasks/:id/resume         - Resume task timer (NEW)
POST   /api/tasks/:id/stop           - Stop task timer (NEW)
1.2 Real-Time Sync Between Pages
Use BroadcastChannel API for instant cross-page synchronization:
javascript// js/utils/task-sync.js

const taskChannel = new BroadcastChannel('gradia_tasks');

// Broadcast when tasks are modified
function broadcastTaskUpdate(eventType, taskId = null) {
  taskChannel.postMessage({
    type: eventType, // 'CREATED', 'UPDATED', 'DELETED', 'COMPLETED', 'STARTED', 'STOPPED'
    taskId: taskId,
    timestamp: Date.now()
  });
}

// Listen for updates on all pages (Dashboard, Calendar)
taskChannel.onmessage = async (event) => {
  console.log('Task update received:', event.data);
  
  switch(event.data.type) {
    case 'CREATED':
    case 'UPDATED':
    case 'DELETED':
    case 'COMPLETED':
      await refreshTasks(); // Reload task list from API
      break;
    case 'STARTED':
    case 'STOPPED':
      await updateTaskTimer(event.data.taskId);
      break;
  }
};

// Fallback: localStorage event listener (for older browsers)
window.addEventListener('storage', (e) => {
  if (e.key === 'gradia_tasks_updated') {
    refreshTasks();
  }
});
1.3 "No Time Travel" Rule
CRITICAL RULE: Users cannot create tasks for dates in the past.
Frontend Validation:
javascript// js/pages/calendar.js

function handleDateClick(clickedDate) {
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Reset to midnight for accurate comparison
  
  const targetDate = new Date(clickedDate);
  targetDate.setHours(0, 0, 0, 0);
  
  // RULE 1: Block task creation for past dates
  if (targetDate < today) {
    showNotification('⚠️ Cannot create tasks for past dates', 'warning');
    
    // Instead, show read-only task list for that date
    showPastTasksModal(clickedDate);
    return;
  }
  
  // RULE 2: Future or today - allow task creation
  openCreateTaskModal(clickedDate);
}

function openCreateTaskModal(prefilledDate) {
  const modal = document.getElementById('create-task-modal');
  
  // Pre-fill the date
  const dateInput = document.getElementById('task-due-date');
  dateInput.value = prefilledDate;
  
  // Set minimum date to today (HTML5 validation)
  dateInput.min = new Date().toISOString().split('T')[0];
  
  // Lock the date if creating from calendar click
  if (prefilledDate) {
    dateInput.readOnly = true;
    dateInput.classList.add('locked-field');
  }
  
  modal.classList.add('show');
  document.getElementById('task-title').focus();
}
Backend Validation (MUST ALSO IMPLEMENT):
javascript// controllers/taskController.js

exports.createTask = async (req, res) => {
  const { title, dueDate, priority, courseId, estimatedMinutes } = req.body;
  
  // Validate due date is not in the past
  const taskDueDate = new Date(dueDate);
  taskDueDate.setHours(0, 0, 0, 0);
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  if (taskDueDate < today) {
    return res.status(400).json({
      success: false,
      error: 'Cannot create tasks with past due dates'
    });
  }
  
  // Continue with task creation...
};
1.4 Dashboard Task Display Rules
Dashboard "Today's Focus" Section Logic:
javascript// js/pages/dashboard.js

async function loadTodaysFocus() {
  const tasks = await apiCall('/tasks');
  const today = new Date().toISOString().split('T')[0]; // "2026-01-30"
  
  const todaysTasks = tasks.filter(task => {
    const dueDate = task.dueDate.split('T')[0];
    
    // Show if:
    // 1. Due today
    // 2. Overdue (past due date and not completed)
    return (
      (dueDate === today) || 
      (dueDate < today && task.status !== 'completed')
    );
  });
  
  // Sort by priority: High → Medium → Low
  todaysTasks.sort((a, b) => {
    const priorityOrder = { high: 1, medium: 2, low: 3 };
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });
  
  renderTodaysTasks(todaysTasks);
}

function renderTodaysTasks(tasks) {
  const container = document.getElementById('todays-tasks');
  
  if (tasks.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <img src="/assets/images/no-tasks.svg" alt="No tasks">
        <p>No tasks for today! 🎉</p>
      </div>
    `;
    return;
  }
  
  container.innerHTML = tasks.map(task => `
    <div class="task-item ${task.status}" data-task-id="${task._id}">
      <div class="task-checkbox">
        <input 
          type="checkbox" 
          ${task.status === 'completed' ? 'checked' : ''}
          onchange="toggleTaskComplete('${task._id}')"
        >
      </div>
      
      <div class="task-content">
        <div class="task-header">
          <span class="task-title ${task.status === 'completed' ? 'line-through' : ''}">
            ${task.title}
          </span>
          <span class="priority-badge priority-${task.priority}">
            ${task.priority}
          </span>
        </div>
        
        <div class="task-meta">
          <span class="subject-tag">${task.subjectName || 'General'}</span>
          ${task.estimatedMinutes ? `<span class="time-estimate">⏱️ ${task.estimatedMinutes}m</span>` : ''}
          ${task.dueDate < new Date().toISOString().split('T')[0] ? '<span class="overdue-badge">Overdue</span>' : ''}
        </div>
      </div>
      
      <div class="task-actions">
        ${task.status !== 'completed' && task.status !== 'in_progress' ? `
          <button 
            class="btn-start-task" 
            onclick="startTask('${task._id}')"
            title="Start working on this task"
          >
            ▶️ Start
          </button>
        ` : ''}
        
        ${task.status === 'in_progress' ? `
          <button 
            class="btn-view-timer" 
            onclick="viewTaskTimer('${task._id}')"
          >
            ⏸️ View Timer
          </button>
        ` : ''}
      </div>
    </div>
  `).join('');
}
Dashboard Sections:

Today's Focus: Tasks due today + overdue tasks
Upcoming (Next 7 Days): Tasks due in the next week
Completed Today: Tasks marked complete today (for motivation)

1.5 Calendar Visual Specifications
Priority Dot Colors:
css/* css/custom.css */

.priority-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  display: inline-block;
  margin: 2px;
}

.priority-high {
  background-color: #ef4444; /* Red */
}

.priority-medium {
  background-color: #f59e0b; /* Amber/Yellow */
}

.priority-low {
  background-color: #3b82f6; /* Blue */
}
Calendar Day Cell Structure:
html<!-- Each day in the calendar grid -->
<div class="calendar-day" data-date="2026-02-05" onclick="handleDateClick('2026-02-05')">
  <span class="day-number">5</span>
  
  <!-- Task indicators (max 3 visible) -->
  <div class="task-indicators">
    <span class="priority-dot priority-high" title="Physics Lab Report"></span>
    <span class="priority-dot priority-high" title="Math Assignment"></span>
    <span class="priority-dot priority-medium" title="Read Chapter 5"></span>
    <!-- If 4+ tasks, show overflow indicator -->
    <span class="more-tasks">+2</span>
  </div>
</div>
JavaScript to Render Dots:
javascript// js/pages/calendar.js

function renderCalendarDots(tasks) {
  // Group tasks by date
  const tasksByDate = {};
  
  tasks.forEach(task => {
    const date = task.dueDate.split('T')[0];
    if (!tasksByDate[date]) {
      tasksByDate[date] = [];
    }
    tasksByDate[date].push(task);
  });
  
  // Add dots to calendar cells
  Object.keys(tasksByDate).forEach(date => {
    const dayCell = document.querySelector(`[data-date="${date}"]`);
    if (!dayCell) return;
    
    const tasksForDay = tasksByDate[date];
    const indicatorContainer = dayCell.querySelector('.task-indicators');
    indicatorContainer.innerHTML = '';
    
    // Sort by priority (high first)
    tasksForDay.sort((a, b) => {
      const order = { high: 1, medium: 2, low: 3 };
      return order[a.priority] - order[b.priority];
    });
    
    // Show max 3 dots
    const visibleTasks = tasksForDay.slice(0, 3);
    visibleTasks.forEach(task => {
      const dot = document.createElement('span');
      dot.className = `priority-dot priority-${task.priority}`;
      dot.title = task.title;
      indicatorContainer.appendChild(dot);
    });
    
    // Show "+N more" if more than 3 tasks
    if (tasksForDay.length > 3) {
      const moreSpan = document.createElement('span');
      moreSpan.className = 'more-tasks';
      moreSpan.textContent = `+${tasksForDay.length - 3}`;
      indicatorContainer.appendChild(moreSpan);
    }
  });
}
1.6 Calendar Sidebar (Task List for Selected Date)
html<!-- pages/calendar.html -->

<aside class="calendar-sidebar">
  <div class="sidebar-header">
    <h3 id="selected-date-title">Tasks for Today</h3>
    <button 
      id="add-task-btn" 
      class="btn-primary btn-sm"
      onclick="openCreateTaskModal(selectedDate)"
    >
      + Add Task
    </button>
  </div>
  
  <div id="sidebar-task-list" class="task-list">
    <!-- Dynamically populated -->
  </div>
</aside>
javascript// js/pages/calendar.js

function showTasksForDate(date) {
  selectedDate = date;
  
  // Update header
  const formattedDate = new Date(date).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });
  document.getElementById('selected-date-title').textContent = `Tasks for ${formattedDate}`;
  
  // Filter tasks for this date
  const tasksForDate = allTasks.filter(task => {
    return task.dueDate.split('T')[0] === date;
  });
  
  // Render task list
  const container = document.getElementById('sidebar-task-list');
  
  if (tasksForDate.length === 0) {
    container.innerHTML = '<p class="empty-state">No tasks scheduled</p>';
    return;
  }
  
  container.innerHTML = tasksForDate.map(task => `
    <div class="sidebar-task-item priority-${task.priority}">
      <input 
        type="checkbox" 
        ${task.status === 'completed' ? 'checked' : ''}
        onchange="toggleTaskComplete('${task._id}')"
      >
      <div class="task-details">
        <p class="task-title">${task.title}</p>
        <p class="task-meta">
          ${task.estimatedMinutes ? `⏱️ ${task.estimatedMinutes}m` : ''}
          ${task.subjectName ? `• ${task.subjectName}` : ''}
        </p>
      </div>
      ${task.status !== 'completed' ? `
        <button onclick="startTask('${task._id}')" class="btn-start">▶️</button>
      ` : ''}
    </div>
  `).join('');
  
  // Check if date is in the past
  const isPast = new Date(date) < new Date().setHours(0,0,0,0);
  const addBtn = document.getElementById('add-task-btn');
  
  if (isPast) {
    addBtn.disabled = true;
    addBtn.title = 'Cannot create tasks for past dates';
  } else {
    addBtn.disabled = false;
    addBtn.title = 'Add a new task for this date';
  }
}

2. TASK TIMER SYSTEM (COUNTDOWN MODE)
2.1 Overview
When a user clicks "Start" on a task:

Timer starts counting down from estimated time
Timer persists across page refreshes
Timer syncs across all open tabs/windows
User can pause/resume/stop the timer
Actual time spent is tracked separately from estimated time

2.2 Database Schema Updates
Update Task Model:
javascript// models/Task.js

const taskSchema = new mongoose.Schema({
  // ... existing fields ...
  
  // Timer-related fields (NEW)
  timer: {
    isActive: { type: Boolean, default: false },
    startedAt: { type: Date, default: null },
    pausedAt: { type: Date, default: null },
    totalElapsedSeconds: { type: Number, default: 0 }, // Accumulated time
    estimatedSeconds: { type: Number, default: null }, // estimatedMinutes * 60
    
    // Session tracking
    sessions: [{
      startedAt: Date,
      endedAt: Date,
      durationSeconds: Number
    }]
  },
  
  // Study time tracking
  actualTimeSpent: { type: Number, default: 0 }, // Total seconds actually spent
  
  // ... rest of schema ...
});
2.3 Backend API Endpoints (NEW)
controllers/taskController.js:
javascript// Start task timer
exports.startTask = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    
    const task = await Task.findOne({ _id: id, userId });
    if (!task) {
      return res.status(404).json({ success: false, error: 'Task not found' });
    }
    
    // Check if already active
    if (task.timer.isActive) {
      return res.status(400).json({ 
        success: false, 
        error: 'Task timer already running' 
      });
    }
    
    // Start timer
    const now = new Date();
    task.timer.isActive = true;
    task.timer.startedAt = now;
    task.timer.pausedAt = null;
    
    // Set estimated seconds if not set
    if (!task.timer.estimatedSeconds && task.estimatedMinutes) {
      task.timer.estimatedSeconds = task.estimatedMinutes * 60;
    }
    
    task.status = 'in_progress';
    
    await task.save();
    
    res.json({
      success: true,
      task: task
    });
    
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Pause task timer
exports.pauseTask = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    
    const task = await Task.findOne({ _id: id, userId });
    if (!task) {
      return res.status(404).json({ success: false, error: 'Task not found' });
    }
    
    if (!task.timer.isActive) {
      return res.status(400).json({ 
        success: false, 
        error: 'Task timer is not active' 
      });
    }
    
    // Calculate elapsed time for this session
    const now = new Date();
    const sessionElapsed = Math.floor((now - task.timer.startedAt) / 1000);
    
    task.timer.isActive = false;
    task.timer.pausedAt = now;
    task.timer.totalElapsedSeconds += sessionElapsed;
    
    await task.save();
    
    res.json({
      success: true,
      task: task
    });
    
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Resume task timer
exports.resumeTask = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    
    const task = await Task.findOne({ _id: id, userId });
    if (!task) {
      return res.status(404).json({ success: false, error: 'Task not found' });
    }
    
    if (task.timer.isActive) {
      return res.status(400).json({ 
        success: false, 
        error: 'Task timer already running' 
      });
    }
    
    // Resume timer
    const now = new Date();
    task.timer.isActive = true;
    task.timer.startedAt = now;
    task.timer.pausedAt = null;
    
    await task.save();
    
    res.json({
      success: true,
      task: task
    });
    
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Stop task timer (finish task)
exports.stopTask = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    
    const task = await Task.findOne({ _id: id, userId });
    if (!task) {
      return res.status(404).json({ success: false, error: 'Task not found' });
    }
    
    // Calculate final elapsed time
    const now = new Date();
    let finalElapsed = task.timer.totalElapsedSeconds;
    
    if (task.timer.isActive) {
      const sessionElapsed = Math.floor((now - task.timer.startedAt) / 1000);
      finalElapsed += sessionElapsed;
    }
    
    // Record the session
    task.timer.sessions.push({
      startedAt: task.timer.startedAt,
      endedAt: now,
      durationSeconds: finalElapsed - task.timer.totalElapsedSeconds
    });
    
    // Update task
    task.timer.isActive = false;
    task.timer.totalElapsedSeconds = finalElapsed;
    task.actualTimeSpent = finalElapsed;
    task.status = 'completed';
    task.completedAt = now;
    
    await task.save();
    
    res.json({
      success: true,
      task: task,
      timeSpent: finalElapsed
    });
    
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
routes/task.js (UPDATE):
javascriptrouter.post('/:id/start', auth, taskController.startTask);
router.post('/:id/pause', auth, taskController.pauseTask);
router.post('/:id/resume', auth, taskController.resumeTask);
router.post('/:id/stop', auth, taskController.stopTask);
2.4 Frontend Timer Implementation
Timer UI Component (Modal):
html<!-- Task Timer Modal -->
<div id="task-timer-modal" class="modal">
  <div class="modal-content timer-modal">
    <div class="modal-header">
      <h3 id="timer-task-title">Physics Lab Report</h3>
      <button onclick="closeTimerModal()">×</button>
    </div>
    
    <div class="timer-display">
      <div class="time-circle">
        <svg class="progress-ring" width="200" height="200">
          <circle 
            class="progress-ring-circle" 
            stroke="#135bec" 
            stroke-width="10" 
            fill="transparent" 
            r="90" 
            cx="100" 
            cy="100"
          />
        </svg>
        <div class="time-text">
          <span id="timer-minutes">25</span>:<span id="timer-seconds">00</span>
        </div>
      </div>
      
      <div class="timer-meta">
        <p class="estimated-time">Estimated: <span id="estimated-time">30 min</span></p>
        <p class="actual-time">Actual: <span id="actual-time">0 min</span></p>
      </div>
    </div>
    
    <div class="timer-controls">
      <button id="pause-btn" class="btn-timer" onclick="pauseTimer()">
        ⏸️ Pause
      </button>
      <button id="resume-btn" class="btn-timer" onclick="resumeTimer()" style="display:none;">
        ▶️ Resume
      </button>
      <button id="stop-btn" class="btn-timer btn-stop" onclick="stopTimer()">
        ⏹️ Finish Task
      </button>
    </div>
  </div>
</div>
Timer JavaScript Logic:
javascript// js/components/task-timer.js

let activeTaskId = null;
let timerInterval = null;
let remainingSeconds = 0;
let totalElapsedSeconds = 0;

// Start task timer
async function startTask(taskId) {
  try {
    // Call API to start timer
    const response = await apiCall(`/tasks/${taskId}/start`, {
      method: 'POST'
    });
    
    if (!response.success) {
      showNotification(response.error, 'error');
      return;
    }
    
    // Open timer modal
    openTimerModal(response.task);
    
    // Broadcast to other tabs
    broadcastTaskUpdate('STARTED', taskId);
    
  } catch (error) {
    showNotification('Failed to start task timer', 'error');
  }
}

// Open timer modal
function openTimerModal(task) {
  activeTaskId = task._id;
  
  // Set task title
  document.getElementById('timer-task-title').textContent = task.title;
  
  // Calculate remaining time
  const estimatedSeconds = task.timer.estimatedSeconds || (task.estimatedMinutes * 60);
  const elapsedSeconds = task.timer.totalElapsedSeconds || 0;
  
  remainingSeconds = Math.max(0, estimatedSeconds - elapsedSeconds);
  totalElapsedSeconds = elapsedSeconds;
  
  // Set estimated time display
  document.getElementById('estimated-time').textContent = 
    `${Math.floor(estimatedSeconds / 60)} min`;
  
  // Update actual time display
  updateActualTimeDisplay();
  
  // Show modal
  document.getElementById('task-timer-modal').classList.add('show');
  
  // Start countdown
  startCountdown();
  
  // Save to localStorage for persistence
  saveTimerState();
}

// Countdown logic
function startCountdown() {
  // Clear any existing interval
  if (timerInterval) clearInterval(timerInterval);
  
  timerInterval = setInterval(() => {
    if (remainingSeconds > 0) {
      remainingSeconds--;
      totalElapsedSeconds++;
    }
    
    // Update display
    updateTimerDisplay();
    updateActualTimeDisplay();
    updateProgressRing();
    
    // Save state every 10 seconds
    if (totalElapsedSeconds % 10 === 0) {
      saveTimerState();
    }
    
    // Auto-complete when time runs out
    if (remainingSeconds === 0) {
      showNotification('⏰ Time is up! Great work!', 'success');
      // Don't auto-stop, let user decide
    }
    
  }, 1000);
}

// Update timer display
function updateTimerDisplay() {
  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;
  
  document.getElementById('timer-minutes').textContent = 
    String(minutes).padStart(2, '0');
  document.getElementById('timer-seconds').textContent = 
    String(seconds).padStart(2, '0');
}

// Update actual time display
function updateActualTimeDisplay() {
  const actualMinutes = Math.floor(totalElapsedSeconds / 60);
  document.getElementById('actual-time').textContent = `${actualMinutes} min`;
}

// Update progress ring (SVG circle animation)
function updateProgressRing() {
  const circle = document.querySelector('.progress-ring-circle');
  const radius = 90;
  const circumference = 2 * Math.PI * radius;
  
  const estimatedSeconds = parseInt(document.getElementById('estimated-time').textContent) * 60;
  const progress = totalElapsedSeconds / estimatedSeconds;
  const offset = circumference * (1 - progress);
  
  circle.style.strokeDasharray = `${circumference} ${circumference}`;
  circle.style.strokeDashoffset = offset;
}

// Pause timer
async function pauseTimer() {
  if (!activeTaskId) return;
  
  try {
    // Stop countdown
    clearInterval(timerInterval);
    
    // Call API
    const response = await apiCall(`/tasks/${activeTaskId}/pause`, {
      method: 'POST'
    });
    
    if (response.success) {
      // Update UI
      document.getElementById('pause-btn').style.display = 'none';
      document.getElementById('resume-btn').style.display = 'inline-block';
      
      saveTimerState();
      broadcastTaskUpdate('PAUSED', activeTaskId);
    }
    
  } catch (error) {
    showNotification('Failed to pause timer', 'error');
  }
}

// Resume timer
async function resumeTimer() {
  if (!activeTaskId) return;
  
  try {
    const response = await apiCall(`/tasks/${activeTaskId}/resume`, {
      method: 'POST'
    });
    
    if (response.success) {
      // Update UI
      document.getElementById('pause-btn').style.display = 'inline-block';
      document.getElementById('resume-btn').style.display = 'none';
      
      // Restart countdown
      startCountdown();
      
      saveTimerState();
      broadcastTaskUpdate('RESUMED', activeTaskId);
    }
    
  } catch (error) {
    showNotification('Failed to resume timer', 'error');
  }
}

// Stop timer (finish task)
async function stopTimer() {
  if (!activeTaskId) return;
  
  const confirmed = confirm('Are you sure you want to finish this task?');
  if (!confirmed) return;
  
  try {
    // Stop countdown
    clearInterval(timerInterval);
    
    // Call API
    const response = await apiCall(`/tasks/${activeTaskId}/stop`, {
      method: 'POST'
    });
    
    if (response.success) {
      showNotification('✅ Task completed!', 'success');
      
      // Clear localStorage
      localStorage.removeItem('active_timer');
      
      // Close modal
      closeTimerModal();
      
      // Refresh task lists
      broadcastTaskUpdate('COMPLETED', activeTaskId);
      
      activeTaskId = null;
    }
    
  } catch (error) {
    showNotification('Failed to stop timer', 'error');
  }
}

// Save timer state to localStorage (for persistence)
function saveTimerState() {
  if (!activeTaskId) return;
  
  const state = {
    taskId: activeTaskId,
    remainingSeconds: remainingSeconds,
    totalElapsedSeconds: totalElapsedSeconds,
    lastUpdated: Date.now()
  };
  
  localStorage.setItem('active_timer', JSON.stringify(state));
}

// Restore timer state (called on page load)
async function restoreTimerState() {
  const savedState = localStorage.getItem('active_timer');
  if (!savedState) return;
  
  try {
    const state = JSON.parse(savedState);
    
    // Check if timer is still active on backend
    const task = await apiCall(`/tasks/${state.taskId}`);
    
    if (task && task.timer.isActive) {
      // Calculate time elapsed since last update
      const timeSinceUpdate = Math.floor((Date.now() - state.lastUpdated) / 1000);
      
      // Adjust remaining time
      remainingSeconds = Math.max(0, state.remainingSeconds - timeSinceUpdate);
      totalElapsedSeconds = state.totalElapsedSeconds + timeSinceUpdate;
      
      // Reopen timer modal
      openTimerModal(task);
    } else {
      // Timer was stopped externally, clear state
      localStorage.removeItem('active_timer');
    }
    
  } catch (error) {
    console.error('Failed to restore timer state:', error);
    localStorage.removeItem('active_timer');
  }
}

// Close timer modal
function closeTimerModal() {
  clearInterval(timerInterval);
  document.getElementById('task-timer-modal').classList.remove('show');
}

// Restore timer on page load
document.addEventListener('DOMContentLoaded', () => {
  restoreTimerState();
});

// Listen for timer updates from other tabs
taskChannel.onmessage = async (event) => {
  if (event.data.type === 'STARTED' && event.data.taskId !== activeTaskId) {
    // Another tab started a different task
    if (activeTaskId) {
      closeTimerModal();
    }
  }
  
  if (event.data.type === 'STOPPED' && event.data.taskId === activeTaskId) {
    // Task was stopped in another tab
    closeTimerModal();
    localStorage.removeItem('active_timer');
  }
};
Timer CSS:
css/* css/custom.css */

.timer-modal {
  max-width: 500px;
  text-align: center;
}

.timer-display {
  padding: 2rem 0;
}

.time-circle {
  position: relative;
  display: inline-block;
  margin-bottom: 1.5rem;
}

.progress-ring-circle {
  transform: rotate(-90deg);
  transform-origin: 50% 50%;
  transition: stroke-dashoffset 0.5s ease;
}

.time-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 3rem;
  font-weight: 700;
  color: #111827;
}

.timer-meta {
  display: flex;
  justify-content: space-around;
  margin-top: 1rem;
  font-size: 0.875rem;
  color: #6b7280;
}

.timer-controls {
  display: flex;
  gap: 1rem;
  justify-content: center;
  padding: 1rem 0;
}

.btn-timer {
  padding: 0.75rem 1.5rem;
  font-size: 1rem;
  border-radius: 0.5rem;
  border: none;
  cursor: pointer;
  background: #135bec;
  color: white;
  transition: all 0.3s;
}

.btn-timer:hover {
  background: #0e4bb8;
  transform: translateY(-2px);
}

.btn-stop {
  background: #ef4444;
}

.btn-stop:hover {
  background: #dc2626;
}

3. ENHANCED WEEKLY REPORTS
3.1 Overview
Weekly reports now include:

Study hours from task timer data
Tasks completed vs planned
Subject-wise time distribution
AI tool usage
Productivity insights (AI-generated)
PDF export functionality

3.2 Backend Updates
controllers/reportController.js (UPDATE):
javascriptexports.generateWeeklyReport = async (req, res) => {
  try {
    const userId = req.user.id;
    const weekStartDate = req.body.weekStartDate || getLastSunday();
    const weekEndDate = new Date(weekStartDate);
    weekEndDate.setDate(weekEndDate.getDate() + 7);
    
    // Fetch tasks for the week
    const tasks = await Task.find({
      userId: userId,
      dueDate: {
        $gte: weekStartDate,
        $lt: weekEndDate
      }
    });
    
    // Calculate metrics
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'completed').length;
    const completionRate = totalTasks > 0 ? (completedTasks / totalTasks * 100).toFixed(1) : 0;
    
    // Calculate study hours from task timers
    const totalStudySeconds = tasks.reduce((sum, task) => {
      return sum + (task.actualTimeSpent || 0);
    }, 0);
    const totalStudyHours = (totalStudySeconds / 3600).toFixed(1);
    
    // Subject-wise breakdown
    const subjectBreakdown = {};
    tasks.forEach(task => {
      const subject = task.subjectName || 'General';
      if (!subjectBreakdown[subject]) {
        subjectBreakdown[subject] = {
          totalTasks: 0,
          completedTasks: 0,
          studyHours: 0
        };
      }
      subjectBreakdown[subject].totalTasks++;
      if (task.status === 'completed') {
        subjectBreakdown[subject].completedTasks++;
      }
      subjectBreakdown[subject].studyHours += (task.actualTimeSpent || 0) / 3600;
    });
    
    // Round study hours
    Object.keys(subjectBreakdown).forEach(subject => {
      subjectBreakdown[subject].studyHours = 
        subjectBreakdown[subject].studyHours.toFixed(1);
    });
    
    // Fetch AI usage data
    const user = await User.findById(userId);
    const aiUsage = {
      chatMessages: user.aiUsage.chat.weekly || 0,
      flashcardsGenerated: user.aiUsage.flashcards.weekly || 0,
      quizzesTaken: user.aiUsage.quizzes.weekly || 0,
      mindMapsCreated: user.aiUsage.mindMaps?.weekly || 0
    };
    
    // Generate AI insights using Vertex AI
    const insights = await generateAIInsights({
      totalStudyHours,
      completionRate,
      totalTasks,
      completedTasks,
      subjectBreakdown,
      aiUsage
    });
    
    // Create report document
    const report = await WeeklyReport.create({
      userId: userId,
      weekStartDate: weekStartDate,
      weekEndDate: weekEndDate,
      metrics: {
        totalStudyHours: parseFloat(totalStudyHours),
        totalTasks: totalTasks,
        completedTasks: completedTasks,
        completionRate: parseFloat(completionRate),
        subjectBreakdown: subjectBreakdown,
        aiUsage: aiUsage
      },
      aiInsights: insights,
      generatedAt: new Date()
    });
    
    res.json({
      success: true,
      report: report
    });
    
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Helper: Generate AI insights
async function generateAIInsights(data) {
  const prompt = `
You are an AI study advisor analyzing a student's weekly performance.

Data:
- Total study hours: ${data.totalStudyHours} hours
- Tasks completed: ${data.completedTasks}/${data.totalTasks} (${data.completionRate}%)
- Subject breakdown: ${JSON.stringify(data.subjectBreakdown)}
- AI tools used: ${JSON.stringify(data.aiUsage)}

Generate a concise, encouraging weekly report with:
1. A brief summary of the week (2-3 sentences)
2. Top strength (1 sentence)
3. Area for improvement (1 sentence)
4. One specific, actionable recommendation for next week

Keep it motivating, specific, and under 150 words total.
`;

  const aiResponse = await vertexAIService.generateWithFlash(prompt);
  
  return {
    summary: aiResponse.substring(0, 500), // Extract summary
    strengths: [], // Parse from response
    improvements: [], // Parse from response
    recommendations: [] // Parse from response
  };
}

// Export report as PDF
exports.exportReportPDF = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    
    const report = await WeeklyReport.findOne({ _id: id, userId: userId });
    if (!report) {
      return res.status(404).json({ success: false, error: 'Report not found' });
    }
    
    // Generate PDF (using a library like pdfkit or puppeteer)
    const pdfBuffer = await generateReportPDF(report);
    
    // Set headers for download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="weekly-report-${report.weekStartDate.toISOString().split('T')[0]}.pdf"`);
    
    res.send(pdfBuffer);
    
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
PDF Generation Helper:
javascript// utils/pdfGenerator.js

const PDFDocument = require('pdfkit');

async function generateReportPDF(report) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const buffers = [];
      
      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => {
        const pdfData = Buffer.concat(buffers);
        resolve(pdfData);
      });
      
      // Header
      doc.fontSize(24).text('Gradia Weekly Report', { align: 'center' });
      doc.moveDown();
      
      const weekStart = report.weekStartDate.toLocaleDateString();
      const weekEnd = report.weekEndDate.toLocaleDateString();
      doc.fontSize(12).text(`Week of ${weekStart} - ${weekEnd}`, { align: 'center' });
      doc.moveDown(2);
      
      // Summary Metrics
      doc.fontSize(16).text('Summary', { underline: true });
      doc.moveDown();
      
      doc.fontSize(12);
      doc.text(`Total Study Hours: ${report.metrics.totalStudyHours} hours`);
      doc.text(`Tasks Completed: ${report.metrics.completedTasks}/${report.metrics.totalTasks} (${report.metrics.completionRate}%)`);
      doc.moveDown();
      
      // Subject Breakdown
      doc.fontSize(16).text('Subject Breakdown', { underline: true });
      doc.moveDown();
      
      const subjects = report.metrics.subjectBreakdown;
      Object.keys(subjects).forEach(subject => {
        const data = subjects[subject];
        doc.fontSize(12).text(`${subject}:`);
        doc.fontSize(10)
           .text(`  • Tasks: ${data.completedTasks}/${data.totalTasks}`, { indent: 20 })
           .text(`  • Study Hours: ${data.studyHours}h`, { indent: 20 });
        doc.moveDown(0.5);
      });
      doc.moveDown();
      
      // AI Usage
      doc.fontSize(16).text('AI Tool Usage', { underline: true });
      doc.moveDown();
      
      const aiUsage = report.metrics.aiUsage;
      doc.fontSize(12);
      doc.text(`• Chat Messages: ${aiUsage.chatMessages}`);
      doc.text(`• Flashcards Generated: ${aiUsage.flashcardsGenerated}`);
      doc.text(`• Quizzes Taken: ${aiUsage.quizzesTaken}`);
      doc.text(`• Mind Maps Created: ${aiUsage.mindMapsCreated}`);
      doc.moveDown(2);
      
      // AI Insights
      doc.fontSize(16).text('AI Insights & Recommendations', { underline: true });
      doc.moveDown();
      
      doc.fontSize(11).text(report.aiInsights.summary, { align: 'justify' });
      doc.moveDown();
      
      // Footer
      doc.fontSize(8).text(`Generated on ${new Date().toLocaleString()}`, {
        align: 'center',
        color: 'gray'
      });
      
      doc.end();
      
    } catch (error) {
      reject(error);
    }
  });
}

module.exports = { generateReportPDF };
Install Required Package:
bashnpm install pdfkit --save
3.3 Frontend Weekly Report Page
pages/reports.html:
html<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Weekly Reports - Gradia</title>
  <link href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css" rel="stylesheet">
  <link rel="stylesheet" href="/css/custom.css">
</head>
<body>
  
  <div class="dashboard-layout">
    <!-- Sidebar -->
    <aside class="sidebar">
      <!-- Include sidebar component -->
    </aside>
    
    <!-- Main Content -->
    <main class="main-content">
      <header>
        <h1>📊 Weekly Reports</h1>
        <button onclick="generateNewReport()" class="btn-primary">
          Generate This Week's Report
        </button>
      </header>
      
      <!-- Report List -->
      <div id="reports-list" class="reports-grid">
        <!-- Dynamically loaded -->
      </div>
      
      <!-- Report Detail Modal -->
      <div id="report-modal" class="modal">
        <div class="modal-content report-modal">
          <div class="modal-header">
            <h2 id="report-title">Weekly Report</h2>
            <div class="modal-actions">
              <button onclick="downloadReportPDF()" class="btn-download">
                📥 Download PDF
              </button>
              <button onclick="closeReportModal()">×</button>
            </div>
          </div>
          
          <div class="report-content">
            <!-- Summary Section -->
            <section class="report-section">
              <h3>Summary</h3>
              <div class="summary-stats">
                <div class="stat-card">
                  <span class="stat-value" id="study-hours">0</span>
                  <span class="stat-label">Study Hours</span>
                </div>
                <div class="stat-card">
                  <span class="stat-value" id="tasks-completed">0/0</span>
                  <span class="stat-label">Tasks Completed</span>
                </div>
                <div class="stat-card">
                  <span class="stat-value" id="completion-rate">0%</span>
                  <span class="stat-label">Completion Rate</span>
                </div>
              </div>
            </section>
            
            <!-- Subject Breakdown -->
            <section class="report-section">
              <h3>Subject Breakdown</h3>
              <div id="subject-breakdown">
                <!-- Chart or table -->
              </div>
            </section>
            
            <!-- AI Usage -->
            <section class="report-section">
              <h3>AI Tool Usage</h3>
              <div id="ai-usage-stats">
                <!-- Stats -->
              </div>
            </section>
            
            <!-- AI Insights -->
            <section class="report-section ai-insights">
              <h3>🤖 AI Insights & Recommendations</h3>
              <div id="ai-insights-content">
                <!-- AI-generated text -->
              </div>
            </section>
          </div>
        </div>
      </div>
      
    </main>
  </div>
  
  <script src="/js/utils/api-client.js"></script>
  <script src="/js/pages/reports.js"></script>
</body>
</html>
js/pages/reports.js:
javascriptlet currentReportId = null;

// Load all reports
async function loadReports() {
  try {
    const userId = JSON.parse(localStorage.getItem('user'))._id;
    const reports = await apiCall(`/reports/weekly/${userId}`);
    
    const container = document.getElementById('reports-list');
    
    if (reports.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <p>No weekly reports yet</p>
          <button onclick="generateNewReport()" class="btn-primary">
            Generate Your First Report
          </button>
        </div>
      `;
      return;
    }
    
    container.innerHTML = reports.map(report => {
      const weekStart = new Date(report.weekStartDate).toLocaleDateString();
      const weekEnd = new Date(report.weekEndDate).toLocaleDateString();
      
      return `
        <div class="report-card" onclick="viewReport('${report._id}')">
          <div class="report-header">
            <h4>${weekStart} - ${weekEnd}</h4>
            <span class="report-date">${new Date(report.generatedAt).toLocaleDateString()}</span>
          </div>
          <div class="report-stats">
            <div class="mini-stat">
              <span class="value">${report.metrics.totalStudyHours}h</span>
              <span class="label">Study Time</span>
            </div>
            <div class="mini-stat">
              <span class="value">${report.metrics.completionRate}%</span>
              <span class="label">Completion</span>
            </div>
            <div class="mini-stat">
              <span class="value">${report.metrics.completedTasks}/${report.metrics.totalTasks}</span>
              <span class="label">Tasks</span>
            </div>
          </div>
        </div>
      `;
    }).join('');
    
  } catch (error) {
    showNotification('Failed to load reports', 'error');
  }
}

// Generate new report
async function generateNewReport() {
  try {
    showNotification('⏳ Generating your weekly report...', 'info');
    
    const response = await apiCall('/reports/generate-weekly', {
      method: 'POST'
    });
    
    if (response.success) {
      showNotification('✅ Weekly report generated!', 'success');
      viewReport(response.report._id);
      loadReports(); // Refresh list
    }
    
  } catch (error) {
    if (error.message.includes('limit')) {
      showNotification('⚠️ Weekly report limit reached. Upgrade for more!', 'warning');
    } else {
      showNotification('Failed to generate report', 'error');
    }
  }
}

// View report details
async function viewReport(reportId) {
  try {
    currentReportId = reportId;
    
    const report = await apiCall(`/reports/${reportId}`);
    
    // Populate modal
    const weekStart = new Date(report.weekStartDate).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
    const weekEnd = new Date(report.weekEndDate).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
    
    document.getElementById('report-title').textContent = 
      `Weekly Report: ${weekStart} - ${weekEnd}`;
    
    // Summary stats
    document.getElementById('study-hours').textContent = 
      report.metrics.totalStudyHours + 'h';
    document.getElementById('tasks-completed').textContent = 
      `${report.metrics.completedTasks}/${report.metrics.totalTasks}`;
    document.getElementById('completion-rate').textContent = 
      report.metrics.completionRate + '%';
    
    // Subject breakdown
    const subjectContainer = document.getElementById('subject-breakdown');
    const subjects = report.metrics.subjectBreakdown;
    
    subjectContainer.innerHTML = `
      <table class="subject-table">
        <thead>
          <tr>
            <th>Subject</th>
            <th>Tasks</th>
            <th>Study Hours</th>
            <th>Completion</th>
          </tr>
        </thead>
        <tbody>
          ${Object.keys(subjects).map(subject => {
            const data = subjects[subject];
            const completion = ((data.completedTasks / data.totalTasks) * 100).toFixed(0);
            return `
              <tr>
                <td><strong>${subject}</strong></td>
                <td>${data.completedTasks}/${data.totalTasks}</td>
                <td>${data.studyHours}h</td>
                <td>
                  <div class="progress-bar-small">
                    <div class="progress-fill" style="width: ${completion}%"></div>
                  </div>
                  ${completion}%
                </td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    `;
    
    // AI Usage
    const aiUsageContainer = document.getElementById('ai-usage-stats');
    const aiUsage = report.metrics.aiUsage;
    
    aiUsageContainer.innerHTML = `
      <div class="ai-usage-grid">
        <div class="usage-stat">
          <span class="icon">💬</span>
          <span class="value">${aiUsage.chatMessages}</span>
          <span class="label">Chat Messages</span>
        </div>
        <div class="usage-stat">
          <span class="icon">🗂️</span>
          <span class="value">${aiUsage.flashcardsGenerated}</span>
          <span class="label">Flashcards</span>
        </div>
        <div class="usage-stat">
          <span class="icon">📝</span>
          <span class="value">${aiUsage.quizzesTaken}</span>
          <span class="label">Quizzes</span>
        </div>
        <div class="usage-stat">
          <span class="icon">🗺️</span>
          <span class="value">${aiUsage.mindMapsCreated}</span>
          <span class="label">Mind Maps</span>
        </div>
      </div>
    `;
    
    // AI Insights
    document.getElementById('ai-insights-content').innerHTML = 
      `<p>${report.aiInsights.summary}</p>`;
    
    // Show modal
    document.getElementById('report-modal').classList.add('show');
    
  } catch (error) {
    showNotification('Failed to load report details', 'error');
  }
}

// Download report as PDF
async function downloadReportPDF() {
  if (!currentReportId) return;
  
  try {
    showNotification('⏳ Generating PDF...', 'info');
    
    // Fetch PDF blob
    const response = await fetch(`http://localhost:5000/api/reports/${currentReportId}/pdf`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
      }
    });
    
    if (!response.ok) {
      throw new Error('PDF generation failed');
    }
    
    const blob = await response.blob();
    
    // Create download link
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `weekly-report-${new Date().toISOString().split('T')[0]}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
    
    showNotification('✅ PDF downloaded!', 'success');
    
  } catch (error) {
    showNotification('Failed to download PDF', 'error');
  }
}

// Close modal
function closeReportModal() {
  document.getElementById('report-modal').classList.remove('show');
  currentReportId = null;
}

// Load reports on page load
document.addEventListener('DOMContentLoaded', () => {
  loadReports();
});
Add Route:
javascript// routes/report.js

router.get('/:id/pdf', auth, reportController.exportReportPDF);

4. API ENDPOINT UPDATES REQUIRED
Add these new endpoints to your backend:
javascript// routes/task.js
router.post('/:id/start', auth, taskController.startTask);
router.post('/:id/pause', auth, taskController.pauseTask);
router.post('/:id/resume', auth, taskController.resumeTask);
router.post('/:id/stop', auth, taskController.stopTask);

// routes/report.js
router.get('/:id/pdf', auth, reportController.exportReportPDF);
Update existing endpoints:
javascript// GET /api/tasks should include timer data
// GET /api/reports/:id should include full metrics

5. DATABASE SCHEMA UPDATES
Task Model - Add Timer Fields:
javascript// models/Task.js

timer: {
  isActive: { type: Boolean, default: false },
  startedAt: { type: Date, default: null },
  pausedAt: { type: Date, default: null },
  totalElapsedSeconds: { type: Number, default: 0 },
  estimatedSeconds: { type: Number, default: null },
  sessions: [{
    startedAt: Date,
    endedAt: Date,
    durationSeconds: Number
  }]
},
actualTimeSpent: { type: Number, default: 0 }, // Total seconds
WeeklyReport Model - Update Metrics:
javascript// models/WeeklyReport.js

metrics: {
  totalStudyHours: Number, // NEW: From task timers
  totalTasks: Number,
  completedTasks: Number,
  completionRate: Number,
  subjectBreakdown: {
    type: Map,
    of: {
      totalTasks: Number,
      completedTasks: Number,
      studyHours: Number // NEW
    }
  },
  aiUsage: {
    chatMessages: Number,
    flashcardsGenerated: Number,
    quizzesTaken: Number,
    mindMapsCreated: Number
  }
}
```

---

## 6. FRONTEND IMPLEMENTATION DETAILS

### 6.1 Files to Create/Update

**New Files:**
```
js/components/task-timer.js
js/pages/reports.js
pages/reports.html
utils/pdfGenerator.js (backend)
```

**Update Files:**
```
js/pages/dashboard.js (add Start button to tasks)
js/pages/calendar.js (add Start button to tasks)
js/utils/task-sync.js (BroadcastChannel)
controllers/taskController.js (add timer endpoints)
controllers/reportController.js (add study hours calculation)
models/Task.js (add timer schema)
routes/task.js (add timer routes)
routes/report.js (add PDF route)
6.2 CDN Dependencies
Add to HTML:
html<!-- For PDF generation on frontend (optional) -->
<script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>

<!-- Chart.js for subject breakdown visualization -->
<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
6.3 LocalStorage Keys Used
javascript'active_timer'           // Current running task timer
'gradia_tasks_updated'   // Timestamp of last task update (for sync)
'auth_token'             // JWT token
'user'                   // User object

7. TESTING CHECKLIST
7.1 Calendar-Dashboard Sync

 Create task on Dashboard → appears on Calendar
 Create task on Calendar → appears on Dashboard
 Complete task on Dashboard → updates on Calendar
 Delete task on Calendar → removes from Dashboard
 Open both pages in separate tabs → sync works
 Click past date on Calendar → shows warning, no create button
 Click future date on Calendar → opens create modal with date pre-filled
 Calendar dots show correct priority colors
 Calendar shows "+N more" when 4+ tasks on one day

7.2 Task Timer

 Click "Start" on task → timer modal opens
 Timer counts down correctly
 Pause timer → countdown stops
 Resume timer → countdown continues from where it stopped
 Stop timer → task marked complete, time recorded
 Refresh page with active timer → timer restores correctly
 Open two tabs with same task timer → syncs across tabs
 Timer reaches 0:00 → shows notification but doesn't auto-stop
 Actual time display updates every second
 Progress ring animates correctly

7.3 Weekly Reports

 Generate report → includes study hours from task timers
 Report shows subject-wise breakdown with hours
 Report shows AI usage stats (chat, flashcards, quiz, mind maps)
 Report includes AI-generated insights
 Download PDF → file downloads correctly
 PDF contains all sections (summary, subjects, AI usage, insights)
 PDF formatting is clean and readable
 Multiple reports can be generated
 Old reports remain accessible

7.4 Backend Validation

 POST /api/tasks with past dueDate → returns 400 error
 Start timer on already-running task → returns error
 Pause timer on inactive task → returns error
 Timer data persists in database correctly
 Weekly report generation includes accurate study hours
 PDF export works for all reports


📝 IMPLEMENTATION NOTES
Priority Order:

First: Implement Calendar-Dashboard sync (BroadcastChannel)
Second: Add "No Time Travel" validation (frontend + backend)
Third: Build Task Timer system (frontend + backend)
Fourth: Update Weekly Reports to include study hours
Fifth: Add PDF export functionality

Dependencies to Install:
bash# Backend
npm install pdfkit --save

# Frontend (via CDN, already specified in HTML)
# - No additional npm packages needed
Environment Variables:
No new environment variables needed. All features use existing API infrastructure.
Database Migration:
Run this script to add timer fields to existing tasks:
javascript// migration script
db.tasks.updateMany(
  { timer: { $exists: false } },
  { 
    $set: { 
      timer: {
        isActive: false,
        startedAt: null,
        pausedAt: null,
        totalElapsedSeconds: 0,
        estimatedSeconds: null,
        sessions: []
      },
      actualTimeSpent: 0
    } 
  }
);

✅ FINAL CHECKLIST
Before marking implementation complete:

 All API endpoints documented above are created
 Database schemas updated with timer fields
 BroadcastChannel sync working between pages
 Past date validation on frontend and backend
 Task timer UI modal created with countdown
 Timer persists across page refreshes
 Timer syncs across multiple tabs
 Weekly report includes study hours from timers
 PDF export generates correctly formatted reports
 All testing scenarios pass
 Code is deployed to backend
 Frontend files are deployed
 Documentation updated


🎯 SUCCESS CRITERIA
Implementation is successful when:

Calendar and Dashboard are perfectly synced - changes in one immediately reflect in the other
Users cannot create tasks for past dates - validation works on both frontend and backend
Task timer works flawlessly - countdown, pause/resume, persistence, and multi-tab sync all function correctly
Weekly reports are comprehensive - include actual study hours from task timers, subject breakdown, and AI usage
PDF export works - reports download as properly formatted PDF files
All features are stable - no console errors, smooth user experience, responsive design


📞 SUPPORT NOTES
If you encounter issues:

BroadcastChannel not working: Check browser compatibility (works in Chrome, Firefox, Edge - not Safari < 15.4)
Timer not persisting: Verify localStorage is enabled and not full
PDF not generating: Check pdfkit is installed and imported correctly
Study hours incorrect: Verify actualTimeSpent field is being updated on timer stop


END OF SPECIFICATION DOCUMENT
This document contains everything needed to implement the Calendar-Dashboard integration, Task Timer system, and Enhanced Weekly Reports with PDF export. Follow the implementation order and testing checklist to ensure all features work correctly.