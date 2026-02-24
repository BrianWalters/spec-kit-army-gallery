import { units } from "../../src/db/schema.js";
import type { AppDatabase } from "../../src/db/connection.js";

let counter = 0;

export interface UnitOverrides {
  name?: string;
  slug?: string;
  movement?: number;
  toughness?: number;
  save?: number;
  wounds?: number;
  leadership?: number;
  objectiveControl?: number;
  invulnerabilitySave?: number | null;
  description?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export class UnitFactory {
  constructor(private db: AppDatabase) {}

  create(overrides: UnitOverrides = {}) {
    counter++;
    const now = new Date().toISOString();
    const name = overrides.name ?? `Unit ${counter}`;
    const data = {
      name,
      slug: overrides.slug ?? `unit-${counter}`,
      movement: overrides.movement ?? 6,
      toughness: overrides.toughness ?? 4,
      save: overrides.save ?? 3,
      wounds: overrides.wounds ?? 2,
      leadership: overrides.leadership ?? 6,
      objectiveControl: overrides.objectiveControl ?? 1,
      invulnerabilitySave: overrides.invulnerabilitySave ?? null,
      description: overrides.description ?? null,
      createdAt: overrides.createdAt ?? now,
      updatedAt: overrides.updatedAt ?? now,
    };

    return this.db.insert(units).values(data).returning().get();
  }

  static resetCounter() {
    counter = 0;
  }
}
