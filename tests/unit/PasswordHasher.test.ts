import { describe, it, expect } from "vitest";
import { PasswordHasher } from "../../src/auth/PasswordHasher.js";

describe("PasswordHasher", () => {
  const hasher = new PasswordHasher();

  it("hash produces a valid bcrypt string", () => {
    const hash = hasher.hash("my-secret");
    expect(hash).toMatch(/^\$2[aby]?\$\d{2}\$.{53}$/);
  });

  it("compare returns true for the correct password", () => {
    const hash = hasher.hash("correct-password");
    expect(hasher.compare("correct-password", hash)).toBe(true);
  });

  it("compare returns false for the wrong password", () => {
    const hash = hasher.hash("correct-password");
    expect(hasher.compare("wrong-password", hash)).toBe(false);
  });
});
