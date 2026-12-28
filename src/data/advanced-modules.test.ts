import {describe,expect,it} from "vitest";
import {advancedModules} from "./advanced-modules";
describe("advanced systems curriculum",()=>{
 it("contains five unique advanced modules",()=>{
  expect(advancedModules).toHaveLength(5);
  expect(new Set(advancedModules.map(module=>module.id)).size).toBe(5);
  expect(advancedModules.every(module=>module.level==="Advanced"||module.level==="Expert")).toBe(true);
 });
 it("includes architecture, resilience, trade-offs and interview exercises in every module",()=>{
  for(const item of advancedModules){
   expect(item.components.length).toBeGreaterThanOrEqual(5);
   expect(item.deepDives.length).toBeGreaterThanOrEqual(4);
   expect(item.failureModes.length).toBeGreaterThanOrEqual(4);
   expect(item.tradeoffs.length).toBeGreaterThanOrEqual(3);
   expect(item.exercise.length).toBeGreaterThan(80);
   expect(item.questions.length).toBeGreaterThanOrEqual(2);
  }
 });
});
