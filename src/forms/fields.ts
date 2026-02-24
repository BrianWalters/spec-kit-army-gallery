export interface FormField {
  name: string;
  label: string;
  type: string;
  value?: string;
  attr?: Record<string, string>;
  help?: string;
  options?: { value: string; label: string }[];
}

export function getUnitFields(unit?: {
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
}): FormField[] {
  const fields: FormField[] = [
    {
      name: "name",
      label: "Name",
      type: "text",
      attr: { required: "true" },
      value: unit?.name,
    },
  ];

  if (unit) {
    fields.push({
      name: "slug",
      label: "Slug",
      type: "text",
      attr: { required: "true" },
      help: "URL-friendly identifier",
      value: unit.slug,
    });
  }

  fields.push(
    {
      name: "movement",
      label: "Movement",
      type: "number",
      attr: { required: "true", min: "0" },
      value: unit?.movement?.toString(),
    },
    {
      name: "toughness",
      label: "Toughness",
      type: "number",
      attr: { required: "true", min: "0" },
      value: unit?.toughness?.toString(),
    },
    {
      name: "save",
      label: "Save",
      type: "number",
      attr: { required: "true", min: "0" },
      help: "Armor save characteristic",
      value: unit?.save?.toString(),
    },
    {
      name: "wounds",
      label: "Wounds",
      type: "number",
      attr: { required: "true", min: "0" },
      value: unit?.wounds?.toString(),
    },
    {
      name: "leadership",
      label: "Leadership",
      type: "number",
      attr: { required: "true", min: "0" },
      value: unit?.leadership?.toString(),
    },
    {
      name: "objectiveControl",
      label: "Objective Control",
      type: "number",
      attr: { required: "true", min: "0" },
      value: unit?.objectiveControl?.toString(),
    },
    {
      name: "invulnerabilitySave",
      label: "Invulnerability Save",
      type: "number",
      attr: { min: "0" },
      help: "Leave empty if not applicable",
      value: unit?.invulnerabilitySave?.toString() ?? "",
    },
    {
      name: "description",
      label: "Description",
      type: "textarea",
      help: "Optional unit description",
      value: unit?.description ?? "",
    }
  );

  return fields;
}
