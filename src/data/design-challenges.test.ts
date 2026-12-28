import { describe, expect, it } from "vitest";
import { designChallenges } from "@/data/design-challenges";

describe("progressive design challenge content", () => {
  it("provides unique challenge and stage identifiers", () => {
    expect(new Set(designChallenges.map((challenge) => challenge.id)).size).toBe(designChallenges.length);
    for (const challenge of designChallenges) {
      expect(new Set(challenge.stages.map((stage) => stage.id)).size).toBe(challenge.stages.length);
    }
  });

  it("has four progressive stages and two knowledge checks per stage", () => {
    for (const challenge of designChallenges) {
      expect(challenge.stages.map((stage) => stage.id)).toEqual(["requirements", "scale", "architecture", "resilience"]);
      for (const stage of challenge.stages) {
        expect(stage.questions).toHaveLength(2);
        for (const question of stage.questions) {
          expect(question.options.length).toBeGreaterThanOrEqual(3);
          expect(question.answer).toBeGreaterThanOrEqual(0);
          expect(question.answer).toBeLessThan(question.options.length);
          expect(question.explanation.length).toBeGreaterThan(20);
        }
      }
    }
  });
});
