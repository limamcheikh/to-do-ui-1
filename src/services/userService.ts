import { apiService } from './api';
import { User, CreateUserRequest, UserResponse } from '../models/User';

export class UserService {
  async createUser(userData: CreateUserRequest): Promise<UserResponse> {
    return apiService.post<UserResponse>('/users', userData);
  }

  async getUserById(userId: number): Promise<UserResponse> {
    return apiService.get<UserResponse>(`/users/${userId}`);
  }
}

export const userService = new UserService();