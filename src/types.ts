/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Task {
  id: string;
  name: string;
  category: string; // 'Work' | 'Personal' | 'Academic' | 'Bill' | 'Interview' | 'Health'
  deadline: string; // ISO String
  startDateTime?: string; // Scheduled start time
  endDateTime?: string; // Scheduled end time
  estimatedDuration: number; // in hours
  priorityHint?: string; // 'High' | 'Medium' | 'Low'
  priorityScore: number; // calculated 0 to 100
  complexity: 'Simple' | 'Moderate' | 'Complex';
  dependencies: string[]; // IDs of tasks that must be completed first
  importance: number; // 1 to 10
  urgency: number; // 1 to 10
  repeatFrequency?: string; // 'None' | 'Daily' | 'Weekly'
  calendarConstraints?: string; // e.g. 'Only after 5 PM'
  location?: string;
  source: string; // 'Gmail' | 'Calendar' | 'Docs' | 'Drive' | 'Manual'
  sourceId?: string; // Reference ID
  riskScore: number; // calculated 0 to 100
  riskLevel: 'Low' | 'Medium' | 'High';
  riskReasoning: string; // Gemini explanation
  status: 'pending' | 'completed' | 'in_progress' | 'delayed';
  owner: string;
}

export interface ScheduleSlot {
  id: string;
  taskId?: string; // empty for breaks
  taskName: string; // "Break" for breaks
  startTime: string; // ISO String
  endTime: string; // ISO String
  type: 'task' | 'break' | 'meeting';
  color?: string;
}

export interface WorkspaceSource {
  id: string;
  type: 'Gmail' | 'Calendar' | 'Docs' | 'Drive';
  title: string;
  subtitle: string;
  senderOrOwner?: string;
  receivedAtOrDate: string;
  snippet: string;
  processed: boolean;
  rawContent: string;
}

export interface CoachingNudge {
  id: string;
  message: string;
  scientificPrinciple: string; // e.g., 'Hyperbolic Discounting Mitigation', 'Implementation Intentions'
  description: string;
  urgency: 'low' | 'medium' | 'high';
  createdAt: string;
}

export interface ProductivityStats {
  completedCount: number;
  pendingCount: number;
  highRiskCount: number;
  totalTimeSpent: number; // in hours
  averageCompletionRate: number; // percentage
  weeklyCompliance: number[]; // 7 numbers
}
