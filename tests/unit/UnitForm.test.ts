import { describe, it, expect, beforeEach } from "vitest";
import { createDatabase } from "../../src/db/connection.js";
import { applyMigrations } from "../fixtures/seed.js";
import { UnitRepository } from "../../src/repositories/UnitRepository.js";
import { UnitForm } from "../../src/forms/UnitForm.js";
import { UnitFactory } from "../factories/UnitFactory.js";
import type { AppDatabase } from "../../src/db/connection.js";

function buildFormData(data: Record<string, string>): FormData {
  const fd = new FormData();
  for (const [key, value] of Object.entries(data)) {
    fd.set(key, value);
  }
  return fd;
}

const validUnitData: Record<string, string> = {
  name: "Space Marine",
  movement: "6",
  toughness: "4",
  save: "3",
  wounds: "2",
  leadership: "6",
  objectiveControl: "1",
  invulnerabilitySave: "",
  description: "",
};

describe("UnitForm", () => {
  let db: AppDatabase;
  let repo: UnitRepository;
  let form: UnitForm;
  let factory: UnitFactory;

  beforeEach(() => {
    db = createDatabase();
    applyMigrations(db);
    repo = new UnitRepository(db);
    form = new UnitForm(repo);
    factory = new UnitFactory(db);
    UnitFactory.resetCounter();
  });

  describe("load", () => {
    it("returns the unit when found", () => {
      const created = factory.create({ name: "Captain", slug: "captain" });
      const unit = form.load(created.id);

      expect(unit).not.toBeNull();
      expect(unit!.name).toBe("Captain");
    });

    it("returns null when unit not found", () => {
      const unit = form.load(999);
      expect(unit).toBeNull();
    });
  });

  describe("getFields", () => {
    it("returns fields without slug when no unit loaded", () => {
      const fields = form.getFields();
      const names = fields.map((f) => f.name);

      expect(names).toContain("name");
      expect(names).not.toContain("slug");
      expect(names).toContain("movement");
      expect(names).toContain("description");
    });

    it("returns empty/default values when no unit loaded", () => {
      const fields = form.getFields();
      const nameField = fields.find((f) => f.name === "name");
      const movementField = fields.find((f) => f.name === "movement");

      expect(nameField!.value).toBe("");
      expect(movementField!.value).toBe("");
    });

    it("returns fields with slug after loading a unit", () => {
      const unit = factory.create({ name: "Captain", slug: "captain" });
      form.load(unit.id);
      const fields = form.getFields();
      const names = fields.map((f) => f.name);

      expect(names).toContain("slug");
    });

    it("populates values from loaded unit", () => {
      const unit = factory.create({
        name: "Captain",
        slug: "captain",
        movement: 6,
        invulnerabilitySave: 4,
        description: "A leader",
      });

      form.load(unit.id);
      const fields = form.getFields();
      const nameField = fields.find((f) => f.name === "name");
      const invulnField = fields.find((f) => f.name === "invulnerabilitySave");
      const descField = fields.find((f) => f.name === "description");

      expect(nameField!.value).toBe("Captain");
      expect(invulnField!.value).toBe("4");
      expect(descField!.value).toBe("A leader");
    });
  });

  describe("processCreate", () => {
    it("creates a unit with valid data", () => {
      const result = form.processCreate(buildFormData(validUnitData));

      expect(result.success).toBe(true);
      expect(result.unit).toBeDefined();
      expect(result.unit!.name).toBe("Space Marine");
      expect(result.unit!.slug).toBe("space-marine");
    });

    it("auto-generates a slug from the name", () => {
      const result = form.processCreate(
        buildFormData({ ...validUnitData, name: "Assault Intercessor" })
      );

      expect(result.success).toBe(true);
      expect(result.unit!.slug).toBe("assault-intercessor");
    });

    it("auto-deduplicates slug on conflict", () => {
      factory.create({ name: "Space Marine", slug: "space-marine" });

      const result = form.processCreate(buildFormData(validUnitData));

      expect(result.success).toBe(true);
      expect(result.unit!.slug).toBe("space-marine-2");
    });

    it("returns errors for missing required fields", () => {
      const result = form.processCreate(
        buildFormData({ ...validUnitData, name: "" })
      );

      expect(result.success).toBe(false);
      expect(result.errors).toBeDefined();
      expect(result.errors!.name).toBeDefined();
    });

    it("returns errors for non-integer stat fields", () => {
      const result = form.processCreate(
        buildFormData({ ...validUnitData, movement: "abc" })
      );

      expect(result.success).toBe(false);
      expect(result.errors!.movement).toBeDefined();
    });

    it("returns errors for negative stat values", () => {
      const result = form.processCreate(
        buildFormData({ ...validUnitData, toughness: "-1" })
      );

      expect(result.success).toBe(false);
      expect(result.errors!.toughness).toBeDefined();
    });

    it("accepts zero as a valid stat value", () => {
      const result = form.processCreate(
        buildFormData({ ...validUnitData, movement: "0" })
      );

      expect(result.success).toBe(true);
      expect(result.unit!.movement).toBe(0);
    });

    it("allows empty invulnerability save", () => {
      const result = form.processCreate(
        buildFormData({ ...validUnitData, invulnerabilitySave: "" })
      );

      expect(result.success).toBe(true);
      expect(result.unit!.invulnerabilitySave).toBeNull();
    });

    it("accepts a valid invulnerability save value", () => {
      const result = form.processCreate(
        buildFormData({ ...validUnitData, invulnerabilitySave: "4" })
      );

      expect(result.success).toBe(true);
      expect(result.unit!.invulnerabilitySave).toBe(4);
    });

    it("preserves field values on validation failure", () => {
      const result = form.processCreate(
        buildFormData({ ...validUnitData, name: "", movement: "5" })
      );

      expect(result.success).toBe(false);
      expect(result.fields).toBeDefined();
      const movementField = result.fields!.find((f) => f.name === "movement");
      expect(movementField!.value).toBe("5");
    });
  });

  describe("processUpdate", () => {
    it("updates a unit with valid data", () => {
      const unit = factory.create({ name: "Captain", slug: "captain" });
      form.load(unit.id);

      const result = form.processUpdate(
        unit.id,
        buildFormData({
          ...validUnitData,
          name: "Captain Modified",
          slug: "captain-modified",
        })
      );

      expect(result.success).toBe(true);
      expect(result.unit!.name).toBe("Captain Modified");
      expect(result.unit!.slug).toBe("captain-modified");
    });

    it("returns error for missing slug", () => {
      const unit = factory.create({ name: "Captain", slug: "captain" });
      form.load(unit.id);

      const result = form.processUpdate(
        unit.id,
        buildFormData({ ...validUnitData, slug: "" })
      );

      expect(result.success).toBe(false);
      expect(result.errors!.slug).toBeDefined();
    });

    it("returns error for invalid slug format", () => {
      const unit = factory.create({ name: "Captain", slug: "captain" });
      form.load(unit.id);

      const result = form.processUpdate(
        unit.id,
        buildFormData({ ...validUnitData, slug: "Invalid Slug!" })
      );

      expect(result.success).toBe(false);
      expect(result.errors!.slug).toBeDefined();
    });

    it("allows keeping the same slug", () => {
      const unit = factory.create({ name: "Captain", slug: "captain" });
      form.load(unit.id);

      const result = form.processUpdate(
        unit.id,
        buildFormData({ ...validUnitData, slug: "captain" })
      );

      expect(result.success).toBe(true);
    });

    it("rejects duplicate slug from another unit", () => {
      factory.create({ name: "Other Unit", slug: "taken-slug" });
      const unit = factory.create({ name: "Captain", slug: "captain" });
      form.load(unit.id);

      const result = form.processUpdate(
        unit.id,
        buildFormData({ ...validUnitData, slug: "taken-slug" })
      );

      expect(result.success).toBe(false);
      expect(result.errors!.slug).toBeDefined();
    });

    it("preserves field values on validation failure", () => {
      const unit = factory.create({ name: "Captain", slug: "captain" });
      form.load(unit.id);

      const result = form.processUpdate(
        unit.id,
        buildFormData({
          ...validUnitData,
          name: "",
          slug: "captain",
          movement: "7",
        })
      );

      expect(result.success).toBe(false);
      expect(result.fields).toBeDefined();
      const movementField = result.fields!.find((f) => f.name === "movement");
      expect(movementField!.value).toBe("7");
    });
  });
});
