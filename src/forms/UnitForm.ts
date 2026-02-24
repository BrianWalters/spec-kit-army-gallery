import type { IUnitRepository, UnitRow } from "../repositories/UnitRepository.js";
import type { FormField } from "./fields.js";
import { getUnitFields } from "./fields.js";
import { unitCreateSchema, unitUpdateSchema } from "./validation/unitSchema.js";
import { generateUniqueSlug } from "../lib/slug.js";

export interface UnitFormResult {
  success: boolean;
  unit?: UnitRow;
  errors?: Record<string, string>;
  fields?: FormField[];
}

export class UnitForm {
  constructor(private repository: IUnitRepository) {}

  getFields(unit?: UnitRow): FormField[] {
    return getUnitFields(unit);
  }

  processCreate(formData: FormData): UnitFormResult {
    const raw = this.extractFormData(formData);
    const parsed = unitCreateSchema.safeParse(raw);

    if (!parsed.success) {
      return {
        success: false,
        errors: this.flattenErrors(parsed.error),
        fields: this.getFieldsWithValues(raw),
      };
    }

    const slug = generateUniqueSlug(parsed.data.name, this.repository);

    const unit = this.repository.insert({
      name: parsed.data.name,
      slug,
      movement: parsed.data.movement,
      toughness: parsed.data.toughness,
      save: parsed.data.save,
      wounds: parsed.data.wounds,
      leadership: parsed.data.leadership,
      objectiveControl: parsed.data.objectiveControl,
      invulnerabilitySave: parsed.data.invulnerabilitySave,
      description: parsed.data.description,
    });

    return { success: true, unit };
  }

  processUpdate(id: number, formData: FormData): UnitFormResult {
    const raw = this.extractFormData(formData);
    const parsed = unitUpdateSchema.safeParse(raw);

    if (!parsed.success) {
      return {
        success: false,
        errors: this.flattenErrors(parsed.error),
        fields: this.getFieldsWithValues(raw, true),
      };
    }

    const existingWithSlug = this.repository.findBySlug(parsed.data.slug);
    if (existingWithSlug && existingWithSlug.id !== id) {
      return {
        success: false,
        errors: { slug: "This slug is already in use by another unit" },
        fields: this.getFieldsWithValues(raw, true),
      };
    }

    const unit = this.repository.update(id, {
      name: parsed.data.name,
      slug: parsed.data.slug,
      movement: parsed.data.movement,
      toughness: parsed.data.toughness,
      save: parsed.data.save,
      wounds: parsed.data.wounds,
      leadership: parsed.data.leadership,
      objectiveControl: parsed.data.objectiveControl,
      invulnerabilitySave: parsed.data.invulnerabilitySave,
      description: parsed.data.description,
    });

    return { success: true, unit };
  }

  private extractFormData(formData: FormData): Record<string, string> {
    const data: Record<string, string> = {};
    for (const [key, value] of formData.entries()) {
      data[key] = value.toString();
    }
    return data;
  }

  private flattenErrors(error: { issues: { path: (string | number)[]; message: string }[] }): Record<string, string> {
    const errors: Record<string, string> = {};
    for (const issue of error.issues) {
      const key = issue.path[0]?.toString();
      if (key && !errors[key]) {
        errors[key] = issue.message;
      }
    }
    return errors;
  }

  private getFieldsWithValues(
    raw: Record<string, string>,
    includeSlug = false
  ): FormField[] {
    const stubUnit = includeSlug
      ? {
          name: raw.name ?? "",
          slug: raw.slug ?? "",
          movement: Number(raw.movement) || 0,
          toughness: Number(raw.toughness) || 0,
          save: Number(raw.save) || 0,
          wounds: Number(raw.wounds) || 0,
          leadership: Number(raw.leadership) || 0,
          objectiveControl: Number(raw.objectiveControl) || 0,
          invulnerabilitySave: raw.invulnerabilitySave
            ? Number(raw.invulnerabilitySave)
            : null,
          description: raw.description || null,
        }
      : undefined;

    const fields = getUnitFields(stubUnit);

    return fields.map((field) => ({
      ...field,
      value: raw[field.name] ?? field.value ?? "",
    }));
  }
}
