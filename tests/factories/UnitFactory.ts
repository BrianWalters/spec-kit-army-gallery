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

  createStandardSet() {
    const spaceMarine = this.create({
      name: "Space Marine",
      slug: "space-marine",
      movement: 6,
      toughness: 4,
      save: 3,
      wounds: 2,
      leadership: 6,
      objectiveControl: 1,
      description: "A stalwart defender of the Imperium.",
    });

    const terminator = this.create({
      name: "Terminator",
      slug: "terminator",
      movement: 5,
      toughness: 5,
      save: 2,
      wounds: 3,
      leadership: 6,
      objectiveControl: 1,
      invulnerabilitySave: 4,
    });

    const guardsman = this.create({
      name: "Guardsman",
      slug: "guardsman",
      movement: 6,
      toughness: 3,
      save: 5,
      wounds: 1,
      leadership: 7,
      objectiveControl: 2,
    });

    return { spaceMarine, terminator, guardsman };
  }

  static resetCounter() {
    counter = 0;
  }
}
