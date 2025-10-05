import { apiService } from './api';
import { User, CreateUserRequest, UserResponse } from '../models/User';

export class UserService {
  async createUser(userData: CreateUserRequest): Promise<UserResponse> {
    return apiService.post<UserResponse>('/users/add', userData);
  }

  async getUserById(userId: String): Promise<UserResponse> {
    return apiService.get<UserResponse>(`/users/${userId}`);
  }


}

export const userService = new UserService();