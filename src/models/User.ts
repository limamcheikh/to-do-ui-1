export interface User {
  user_id: number;
  name: string;
}

export interface CreateUserRequest {
  name: string;
}

export interface UserResponse {
  user_id: number;
  name: string;
}