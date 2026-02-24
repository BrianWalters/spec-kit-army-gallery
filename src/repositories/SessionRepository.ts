import { eq, and, gt, sql } from "drizzle-orm";
import { sessions, adminUsers } from "../db/schema.js";
import type { AppDatabase } from "../db/connection.js";

export interface SessionRow {
  id: number;
  token: string;
  adminUserId: number;
  createdAt: string;
}

export interface SessionWithAdmin {
  id: number;
  token: string;
  adminUserId: number;
  createdAt: string;
  admin: {
    id: number;
    username: string;
  };
}

export interface ISessionRepository {
  findValidByToken(token: string): SessionWithAdmin | null;
  insert(data: { token: string; adminUserId: number }): SessionRow;
  deleteByToken(token: string): void;
  deleteByAdminUserId(adminUserId: number): void;
}

export class SessionRepository implements ISessionRepository {
  constructor(private db: AppDatabase) {}

  findValidByToken(token: string): SessionWithAdmin | null {
    const twentyFourHoursAgo = new Date(
      Date.now() - 24 * 60 * 60 * 1000
    ).toISOString();

    const row = this.db
      .select({
        id: sessions.id,
        token: sessions.token,
        adminUserId: sessions.adminUserId,
        createdAt: sessions.createdAt,
        adminId: adminUsers.id,
        adminUsername: adminUsers.username,
      })
      .from(sessions)
      .innerJoin(adminUsers, eq(sessions.adminUserId, adminUsers.id))
      .where(
        and(
          eq(sessions.token, token),
          gt(sessions.createdAt, twentyFourHoursAgo)
        )
      )
      .get();

    if (!row) return null;

    return {
      id: row.id,
      token: row.token,
      adminUserId: row.adminUserId,
      createdAt: row.createdAt,
      admin: {
        id: row.adminId,
        username: row.adminUsername,
      },
    };
  }

  insert(data: { token: string; adminUserId: number }): SessionRow {
    return this.db.insert(sessions).values(data).returning().get();
  }

  deleteByToken(token: string): void {
    this.db.delete(sessions).where(eq(sessions.token, token)).run();
  }

  deleteByAdminUserId(adminUserId: number): void {
    this.db
      .delete(sessions)
      .where(eq(sessions.adminUserId, adminUserId))
      .run();
  }
}
