export interface User {
  user_id: String;
  name: string;
}

export interface CreateUserRequest {
  name: string;
}

export interface UserResponse {
  userId: String;
  name: string;
}