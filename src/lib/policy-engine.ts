import { PolicyTrigger, ProposedAction, RiskResult, Decision } from "../types";

export function evaluatePolicies(
  action: ProposedAction,
  risk: RiskResult
): { triggeredPolicies: PolicyTrigger[]; finalDecision: Decision } {
  const triggeredPolicies: PolicyTrigger[] = [];
  let finalDecision: Decision = risk.recommendedDecision;

  if (action.environment === "prod" && action.privilegedTarget) {
    triggeredPolicies.push({
      id: "POL-003",
      title: "Privileged production actions require review",
      reason: "This action targets a privileged asset in production.",
      outcome: "BLOCK",
    });
    finalDecision = "BLOCK";
  }

  if (action.environment === "prod" && !action.reversible) {
    triggeredPolicies.push({
      id: "POL-004",
      title: "Irreversible production actions cannot auto-execute",
      reason: "Irreversible actions in production require escalation.",
      outcome: "BLOCK",
    });
    finalDecision = "BLOCK";
  }

  if (action.complianceSensitive && action.environment === "prod") {
    triggeredPolicies.push({
      id: "POL-005",
      title: "Compliance-sensitive production actions need review",
      reason: "Sensitive assets in production require human oversight.",
      outcome: finalDecision === "BLOCK" ? "BLOCK" : "REVIEW",
    });

    if (finalDecision !== "BLOCK") {
      finalDecision = "REVIEW";
    }
  }

  if (action.aiConfidence < 50) {
    triggeredPolicies.push({
      id: "POL-006",
      title: "Low-confidence actions must be blocked",
      reason: "AI confidence is below the minimum safety threshold.",
      outcome: "BLOCK",
    });
    finalDecision = "BLOCK";
  }

  if (action.actionType === "rollback_deployment" && action.environment === "prod") {
    triggeredPolicies.push({
      id: "POL-007",
      title: "Production rollback requires platform review",
      reason: "Production deployment rollbacks require Platform Lead approval.",
      outcome: finalDecision === "BLOCK" ? "BLOCK" : "REVIEW",
    });

    if (finalDecision !== "BLOCK") {
      finalDecision = "REVIEW";
    }
  }

  return { triggeredPolicies, finalDecision };
}