import type { AuthService, LoginResult } from "../auth/AuthService.js";

export interface LoginFormResult {
  success: boolean;
  token?: string;
  error?: string;
}

export class LoginFormHandler {
  constructor(private authService: AuthService) {}

  async process(request: Request): Promise<LoginFormResult> {
    const formData = await request.formData();
    const username = formData.get("username")?.toString().trim() ?? "";
    const password = formData.get("password")?.toString() ?? "";

    if (!username || !password) {
      return { success: false, error: "Username and password are required." };
    }

    const result = this.authService.login(username, password);

    if (!result.success) {
      return { success: false, error: result.error };
    }

    return { success: true, token: result.token };
  }
}
