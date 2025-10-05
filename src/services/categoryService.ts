import { apiService } from './api';
import { CategoryResponse } from '../models/Category';

export class CategoryService {
  async getAllCategories(): Promise<CategoryResponse[]> {
    return apiService.get<CategoryResponse[]>('/categories/all');
  }

  async getCategoryById(categoryId: number): Promise<CategoryResponse> {
    return apiService.get<CategoryResponse>(`/categories/${categoryId}`);
  }
}

export const categoryService = new CategoryService();