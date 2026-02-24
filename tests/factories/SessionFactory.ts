import { randomUUID } from "node:crypto";
import { sessions } from "../../src/db/schema.js";
import type { AppDatabase } from "../../src/db/connection.js";

export interface SessionOverrides {
  token?: string;
  adminUserId?: number;
  createdAt?: string;
}

export class SessionFactory {
  constructor(private db: AppDatabase) {}

  create(overrides: SessionOverrides = {}) {
    if (!overrides.adminUserId) {
      throw new Error("SessionFactory requires adminUserId");
    }

    const data = {
      token: overrides.token ?? randomUUID(),
      adminUserId: overrides.adminUserId,
      createdAt: overrides.createdAt ?? new Date().toISOString(),
    };

    const result = this.db
      .insert(sessions)
      .values(data)
      .returning()
      .get();

    return result;
  }
}
