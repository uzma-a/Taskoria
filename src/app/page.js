 'use client'

import React, { useState, useEffect } from 'react';
import { Calendar, Target, CheckSquare, BookOpen, Plus, Trash2, Edit2, Save, X } from 'lucide-react';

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

  // Load data from storage
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const tasksResult = await window.storage.get('tasks-2026');
      const goalsResult = await window.storage.get('goals-2026');
      const diaryResult = await window.storage.get('diary-2026');
      
      if (tasksResult) setTasks(JSON.parse(tasksResult.value));
      if (goalsResult) setGoals(JSON.parse(goalsResult.value));
      if (diaryResult) setDiary(JSON.parse(diaryResult.value));
      
      // Load today's diary entry
      const todayEntry = diaryResult ? JSON.parse(diaryResult.value)[selectedDate] : '';
      setDiaryEntry(todayEntry || '');
    } catch (error) {
      console.log('No existing data found, starting fresh');
    }
  };

  const saveData = async (type, data) => {
    try {
      await window.storage.set(type, JSON.stringify(data));
    } catch (error) {
      console.error('Error saving data:', error);
    }
  };

  // Task Management
  const addTask = () => {
    if (newTask.trim()) {
      const updated = [...tasks, { id: Date.now(), text: newTask, completed: false, createdAt: new Date().toISOString() }];
      setTasks(updated);
      saveData('tasks-2026', updated);
      setNewTask('');
    }
  };

  const toggleTask = (id) => {
    const updated = tasks.map(task => 
      task.id === id ? { ...task, completed: !task.completed } : task
    );
    setTasks(updated);
    saveData('tasks-2026', updated);
  };

  const deleteTask = (id) => {
    const updated = tasks.filter(task => task.id !== id);
    setTasks(updated);
    saveData('tasks-2026', updated);
  };

  const updateTask = (id, newText) => {
    const updated = tasks.map(task => 
      task.id === id ? { ...task, text: newText } : task
    );
    setTasks(updated);
    saveData('tasks-2026', updated);
    setEditingTask(null);
  };

  // Goal Management
  const addGoal = () => {
    if (newGoal.title.trim() && newGoal.target.trim()) {
      const updated = [...goals, { id: Date.now(), ...newGoal, progress: 0, createdAt: new Date().toISOString() }];
      setGoals(updated);
      saveData('goals-2026', updated);
      setNewGoal({ title: '', target: '' });
    }
  };

  const updateGoalProgress = (id, progress) => {
    const updated = goals.map(goal => 
      goal.id === id ? { ...goal, progress: Math.min(100, Math.max(0, progress)) } : goal
    );
    setGoals(updated);
    saveData('goals-2026', updated);
  };

  const deleteGoal = (id) => {
    const updated = goals.filter(goal => goal.id !== id);
    setGoals(updated);
    saveData('goals-2026', updated);
  };

  const updateGoal = (id, title, target) => {
    const updated = goals.map(goal => 
      goal.id === id ? { ...goal, title, target } : goal
    );
    setGoals(updated);
    saveData('goals-2026', updated);
    setEditingGoal(null);
  };

  // Diary Management
  const saveDiaryEntry = () => {
    const updated = { ...diary, [selectedDate]: diaryEntry };
    setDiary(updated);
    saveData('diary-2026', updated);
  };

  const changeDiaryDate = (date) => {
    setSelectedDate(date);
    setDiaryEntry(diary[date] || '');
  };

  const completedTasks = tasks.filter(t => t.completed).length;
  const totalTasks = tasks.length;
  const avgGoalProgress = goals.length > 0 ? Math.round(goals.reduce((sum, g) => sum + g.progress, 0) / goals.length) : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-900 via-violet-900 to-teal-900 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-gray-900 rounded-lg shadow-lg p-6 mb-6 border border-indigo-500">
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-700 to-teal-400 mb-2">Taskoria</h1>
          <p className="text-gray-300">Your personal space for growth and reflection in 2026</p>
          
          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-4 mt-6">
            <div className="bg-indigo-900 bg-opacity-50 p-4 rounded-lg border border-indigo-500">
              <div className="text-sm text-gray-300">Tasks Completed</div>
              <div className="text-2xl font-bold text-indigo-400">{completedTasks}/{totalTasks}</div>
            </div>
            <div className="bg-teal-900 bg-opacity-50 p-4 rounded-lg border border-teal-500">
              <div className="text-sm text-gray-300">Avg Goal Progress</div>
              <div className="text-2xl font-bold text-teal-400">{avgGoalProgress}%</div>
            </div>
            <div className="bg-indigo-900 bg-opacity-50 p-4 rounded-lg border border-indigo-500">
              <div className="text-sm text-gray-300">Diary Entries</div>
              <div className="text-2xl font-bold text-teal-400">{Object.keys(diary).length}</div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-gray-900 rounded-lg shadow-lg mb-6 border border-indigo-500">
          <div className="flex border-b border-indigo-500">
            <button
              onClick={() => setActiveTab('tasks')}
              className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors ${
                activeTab === 'tasks' ? 'text-indigo-400 border-b-2 border-indigo-400' : 'text-gray-400 hover:text-indigo-400'
              }`}
            >
              <CheckSquare size={20} />
              Tasks & To-Do
            </button>
            <button
              onClick={() => setActiveTab('goals')}
              className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors ${
                activeTab === 'goals' ? 'text-teal-400 border-b-2 border-teal-400' : 'text-gray-400 hover:text-teal-400'
              }`}
            >
              <Target size={20} />
              2026 Goals
            </button>
            <button
              onClick={() => setActiveTab('diary')}
              className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors ${
                activeTab === 'diary' ? 'text-indigo-400 border-b-2 border-indigo-400' : 'text-gray-400 hover:text-indigo-400'
              }`}
            >
              <BookOpen size={20} />
              Daily Diary
            </button>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {/* Tasks Tab */}
            {activeTab === 'tasks' && (
              <div>
                <div className="flex gap-2 mb-6">
                  <input
                    type="text"
                    value={newTask}
                    onChange={(e) => setNewTask(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addTask()}
                    placeholder="Add a new task..."
                    className="flex-1 px-4 py-3 bg-gray-800 border border-indigo-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-100 placeholder-gray-500"
                  />
                  <button
                    onClick={addTask}
                    className="bg-gradient-to-r from-indigo-600 to-teal-600 text-white px-6 py-3 rounded-lg hover:from-indigo-700 hover:to-teal-700 transition-colors flex items-center gap-2"
                  >
                    <Plus size={20} />
                    Add Task
                  </button>
                </div>

                <div className="space-y-3">
                  {tasks.length === 0 ? (
                    <div className="text-center py-12 text-gray-400">
                      <CheckSquare size={48} className="mx-auto mb-3 opacity-50" />
                      <p>No tasks yet. Add your first task above!</p>
                    </div>
                  ) : (
                    tasks.map(task => (
                      <div
                        key={task.id}
                        className="flex items-center gap-3 bg-gray-800 bg-opacity-50 p-4 rounded-lg hover:bg-opacity-70 transition-colors border border-indigo-500 border-opacity-30"
                      >
                        <input
                          type="checkbox"
                          checked={task.completed}
                          onChange={() => toggleTask(task.id)}
                          className="w-5 h-5 text-indigo-600 rounded focus:ring-2 focus:ring-indigo-500"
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
                              className="flex-1 px-3 py-2 bg-gray-700 border border-indigo-500 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-100"
                              autoFocus
                            />
                            <button
                              onClick={() => setEditingTask(null)}
                              className="text-gray-400 hover:text-gray-200"
                            >
                              <X size={20} />
                            </button>
                          </>
                        ) : (
                          <>
                            <span className={`flex-1 ${task.completed ? 'line-through text-gray-500' : 'text-gray-100'}`}>
                              {task.text}
                            </span>
                            <button
                              onClick={() => setEditingTask(task.id)}
                              className="text-indigo-400 hover:text-indigo-300"
                            >
                              <Edit2 size={18} />
                            </button>
                            <button
                              onClick={() => deleteTask(task.id)}
                              className="text-red-400 hover:text-red-300"
                            >
                              <Trash2 size={18} />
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
                <div className="bg-gray-800 bg-opacity-50 p-4 rounded-lg mb-6 border border-teal-500">
                  <h3 className="font-semibold text-gray-100 mb-3">Add New Goal for 2026</h3>
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={newGoal.title}
                      onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })}
                      placeholder="Goal title (e.g., Learn Spanish)"
                      className="w-full px-4 py-3 bg-gray-700 border border-teal-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-gray-100 placeholder-gray-500"
                    />
                    <input
                      type="text"
                      value={newGoal.target}
                      onChange={(e) => setNewGoal({ ...newGoal, target: e.target.value })}
                      placeholder="Target (e.g., Complete B2 level)"
                      className="w-full px-4 py-3 bg-gray-700 border border-teal-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-gray-100 placeholder-gray-500"
                    />
                    <button
                      onClick={addGoal}
                      className="bg-gradient-to-r from-teal-600 to-indigo-600 text-white px-6 py-3 rounded-lg hover:from-teal-700 hover:to-indigo-700 transition-colors flex items-center gap-2"
                    >
                      <Plus size={20} />
                      Add Goal
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  {goals.length === 0 ? (
                    <div className="text-center py-12 text-gray-400">
                      <Target size={48} className="mx-auto mb-3 opacity-50" />
                      <p>No goals yet. Set your first goal for 2026!</p>
                    </div>
                  ) : (
                    goals.map(goal => (
                      <div key={goal.id} className="bg-gray-800 bg-opacity-50 p-5 rounded-lg border border-teal-500 border-opacity-30">
                        {editingGoal === goal.id ? (
                          <div className="space-y-3">
                            <input
                              type="text"
                              defaultValue={goal.title}
                              id={`title-${goal.id}`}
                              className="w-full px-3 py-2 bg-gray-700 border border-teal-500 rounded focus:outline-none focus:ring-2 focus:ring-teal-500 text-gray-100"
                            />
                            <input
                              type="text"
                              defaultValue={goal.target}
                              id={`target-${goal.id}`}
                              className="w-full px-3 py-2 bg-gray-700 border border-teal-500 rounded focus:outline-none focus:ring-2 focus:ring-teal-500 text-gray-100"
                            />
                            <div className="flex gap-2">
                              <button
                                onClick={() => {
                                  const title = document.getElementById(`title-${goal.id}`).value;
                                  const target = document.getElementById(`target-${goal.id}`).value;
                                  updateGoal(goal.id, title, target);
                                }}
                                className="bg-teal-600 text-white px-4 py-2 rounded hover:bg-teal-700 flex items-center gap-2"
                              >
                                <Save size={16} />
                                Save
                              </button>
                              <button
                                onClick={() => setEditingGoal(null)}
                                className="bg-gray-700 text-gray-300 px-4 py-2 rounded hover:bg-gray-600"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex-1">
                                <h4 className="text-lg font-semibold text-gray-100">{goal.title}</h4>
                                <p className="text-sm text-gray-400">Target: {goal.target}</p>
                              </div>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => setEditingGoal(goal.id)}
                                  className="text-teal-400 hover:text-teal-300"
                                >
                                  <Edit2 size={18} />
                                </button>
                                <button
                                  onClick={() => deleteGoal(goal.id)}
                                  className="text-red-400 hover:text-red-300"
                                >
                                  <Trash2 size={18} />
                                </button>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <div className="flex-1 bg-gray-700 rounded-full h-3">
                                <div
                                  className="bg-gradient-to-r from-teal-600 to-indigo-600 h-3 rounded-full transition-all duration-300"
                                  style={{ width: `${goal.progress}%` }}
                                />
                              </div>
                              <span className="text-sm font-medium text-gray-300 w-12">{goal.progress}%</span>
                            </div>
                            <div className="mt-3 flex gap-2">
                              <button
                                onClick={() => updateGoalProgress(goal.id, goal.progress - 5)}
                                className="px-3 py-1 bg-gray-700 rounded hover:bg-gray-600 text-sm text-gray-300"
                              >
                                -5%
                              </button>
                              <button
                                onClick={() => updateGoalProgress(goal.id, goal.progress + 5)}
                                className="px-3 py-1 bg-teal-600 text-white rounded hover:bg-teal-700 text-sm"
                              >
                                +5%
                              </button>
                              <button
                                onClick={() => updateGoalProgress(goal.id, goal.progress + 10)}
                                className="px-3 py-1 bg-teal-600 text-white rounded hover:bg-teal-700 text-sm"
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
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Select Date
                  </label>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => changeDiaryDate(e.target.value)}
                    max={new Date().toISOString().split('T')[0]}
                    className="px-4 py-3 bg-gray-800 border border-indigo-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-100"
                  />
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Daily Reflection for {new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                  </label>
                  <textarea
                    value={diaryEntry}
                    onChange={(e) => setDiaryEntry(e.target.value)}
                    placeholder="Write about your day, thoughts, achievements, and reflections..."
                    className="w-full h-64 px-4 py-3 bg-gray-800 border border-indigo-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none text-gray-100 placeholder-gray-500"
                  />
                </div>

                <button
                  onClick={saveDiaryEntry}
                  className="bg-gradient-to-r from-indigo-600 to-teal-600 text-white px-6 py-3 rounded-lg hover:from-indigo-700 hover:to-teal-700 transition-colors flex items-center gap-2"
                >
                  <Save size={20} />
                  Save Entry
                </button>

                {Object.keys(diary).length > 0 && (
                  <div className="mt-8">
                    <h3 className="text-lg font-semibold text-gray-100 mb-4">Previous Entries</h3>
                    <div className="space-y-2">
                      {Object.keys(diary)
                        .sort((a, b) => new Date(b) - new Date(a))
                        .slice(0, 10)
                        .map(date => (
                          <button
                            key={date}
                            onClick={() => changeDiaryDate(date)}
                            className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                              date === selectedDate
                                ? 'bg-indigo-900 bg-opacity-70 text-indigo-300 border-2 border-indigo-500'
                                : 'bg-gray-800 bg-opacity-50 text-gray-300 hover:bg-opacity-70 border border-indigo-500 border-opacity-30'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <Calendar size={16} />
                              {new Date(date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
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