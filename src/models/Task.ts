import { Category } from './Category';
import { Priority } from './Priority';
import { User } from './User';

export interface Task {
  task_id: string;
  title: string;
  description: string;
  due_date: string;
  completed: boolean;
  category: Category;  
  priority: Priority;  
  user: User;
}

export interface CreateTaskRequest {
  title: string;
  description: string;
  dueDate: string;
  completed: boolean;
  categories: { name: string };   // ✅ use primitive `string`
  priorities: { name: string };   // ✅ use primitive `string`
  user: { userId: string; name: string }; // ✅ same here
}

export interface UpdateTaskRequest {
  taskId?: string; // Optional for update
  title?: string;
  description?: string;
  dueDate?: string;
  completed?: boolean;
  categories?: { categorieId: string; name: string }; // For update: id AND name
  priorities?: { prioritieId: string; name: string }; // For update: id AND name
}

export interface TaskResponse {
  task_id: string;
  title: string;
  description: string;
  due_date: string;
  completed: boolean;
  category: Category;
  priority: Priority;
  user: User;
}
