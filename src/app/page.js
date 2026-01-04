'use client'

import React, { useState, useEffect } from 'react';
import { Calendar, Target, CheckSquare, BookOpen, Plus, Trash2, Edit2, Save, X, Menu } from 'lucide-react';

const ProductivityPlatform = () => {
  const [activeTab, setActiveTab] = useState('tasks');
  const [tasks, setTasks] = useState([]);
  const [goals, setGoals] = useState([]);
  const [diary, setDiary] = useState({});
  const [newTask, setNewTask] = useState('');
  const [newGoal, setNewGoal] = useState({ title: '', target: '' });
  const [diaryEntry, setDiaryEntry] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [editingTask, setEditingTask] = useState(null);
  const [editingGoal, setEditingGoal] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load data from localStorage on mount
  useEffect(() => {
    loadData();
  }, []);

  // Load diary entry when date changes
  useEffect(() => {
    setDiaryEntry(diary[selectedDate] || '');
  }, [selectedDate, diary]);

  const loadData = () => {
    try {
      const savedTasks = localStorage.getItem('taskoria-tasks');
      const savedGoals = localStorage.getItem('taskoria-goals');
      const savedDiary = localStorage.getItem('taskoria-diary');
      
      if (savedTasks) setTasks(JSON.parse(savedTasks));
      if (savedGoals) setGoals(JSON.parse(savedGoals));
      if (savedDiary) {
        const parsedDiary = JSON.parse(savedDiary);
        setDiary(parsedDiary);
        setDiaryEntry(parsedDiary[selectedDate] || '');
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Task Management
  const addTask = () => {
    if (newTask.trim()) {
      const updated = [...tasks, { id: Date.now(), text: newTask, completed: false, createdAt: new Date().toISOString() }];
      setTasks(updated);
      localStorage.setItem('taskoria-tasks', JSON.stringify(updated));
      setNewTask('');
    }
  };

  const toggleTask = (id) => {
    const updated = tasks.map(task => 
      task.id === id ? { ...task, completed: !task.completed } : task
    );
    setTasks(updated);
    localStorage.setItem('taskoria-tasks', JSON.stringify(updated));
  };

  const deleteTask = (id) => {
    const updated = tasks.filter(task => task.id !== id);
    setTasks(updated);
    localStorage.setItem('taskoria-tasks', JSON.stringify(updated));
  };

  const updateTask = (id, newText) => {
    const updated = tasks.map(task => 
      task.id === id ? { ...task, text: newText } : task
    );
    setTasks(updated);
    localStorage.setItem('taskoria-tasks', JSON.stringify(updated));
    setEditingTask(null);
  };

  // Goal Management
  const addGoal = () => {
    if (newGoal.title.trim() && newGoal.target.trim()) {
      const updated = [...goals, { id: Date.now(), ...newGoal, progress: 0, createdAt: new Date().toISOString() }];
      setGoals(updated);
      localStorage.setItem('taskoria-goals', JSON.stringify(updated));
      setNewGoal({ title: '', target: '' });
    }
  };

  const updateGoalProgress = (id, progress) => {
    const updated = goals.map(goal => 
      goal.id === id ? { ...goal, progress: Math.min(100, Math.max(0, progress)) } : goal
    );
    setGoals(updated);
    localStorage.setItem('taskoria-goals', JSON.stringify(updated));
  };

  const deleteGoal = (id) => {
    const updated = goals.filter(goal => goal.id !== id);
    setGoals(updated);
    localStorage.setItem('taskoria-goals', JSON.stringify(updated));
  };

  const updateGoal = (id, title, target) => {
    const updated = goals.map(goal => 
      goal.id === id ? { ...goal, title, target } : goal
    );
    setGoals(updated);
    localStorage.setItem('taskoria-goals', JSON.stringify(updated));
    setEditingGoal(null);
  };

  // Diary Management
  const saveDiaryEntry = () => {
    const updated = { ...diary, [selectedDate]: diaryEntry };
    setDiary(updated);
    localStorage.setItem('taskoria-diary', JSON.stringify(updated));
  };

  const changeDiaryDate = (date) => {
    setSelectedDate(date);
  };

  const completedTasks = tasks.filter(t => t.completed).length;
  const totalTasks = tasks.length;
  const avgGoalProgress = goals.length > 0 ? Math.round(goals.reduce((sum, g) => sum + g.progress, 0) / goals.length) : 0;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-green-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading Taskoria...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-green-900 p-2 sm:p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-gray-900 rounded-lg shadow-lg p-4 sm:p-6 mb-4 sm:mb-6 border border-purple-500">
          <h1 className="text-3xl sm:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-green-400 mb-2">Taskoria</h1>
          <p className="text-gray-300 text-sm sm:text-base">Your personal space for growth and reflection in 2026</p>
          
          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-2 sm:gap-4 mt-4 sm:mt-6">
            <div className="bg-purple-900 bg-opacity-50 p-2 sm:p-4 rounded-lg border border-purple-500">
              <div className="text-xs sm:text-sm text-gray-300">Tasks</div>
              <div className="text-lg sm:text-2xl font-bold text-purple-400">{completedTasks}/{totalTasks}</div>
            </div>
            <div className="bg-green-900 bg-opacity-50 p-2 sm:p-4 rounded-lg border border-green-500">
              <div className="text-xs sm:text-sm text-gray-300">Goals</div>
              <div className="text-lg sm:text-2xl font-bold text-green-400">{avgGoalProgress}%</div>
            </div>
            <div className="bg-purple-900 bg-opacity-50 p-2 sm:p-4 rounded-lg border border-purple-500">
              <div className="text-xs sm:text-sm text-gray-300">Entries</div>
              <div className="text-lg sm:text-2xl font-bold text-green-400">{Object.keys(diary).length}</div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-gray-900 rounded-lg shadow-lg mb-4 sm:mb-6 border border-purple-500">
          <div className="flex border-b border-purple-500 overflow-x-auto">
            <button
              onClick={() => setActiveTab('tasks')}
              className={`flex items-center gap-1 sm:gap-2 px-3 sm:px-6 py-3 sm:py-4 font-medium transition-colors whitespace-nowrap text-sm sm:text-base ${
                activeTab === 'tasks' ? 'text-purple-400 border-b-2 border-purple-400' : 'text-gray-400 hover:text-purple-400'
              }`}
            >
              <CheckSquare size={18} className="sm:w-5 sm:h-5" />
              <span className="hidden sm:inline">Tasks & To-Do</span>
              <span className="sm:hidden">Tasks</span>
            </button>
            <button
              onClick={() => setActiveTab('goals')}
              className={`flex items-center gap-1 sm:gap-2 px-3 sm:px-6 py-3 sm:py-4 font-medium transition-colors whitespace-nowrap text-sm sm:text-base ${
                activeTab === 'goals' ? 'text-green-400 border-b-2 border-green-400' : 'text-gray-400 hover:text-green-400'
              }`}
            >
              <Target size={18} className="sm:w-5 sm:h-5" />
              <span className="hidden sm:inline">2026 Goals</span>
              <span className="sm:hidden">Goals</span>
            </button>
            <button
              onClick={() => setActiveTab('diary')}
              className={`flex items-center gap-1 sm:gap-2 px-3 sm:px-6 py-3 sm:py-4 font-medium transition-colors whitespace-nowrap text-sm sm:text-base ${
                activeTab === 'diary' ? 'text-purple-400 border-b-2 border-purple-400' : 'text-gray-400 hover:text-purple-400'
              }`}
            >
              <BookOpen size={18} className="sm:w-5 sm:h-5" />
              <span className="hidden sm:inline">Daily Diary</span>
              <span className="sm:hidden">Diary</span>
            </button>
          </div>

          {/* Tab Content */}
          <div className="p-3 sm:p-6">
            {/* Tasks Tab */}
            {activeTab === 'tasks' && (
              <div>
                <div className="flex flex-col sm:flex-row gap-2 mb-4 sm:mb-6">
                  <input
                    type="text"
                    value={newTask}
                    onChange={(e) => setNewTask(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addTask()}
                    placeholder="Add a new task..."
                    className="flex-1 px-3 sm:px-4 py-2 sm:py-3 bg-gray-800 border border-purple-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-gray-100 placeholder-gray-500 text-sm sm:text-base"
                  />
                  <button
                    onClick={addTask}
                    className="bg-gradient-to-r from-purple-600 to-green-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg hover:from-purple-700 hover:to-green-700 transition-colors flex items-center justify-center gap-2 text-sm sm:text-base"
                  >
                    <Plus size={18} className="sm:w-5 sm:h-5" />
                    Add Task
                  </button>
                </div>

                <div className="space-y-2 sm:space-y-3">
                  {tasks.length === 0 ? (
                    <div className="text-center py-8 sm:py-12 text-gray-400">
                      <CheckSquare size={40} className="sm:w-12 sm:h-12 mx-auto mb-3 opacity-50" />
                      <p className="text-sm sm:text-base">No tasks yet. Add your first task above!</p>
                    </div>
                  ) : (
                    tasks.map(task => (
                      <div
                        key={task.id}
                        className="flex items-center gap-2 sm:gap-3 bg-gray-800 bg-opacity-50 p-3 sm:p-4 rounded-lg hover:bg-opacity-70 transition-colors border border-purple-500 border-opacity-30"
                      >
                        <input
                          type="checkbox"
                          checked={task.completed}
                          onChange={() => toggleTask(task.id)}
                          className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600 rounded focus:ring-2 focus:ring-purple-500 flex-shrink-0"
                        />
                        {editingTask === task.id ? (
                          <>
                            <input
                              type="text"
                              defaultValue={task.text}
                              onKeyPress={(e) => {
                                if (e.key === 'Enter') {
                                  updateTask(task.id, e.target.value);
                                }
                              }}
                              className="flex-1 px-2 sm:px-3 py-1 sm:py-2 bg-gray-700 border border-purple-500 rounded focus:outline-none focus:ring-2 focus:ring-purple-500 text-gray-100 text-sm sm:text-base"
                              autoFocus
                            />
                            <button
                              onClick={() => setEditingTask(null)}
                              className="text-gray-400 hover:text-gray-200 flex-shrink-0"
                            >
                              <X size={18} className="sm:w-5 sm:h-5" />
                            </button>
                          </>
                        ) : (
                          <>
                            <span className={`flex-1 text-sm sm:text-base ${task.completed ? 'line-through text-gray-500' : 'text-gray-100'}`}>
                              {task.text}
                            </span>
                            <button
                              onClick={() => setEditingTask(task.id)}
                              className="text-purple-400 hover:text-purple-300 flex-shrink-0"
                            >
                              <Edit2 size={16} className="sm:w-5 sm:h-5" />
                            </button>
                            <button
                              onClick={() => deleteTask(task.id)}
                              className="text-red-400 hover:text-red-300 flex-shrink-0"
                            >
                              <Trash2 size={16} className="sm:w-5 sm:h-5" />
                            </button>
                          </>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Goals Tab */}
            {activeTab === 'goals' && (
              <div>
                <div className="bg-gray-800 bg-opacity-50 p-3 sm:p-4 rounded-lg mb-4 sm:mb-6 border border-green-500">
                  <h3 className="font-semibold text-gray-100 mb-3 text-sm sm:text-base">Add New Goal for 2026</h3>
                  <div className="space-y-2 sm:space-y-3">
                    <input
                      type="text"
                      value={newGoal.title}
                      onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })}
                      placeholder="Goal title (e.g., Learn Spanish)"
                      className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-gray-700 border border-green-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-gray-100 placeholder-gray-500 text-sm sm:text-base"
                    />
                    <input
                      type="text"
                      value={newGoal.target}
                      onChange={(e) => setNewGoal({ ...newGoal, target: e.target.value })}
                      placeholder="Target (e.g., Complete B2 level)"
                      className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-gray-700 border border-green-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-gray-100 placeholder-gray-500 text-sm sm:text-base"
                    />
                    <button
                      onClick={addGoal}
                      className="w-full sm:w-auto bg-gradient-to-r from-green-600 to-purple-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg hover:from-green-700 hover:to-purple-700 transition-colors flex items-center justify-center gap-2 text-sm sm:text-base"
                    >
                      <Plus size={18} className="sm:w-5 sm:h-5" />
                      Add Goal
                    </button>
                  </div>
                </div>

                <div className="space-y-3 sm:space-y-4">
                  {goals.length === 0 ? (
                    <div className="text-center py-8 sm:py-12 text-gray-400">
                      <Target size={40} className="sm:w-12 sm:h-12 mx-auto mb-3 opacity-50" />
                      <p className="text-sm sm:text-base">No goals yet. Set your first goal for 2026!</p>
                    </div>
                  ) : (
                    goals.map(goal => (
                      <div key={goal.id} className="bg-gray-800 bg-opacity-50 p-3 sm:p-5 rounded-lg border border-green-500 border-opacity-30">
                        {editingGoal === goal.id ? (
                          <div className="space-y-2 sm:space-y-3">
                            <input
                              type="text"
                              defaultValue={goal.title}
                              id={`title-${goal.id}`}
                              className="w-full px-2 sm:px-3 py-1 sm:py-2 bg-gray-700 border border-green-500 rounded focus:outline-none focus:ring-2 focus:ring-green-500 text-gray-100 text-sm sm:text-base"
                            />
                            <input
                              type="text"
                              defaultValue={goal.target}
                              id={`target-${goal.id}`}
                              className="w-full px-2 sm:px-3 py-1 sm:py-2 bg-gray-700 border border-green-500 rounded focus:outline-none focus:ring-2 focus:ring-green-500 text-gray-100 text-sm sm:text-base"
                            />
                            <div className="flex gap-2">
                              <button
                                onClick={() => {
                                  const title = document.getElementById(`title-${goal.id}`).value;
                                  const target = document.getElementById(`target-${goal.id}`).value;
                                  updateGoal(goal.id, title, target);
                                }}
                                className="bg-green-600 text-white px-3 sm:px-4 py-1 sm:py-2 rounded hover:bg-green-700 flex items-center gap-1 sm:gap-2 text-sm sm:text-base"
                              >
                                <Save size={14} className="sm:w-4 sm:h-4" />
                                Save
                              </button>
                              <button
                                onClick={() => setEditingGoal(null)}
                                className="bg-gray-700 text-gray-300 px-3 sm:px-4 py-1 sm:py-2 rounded hover:bg-gray-600 text-sm sm:text-base"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex-1 min-w-0">
                                <h4 className="text-base sm:text-lg font-semibold text-gray-100 break-words">{goal.title}</h4>
                                <p className="text-xs sm:text-sm text-gray-400 break-words">Target: {goal.target}</p>
                              </div>
                              <div className="flex gap-1 sm:gap-2 ml-2 flex-shrink-0">
                                <button
                                  onClick={() => setEditingGoal(goal.id)}
                                  className="text-green-400 hover:text-green-300"
                                >
                                  <Edit2 size={16} className="sm:w-5 sm:h-5" />
                                </button>
                                <button
                                  onClick={() => deleteGoal(goal.id)}
                                  className="text-red-400 hover:text-red-300"
                                >
                                  <Trash2 size={16} className="sm:w-5 sm:h-5" />
                                </button>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 sm:gap-3">
                              <div className="flex-1 bg-gray-700 rounded-full h-2 sm:h-3">
                                <div
                                  className="bg-gradient-to-r from-green-600 to-purple-600 h-2 sm:h-3 rounded-full transition-all duration-300"
                                  style={{ width: `${goal.progress}%` }}
                                />
                              </div>
                              <span className="text-xs sm:text-sm font-medium text-gray-300 w-8 sm:w-12">{goal.progress}%</span>
                            </div>
                            <div className="mt-2 sm:mt-3 flex gap-1 sm:gap-2 flex-wrap">
                              <button
                                onClick={() => updateGoalProgress(goal.id, goal.progress - 5)}
                                className="px-2 sm:px-3 py-1 bg-gray-700 rounded hover:bg-gray-600 text-xs sm:text-sm text-gray-300"
                              >
                                -5%
                              </button>
                              <button
                                onClick={() => updateGoalProgress(goal.id, goal.progress + 5)}
                                className="px-2 sm:px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 text-xs sm:text-sm"
                              >
                                +5%
                              </button>
                              <button
                                onClick={() => updateGoalProgress(goal.id, goal.progress + 10)}
                                className="px-2 sm:px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 text-xs sm:text-sm"
                              >
                                +10%
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Diary Tab */}
            {activeTab === 'diary' && (
              <div>
                <div className="mb-4 sm:mb-6">
                  <label className="block text-xs sm:text-sm font-medium text-gray-300 mb-2">
                    Select Date
                  </label>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => changeDiaryDate(e.target.value)}
                    max={new Date().toISOString().split('T')[0]}
                    className="w-full sm:w-auto px-3 sm:px-4 py-2 sm:py-3 bg-gray-800 border border-purple-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-gray-100 text-sm sm:text-base"
                  />
                </div>

                <div className="mb-3 sm:mb-4">
                  <label className="block text-xs sm:text-sm font-medium text-gray-300 mb-2">
                    Daily Reflection for {new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                  </label>
                  <textarea
                    value={diaryEntry}
                    onChange={(e) => setDiaryEntry(e.target.value)}
                    placeholder="Write about your day, thoughts, achievements, and reflections..."
                    className="w-full h-48 sm:h-64 px-3 sm:px-4 py-2 sm:py-3 bg-gray-800 border border-purple-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none text-gray-100 placeholder-gray-500 text-sm sm:text-base"
                  />
                </div>

                <button
                  onClick={saveDiaryEntry}
                  className="w-full sm:w-auto bg-gradient-to-r from-purple-600 to-green-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg hover:from-purple-700 hover:to-green-700 transition-colors flex items-center justify-center gap-2 text-sm sm:text-base"
                >
                  <Save size={18} className="sm:w-5 sm:h-5" />
                  Save Entry
                </button>

                {Object.keys(diary).length > 0 && (
                  <div className="mt-6 sm:mt-8">
                    <h3 className="text-base sm:text-lg font-semibold text-gray-100 mb-3 sm:mb-4">Previous Entries</h3>
                    <div className="space-y-2">
                      {Object.keys(diary)
                        .sort((a, b) => new Date(b) - new Date(a))
                        .slice(0, 10)
                        .map(date => (
                          <button
                            key={date}
                            onClick={() => changeDiaryDate(date)}
                            className={`w-full text-left px-3 sm:px-4 py-2 sm:py-3 rounded-lg transition-colors text-sm sm:text-base ${
                              date === selectedDate
                                ? 'bg-purple-900 bg-opacity-70 text-purple-300 border-2 border-purple-500'
                                : 'bg-gray-800 bg-opacity-50 text-gray-300 hover:bg-opacity-70 border border-purple-500 border-opacity-30'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <Calendar size={14} className="sm:w-4 sm:h-4 flex-shrink-0" />
                              <span className="truncate">{new Date(date).toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}</span>
                            </div>
                          </button>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductivityPlatform;