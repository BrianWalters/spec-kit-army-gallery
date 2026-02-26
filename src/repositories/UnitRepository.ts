import { eq, asc, like, or, sql } from "drizzle-orm";
import { units } from "../db/schema.js";
import type { AppDatabase } from "../db/connection.js";

export interface UnitRow {
  id: number;
  name: string;
  slug: string;
  movement: number;
  toughness: number;
  save: number;
  wounds: number;
  leadership: number;
  objectiveControl: number;
  invulnerabilitySave: number | null;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UnitInsertData {
  name: string;
  slug: string;
  movement: number;
  toughness: number;
  save: number;
  wounds: number;
  leadership: number;
  objectiveControl: number;
  invulnerabilitySave: number | null;
  description: string | null;
}

export interface UnitUpdateData extends UnitInsertData {}

export interface IUnitRepository {
  getAll(): UnitRow[];
  getById(id: number): UnitRow | null;
  findBySlug(slug: string): UnitRow | null;
  insert(data: UnitInsertData): UnitRow;
  update(id: number, data: UnitUpdateData): UnitRow;
  delete(id: number): void;
  search(term: string): UnitRow[];
}

export class UnitRepository implements IUnitRepository {
  constructor(private db: AppDatabase) {}

  getAll(): UnitRow[] {
    return this.db
      .select()
      .from(units)
      .orderBy(asc(units.name))
      .all();
  }

  getById(id: number): UnitRow | null {
    const row = this.db
      .select()
      .from(units)
      .where(eq(units.id, id))
      .get();

    return row ?? null;
  }

  findBySlug(slug: string): UnitRow | null {
    const row = this.db
      .select()
      .from(units)
      .where(eq(units.slug, slug))
      .get();

    return row ?? null;
  }

  insert(data: UnitInsertData): UnitRow {
    const now = new Date().toISOString();
    return this.db
      .insert(units)
      .values({
        ...data,
        createdAt: now,
        updatedAt: now,
      })
      .returning()
      .get();
  }

  update(id: number, data: UnitUpdateData): UnitRow {
    const now = new Date().toISOString();
    return this.db
      .update(units)
      .set({
        ...data,
        updatedAt: now,
      })
      .where(eq(units.id, id))
      .returning()
      .get();
  }

  delete(id: number): void {
    this.db.delete(units).where(eq(units.id, id)).run();
  }

  search(term: string): UnitRow[] {
    const pattern = `%${term}%`;
    return this.db
      .select()
      .from(units)
      .where(or(like(units.name, pattern), like(units.description, pattern)))
      .orderBy(
        sql`CASE WHEN ${units.name} LIKE ${pattern} THEN 0 ELSE 1 END`,
        asc(units.name)
      )
      .all();
  }
}
