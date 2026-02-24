# Research: Unit CRUD

**Feature**: 002-unit-crud | **Date**: 2026-02-24

## R-001: Zod for Form Validation

**Context**: The spec requires schema-based validation for unit form data. The user explicitly requested Zod. Constitution V requires form handling via dedicated class-based abstractions; validation is a key part of that.

**Decision**: Install and use `zod` for validating unit form submissions within the `UnitForm` class.

**Rationale**:
- Zod is a TypeScript-first schema validation library with excellent type inference
- Produces structured error objects with per-field messages, directly supporting FR-013 (field-specific validation errors)
- Integrates cleanly with form data: parse raw string values from `FormData` and coerce/validate in one step
- The schema definition serves as both runtime validation and documentation of the unit data contract
- Zod's `.safeParse()` returns a discriminated union (success/error) that makes error handling explicit

**Alternatives Considered**:
- **Manual validation**: No dependency, but verbose and error-prone for 10+ fields with different types and constraints. No structured error output without significant boilerplate
- **Yup**: Similar capabilities but Zod has better TypeScript inference and is the more actively maintained choice in the TypeScript ecosystem
- **Valibot**: Smaller bundle, but less ecosystem adoption and the user specifically requested Zod

## R-002: Flash Message Pattern After Save

**Context**: The spec requires redirecting to the admin dashboard with a success message after creating, editing, or deleting a unit (FR-017, FR-020). Astro has no built-in flash message mechanism. Constitution IV mandates server-side first.

**Decision**: Use URL query parameters (e.g., `/admin?flash=unit-created`) to pass the flash message type across the redirect. The dashboard page reads the query parameter and renders a banner.

**Rationale**:
- Fully server-side — no client-side JavaScript needed; the banner renders on the server from the query param
- Stateless — no cookies, session storage, or server-side state required
- Simple to implement: `return Astro.redirect('/admin?flash=unit-created')`
- The query parameter is visible in the URL but acceptable for an admin dashboard
- Easy to test in Playwright: navigate and assert the banner is rendered
- The `FlashMessage` component reads the message type from `Astro.url.searchParams`

**Alternatives Considered**:
- **Cookie-based flash**: Set a short-lived cookie before redirect, read and delete on the dashboard. More complex (cookie creation, reading, deletion) for no user-facing benefit in an admin context
- **Session-based flash**: Store message in the session table. Requires schema changes and cleanup logic — overkill for simple success banners
- **Client-side toast notifications**: Requires JavaScript and contradicts Constitution IV

## R-003: Slug Generation and Deduplication

**Context**: FR-002 requires auto-generating a kebab-case slug from the unit name on creation. The clarification specifies auto-deduplication by appending a numeric suffix when a slug conflict occurs (e.g., "captain" → "captain-2").

**Decision**: Create a `generateSlug` utility in `src/lib/slug.ts` that converts a name to kebab-case, and a `generateUniqueSlug` function that uses the repository to check for conflicts and append incrementing suffixes.

**Rationale**:
- Slug generation is a pure string transformation: lowercase, replace non-alphanumeric characters with hyphens, collapse consecutive hyphens, trim leading/trailing hyphens
- No external library needed — the transformation is straightforward with a regex pipeline
- Deduplication strategy: generate base slug, check `repository.findBySlug(candidate)`, if taken try `{base}-2`, `{base}-3`, etc. For a small dataset (dozens to hundreds of units), sequential checking is efficient
- The utility is stateless and testable in isolation (slug generation) and with a repository mock (deduplication)

**Alternatives Considered**:
- **`slugify` npm package**: Adds a dependency for a function achievable in ~5 lines of code. The package handles Unicode transliteration which is unnecessary for English game unit names
- **Database-level uniqueness only (let it fail and retry)**: Less predictable and creates a worse user experience with cryptic DB constraint errors
- **UUID-based slugs**: Defeats the purpose of human-readable URL identifiers

## R-004: UnitForm Class Design

**Context**: Constitution V mandates "dedicated class-based abstractions capable of loading existing data for population and processing submitted form data." The spec requests a `UnitForm` class that handles form data from Astro POST submissions.

