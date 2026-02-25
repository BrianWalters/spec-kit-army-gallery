import { describe, it, expect } from "vitest";
import { truncateToFirstSentence } from "../../src/lib/truncateToFirstSentence.js";

describe("truncateToFirstSentence", () => {
  it("returns the first sentence ending with a period", () => {
    expect(truncateToFirstSentence("Hello world. More text here.")).toBe(
      "Hello world."
    );
  });

  it("returns the first sentence ending with an exclamation mark", () => {
    expect(truncateToFirstSentence("Watch out! Danger ahead.")).toBe(
      "Watch out!"
    );
  });

  it("returns the first sentence ending with a question mark", () => {
    expect(truncateToFirstSentence("Who goes there? Nobody knows.")).toBe(
      "Who goes there?"
    );
  });

  it("returns full text when no sentence boundary is found", () => {
    expect(truncateToFirstSentence("No punctuation here")).toBe(
      "No punctuation here"
    );
  });

  it("returns empty string for empty input", () => {
    expect(truncateToFirstSentence("")).toBe("");
  });

  it("returns the only sentence when text is a single sentence", () => {
    expect(truncateToFirstSentence("A stalwart defender of the Imperium.")).toBe(
      "A stalwart defender of the Imperium."
    );
  });

  it("handles sentence ending at end of string without trailing space", () => {
    expect(truncateToFirstSentence("Just one sentence.")).toBe(
      "Just one sentence."
    );
  });

  it("returns first sentence from multi-sentence text", () => {
    expect(
      truncateToFirstSentence("First sentence. Second sentence. Third sentence.")
    ).toBe("First sentence.");
  });
});
