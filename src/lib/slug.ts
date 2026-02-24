export function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export interface SlugChecker {
  findBySlug(slug: string): unknown | null;
}

export function generateUniqueSlug(
  name: string,
  checker: SlugChecker
): string {
  const base = generateSlug(name);
  if (!checker.findBySlug(base)) {
    return base;
  }

  let suffix = 2;
  while (checker.findBySlug(`${base}-${suffix}`)) {
    suffix++;
  }

  return `${base}-${suffix}`;
}
