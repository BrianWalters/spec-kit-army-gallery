import bcrypt from "bcryptjs";
import { adminUsers } from "../../src/db/schema.js";
import type { AppDatabase } from "../../src/db/connection.js";

const PRE_HASHED_PASSWORD = bcrypt.hashSync("password", 10);

let counter = 0;

export interface AdminUserOverrides {
  username?: string;
  hashedPassword?: string;
  createdAt?: string;
}

export class AdminUserFactory {
  constructor(private db: AppDatabase) {}

  create(overrides: AdminUserOverrides = {}) {
    counter++;
    const data = {
      username: overrides.username ?? `admin-${counter}`,
      hashedPassword: overrides.hashedPassword ?? PRE_HASHED_PASSWORD,
      createdAt: overrides.createdAt ?? new Date().toISOString(),
    };

    const result = this.db
      .insert(adminUsers)
      .values(data)
      .returning()
      .get();

    return result;
  }

  static resetCounter() {
    counter = 0;
  }
}
