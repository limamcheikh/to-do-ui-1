import { apiService } from './api';
import { 
  TaskResponse, 
  CreateTaskRequest, 
  UpdateTaskRequest, 
  TaskFilters 
} from '../models/Task';

export class TaskService {
  async getTasksByUser(userId: number, filters?: TaskFilters): Promise<TaskResponse[]> {
    let endpoint = `/tasks?user_id=${userId}`;
    
    if (filters) {
      if (filters.category_id) {
        endpoint += `&category_id=${filters.category_id}`;
      }
      if (filters.priority_id) {
        endpoint += `&priority_id=${filters.priority_id}`;
      }
      if (filters.completed !== undefined) {
        endpoint += `&completed=${filters.completed}`;
      }
    }
    
    return apiService.get<TaskResponse[]>(endpoint);
  }

  async createTask(taskData: CreateTaskRequest): Promise<TaskResponse> {
    return apiService.post<TaskResponse>('/tasks', taskData);
  }

  async updateTask(taskId: number, updates: UpdateTaskRequest): Promise<TaskResponse> {
    return apiService.put<TaskResponse>(`/tasks/${taskId}`, updates);
  }

  async deleteTask(taskId: number): Promise<void> {
    return apiService.delete<void>(`/tasks/${taskId}`);
  }

  async toggleTaskCompletion(taskId: number, completed: boolean): Promise<TaskResponse> {
    return this.updateTask(taskId, { completed });
  }
}

export const taskService = new TaskService();