**Decision**: `UnitForm` receives `IUnitRepository` via constructor injection. It exposes `getFields(unit?)` for rendering field definitions, `processCreate(formData)` for handling new unit submissions, and `processUpdate(id, formData)` for handling edits. Validation uses the Zod schema from `unitSchema.ts`.

**Rationale**:
- Constructor DI satisfies Constitution III and enables unit testing with a mock repository
- `getFields(unit?)` returns `FormField[]` — when `unit` is provided, fields include pre-populated values (Constitution V: "loading existing data for population")
- `processCreate` and `processUpdate` extract raw strings from `FormData`, validate via Zod, and persist via the repository, returning a result with either the saved unit or validation errors + preserved field values
- Separating the Zod schema into `unitSchema.ts` keeps the form handler focused on orchestration while the schema owns validation rules
- The result type includes preserved form values for re-rendering on validation failure (FR-014)

**Alternatives Considered**:
- **Inline validation in page frontmatter**: Violates Constitution V (form handling must use dedicated class-based abstractions) and makes unit testing impossible
- **Generic form base class**: Over-engineering for a single form; can be extracted later if more forms are added
- **Separate validator class + saver class**: Unnecessary indirection; the form handler naturally orchestrates both

## R-005: FormField Interface and Component

**Context**: The spec requests a `FormField` interface and a corresponding Astro component. The interface has: name, label, type, value, attr, and help. The type field must support standard HTML input types plus special values for textarea and select elements.

**Decision**: Define a `FormField` TypeScript interface in `src/forms/fields.ts`. Create a `FormField.astro` component that conditionally renders `<input>`, `<textarea>`, or `<select>` based on the `type` property. Use `"textarea"` and `"select"` as the special type values (not `"text"` for textarea, which would conflict with the standard HTML input type).

**Rationale**:
- The `FormField` interface is a data transfer object that decouples field definition (in `UnitForm`) from field rendering (in `FormField.astro`)
- Using `"textarea"` instead of `"text"` for textarea elements avoids ambiguity: `"text"` is already a valid HTML input type
- The component uses conditional rendering (`if/else` on type) to produce the correct HTML element, applying `attr` as spread attributes and rendering `help` as assistive text
- A single component with BEM modifiers (`.form-field--textarea`, `.form-field--select`) satisfies Constitution II (one BEM block per component)
- An optional `options` property on `FormField` supports select elements for future use
- An optional `errors` property (or parallel error map) allows rendering field-specific validation messages inline

**Alternatives Considered**:
- **Separate TextareaField, SelectField, InputField components**: Creates three near-identical components with redundant label/help/error rendering. A single component with conditional inner element is simpler
- **Web Components / client-side form library**: Contradicts Constitution IV; server-rendered components are sufficient

## R-006: Delete Confirmation Pattern

**Context**: FR-019 requires explicit confirmation before deleting a unit. Constitution IV mandates server-side first but allows client-side JS with justification.

**Decision**: Use an inline `onclick="return confirm('Are you sure you want to delete this unit?')"` on the delete form's submit button. The delete is handled by the same `[id].astro` page via a hidden `_action=delete` field in the POST body.

**Rationale**:
- Browser-native `confirm()` is the simplest confirmation pattern — one inline attribute, no script imports, no framework code
- The alternative (a separate server-side confirmation page) requires an extra route, an extra round-trip, and an extra page render for a simple yes/no decision
- The inline handler is documented in the plan's Complexity Tracking as a justified Constitution IV exception
- The delete form posts to the same `[id].astro` route with `_action=delete`; the page's POST handler branches on this field
- This avoids routing complexity from nested `[id]/delete.ts` endpoints

**Alternatives Considered**:
- **Server-side confirmation page**: Fully SSR-compliant but adds an unnecessary extra page and route for a binary confirmation. Worse UX (two page loads to delete)
- **Custom modal component**: Requires significant client-side JS for no benefit over the native dialog. Contradicts Constitution IV more severely than `confirm()`
