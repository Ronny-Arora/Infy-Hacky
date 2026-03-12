import { Incident } from "../types";

export const incidents: Incident[] = [
  {
    id: "INC-1001",
    severity: "Medium",
    summary: "Repeated health check failures on development payments API",
    impactedSystem: "payments-api-dev",
    usersAffected: 12,
    detectionSource: "Datadog",
    status: "Investigating",
  },
  {
    id: "INC-1002",
    severity: "High",
    summary: "Suspicious inbound traffic spike against production gateway",
    impactedSystem: "edge-gateway-prod",
    usersAffected: 350,
    detectionSource: "Splunk SIEM",
    status: "Open",
  },
  {
    id: "INC-1003",
    severity: "Critical",
    summary: "Potential compromise of privileged production admin account",
    impactedSystem: "identity-prod",
    usersAffected: 2200,
    detectionSource: "Okta Threat Detection",
    status: "Open",
  },
  {
    id: "INC-1004",
    severity: "High",
    summary: "Regression introduced in latest production checkout deployment",
    impactedSystem: "checkout-service-prod",
    usersAffected: 1800,
    detectionSource: "Sentry",
    status: "Investigating",
  },
];