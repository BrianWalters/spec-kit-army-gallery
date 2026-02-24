import { eq } from "drizzle-orm";
import { adminUsers } from "../db/schema.js";
import type { AppDatabase } from "../db/connection.js";

export interface AdminUserRow {
  id: number;
  username: string;
  hashedPassword: string;
  createdAt: string;
}

export interface IAdminUserRepository {
  findByUsername(username: string): AdminUserRow | null;
  insert(data: { username: string; hashedPassword: string }): AdminUserRow;
}

export class AdminUserRepository implements IAdminUserRepository {
  constructor(private db: AppDatabase) {}

  findByUsername(username: string): AdminUserRow | null {
    const row = this.db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.username, username))
      .get();

    return row ?? null;
  }

  insert(data: { username: string; hashedPassword: string }): AdminUserRow {
    return this.db.insert(adminUsers).values(data).returning().get();
  }
}
