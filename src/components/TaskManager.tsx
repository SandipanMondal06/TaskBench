/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ClipboardList, Plus, CheckCircle, Trash2, ShieldAlert, Sparkles, AlertCircle } from 'lucide-react';
import { Task } from '../types';

interface TaskManagerProps {
  tasks: Task[];
  onAddTask: (task: Partial<Task>) => void;
  onCompleteTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
}

export default function TaskManager({ tasks, onAddTask, onCompleteTask, onDeleteTask }: TaskManagerProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [activeTab, setActiveTab] = useState<'pending' | 'completed'>('pending');
  const [selectedTaskReasoning, setSelectedTaskReasoning] = useState<string | null>(null);

  // New task form state
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Work');
  const [duration, setDuration] = useState('1.5');
  const [urgency, setUrgency] = useState('5');
  const [importance, setImportance] = useState('5');
  const [deadline, setDeadline] = useState('');

  const pendingTasks = tasks.filter(t => t.status !== 'completed');
  const completedTasks = tasks.filter(t => t.status === 'completed');

  const visibleTasks = activeTab === 'pending' ? pendingTasks : completedTasks;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !deadline) return;

    onAddTask({
      name,
      category,
      estimatedDuration: parseFloat(duration) || 1.5,
      urgency: parseInt(urgency) || 5,
      importance: parseInt(importance) || 5,
      deadline: new Date(deadline).toISOString(),
    });

    // Reset form
    setName('');
    setCategory('Work');
    setDuration('1.5');
    setUrgency('5');
    setImportance('5');
    setDeadline('');
    setShowAddForm(false);
  };

  const getCategoryEmoji = (cat: string) => {
    switch (cat.toLowerCase()) {
      case 'work': return '💼';
      case 'academic': return '🎓';
      case 'bill': return '💵';
      case 'interview': return '🎯';
      case 'personal': return '🏡';
      default: return '🗒️';
    }
  };

  return (
    <div id="task-manager" className="bg-slate-900/60 backdrop-blur-md rounded-2xl border border-slate-800/80 p-5 flex flex-col h-[700px] shadow-xl overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
        <div className="flex items-center gap-2">
          <ClipboardList className="w-5 h-5 text-indigo-400" />
          <h2 className="font-bold text-slate-100 tracking-wide text-sm uppercase">My Tasks List</h2>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-indigo-600 hover:bg-indigo-500 text-white p-1.5 rounded-lg border border-indigo-500/30 transition-all"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {showAddForm ? (
        <form onSubmit={handleSubmit} className="bg-slate-950/60 border border-slate-800/60 p-4 rounded-xl space-y-3 mb-4 overflow-y-auto">
          <div>
            <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-500 mb-1">Task Title</label>
            <input
              type="text"
              required
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Compile presentation charts"
              className="w-full bg-slate-900 border border-slate-800 text-xs text-slate-200 p-2 rounded-lg focus:outline-none focus:border-indigo-500/40"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-500 mb-1">Category</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 text-xs text-slate-300 p-2 rounded-lg focus:outline-none focus:border-indigo-500/40"
              >
                <option value="Work">Work</option>
                <option value="Academic">Academic</option>
                <option value="Bill">Bill</option>
                <option value="Interview">Interview</option>
                <option value="Personal">Personal</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-500 mb-1">Hours Needed</label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                required
                value={duration}
                onChange={e => setDuration(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 text-xs text-slate-300 p-2 rounded-lg focus:outline-none focus:border-indigo-500/40"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-500 mb-1">Importance (1-10)</label>
              <input
                type="number"
                min="1"
                max="10"
                required
                value={importance}
                onChange={e => setImportance(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 text-xs text-slate-300 p-2 rounded-lg focus:outline-none focus:border-indigo-500/40"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-500 mb-1">Urgency (1-10)</label>
              <input
                type="number"
                min="1"
                max="10"
                required
                value={urgency}
                onChange={e => setUrgency(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 text-xs text-slate-300 p-2 rounded-lg focus:outline-none focus:border-indigo-500/40"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-500 mb-1">Final Deadline</label>
            <input
              type="datetime-local"
              required
              value={deadline}
              onChange={e => setDeadline(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 text-xs text-slate-300 p-2 rounded-lg focus:outline-none focus:border-indigo-500/40"
            />
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="submit"
              className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2 rounded-lg text-xs transition-all"
            >
              Add Task
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold py-2 rounded-lg text-xs transition-all"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      {/* Tabs */}
      <div className="flex gap-2 mb-3 border-b border-slate-800/50 pb-2">
        <button
          onClick={() => setActiveTab('pending')}
          className={`flex-1 py-1 rounded-lg text-xs font-semibold transition-all ${
            activeTab === 'pending'
              ? 'bg-indigo-950/30 text-indigo-300 border border-indigo-800/40'
              : 'text-slate-500 hover:text-slate-400'
          }`}
        >
          Active Tasks ({pendingTasks.length})
        </button>
        <button
          onClick={() => setActiveTab('completed')}
          className={`flex-1 py-1 rounded-lg text-xs font-semibold transition-all ${
            activeTab === 'completed'
              ? 'bg-indigo-950/30 text-indigo-300 border border-indigo-800/40'
              : 'text-slate-500 hover:text-slate-400'
          }`}
        >
          Completed ({completedTasks.length})
        </button>
      </div>

      {/* Task List */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-1">
        {visibleTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-slate-500 text-xs">
            No tasks listed under this filter.
          </div>
        ) : (
          visibleTasks.map((task) => {
            const isHighRisk = task.riskLevel === 'High';
            const isMediumRisk = task.riskLevel === 'Medium';

            return (
              <div
                key={task.id}
                className="bg-slate-950/40 border border-slate-800/60 rounded-xl p-3 hover:border-slate-700/60 transition-all flex flex-col gap-2.5 relative group"
              >
                {/* Top task row */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2 min-w-0">
                    <button
                      onClick={() => onCompleteTask(task.id)}
                      disabled={task.status === 'completed'}
                      className={`mt-0.5 shrink-0 w-4 h-4 rounded-full border flex items-center justify-center transition-all ${
                        task.status === 'completed'
                          ? 'border-emerald-500 bg-emerald-500/20 text-emerald-400'
                          : 'border-slate-700 hover:border-emerald-500'
                      }`}
                    >
                      {task.status === 'completed' && <CheckCircle className="w-3 h-3 text-emerald-400" />}
                    </button>
                    
                    <div className="min-w-0">
                      <span className="text-xs font-semibold text-slate-200 block break-words">
                        {getCategoryEmoji(task.category)} {task.name}
                      </span>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[9px] font-mono font-medium text-slate-500">
                          Source: {task.source}
                        </span>
                        <span className="text-[9px] text-slate-600">•</span>
                        <span className="text-[9px] font-mono font-bold text-slate-400">
                          Due: {new Date(task.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => onDeleteTask(task.id)}
                    className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-950/35 text-slate-600 hover:text-red-400 transition-all shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Score meters & stats row */}
                <div className="grid grid-cols-3 gap-2 border-t border-slate-900/60 pt-2 text-[10px] font-mono">
                  <div className="flex flex-col">
                    <span className="text-slate-500 uppercase tracking-wide text-[8px]">Task Priority</span>
                    <span className="font-bold text-indigo-400">{task.priorityScore}/100</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-slate-500 uppercase tracking-wide text-[8px]">Time Needed</span>
                    <span className="font-bold text-slate-300">{task.estimatedDuration} hrs</span>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-slate-500 uppercase tracking-wide text-[8px] mr-1">Deadline Risk</span>
                    <span className={`font-bold flex items-center gap-1 ${
                      isHighRisk ? 'text-red-400' : isMediumRisk ? 'text-amber-400' : 'text-emerald-400'
                    }`}>
                      {isHighRisk && <ShieldAlert className="w-3.5 h-3.5 text-red-400 animate-pulse" />}
                      {task.riskLevel} ({task.riskScore}%)
                    </span>
                  </div>
                </div>

                {/* Explainable Reasoning toggle */}
                {task.status !== 'completed' && (
                  <div className="border-t border-slate-900/40 pt-2 flex flex-col">
                    <button
                      onClick={() => setSelectedTaskReasoning(selectedTaskReasoning === task.id ? null : task.id)}
                      className="text-[9px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5 font-semibold transition-all self-start"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      {selectedTaskReasoning === task.id ? 'Hide AI Risk Analysis' : 'Show AI Risk Analysis'}
                    </button>
                    
                    {selectedTaskReasoning === task.id && (
                      <p className="text-[10px] text-slate-400 mt-1.5 leading-relaxed bg-slate-950/60 p-2.5 rounded-lg border border-slate-900 select-all font-sans">
                        {task.riskReasoning}
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
