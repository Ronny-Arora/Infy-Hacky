import { ActionRecord, ProposedAction } from "../types";
import { calculateRisk } from "./risk-engine";
import { evaluatePolicies } from "./policy-engine";

export function enrichActions(actions: ProposedAction[]): ActionRecord[] {
  return actions.map((action) => {
    const risk = calculateRisk(action);
    const policyResult = evaluatePolicies(action, risk);

    return {
      ...action,
      risk,
      triggeredPolicies: policyResult.triggeredPolicies,
      finalDecision: policyResult.finalDecision,
      status: "pending",
    };
  });
}