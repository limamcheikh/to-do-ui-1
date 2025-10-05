// Local storage utilities for user session
export const StorageKeys = {
  USER_ID: 'task_manager_user_id',
  USER_NAME: 'task_manager_user_name',
} as const;


export class StorageService {
  static setUser(userId: string, userName: string): void {
    localStorage.setItem(StorageKeys.USER_ID, userId);
    localStorage.setItem(StorageKeys.USER_NAME, userName);
  }

  static getUserId(): string | null {
    return localStorage.getItem(StorageKeys.USER_ID);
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
