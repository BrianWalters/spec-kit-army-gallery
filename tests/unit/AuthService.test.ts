import { describe, it, expect, beforeEach } from "vitest";
import { createDatabase } from "../../src/db/connection.js";
import { createTestTables } from "../fixtures/seed.js";
import { AdminUserRepository } from "../../src/repositories/AdminUserRepository.js";
import { SessionRepository } from "../../src/repositories/SessionRepository.js";
import { PasswordHasher } from "../../src/auth/PasswordHasher.js";
import { SessionManager } from "../../src/auth/SessionManager.js";
import { AuthService } from "../../src/auth/AuthService.js";
import type { AppDatabase } from "../../src/db/connection.js";

describe("AuthService", () => {
  let db: AppDatabase;
  let authService: AuthService;
  let sessionRepo: SessionRepository;

  beforeEach(() => {
    db = createDatabase();
    createTestTables(db);

    const adminUserRepo = new AdminUserRepository(db);
    sessionRepo = new SessionRepository(db);
    const hasher = new PasswordHasher();
    const sessionManager = new SessionManager(sessionRepo);
    authService = new AuthService(adminUserRepo, hasher, sessionManager);

    adminUserRepo.insert({
      username: "test-admin",
      hashedPassword: hasher.hash("correct-password"),
    });
  });

  it("successful login returns a session token", () => {
    const result = authService.login("test-admin", "correct-password");

    expect(result.success).toBe(true);
    expect(result.token).toBeDefined();
    expect(typeof result.token).toBe("string");
  });

  it("wrong password returns failure", () => {
    const result = authService.login("test-admin", "wrong-password");

    expect(result.success).toBe(false);
    expect(result.token).toBeUndefined();
  });

  it("unknown username returns failure", () => {
    const result = authService.login("nonexistent", "any-password");

    expect(result.success).toBe(false);
    expect(result.token).toBeUndefined();
  });

  it("login replaces existing session for the same user", () => {
    const first = authService.login("test-admin", "correct-password");
    const second = authService.login("test-admin", "correct-password");

    expect(first.success).toBe(true);
    expect(second.success).toBe(true);
    expect(first.token).not.toBe(second.token);

    const oldSession = sessionRepo.findValidByToken(first.token!);
    expect(oldSession).toBeNull();

    const newSession = sessionRepo.findValidByToken(second.token!);
    expect(newSession).toBeDefined();
  });
});
