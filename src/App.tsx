/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Sparkles, Brain, Code, Eye, RefreshCw, Layers, ShieldCheck, Play } from 'lucide-react';
import { Task, ScheduleSlot, CoachingNudge } from './types';
import { optimizeSchedule, calculatePriorityScore, calculateDeadlineRisk } from './optimization';

import BlueprintCenter from './components/BlueprintCenter';
import RiskMeter from './components/RiskMeter';
import CalendarView from './components/CalendarView';
import WorkspaceSync from './components/WorkspaceSync';
import TaskManager from './components/TaskManager';
import ExecutionCoach from './components/ExecutionCoach';

// Fixed calendar meetings representing prior user commitments
const INITIAL_MEETINGS = [
  {
    id: 'm1',
    name: '☕ Investors Catch-up (Fixed Meeting)',
    startTime: (() => {
      const d = new Date();
      d.setHours(13, 0, 0, 0);
      return d.toISOString();
    })(),
    endTime: (() => {
      const d = new Date();
      d.setHours(14, 0, 0, 0);
      return d.toISOString();
    })(),
  },
  {
    id: 'm2',
    name: '👥 Weekly Engineering Sync (Fixed Meeting)',
    startTime: (() => {
      const d = new Date();
      d.setDate(d.getDate() + 1);
      d.setHours(11, 0, 0, 0);
      return d.toISOString();
    })(),
    endTime: (() => {
      const d = new Date();
      d.setDate(d.getDate() + 1);
      d.setHours(12, 0, 0, 0);
      return d.toISOString();
    })(),
  }
];

// Prepopulated tasks to showcase the dynamic dashboard instantly
const INITIAL_TASKS: Task[] = [
  {
    id: 't-pre-1',
    name: 'Pay PGE Electricity Invoice',
    category: 'Bill',
    deadline: (() => {
      const d = new Date();
      d.setDate(d.getDate() + 1);
      d.setHours(17, 0, 0, 0);
      return d.toISOString();
    })(),
    estimatedDuration: 0.5,
    priorityHint: 'High',
    priorityScore: 88,
    complexity: 'Simple',
    dependencies: [],
    importance: 8,
    urgency: 9,
    source: 'Gmail',
    riskScore: 82,
    riskLevel: 'High',
    riskReasoning: 'Critical electricity bill due tomorrow evening. Failure to resolve immediately exposes the household to late payment penalties or disconnection threats.',
    status: 'pending',
    owner: 'Sandipan Mondal'
  },
  {
    id: 't-pre-2',
    name: 'Google Technical System Design Prep',
    category: 'Interview',
    deadline: (() => {
      const d = new Date();
      d.setDate(d.getDate() + 2);
      d.setHours(10, 0, 0, 0);
      return d.toISOString();
    })(),
    estimatedDuration: 3.0,
    priorityHint: 'Critical',
    priorityScore: 95,
    complexity: 'Complex',
    dependencies: [],
    importance: 10,
    urgency: 8,
    source: 'Gmail',
    riskScore: 78,
    riskLevel: 'High',
    riskReasoning: 'Google system design interview scheduled in 2 days. Requires massive cognitive readiness. Risk score is elevated due to highly dense scheduling windows today.',
    status: 'pending',
    owner: 'Sandipan Mondal'
  }
];

