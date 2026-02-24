import type { IAdminUserRepository } from "../repositories/AdminUserRepository.js";
import type { PasswordHasher } from "./PasswordHasher.js";
import type { SessionManager } from "./SessionManager.js";

export interface LoginResult {
  success: boolean;
  token?: string;
  error?: string;
}

export class AuthService {
  constructor(
    private adminUserRepository: IAdminUserRepository,
    private passwordHasher: PasswordHasher,
    private sessionManager: SessionManager
  ) {}

  login(username: string, password: string): LoginResult {
    const user = this.adminUserRepository.findByUsername(username);
    if (!user) {
      return { success: false, error: "Invalid username or password." };
    }

    const valid = this.passwordHasher.compare(password, user.hashedPassword);
    if (!valid) {
      return { success: false, error: "Invalid username or password." };
    }

    const token = this.sessionManager.createSession(user.id);
    return { success: true, token };
  }
}
