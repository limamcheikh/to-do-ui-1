export interface Priority {
  prioritieId: string;
  name: string;
}

export interface PriorityResponse {
  prioritieId: string;
  name: string;
}

export type PriorityLevel = 'high' | 'medium' | 'low';

export const PRIORITY_COLORS = {
  high: 'priority-high',
  medium: 'priority-medium', 
  low: 'priority-low'
} as const;





