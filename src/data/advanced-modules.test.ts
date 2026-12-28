import {describe,expect,it} from "vitest";
import {advancedModules} from "./advanced-modules";
describe("advanced systems curriculum",()=>{
 it("contains five unique advanced modules",()=>{
  expect(advancedModules).toHaveLength(5);
  expect(new Set(advancedModules.map(module=>module.id)).size).toBe(5);
  expect(advancedModules.every(module=>module.level==="Advanced"||module.level==="Expert")).toBe(true);
 });
 it("includes architecture, resilience, trade-offs and interview exercises in every module",()=>{
  for(const module of advancedModules){
   expect(module.components.length).toBeGreaterThanOrEqual(5);
   expect(module.deepDives.length).toBeGreaterThanOrEqual(4);
   expect(module.failureModes.length).toBeGreaterThanOrEqual(4);
   expect(module.tradeoffs.length).toBeGreaterThanOrEqual(3);
   expect(module.exercise.length).toBeGreaterThan(80);
   expect(module.questions.length).toBeGreaterThanOrEqual(2);
  }
 });
});
