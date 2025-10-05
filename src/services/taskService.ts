import { apiService } from './api';
import { 
  TaskResponse, 
  CreateTaskRequest, 
  UpdateTaskRequest, 

} from '../models/Task';

export class TaskService {
  async getTasksByUser(userId: String): Promise<TaskResponse[]> {
    let endpoint = `/tasks/user/${userId}`;  
    return apiService.get<TaskResponse[]>(endpoint);
  }

  async getAllTasks(): Promise<TaskResponse[]> {
    return apiService.get<TaskResponse[]>('/tasks/all');
  }

  async createTask(taskData: CreateTaskRequest): Promise<TaskResponse> {
    return apiService.post<TaskResponse>('/tasks/add', taskData);
  }

  async updateTask(updates: UpdateTaskRequest): Promise<TaskResponse> {
    // console log data as json for debugging
    console.log("Updating task with data:", JSON.stringify(updates, null, 2));
    return apiService.put<TaskResponse>(`/tasks/update`, updates);
  }

  async deleteTask(taskId: String): Promise<void> {
    return apiService.delete<void>(`/tasks/delete/${taskId}`);
  }


 async toggleTaskCompletion(taskId: String, completed: boolean): Promise<TaskResponse> {
  return apiService.patch<TaskResponse>(
    `/tasks/${taskId}/toggle-completion?completed=${completed}`,
    {}  // Empty body since backend doesn't need one
  );
}
}

export const taskService = new TaskService();