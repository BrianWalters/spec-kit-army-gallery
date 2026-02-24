import { describe, it, expect, beforeEach } from "vitest";
import { createDatabase } from "../../src/db/connection.js";
import { createTestTables } from "../fixtures/seed.js";
import { SessionRepository } from "../../src/repositories/SessionRepository.js";
import { AdminUserFactory } from "../factories/AdminUserFactory.js";
import { SessionFactory } from "../factories/SessionFactory.js";
import type { AppDatabase } from "../../src/db/connection.js";

describe("SessionRepository", () => {
  let db: AppDatabase;
  let repo: SessionRepository;
  let adminUser: ReturnType<AdminUserFactory["create"]>;

  beforeEach(() => {
    db = createDatabase();
    createTestTables(db);
    repo = new SessionRepository(db);
    AdminUserFactory.resetCounter();
    const factory = new AdminUserFactory(db);
    adminUser = factory.create({ username: "session-test-admin" });
  });

  it("insert creates a session", () => {
    const session = repo.insert({
      token: "test-token-123",
      adminUserId: adminUser.id,
    });

    expect(session).toBeDefined();
    expect(session.token).toBe("test-token-123");
    expect(session.adminUserId).toBe(adminUser.id);
  });

  it("findValidByToken returns session with admin data", () => {
    repo.insert({
      token: "valid-token",
      adminUserId: adminUser.id,
    });

    const found = repo.findValidByToken("valid-token");
    expect(found).toBeDefined();
    expect(found!.token).toBe("valid-token");
    expect(found!.admin.id).toBe(adminUser.id);
    expect(found!.admin.username).toBe("session-test-admin");
  });

  it("findValidByToken returns null for expired session", () => {
    const twentyFiveHoursAgo = new Date(
      Date.now() - 25 * 60 * 60 * 1000
    ).toISOString();

    const sessionFactory = new SessionFactory(db);
    sessionFactory.create({
      adminUserId: adminUser.id,
      token: "expired-token",
      createdAt: twentyFiveHoursAgo,
    });

    const found = repo.findValidByToken("expired-token");
    expect(found).toBeNull();
  });

  it("deleteByToken removes the session", () => {
    repo.insert({ token: "delete-me", adminUserId: adminUser.id });

    repo.deleteByToken("delete-me");

    const found = repo.findValidByToken("delete-me");
    expect(found).toBeNull();
  });

  it("deleteByAdminUserId removes all sessions for the user", () => {
    repo.insert({ token: "session-1", adminUserId: adminUser.id });
    repo.insert({ token: "session-2", adminUserId: adminUser.id });

    repo.deleteByAdminUserId(adminUser.id);

    expect(repo.findValidByToken("session-1")).toBeNull();
    expect(repo.findValidByToken("session-2")).toBeNull();
  });
});
