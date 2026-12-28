import {describe,expect,it} from "vitest";
import {interviewScenarios} from "./interview-scenarios";
describe("interview simulation content",()=>{
 it("contains three unique scenarios with complete timed phases",()=>{
  expect(interviewScenarios).toHaveLength(3);
  expect(new Set(interviewScenarios.map(item=>item.id)).size).toBe(3);
  for(const scenario of interviewScenarios){
   expect(new Set(scenario.phases.map(phase=>phase.id)).size).toBe(5);
   expect(scenario.phases.reduce((sum,phase)=>sum+phase.minutes,0)).toBe(scenario.duration);
   expect(scenario.phases.every(phase=>phase.prompts.length>=3&&phase.followUps.length>=2)).toBe(true);
  }
 });
 it("uses a weighted rubric totaling one hundred percent",()=>{
  for(const scenario of interviewScenarios){
   expect(scenario.criteria.reduce((sum,item)=>sum+item.weight,0)).toBe(100);
   expect(scenario.criteria).toHaveLength(5);
   expect(scenario.calibration.length).toBeGreaterThanOrEqual(3);
  }
 });
});
