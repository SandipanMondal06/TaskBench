/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AlertTriangle, TrendingUp, CheckCircle, Clock, ShieldAlert } from 'lucide-react';
import { Task } from '../types';

interface RiskMeterProps {
  tasks: Task[];
}

export default function RiskMeter({ tasks }: RiskMeterProps) {
  // Compute real-time analytics
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'completed');
  const pendingTasks = tasks.filter(t => t.status !== 'completed');
  
  const completedCount = completedTasks.length;
  const pendingCount = pendingTasks.length;
  
  // Calculate average completion rate
  const completionRate = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 100;
  
  // Calculate overall deadline risk score (aggregated)
  let totalRiskPoints = 0;
  pendingTasks.forEach(t => {
    totalRiskPoints += t.riskScore;
  });
  
  const averageRisk = pendingTasks.length > 0 
    ? Math.round(totalRiskPoints / pendingTasks.length) 
    : 0;

  // Rank pending tasks by risk score descending
  const rankedHighRiskTasks = [...pendingTasks]
    .sort((a, b) => b.riskScore - a.riskScore)
    .slice(0, 3);

  // Status color/label helper
  const getRiskStatus = (risk: number) => {
    if (risk >= 70) return { label: 'CRITICAL ATTENTION NEEDED', color: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/30' };
    if (risk >= 35) return { label: 'ELEVATED WORKLOAD', color: 'text-amber-500', bg: 'bg-amber-500/10', border: 'border-amber-500/30' };
    return { label: 'SAFE & MANAGEABLE', color: 'text-emerald-500', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30' };
  };

  const status = getRiskStatus(averageRisk);

  return (
    <div id="risk-meter" className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Risk Dial Card */}
      <div className="bg-slate-900/60 backdrop-blur-md rounded-2xl border border-slate-800/80 p-5 flex flex-col justify-between shadow-xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl -mr-5 -mt-5"></div>
        
        <div>
          <span className="text-[10px] text-slate-500 font-mono tracking-wider uppercase">Urgency Monitor</span>
          <h3 className="font-bold text-slate-100 text-sm mt-0.5">Overall Workload Risk</h3>
        </div>

        <div className="my-5 flex flex-col items-center justify-center relative">
          {/* Radial Progress Ring */}
          <svg className="w-28 h-28 transform -rotate-90">
            <circle
              cx="56"
              cy="56"
              r="48"
              stroke="currentColor"
              className="text-slate-800"
              strokeWidth="6"
              fill="transparent"
            />
            <circle
              cx="56"
              cy="56"
              r="48"
              stroke="currentColor"
              className={`transition-all duration-1000 ${
                averageRisk >= 70 ? 'text-red-500' : averageRisk >= 35 ? 'text-amber-500' : 'text-emerald-500'
              }`}
              strokeWidth="8"
              strokeDasharray={2 * Math.PI * 48}
              strokeDashoffset={2 * Math.PI * 48 * (1 - averageRisk / 100)}
              strokeLinecap="round"
              fill="transparent"
            />
          </svg>
          
          <div className="absolute flex flex-col items-center">
            <span className="text-2xl font-extrabold text-slate-100 font-mono tracking-tighter">{averageRisk}%</span>
            <span className="text-[8px] text-slate-500 font-mono mt-0.5">urgency level</span>
          </div>
        </div>

        <div className={`px-2.5 py-1.5 rounded-lg border text-center font-mono text-[10px] font-bold ${status.color} ${status.bg} ${status.border}`}>
          {status.label}
        </div>
      </div>

      {/* Stats Bento Block 1 */}
      <div className="bg-slate-900/60 backdrop-blur-md rounded-2xl border border-slate-800/80 p-5 flex flex-col justify-between shadow-xl">
        <div>
          <span className="text-[10px] text-slate-500 font-mono tracking-wider uppercase">Your Task Velocity</span>
          <h3 className="font-bold text-slate-100 text-sm mt-0.5">Completion Progress</h3>
        </div>

        <div className="grid grid-cols-2 gap-3 my-4">
          <div className="bg-slate-950/40 border border-slate-800/40 rounded-xl p-2.5 flex items-center gap-2.5">
            <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
            <div>
              <div className="text-lg font-bold text-slate-100 font-mono leading-none">{completedCount}</div>
              <div className="text-[10px] text-slate-500 font-medium mt-1">Completed</div>
            </div>
          </div>

          <div className="bg-slate-950/40 border border-slate-800/40 rounded-xl p-2.5 flex items-center gap-2.5">
            <Clock className="w-5 h-5 text-indigo-400 shrink-0" />
            <div>
              <div className="text-lg font-bold text-slate-100 font-mono leading-none">{pendingCount}</div>
              <div className="text-[10px] text-slate-500 font-medium mt-1">To Do</div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <TrendingUp className="w-4 h-4 text-emerald-400" />
          <span>Completed: <strong className="text-slate-200 font-bold font-mono">{completionRate}%</strong> of total tasks</span>
        </div>
      </div>

      {/* High-Risk Task Rankings Block */}
      <div className="bg-slate-900/60 backdrop-blur-md rounded-2xl border border-slate-800/80 p-5 flex flex-col justify-between shadow-xl">
        <div>
          <span className="text-[10px] text-slate-500 font-mono tracking-wider uppercase">Action Priorities</span>
          <h3 className="font-bold text-slate-100 text-sm mt-0.5">Top Urgent Tasks</h3>
        </div>

        <div className="space-y-2.5 my-3 flex-1 flex flex-col justify-center">
          {rankedHighRiskTasks.length === 0 ? (
            <div className="text-xs text-slate-500 italic text-center py-4">
              All clear! No urgent tasks pending.
            </div>
          ) : (
            rankedHighRiskTasks.map((task, idx) => (
              <div key={task.id} className="flex items-center justify-between text-xs bg-slate-950/30 border border-slate-800/40 rounded-lg p-2 hover:border-slate-700 transition-all">
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center font-mono text-[10px] font-bold shrink-0 ${
                    idx === 0 ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                    idx === 1 ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                    'bg-slate-800 text-slate-400'
                  }`}>
                    #{idx + 1}
                  </span>
                  <span className="truncate text-slate-200 font-medium">{task.name}</span>
                </div>
                <span className={`font-mono font-semibold shrink-0 ml-2 ${
                  task.riskScore >= 70 ? 'text-red-400' : 'text-amber-400'
                }`}>
                  {task.riskScore}% risk
                </span>
              </div>
            ))
          )}
        </div>

        <div className="text-[10px] text-slate-500 leading-normal border-t border-slate-800/50 pt-2 flex items-start gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
          <span>
            {rankedHighRiskTasks.length > 0 
              ? `Tackle #${rankedHighRiskTasks[0].riskScore >= 70 ? '1' : '1'} first to protect your schedule and stay safe from deadlines.`
              : 'Your schedule has plenty of breathing room.'}
          </span>
        </div>
      </div>
    </div>
  );
}
