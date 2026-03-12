export type Environment = "dev" | "staging" | "prod";
export type Decision = "AUTO_APPROVE" | "REVIEW" | "BLOCK";
export type ActionStatus = "pending" | "approved" | "denied";

export interface Incident {
  id: string;
  severity: "Low" | "Medium" | "High" | "Critical";
  summary: string;
  impactedSystem: string;
  usersAffected: number;
  detectionSource: string;
  status: "Open" | "Investigating" | "Contained" | "Resolved";
}

export interface ProposedAction {
  id: string;
  title: string;
  description: string;
  actionType: string;
  incidentId: string;
  targetAsset: string;
  environment: Environment;
  assetCriticality: "low" | "medium" | "high";
  aiConfidence: number;
  reversible: boolean;
  estimatedBlastRadius: number;
  privilegedTarget: boolean;
  complianceSensitive: boolean;
  requiredApprovalRole: string;
  reasoningSummary: string;
  createdAt: string;
}

export interface RiskFactor {
  label: string;
  impact: number;
}

export interface RiskResult {
  score: number;
  level: "Low" | "Medium" | "High";
  factors: RiskFactor[];
  recommendedDecision: Decision;
}

export interface PolicyTrigger {
  id: string;
  title: string;
  reason: string;
  outcome: Decision;
}

export interface ActionRecord extends ProposedAction {
  risk: RiskResult;
  triggeredPolicies: PolicyTrigger[];
  finalDecision: Decision;
  status: ActionStatus;
  humanNote?: string;
  modifiedAction?: string;
}