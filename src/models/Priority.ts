export interface Priority {
  prioritie_id: number;
  name: string;
}

export interface PriorityResponse {
  prioritie_id: number;
  name: string;
}

export type PriorityLevel = 'high' | 'medium' | 'low';

export const PRIORITY_COLORS = {
  high: 'priority-high',
  medium: 'priority-medium', 
  low: 'priority-low'
} as const;