import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Clock,
  CheckCircle2,
  X,
} from 'lucide-react';

interface Task {
  id: number;
  title: string;
  date: number;
  time: string;
  priority: 'low' | 'medium' | 'high';
  completed: boolean;
  course?: string;
}

const CalendarPage = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<number | null>(null);
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  const [tasks, setTasks] = useState<Task[]>([
    { id: 1, title: 'Biology Chapter Review', date: 15, time: '9:00 AM', priority: 'high', completed: false, course: 'Biology 101' },
    { id: 2, title: 'Math Problem Set', date: 15, time: '11:00 AM', priority: 'medium', completed: false, course: 'Advanced Math' },
    { id: 3, title: 'Flashcard Review', date: 17, time: '2:00 PM', priority: 'low', completed: true, course: 'Chemistry' },
    { id: 4, title: 'Quiz Preparation', date: 20, time: '4:00 PM', priority: 'high', completed: false },
  ]);

  const [newTask, setNewTask] = useState({
    title: '',
    time: '',
    priority: 'medium' as Task['priority'],
    course: '',
  });

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const getTasksForDate = (date: number) => {
    return tasks.filter(task => task.date === date);
  };

  const handleAddTask = () => {
    if (!newTask.title || !selectedDate) return;

    const task: Task = {
      id: tasks.length + 1,
      title: newTask.title,
      date: selectedDate,
      time: newTask.time || '12:00 PM',
      priority: newTask.priority,
      completed: false,
      course: newTask.course || undefined,
    };

    setTasks([...tasks, task]);
    setNewTask({ title: '', time: '', priority: 'medium', course: '' });
    setIsAddTaskOpen(false);
  };

  const toggleTaskComplete = (taskId: number) => {
    setTasks(tasks.map(task =>
      task.id === taskId ? { ...task, completed: !task.completed } : task
    ));
  };

  const getPriorityColor = (priority: Task['priority']) => {
    switch (priority) {
      case 'high':
        return 'bg-red-500';
      case 'medium':
        return 'bg-yellow-500';
      case 'low':
        return 'bg-green-500';
    }
  };

  const selectedDateTasks = selectedDate ? getTasksForDate(selectedDate) : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#F6F7FB]">Calendar</h1>
          <p className="text-[rgba(246,247,251,0.75)]">Plan your study schedule</p>
        </div>
        <button
          onClick={() => {
            setSelectedDate(new Date().getDate());
            setIsAddTaskOpen(true);
          }}
          className="px-5 py-2.5 bg-[#F4B23A] text-[#2B3C43] font-semibold rounded-xl flex items-center justify-center gap-2 hover:shadow-[0_8px30px_rgba(244,178,58,0.35)] transition-all"
        >
          <Plus className="w-5 h-5" />
          Add Task
        </button>
      </div>

      {/* Calendar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-2 bg-[rgba(246,247,251,0.05)] backdrop-blur-sm rounded-2xl p-6 border border-[rgba(246,247,251,0.08)]"
        >
          {/* Calendar header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-[#F6F7FB]">
              {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
            </h2>
            <div className="flex gap-2">
              <button
                onClick={prevMonth}
                className="p-2 rounded-lg bg-[rgba(246,247,251,0.08)] text-[#F6F7FB] hover:bg-[rgba(246,247,251,0.12)] transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={nextMonth}
                className="p-2 rounded-lg bg-[rgba(246,247,251,0.08)] text-[#F6F7FB] hover:bg-[rgba(246,247,251,0.12)] transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Day names */}
          <div className="grid grid-cols-7 gap-2 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-center text-sm text-[rgba(246,247,251,0.75)] py-2">
                {day}
              </div>
            ))}
          </div>

          {/* Days grid */}
          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: firstDayOfMonth }).map((_, i) => (
              <div key={`empty-${i}`} className="aspect-square" />
            ))}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const date = i + 1;
              const dateTasks = getTasksForDate(date);
              const isToday = date === new Date().getDate() && currentDate.getMonth() === new Date().getMonth();
              const isSelected = date === selectedDate;

              return (
                <motion.button
                  key={date}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    setSelectedDate(date);
                    if (dateTasks.length === 0) {
                      setIsAddTaskOpen(true);
                    }
                  }}
                  className={`aspect-square rounded-xl flex flex-col items-center justify-center relative transition-colors ${isSelected
                      ? 'bg-[#F4B23A] text-[#2B3C43]'
                      : isToday
                        ? 'bg-[rgba(244,178,58,0.2)] text-[#F4B23A]'
                        : 'bg-[rgba(246,247,251,0.05)] text-[#F6F7FB] hover:bg-[rgba(246,247,251,0.1)]'
                    }`}
                >
                  <span className="text-lg font-medium">{date}</span>
                  {dateTasks.length > 0 && (
                    <div className="flex gap-0.5 mt-1">
                      {dateTasks.slice(0, 3).map((task, idx) => (
                        <div
                          key={idx}
                          className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-[#2B3C43]' : getPriorityColor(task.priority)
                            }`}
                        />
                      ))}
                    </div>
                  )}
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        {/* Selected date tasks */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-[rgba(246,247,251,0.05)] backdrop-blur-sm rounded-2xl p-6 border border-[rgba(246,247,251,0.08)]"
        >
          <h3 className="text-lg font-semibold text-[#F6F7FB] mb-4">
            {selectedDate ? `${monthNames[currentDate.getMonth()]} ${selectedDate}` : 'Select a date'}
          </h3>

          {selectedDateTasks.length > 0 ? (
            <div className="space-y-3">
              {selectedDateTasks.map((task) => (
                <div
                  key={task.id}
                  className={`p-4 rounded-xl border transition-all ${task.completed
                      ? 'bg-[rgba(246,247,251,0.03)] border-[rgba(246,247,251,0.05)]'
                      : 'bg-[rgba(246,247,251,0.05)] border-[rgba(246,247,251,0.1)]'
                    }`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => toggleTaskComplete(task.id)}
                      className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${task.completed
                          ? 'bg-green-500 border-green-500'
                          : 'border-[rgba(246,247,251,0.3)] hover:border-[#F4B23A]'
                        }`}
                    >
                      {task.completed && <CheckCircle2 className="w-3 h-3 text-white" />}
                    </button>
                    <div className="flex-1">
                      <p className={`text-sm font-medium ${task.completed ? 'text-[rgba(246,247,251,0.75)] line-through' : 'text-[#F6F7FB]'}`}>
                        {task.title}
                      </p>
                      <div className="flex items-center gap-3 mt-2">
                        <span className="flex items-center gap-1 text-xs text-[rgba(246,247,251,0.75)]">
                          <Clock className="w-3 h-3" />
                          {task.time}
                        </span>
                        {task.course && (
                          <span className="text-xs text-[rgba(246,247,251,0.75)]">{task.course}</span>
                        )}
                      </div>
                    </div>
                    <div className={`w-2 h-2 rounded-full ${getPriorityColor(task.priority)}`} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-[rgba(246,247,251,0.75)]">No tasks for this date</p>
              {selectedDate && (
                <button
                  onClick={() => setIsAddTaskOpen(true)}
                  className="mt-4 text-[#F4B23A] text-sm hover:underline"
                >
                  Add a task
                </button>
              )}
            </div>
          )}
        </motion.div>
      </div>

      {/* Add Task Modal */}
      <AnimatePresence>
        {isAddTaskOpen && selectedDate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setIsAddTaskOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#243238] rounded-2xl p-6 w-full max-w-md border border-[rgba(246,247,251,0.1)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-[#F6F7FB]">Add Task</h3>
                <button
                  onClick={() => setIsAddTaskOpen(false)}
                  className="p-2 rounded-lg hover:bg-[rgba(246,247,251,0.08)] text-[rgba(246,247,251,0.75)]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-[rgba(246,247,251,0.7)] mb-2">Task Title</label>
                  <input
                    type="text"
                    value={newTask.title}
                    onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                    placeholder="e.g., Review Chapter 5"
                    className="w-full px-4 py-3 rounded-xl bg-[rgba(246,247,251,0.05)] border border-[rgba(246,247,251,0.1)] text-[#F6F7FB] placeholder:text-[rgba(246,247,251,0.5)] focus:outline-none focus:border-[#F4B23A]"
                  />
                </div>

                <div>
                  <label className="block text-sm text-[rgba(246,247,251,0.7)] mb-2">Time</label>
                  <input
                    type="time"
                    value={newTask.time}
                    onChange={(e) => setNewTask({ ...newTask, time: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-[rgba(246,247,251,0.05)] border border-[rgba(246,247,251,0.1)] text-[#F6F7FB] focus:outline-none focus:border-[#F4B23A]"
                  />
                </div>

                <div>
                  <label className="block text-sm text-[rgba(246,247,251,0.7)] mb-2">Priority</label>
                  <div className="flex gap-2">
                    {(['low', 'medium', 'high'] as const).map((priority) => (
                      <button
                        key={priority}
                        onClick={() => setNewTask({ ...newTask, priority })}
                        className={`flex-1 py-2 rounded-xl border capitalize transition-colors ${newTask.priority === priority
                            ? 'bg-[#F4B23A] border-[#F4B23A] text-[#2B3C43]'
                            : 'border-[rgba(246,247,251,0.2)] text-[rgba(246,247,251,0.7)] hover:bg-[rgba(246,247,251,0.05)]'
                          }`}
                      >
                        {priority}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-[rgba(246,247,251,0.7)] mb-2">Course (optional)</label>
                  <input
                    type="text"
                    value={newTask.course}
                    onChange={(e) => setNewTask({ ...newTask, course: e.target.value })}
                    placeholder="e.g., Biology 101"
                    className="w-full px-4 py-3 rounded-xl bg-[rgba(246,247,251,0.05)] border border-[rgba(246,247,251,0.1)] text-[#F6F7FB] placeholder:text-[rgba(246,247,251,0.5)] focus:outline-none focus:border-[#F4B23A]"
                  />
                </div>

                <button
                  onClick={handleAddTask}
                  disabled={!newTask.title}
                  className="w-full py-3 bg-[#F4B23A] text-[#2B3C43] font-semibold rounded-xl hover:bg-[#e5a335] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Add Task
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CalendarPage;
