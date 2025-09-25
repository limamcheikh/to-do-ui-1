import { Category } from './Category';
import { Priority } from './Priority';
import { User } from './User';

export interface Task {
  task_id: number;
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
  due_date: string;
  categories_categorie_id: number;
  priorities_prioritie_id: number;
  user_user_id: number;
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string;
  due_date?: string;
  completed?: boolean;
  categories_categorie_id?: number;
  priorities_prioritie_id?: number;
}

export interface TaskResponse {
  task_id: number;
  title: string;
  description: string;
  due_date: string;
  completed: boolean;
  categories_categorie_id: number;
  priorities_prioritie_id: number;
  user_user_id: number;
}

// Filters for task dashboard
export interface TaskFilters {
  category_id?: number;
  priority_id?: number;
  completed?: boolean;
}