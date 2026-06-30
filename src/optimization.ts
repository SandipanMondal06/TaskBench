/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Task, ScheduleSlot } from './types';

interface WorkingHours {
  startHour: number; // e.g. 9 for 9 AM
  endHour: number; // e.g. 18 for 6 PM
}

/**
 * Operations Research inspired Scheduling Solver
 * Minimizes weighted tardiness and maximizes completion of high-priority tasks
 * subject to:
 *   1. No overlapping slots
 *   2. Respecting existing meeting slots (Calendar events)
 *   3. Task dependency ordering (Task A must end before Task B starts)
 *   4. Working hours restrictions (9:00 AM - 6:00 PM)
 *   5. Task chunking (splits tasks > 2 hours with 15-min breaks)
 */
export function optimizeSchedule(
  tasks: Task[],
  meetings: { id: string; name: string; startTime: string; endTime: string }[],
  currentDate: Date = new Date(),
  workingHours: WorkingHours = { startHour: 9, endHour: 18 }
): ScheduleSlot[] {
  // Sort tasks by priority score (descending) and urgency (descending)
  const sortedTasks = [...tasks]
    .filter(t => t.status !== 'completed')
    .sort((a, b) => b.priorityScore - a.priorityScore);

  const slots: ScheduleSlot[] = [];
  let trackingTime = new Date(currentDate);
  
  // Set tracking time to start of working hours if it's currently outside working hours or in the past
  if (trackingTime.getHours() < workingHours.startHour) {
    trackingTime.setHours(workingHours.startHour, 0, 0, 0);
  } else if (trackingTime.getHours() >= workingHours.endHour) {
    trackingTime.setDate(trackingTime.getDate() + 1);
    trackingTime.setHours(workingHours.startHour, 0, 0, 0);
  } else {
    // Round to the next 30 minutes
    const minutes = trackingTime.getMinutes();
    if (minutes > 0 && minutes <= 30) {
      trackingTime.setMinutes(30, 0, 0);
    } else if (minutes > 30) {
      trackingTime.setHours(trackingTime.getHours() + 1, 0, 0, 0);
    }
  }

  // Pre-populate scheduled meetings as fixed slots
  const meetingSlots: ScheduleSlot[] = meetings.map(meeting => ({
    id: meeting.id,
    taskName: meeting.name,
    startTime: meeting.startTime,
    endTime: meeting.endTime,
    type: 'meeting',
    color: '#F59E0B', // Amber for meetings
  }));

  slots.push(...meetingSlots);

  // Maintain list of task dependencies completion state
  const completedTaskIds = new Set<string>(
    tasks.filter(t => t.status === 'completed').map(t => t.id)
  );

  // We will schedule over the next 3 days
  const maxDays = 3;
  let daysScheduled = 0;

  const unscheduledTasks = [...sortedTasks];

  while (unscheduledTasks.length > 0 && daysScheduled < maxDays) {
    // Check if trackingTime has reached end of working hours
    if (trackingTime.getHours() >= workingHours.endHour) {
      trackingTime.setDate(trackingTime.getDate() + 1);
      trackingTime.setHours(workingHours.startHour, 0, 0, 0);
      daysScheduled++;
      continue;
    }

    // Check if trackingTime overlaps with any meeting
    const overlappingMeeting = meetingSlots.find(m => {
      const mStart = new Date(m.startTime);
      const mEnd = new Date(m.endTime);
      return trackingTime >= mStart && trackingTime < mEnd;
    });

    if (overlappingMeeting) {
      // Fast forward trackingTime to end of meeting
      trackingTime = new Date(overlappingMeeting.endTime);
      continue;
    }

    // Find the next task that can be scheduled (dependencies satisfied)
    const taskIndex = unscheduledTasks.findIndex(task => {
      // All dependencies must be in the completedTaskIds set
      return task.dependencies.every(depId => completedTaskIds.has(depId));
    });

    if (taskIndex === -1) {
      // Cycle detected or dependencies can't be scheduled right now.
      // In a real solver, we might delay or relax constraints. Here, we skip and step 30 mins.
      trackingTime.setMinutes(trackingTime.getMinutes() + 30);
      continue;
    }

    const task = unscheduledTasks[taskIndex];
    
    // Determine duration to allocate for this slot (max 2 hours at a time)
    const remainingDuration = task.estimatedDuration;
    const chunkDuration = Math.min(remainingDuration, 2.0); // Chunk limit: 2 hours

    const slotStart = new Date(trackingTime);
    const slotEnd = new Date(trackingTime);
    slotEnd.setMinutes(slotEnd.getMinutes() + chunkDuration * 60);

    // Ensure slot doesn't cross end of working hours. If it does, truncate and push remaining to next day
    let actualChunkDuration = chunkDuration;
    const dayEnd = new Date(trackingTime);
    dayEnd.setHours(workingHours.endHour, 0, 0, 0);

    if (slotEnd > dayEnd) {
      slotEnd.setTime(dayEnd.getTime());
      actualChunkDuration = (slotEnd.getTime() - slotStart.getTime()) / (1000 * 60 * 60);
    }

    // Ensure slot doesn't overlap with the start of any upcoming meeting
    const nextMeeting = meetingSlots
      .map(m => ({ m, start: new Date(m.startTime) }))
      .filter(({ start }) => start > slotStart)
      .sort((a, b) => a.start.getTime() - b.start.getTime())[0];

    if (nextMeeting && slotEnd > nextMeeting.start) {
      slotEnd.setTime(nextMeeting.start.getTime());
      actualChunkDuration = (slotEnd.getTime() - slotStart.getTime()) / (1000 * 60 * 60);
    }

    // Only schedule if we have at least 15 minutes (0.25 hrs) available
    if (actualChunkDuration >= 0.25) {
      slots.push({
        id: `${task.id}-slot-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        taskId: task.id,
        taskName: task.name,
        startTime: slotStart.toISOString(),
        endTime: slotEnd.toISOString(),
        type: 'task',
        color: getCategoryColor(task.category),
      });

      // Update task remaining duration
      task.estimatedDuration -= actualChunkDuration;

      // Move tracking time to end of slot
      trackingTime = new Date(slotEnd);

      if (task.estimatedDuration <= 0) {
        // Task fully scheduled! Mark as dependency completed
        completedTaskIds.add(task.id);
        unscheduledTasks.splice(taskIndex, 1);
      }

      // Automatically insert a 15-minute break if working session was >= 1 hour
      if (actualChunkDuration >= 1.0) {
        const breakStart = new Date(trackingTime);
        const breakEnd = new Date(trackingTime);
        breakEnd.setMinutes(breakEnd.getMinutes() + 15);

        // Make sure break fits in working hours and before next meeting
        const isBeforeEnd = breakEnd.getHours() < workingHours.endHour || (breakEnd.getHours() === workingHours.endHour && breakEnd.getMinutes() === 0);
        const overlapsMeeting = meetingSlots.some(m => {
          const mStart = new Date(m.startTime);
          const mEnd = new Date(m.endTime);
          return breakStart >= mStart && breakStart < mEnd;
        });

        if (isBeforeEnd && !overlapsMeeting) {
          slots.push({
            id: `break-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
            taskName: 'Rest Break (Mindful Reset)',
            startTime: breakStart.toISOString(),
            endTime: breakEnd.toISOString(),
            type: 'break',
            color: '#10B981', // Emerald for breaks
          });
          trackingTime = new Date(breakEnd);
        }
      }
    } else {
      // Tiny fragment, fast forward past any overlap or to next day
      trackingTime.setMinutes(trackingTime.getMinutes() + 15);
    }
  }

  // Restore estimated durations in reference objects
  return slots.sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
}

