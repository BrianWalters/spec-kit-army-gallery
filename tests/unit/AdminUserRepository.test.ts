import { describe, it, expect, beforeEach } from "vitest";
import { createDatabase } from "../../src/db/connection.js";
import { createTestTables } from "../fixtures/seed.js";
import { AdminUserRepository } from "../../src/repositories/AdminUserRepository.js";
import { AdminUserFactory } from "../factories/AdminUserFactory.js";
import type { AppDatabase } from "../../src/db/connection.js";

describe("AdminUserRepository", () => {
  let db: AppDatabase;
  let repo: AdminUserRepository;

  beforeEach(() => {
    db = createDatabase();
    createTestTables(db);
    repo = new AdminUserRepository(db);
    AdminUserFactory.resetCounter();
  });

  it("insert creates a record and returns it", () => {
    const user = repo.insert({
      username: "new-admin",
      hashedPassword: "$2a$10$fakehashvalue",
    });

    expect(user).toBeDefined();
    expect(user.id).toBeGreaterThan(0);
    expect(user.username).toBe("new-admin");
    expect(user.hashedPassword).toBe("$2a$10$fakehashvalue");
  });

  it("findByUsername returns the matching user", () => {
    repo.insert({
      username: "find-me",
      hashedPassword: "$2a$10$fakehashvalue",
    });

    const found = repo.findByUsername("find-me");
    expect(found).toBeDefined();
    expect(found!.username).toBe("find-me");
  });

  it("findByUsername returns null for a missing user", () => {
    const found = repo.findByUsername("nonexistent");
    expect(found).toBeNull();
  });

  it("insert rejects a duplicate username", () => {
    repo.insert({
      username: "duplicate",
      hashedPassword: "$2a$10$fakehashvalue",
    });

    expect(() =>
      repo.insert({
        username: "duplicate",
        hashedPassword: "$2a$10$fakehashvalue",
      })
    ).toThrow();
  });
});
