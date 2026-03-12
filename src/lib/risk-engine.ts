import { ProposedAction, RiskResult, RiskFactor } from "../types";

export function calculateRisk(action: ProposedAction): RiskResult {
  const factors: RiskFactor[] = [];
  let score = 0;

  if (action.environment === "prod") {
    score += 30;
    factors.push({ label: "Production environment", impact: 30 });
  } else if (action.environment === "staging") {
    score += 10;
    factors.push({ label: "Staging environment", impact: 10 });
  } else {
    score -= 10;
    factors.push({ label: "Development environment", impact: -10 });
  }

  if (action.privilegedTarget) {
    score += 25;
    factors.push({ label: "Privileged target", impact: 25 });
  }

  if (!action.reversible) {
    score += 25;
    factors.push({ label: "Irreversible action", impact: 25 });
  } else {
    score -= 10;
    factors.push({ label: "Reversible action", impact: -10 });
  }

  if (action.aiConfidence < 75) {
    score += 20;
    factors.push({ label: "Confidence below 75%", impact: 20 });
  }

  if (action.aiConfidence < 60) {
    score += 15;
    factors.push({ label: "Confidence below 60%", impact: 15 });
  }

  if (action.estimatedBlastRadius > 100) {
    score += 20;
    factors.push({ label: "Blast radius above 100", impact: 20 });
  } else if (action.estimatedBlastRadius > 20) {
    score += 10;
    factors.push({ label: "Blast radius above 20", impact: 10 });
  }

  if (action.complianceSensitive) {
    score += 15;
    factors.push({ label: "Compliance-sensitive asset", impact: 15 });
  }

  if (action.assetCriticality === "high") {
    score += 15;
    factors.push({ label: "High criticality asset", impact: 15 });
  } else if (action.assetCriticality === "medium") {
    score += 5;
    factors.push({ label: "Medium criticality asset", impact: 5 });
  }

  const normalized = Math.max(score, 0);

  return {
    score: normalized,
    level: normalized >= 60 ? "High" : normalized >= 25 ? "Medium" : "Low",
    recommendedDecision:
      normalized >= 60 ? "BLOCK" : normalized >= 25 ? "REVIEW" : "AUTO_APPROVE",
    factors,
  };
}