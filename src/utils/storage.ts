// Local storage utilities for user session
export const StorageKeys = {
  USER_ID: 'task_manager_user_id',
  USER_NAME: 'task_manager_user_name',
} as const;

export class StorageService {
  static setUser(userId: number, userName: string): void {
    localStorage.setItem(StorageKeys.USER_ID, userId.toString());
    localStorage.setItem(StorageKeys.USER_NAME, userName);
  }

  static getUserId(): number | null {
    const userId = localStorage.getItem(StorageKeys.USER_ID);
    return userId ? parseInt(userId, 10) : null;
  }

  static getUserName(): string | null {
    return localStorage.getItem(StorageKeys.USER_NAME);
  }

  static clearUser(): void {
    localStorage.removeItem(StorageKeys.USER_ID);
    localStorage.removeItem(StorageKeys.USER_NAME);
  }

  static isUserLoggedIn(): boolean {
    return this.getUserId() !== null;
  }
}