// Motivational quotes to avoid procrastination
const MOTIVATIONAL_QUOTES = [
  { text: "The secret of getting ahead is getting started. Let's make today count, Sandipan!", author: "Mark Twain" },
  { text: "Procrastination makes easy things hard and hard things harder. Take one tiny step right now.", author: "Mason Cooley" },
  { text: "You don't have to see the whole staircase, just take the first step.", author: "Martin Luther King Jr." },
  { text: "Action is the foundational key to all success. Focus on the next 15 minutes.", author: "Pablo Picasso" },
  { text: "Your mind is for having ideas, not holding them. Get them scheduled and get to work!", author: "David Allen" },
  { text: "Amateurs sit and wait for inspiration, the rest of us just get up and go to work.", author: "Stephen King" },
  { text: "Focus on being productive instead of busy.", author: "Tim Ferriss" },
  { text: "Only put off until tomorrow what you are willing to die having left undone.", author: "Albert Einstein" }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'docs' | 'dashboard'>('dashboard');
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [meetings, setMeetings] = useState<Array<{ id: string; name: string; startTime: string; endTime: string }>>(INITIAL_MEETINGS);
  const [slots, setSlots] = useState<ScheduleSlot[]>([]);
  const [nudges, setNudges] = useState<CoachingNudge[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isReplanning, setIsReplanning] = useState(false);
  const [quoteIndex, setQuoteIndex] = useState(0);

  const handleNextQuote = () => {
    setQuoteIndex((prev) => (prev + 1) % MOTIVATIONAL_QUOTES.length);
  };

  // Re-run scheduling optimization whenever tasks or meetings shift
  useEffect(() => {
    // Generate optimized scheduling slots
    const optimized = optimizeSchedule(tasks, meetings);
    setSlots(optimized);
  }, [tasks, meetings]);

  // Sync execution nudges based on active tasks
  useEffect(() => {
    const fetchNudges = async () => {
      if (tasks.filter(t => t.status !== 'completed').length === 0) return;
      try {
        const response = await fetch('/api/coach-nudge', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tasks }),
        });
        if (response.ok) {
          const data = await response.json();
          setNudges(data);
        }
      } catch (e) {
        console.error('Failed to sync coaching nudges:', e);
      }
    };
    fetchNudges();
  }, [tasks]);

  const handleAddTask = (newTask: Partial<Task>) => {
    const priorityScore = calculatePriorityScore(
      newTask.importance || 5,
      newTask.urgency || 5,
      (newTask.dependencies || []).length > 0,
      newTask.category || 'Work'
    );

    // Temp task object for risk evaluation
    const tempTask: Task = {
      id: `task-${Date.now()}`,
      name: newTask.name || 'Untitled Task',
      category: newTask.category || 'Work',
      deadline: newTask.deadline || new Date().toISOString(),
      estimatedDuration: newTask.estimatedDuration || 1.0,
      importance: newTask.importance || 5,
      urgency: newTask.urgency || 5,
      priorityScore,
      complexity: newTask.complexity || 'Moderate',
      dependencies: newTask.dependencies || [],
      source: 'Manual',
      riskScore: 0,
      riskLevel: 'Low',
      riskReasoning: 'Analyzing...',
      status: 'pending',
      owner: 'Sandipan Mondal'
    };

    const riskData = calculateDeadlineRisk(tempTask, 8, tasks.length);
    tempTask.riskScore = riskData.score;
    tempTask.riskLevel = riskData.level;
    tempTask.riskReasoning = riskData.reasoning;

    setTasks(prev => [tempTask, ...prev]);
  };

  const handleImportTasks = (imported: any[]) => {
    const processed = imported.map(t => {
      const score = calculatePriorityScore(t.importance, t.urgency, false, t.category);
      const temp: Task = {
        ...t,
        priorityScore: score,
        riskScore: 0,
        riskLevel: 'Low',
        riskReasoning: ''
      };
      const risk = calculateDeadlineRisk(temp, 12, tasks.length + 1);
      temp.riskScore = risk.score;
      temp.riskLevel = risk.level;
      temp.riskReasoning = risk.reasoning;
      return temp;
    });

    setTasks(prev => [...processed, ...prev]);
  };

  const handleCompleteTask = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status: 'completed' } : t));
  };

  const handleDeleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const handleProcessCustomText = async (text: string, image?: { name: string; data: string; mimeType: string } | null) => {
    setIsProcessing(true);
    try {
      const response = await fetch('/api/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, image, context: { existingTasksCount: tasks.length } }),
      });

      if (response.ok) {
        const data = await response.json();
        
        // Compute local optimization-derived parameters
        const score = calculatePriorityScore(data.importance || 6, data.urgency || 6, (data.dependencies || []).length > 0, data.category || 'Work');
        const tempTask: Task = {
          id: `task-${Date.now()}`,
          name: data.name || 'AI Processed Goal',
          category: data.category || 'Work',
          deadline: data.deadline || new Date(Date.now() + 86400000 * 2).toISOString(),
          estimatedDuration: data.estimatedDuration || 1.5,
          importance: data.importance || 6,
          urgency: data.urgency || 6,
          priorityScore: score,
          complexity: data.complexity || 'Moderate',
          dependencies: data.dependencies || [],
          source: 'Manual',
          riskScore: 0,
          riskLevel: 'Low',
          riskReasoning: data.riskReasoning || 'Identified via server agent analysis.',
          status: 'pending',
          owner: 'Sandipan Mondal'
        };

        const risk = calculateDeadlineRisk(tempTask, 8, tasks.length);
        tempTask.riskScore = Math.max(tempTask.riskScore, risk.score);
        if (risk.level === 'High' || risk.level === 'Medium') {
          tempTask.riskLevel = risk.level;
        }

        setTasks(prev => [tempTask, ...prev]);
      }
    } catch (e) {
      console.error('Extraction handler failed:', e);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSendMessageToCoach = async (message: string): Promise<string> => {
    try {
      const response = await fetch('/api/coach-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, tasks: tasks.filter(t => t.status !== 'completed') }),
      });
      if (response.ok) {
        const data = await response.json();
        return data.reply;
      }
    } catch (e) {
      console.error('Failed to communicate with coach API:', e);
    }
    return "Let's focus on starting with a small 15-minute action block to break the stress cycle.";
  };

  // Triggers random disruption scenario to demonstrate real-time mathematical rescheduling
  const handleTriggerDisruption = () => {
    setIsReplanning(true);

    setTimeout(() => {
      // Create a disruption: add a fixed urgent system block (e.g. Server crash alignment)
      const now = new Date();
      const conflictStart = new Date(now);
      conflictStart.setMinutes(conflictStart.getMinutes() + 15); // Starts in 15 mins
      
      const conflictEnd = new Date(conflictStart);
      conflictEnd.setHours(conflictEnd.getHours() + 2); // 2 hours long

      const newMeeting = {
        id: `disrupt-${Date.now()}`,
        name: '🚨 Emergency Server Outage Review (Fixed)',
        startTime: conflictStart.toISOString(),
        endTime: conflictEnd.toISOString(),
      };

      setMeetings(prev => [newMeeting, ...prev]);
      setIsReplanning(false);
    }, 1200);
  };

  return (
    <div id="app-root" className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500/30 selection:text-indigo-200">
      {/* Visual background gradient accents */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] left-[-20%] w-[50%] h-[50%] bg-indigo-900/10 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-20%] w-[50%] h-[50%] bg-emerald-900/10 rounded-full blur-[120px]"></div>
      </div>

      {/* Top Header Row */}
      <header className="relative z-10 border-b border-slate-900/80 bg-slate-950/60 backdrop-blur-md px-6 py-4.5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-600/15 border border-indigo-500/25 text-indigo-400 shadow-md">
            <Brain className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h1 className="text-base font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-indigo-200 via-indigo-100 to-emerald-200 flex items-center gap-2">
              TaskBench
              <span className="text-[10px] bg-indigo-500/20 text-indigo-300 font-bold px-2 py-0.5 rounded-full border border-indigo-500/30 font-mono tracking-wider select-none">
                Coach Core
              </span>
            </h1>
            <p className="text-xs text-slate-400 font-medium mt-0.5">
              Your AI assistant to defeat procrastination & manage task loads
            </p>
          </div>
        </div>

        {/* View Controls */}
        <div className="flex bg-slate-900 border border-slate-800/80 p-1 rounded-xl shadow-inner shrink-0">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              activeTab === 'dashboard'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-950/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Play className="w-3.5 h-3.5" />
            My Dashboard
          </button>
          
          <button
            onClick={() => setActiveTab('docs')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              activeTab === 'docs'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-950/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Code className="w-3.5 h-3.5" />
            How It Works
          </button>
        </div>
      </header>

      {/* Main Content Arena */}
      <main className="flex-1 relative z-10 px-6 py-6 max-w-7xl mx-auto w-full overflow-hidden flex flex-col">
        {activeTab === 'docs' ? (
          /* View A: 12 Deliverables Blueprint Center */
          <BlueprintCenter />
        ) : (
          /* View B: Live Agent Environment Dashboard */
          <div className="space-y-6 flex flex-col flex-1">
            {/* Motivational Quote Banner */}
            <div className="bg-gradient-to-r from-indigo-950/40 via-slate-900/40 to-emerald-950/40 backdrop-blur-md rounded-2xl border border-slate-800/80 p-4.5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
                  <Sparkles className="w-4 h-4 animate-pulse" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 font-mono tracking-wider uppercase font-bold">Daily Inspiration Boost</p>
                  <p className="text-xs font-semibold text-slate-100 mt-1 italic leading-relaxed">
                    "{MOTIVATIONAL_QUOTES[quoteIndex].text}"
                  </p>
                  <p className="text-[9px] text-slate-500 mt-0.5">— {MOTIVATIONAL_QUOTES[quoteIndex].author}</p>
                </div>
              </div>
              <button
                onClick={handleNextQuote}
                className="shrink-0 bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold border border-slate-700/60 hover:border-slate-600 transition-all px-3 py-1.5 rounded-xl text-[10px] flex items-center gap-1.5 font-mono"
              >
                <RefreshCw className="w-3.5 h-3.5 text-indigo-400" />
                Next Quote
              </button>
            </div>

            {/* Real-time Risk Meters */}
            <RiskMeter tasks={tasks} />

            {/* Ingestion, Tasks, Solver Schedule, Coach Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Grid Side: Workspace Ingestion & Tasks List */}
              <div className="lg:col-span-5 space-y-6">
                <WorkspaceSync
                  onImportTasks={handleImportTasks}
                  onProcessCustomText={handleProcessCustomText}
                  isProcessing={isProcessing}
                />
                <TaskManager
                  tasks={tasks}
                  onAddTask={handleAddTask}
                  onCompleteTask={handleCompleteTask}
                  onDeleteTask={handleDeleteTask}
                />
              </div>

              {/* Right Grid Side: Hourly Timeline Calendar & AI Coach Chat */}
              <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-6">
                <CalendarView
                  slots={slots}
                  onTriggerDisruption={handleTriggerDisruption}
                  isReplanning={isReplanning}
                />
                <ExecutionCoach
                  nudges={nudges}
                  onSendMessageToCoach={handleSendMessageToCoach}
                />
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Humble, Professional Page Footer */}
      <footer className="relative z-10 border-t border-slate-950/60 bg-slate-950/40 py-4 px-6 text-center text-[10px] text-slate-500 font-mono flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
          <span>Active Session Client: sandipanmondalxyz@gmail.com</span>
        </div>
        <span>Operations Research & Agentic AI Hackathon Entry © 2026</span>
      </footer>
    </div>
  );
}
