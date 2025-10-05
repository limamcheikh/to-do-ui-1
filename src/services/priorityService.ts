import { apiService } from './api';
import { PriorityResponse } from '../models/Priority';

export class PriorityService {
  async getAllPriorities(): Promise<PriorityResponse[]> {
    return apiService.get<PriorityResponse[]>('/priorities/all');
  }

  async getPriorityById(priorityId: number): Promise<PriorityResponse> {
    return apiService.get<PriorityResponse>(`/priorities/${priorityId}`);
  }
}

export const priorityService = new PriorityService();