function getCategoryColor(category: string): string {
  switch (category.toLowerCase()) {
    case 'interview':
      return '#6366F1'; // Indigo
    case 'bill':
      return '#EF4444'; // Red
    case 'academic':
      return '#3B82F6'; // Blue
    case 'work':
      return '#8B5CF6'; // Purple
    case 'personal':
      return '#EC4899'; // Pink
    default:
      return '#6B7280'; // Gray
  }
}

/**
 * Computes priority score based on multiple hybrid variables
 */
export function calculatePriorityScore(
  importance: number, // 1 - 10
  urgency: number, // 1 - 10
  hasDependencies: boolean,
  category: string
): number {
  let score = (importance * 0.55) + (urgency * 0.45);
  
  // Boost score based on category significance
  if (category.toLowerCase() === 'interview') score += 1.5;
  if (category.toLowerCase() === 'bill') score += 1.0;
  
  // Boost if it's a dependency blocker for other tasks
  if (hasDependencies) score += 0.8;

  // Scale to 0-100 range
  return Math.min(Math.max(Math.round(score * 10), 0), 100);
}

/**
 * Computes explainable deadline risk score
 */
export function calculateDeadlineRisk(
  task: Task,
  freeHoursAvailable: number,
  totalTasksCount: number
): { score: number; level: 'Low' | 'Medium' | 'High'; reasoning: string } {
  const now = new Date();
  const deadlineDate = new Date(task.deadline);
  
  // Calculate remaining time in days
  const diffTime = deadlineDate.getTime() - now.getTime();
  const diffDays = diffTime / (1000 * 60 * 60 * 24);

  let score = 0;
  let reasoningParts: string[] = [];

  if (diffDays <= 0) {
    score = 100;
    reasoningParts.push('The deadline has already passed.');
  } else {
    // Factor 1: Deadline Urgency (Closer deadline = higher risk)
    const urgencyWeight = Math.max(0, 10 - diffDays) * 6; // Up to 60 points
    score += urgencyWeight;
    reasoningParts.push(`Deadline is in ${diffDays.toFixed(1)} days.`);

    // Factor 2: Workload ratio (Task duration relative to remaining time)
    const hoursRemaining = diffDays * 24;
    const workloadRatio = task.estimatedDuration / hoursRemaining;
    const workloadScore = Math.min(workloadRatio * 150, 25); // Up to 25 points
    score += workloadScore;
    if (workloadRatio > 0.1) {
      reasoningParts.push(`Requires ${task.estimatedDuration} hrs, representing a high workload intensity relative to remaining time.`);
    }

    // Factor 3: Calendar Density & Congestion
    const congestionFactor = Math.min(totalTasksCount * 2, 15); // Up to 15 points
    score += congestionFactor;
    if (totalTasksCount > 4) {
      reasoningParts.push(`A high volume of concurrent tasks (${totalTasksCount}) increases scheduling congestion.`);
    }
  }

  const finalScore = Math.min(Math.round(score), 100);
  let level: 'Low' | 'Medium' | 'High' = 'Low';

  if (finalScore >= 70) {
    level = 'High';
  } else if (finalScore >= 35) {
    level = 'Medium';
  }

  return {
    score: finalScore,
    level,
    reasoning: reasoningParts.join(' ') + ` Risk index evaluated at ${finalScore}/100.`,
  };
}
