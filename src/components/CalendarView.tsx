/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Calendar, RefreshCw, AlertTriangle, Coffee, Briefcase, Plus, Clock } from 'lucide-react';
import { ScheduleSlot } from '../types';

interface CalendarViewProps {
  slots: ScheduleSlot[];
  onTriggerDisruption: () => void;
  isReplanning: boolean;
}

export default function CalendarView({ slots, onTriggerDisruption, isReplanning }: CalendarViewProps) {
  // Format hours for display nicely
  const formatTime = (isoString: string) => {
    const d = new Date(isoString);
    let hours = d.getHours();
    const minutes = d.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // the hour '0' should be '12'
    const minStr = minutes < 10 ? '0' + minutes : minutes;
    return `${hours}:${minStr} ${ampm}`;
  };

  const getDayLabel = (isoString: string) => {
    const d = new Date(isoString);
    const today = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);

    if (d.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (d.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow';
    } else {
      return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    }
  };

  // Group slots by day
  const slotsByDay: { [key: string]: ScheduleSlot[] } = {};
  slots.forEach(slot => {
    const day = getDayLabel(slot.startTime);
    if (!slotsByDay[day]) {
      slotsByDay[day] = [];
    }
    slotsByDay[day].push(slot);
  });

  return (
    <div id="calendar-view" className="bg-slate-900/60 backdrop-blur-md rounded-2xl border border-slate-800/80 p-5 flex flex-col h-[700px] shadow-xl overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-emerald-400" />
          <h2 className="font-bold text-slate-100 tracking-wide text-sm uppercase">My Smart Schedule</h2>
        </div>
        
        <button
          onClick={onTriggerDisruption}
          disabled={isReplanning}
          className="flex items-center gap-1.5 text-[10px] uppercase tracking-wide px-3 py-1.5 rounded-lg border border-red-500/30 text-red-400 bg-red-950/25 hover:bg-red-950/50 disabled:opacity-50 transition-all font-bold font-mono"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isReplanning ? 'animate-spin text-red-500' : 'text-red-400'}`} />
          {isReplanning ? 'Re-planning...' : 'Simulate Sudden Change'}
        </button>
      </div>

      <p className="text-[10px] text-slate-400 mb-4 bg-slate-950/30 p-2 rounded-lg border border-slate-900 leading-normal font-medium">
        <strong className="text-emerald-400 font-bold">AI Scheduler Active:</strong> Automatically finds space between 9:00 AM - 6:00 PM, schedules a 15-minute break every 2 hours, and works around your fixed meetings.
      </p>

      {/* Days Timeline */}
      <div className="flex-1 overflow-y-auto pr-1 space-y-6">
        {Object.keys(slotsByDay).length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-500 space-y-2">
            <Clock className="w-8 h-8 text-slate-600 animate-pulse" />
            <p className="text-xs">No slots scheduled. Import a source or add a task to compile.</p>
          </div>
        ) : (
          Object.keys(slotsByDay).map(day => (
            <div key={day} className="space-y-2">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider sticky top-0 bg-slate-900/90 py-1 border-b border-slate-800/40">
                {day}
              </h3>
              
              <div className="space-y-2">
                {slotsByDay[day].map((slot) => {
                  const isTask = slot.type === 'task';
                  const isBreak = slot.type === 'break';
                  const isMeeting = slot.type === 'meeting';

                  return (
                    <div
                      key={slot.id}
                      className={`p-3 rounded-xl border flex items-center justify-between transition-all duration-300 ${
                        isMeeting
                          ? 'bg-amber-500/5 border-amber-500/20'
                          : isBreak
                          ? 'bg-emerald-500/5 border-emerald-500/20'
                          : 'bg-indigo-500/5 border-indigo-500/20'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-lg ${
                          isMeeting 
                            ? 'bg-amber-500/10 text-amber-400' 
                            : isBreak 
                            ? 'bg-emerald-500/10 text-emerald-400' 
                            : 'bg-indigo-500/10 text-indigo-400'
                        }`}>
                          {isMeeting && <Briefcase className="w-4 h-4" />}
                          {isBreak && <Coffee className="w-4 h-4" />}
                          {isTask && <Clock className="w-4 h-4" />}
                        </div>

                        <div>
                          <div className={`text-xs font-semibold ${
                            isMeeting ? 'text-amber-200' : isBreak ? 'text-emerald-200' : 'text-indigo-200'
                          }`}>
                            {slot.taskName}
                          </div>
                          <div className="text-[10px] text-slate-500 mt-1 font-mono flex items-center gap-1">
                            <Clock className="w-3 h-3 text-slate-600" />
                            {formatTime(slot.startTime)} - {formatTime(slot.endTime)}
                          </div>
                        </div>
                      </div>

                      {/* Right Tag/Status */}
                      <div>
                        {isMeeting && (
                          <span className="text-[9px] font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded-full uppercase">
                            Fixed Event
                          </span>
                        )}
                        {isBreak && (
                          <span className="text-[9px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full uppercase">
                            Reset Block
                          </span>
                        )}
                        {isTask && (
                          <span className="text-[9px] font-mono font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded-full uppercase">
                            Focus Slot
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
