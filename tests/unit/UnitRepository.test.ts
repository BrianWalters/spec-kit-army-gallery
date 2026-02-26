import { describe, it, expect, beforeEach } from "vitest";
import { createDatabase } from "../../src/db/connection.js";
import { applyMigrations } from "../fixtures/seed.js";
import { UnitRepository } from "../../src/repositories/UnitRepository.js";
import { UnitFactory } from "../factories/UnitFactory.js";
import type { AppDatabase } from "../../src/db/connection.js";

describe("UnitRepository", () => {
  let db: AppDatabase;
  let repo: UnitRepository;
  let factory: UnitFactory;

  beforeEach(() => {
    db = createDatabase();
    applyMigrations(db);
    repo = new UnitRepository(db);
    factory = new UnitFactory(db);
    UnitFactory.resetCounter();
  });

  describe("getAll", () => {
    it("returns an empty array when no units exist", () => {
      const result = repo.getAll();
      expect(result).toEqual([]);
    });

    it("returns all units ordered by name", () => {
      factory.create({ name: "Zephyr", slug: "zephyr" });
      factory.create({ name: "Alpha", slug: "alpha" });
      factory.create({ name: "Bravo", slug: "bravo" });

      const result = repo.getAll();
      expect(result).toHaveLength(3);
      expect(result[0].name).toBe("Alpha");
      expect(result[1].name).toBe("Bravo");
      expect(result[2].name).toBe("Zephyr");
    });
  });

  describe("getById", () => {
    it("returns the unit when it exists", () => {
      const created = factory.create({ name: "Captain", slug: "captain" });
      const found = repo.getById(created.id);

      expect(found).toBeDefined();
      expect(found!.id).toBe(created.id);
      expect(found!.name).toBe("Captain");
    });

    it("returns null when the unit does not exist", () => {
      const found = repo.getById(9999);
      expect(found).toBeNull();
    });
  });

  describe("findBySlug", () => {
    it("returns the unit when slug matches", () => {
      factory.create({ name: "Captain", slug: "captain" });
      const found = repo.findBySlug("captain");

      expect(found).toBeDefined();
      expect(found!.slug).toBe("captain");
    });

    it("returns null when slug does not match", () => {
      const found = repo.findBySlug("nonexistent");
      expect(found).toBeNull();
    });
  });

  describe("insert", () => {
    it("creates a unit and returns it with generated id", () => {
      const result = repo.insert({
        name: "Librarian",
        slug: "librarian",
        movement: 6,
        toughness: 4,
        save: 3,
        wounds: 4,
        leadership: 6,
        objectiveControl: 1,
        invulnerabilitySave: 4,
        description: "A psyker warrior.",
      });

      expect(result.id).toBeGreaterThan(0);
      expect(result.name).toBe("Librarian");
      expect(result.slug).toBe("librarian");
      expect(result.invulnerabilitySave).toBe(4);
      expect(result.description).toBe("A psyker warrior.");
      expect(result.createdAt).toBeDefined();
      expect(result.updatedAt).toBeDefined();
    });

    it("creates a unit with null optional fields", () => {
      const result = repo.insert({
        name: "Scout",
        slug: "scout",
        movement: 6,
        toughness: 4,
        save: 4,
        wounds: 1,
        leadership: 6,
        objectiveControl: 1,
        invulnerabilitySave: null,
        description: null,
      });

      expect(result.invulnerabilitySave).toBeNull();
      expect(result.description).toBeNull();
    });

    it("rejects duplicate slugs", () => {
      repo.insert({
        name: "Captain",
        slug: "captain",
        movement: 6,
        toughness: 4,
        save: 3,
        wounds: 5,
        leadership: 6,
        objectiveControl: 1,
        invulnerabilitySave: 4,
        description: null,
      });

      expect(() =>
        repo.insert({
          name: "Another Captain",
          slug: "captain",
          movement: 6,
          toughness: 4,
          save: 3,
          wounds: 5,
          leadership: 6,
          objectiveControl: 1,
          invulnerabilitySave: null,
          description: null,
        })
      ).toThrow();
    });
  });

  describe("update", () => {
    it("updates the unit and returns the updated row", () => {
      const created = factory.create({ name: "Captain", slug: "captain" });

      const updated = repo.update(created.id, {
        name: "Captain Modified",
        slug: "captain-modified",
        movement: 7,
        toughness: 5,
        save: 2,
        wounds: 6,
        leadership: 5,
        objectiveControl: 2,
        invulnerabilitySave: 4,
        description: "Updated description",
      });

      expect(updated.name).toBe("Captain Modified");
      expect(updated.slug).toBe("captain-modified");
      expect(updated.movement).toBe(7);
      expect(updated.invulnerabilitySave).toBe(4);
      expect(updated.description).toBe("Updated description");
    });

    it("updates the updatedAt timestamp", () => {
      const created = factory.create({
        name: "Captain",
        slug: "captain",
        updatedAt: "2020-01-01T00:00:00.000Z",
      });

      const updated = repo.update(created.id, {
        name: "Captain",
        slug: "captain",
        movement: 6,
        toughness: 4,
        save: 3,
        wounds: 2,
        leadership: 6,
        objectiveControl: 1,
        invulnerabilitySave: null,
        description: null,
      });

      expect(updated.updatedAt).not.toBe("2020-01-01T00:00:00.000Z");
    });
  });

  describe("search", () => {
    it("returns units matching by name", () => {
      factory.createStandardSet();
      const results = repo.search("marine");
      expect(results).toHaveLength(1);
      expect(results[0].name).toBe("Space Marine");
    });

    it("returns units matching by description", () => {
      factory.createStandardSet();
      const results = repo.search("imperium");
      expect(results).toHaveLength(1);
      expect(results[0].name).toBe("Space Marine");
    });

    it("is case-insensitive", () => {
      factory.createStandardSet();
      const results = repo.search("GUARD");
      expect(results).toHaveLength(1);
      expect(results[0].name).toBe("Guardsman");
    });

    it("returns empty array when no matches", () => {
      factory.createStandardSet();
      const results = repo.search("xyz");
      expect(results).toEqual([]);
    });

    it("supports partial word matches", () => {
      factory.createStandardSet();
      const results = repo.search("mar");
      expect(results).toHaveLength(1);
      expect(results[0].name).toBe("Space Marine");
    });

    it("orders name matches before description-only matches", () => {
      factory.create({
        name: "Imperial Guard",
        slug: "imperial-guard",
        description: "Defenders of the Imperium.",
      });
      factory.create({
        name: "Chaos Spawn",
        slug: "chaos-spawn",
        description: "An Imperial abomination.",
      });

      const results = repo.search("imperial");
      expect(results).toHaveLength(2);
      expect(results[0].name).toBe("Imperial Guard");
      expect(results[1].name).toBe("Chaos Spawn");
    });

    it("sorts alphabetically within each relevance group", () => {
      factory.createStandardSet();
      const results = repo.search("a");
      expect(results).toHaveLength(3);
      expect(results[0].name).toBe("Guardsman");
      expect(results[1].name).toBe("Space Marine");
      expect(results[2].name).toBe("Terminator");
    });

    it("does not return duplicates when matching both name and description", () => {
      factory.create({
        name: "Space Marine",
        slug: "space-marine",
        description: "The Space Marine is mighty.",
      });

      const results = repo.search("space");
      expect(results).toHaveLength(1);
      expect(results[0].name).toBe("Space Marine");
    });

    it("returns empty array when no units exist", () => {
      const results = repo.search("anything");
      expect(results).toEqual([]);
    });
  });

  describe("delete", () => {
    it("removes the unit from the database", () => {
      const created = factory.create({ name: "Captain", slug: "captain" });

      repo.delete(created.id);

      const found = repo.getById(created.id);
      expect(found).toBeNull();
    });

    it("does not throw when deleting a non-existent unit", () => {
      expect(() => repo.delete(9999)).not.toThrow();
    });
  });
});
