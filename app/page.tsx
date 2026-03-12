"use client";

import { useMemo, useState } from "react";
import { Badge, Card, Metric, Text, Title } from "@tremor/react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipProps,
} from "recharts";

import { proposedActions } from "../src/data/action";
import { incidents } from "../src/data/incidents";
import { enrichActions } from "../src/lib/format";
import { type ActionRecord } from "../src/types";

type TrendPoint = {
  time: string;
  reviewed: number;
  denied: number;
  approved: number;
};

type TooltipPayloadItem = {
  color?: string;
  dataKey?: string | number;
  name?: string;
  value?: string | number;
};

const pieColors = ["#34d399", "#fbbf24", "#fb7185"];

function getDecisionColor(decision: string) {
  if (decision === "AUTO_APPROVE") return "emerald";
  if (decision === "REVIEW") return "amber";
  return "red";
}

function getRiskColor(level: string) {
  if (level === "Low") return "emerald";
  if (level === "Medium") return "amber";
  return "red";
}

function getDecisionLabel(decision: string) {
  if (decision === "AUTO_APPROVE") return "Auto Approved";
  if (decision === "REVIEW") return "Needs Review";
  return "Blocked";
}

function getStatusTone(status: ActionRecord["status"], darkMode: boolean) {
  if (status === "approved") {
    return darkMode
      ? "bg-emerald-500/15 text-emerald-200 ring-1 ring-emerald-400/20"
      : "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
  }

  if (status === "denied") {
    return darkMode
      ? "bg-rose-500/15 text-rose-200 ring-1 ring-rose-400/20"
      : "bg-rose-50 text-rose-700 ring-1 ring-rose-200";
  }

  return darkMode
    ? "bg-amber-500/15 text-amber-200 ring-1 ring-amber-400/20"
    : "bg-amber-50 text-amber-700 ring-1 ring-amber-200";
}

function GraphTooltip({
  active,
  payload,
  label,
  darkMode,
}: TooltipProps<number, string> & { darkMode: boolean }) {
  const items = payload as TooltipPayloadItem[] | undefined;

  if (!active || !items?.length) {
    return null;
  }

  return (
    <div
      className={`min-w-44 rounded-2xl border px-3 py-3 shadow-2xl backdrop-blur ${
        darkMode
          ? "border-white/10 bg-slate-950/90 text-slate-100"
          : "border-slate-200/80 bg-white/95 text-slate-900"
      }`}
    >
      <p className={`text-xs font-semibold uppercase tracking-[0.22em] ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
        {label}
      </p>
      <div className="mt-3 space-y-2">
        {items.map((item) => (
          <div key={String(item.dataKey)} className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: item.color ?? "#38bdf8" }}
              />
              <span className={`text-sm ${darkMode ? "text-slate-200" : "text-slate-700"}`}>
                {item.name}
              </span>
            </div>
            <span className="text-sm font-semibold">{item.value ?? 0}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {
  const initialActions = useMemo(() => enrichActions(proposedActions), []);

  const [actions, setActions] = useState<ActionRecord[]>(initialActions);
  const [selectedAction, setSelectedAction] = useState<ActionRecord | null>(
    initialActions[0] ?? null
  );
  const [darkMode, setDarkMode] = useState(false);
  const [oversightTrend, setOversightTrend] = useState<TrendPoint[]>([
    { time: "09:00", reviewed: 0, denied: 0, approved: 0 },
  ]);

  const pushTrendSnapshot = (nextActions: ActionRecord[]) => {
    const now = new Date();
    const timeLabel = now.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });

    const approved = nextActions.filter((action) => action.status === "approved").length;
    const denied = nextActions.filter((action) => action.status === "denied").length;
    const reviewed = approved + denied;

    setOversightTrend((prev) => {
      const nextPoint = { time: timeLabel, reviewed, denied, approved };

      if (prev.length > 0 && prev[prev.length - 1].time === timeLabel) {
        return [...prev.slice(0, -1), nextPoint];
      }

      return [...prev, nextPoint].slice(-12);
    });
  };

  const handleApprove = () => {
    if (!selectedAction || selectedAction.status === "approved") return;

    const updatedAction: ActionRecord = {
      ...selectedAction,
      status: "approved",
    };

    setActions((prev) => {
      const nextActions = prev.map((action) =>
        action.id === selectedAction.id ? updatedAction : action
      );
      pushTrendSnapshot(nextActions);
      return nextActions;
    });

    setSelectedAction(updatedAction);
  };

  const handleDeny = () => {
    if (!selectedAction || selectedAction.status === "denied") return;

    const updatedAction: ActionRecord = {
      ...selectedAction,
      status: "denied",
    };

    setActions((prev) => {
      const nextActions = prev.map((action) =>
        action.id === selectedAction.id ? updatedAction : action
      );
      pushTrendSnapshot(nextActions);
      return nextActions;
    });

    setSelectedAction(updatedAction);
  };

  const kpis = {
    total: actions.length,
    approved: actions.filter((action) => action.status === "approved").length,
    pending: actions.filter((action) => action.status === "pending").length,
    denied: actions.filter((action) => action.status === "denied").length,
  };

  const riskDistribution = [
    { name: "Low", value: actions.filter((action) => action.risk.level === "Low").length },
    {
      name: "Medium",
      value: actions.filter((action) => action.risk.level === "Medium").length,
    },
    { name: "High", value: actions.filter((action) => action.risk.level === "High").length },
  ];

  const decisionDistribution = [
    { name: "Approved", value: kpis.approved },
    { name: "Pending", value: kpis.pending },
    { name: "Denied", value: kpis.denied },
  ];

  const incidentSeverityData = [
    { name: "Low", value: incidents.filter((incident) => incident.severity === "Low").length },
    {
      name: "Medium",
      value: incidents.filter((incident) => incident.severity === "Medium").length,
    },
    { name: "High", value: incidents.filter((incident) => incident.severity === "High").length },
    {
      name: "Critical",
      value: incidents.filter((incident) => incident.severity === "Critical").length,
    },
  ];

  const highestRiskAction = [...actions].sort((a, b) => b.risk.score - a.risk.score)[0];

  const theme = {
    pageBg: darkMode
      ? "bg-[radial-gradient(circle_at_top,#122038_0%,#040816_58%,#020617_100%)]"
      : "bg-[radial-gradient(circle_at_top,#eff6ff_0%,#f8fafc_52%,#eef2ff_100%)]",
    panelBg: darkMode ? "bg-slate-900/75" : "bg-white/78",
    panelMuted: darkMode ? "bg-slate-900/55" : "bg-white/55",
    textMain: darkMode ? "text-slate-50" : "text-slate-950",
    textSoft: darkMode ? "text-slate-400" : "text-slate-600",
    textMuted: darkMode ? "text-slate-300" : "text-slate-700",
    border: darkMode ? "border-white/10" : "border-slate-200/80",
    tableStripe: darkMode ? "bg-white/[0.02]" : "bg-slate-50/70",
    tableBase: darkMode ? "bg-transparent" : "bg-white/40",
    selectedRow: darkMode ? "bg-sky-500/12 ring-1 ring-inset ring-sky-400/25" : "bg-sky-50",
    hoverRow: darkMode ? "hover:bg-white/[0.05]" : "hover:bg-slate-100/85",
    gridStroke: darkMode ? "rgba(148, 163, 184, 0.16)" : "rgba(148, 163, 184, 0.22)",
    axisStroke: darkMode ? "#94a3b8" : "#64748b",
    chartCursor: darkMode
      ? { stroke: "#38bdf8", strokeWidth: 1.5, strokeDasharray: "4 6" }
      : { stroke: "#0284c7", strokeWidth: 1.5, strokeDasharray: "4 6" },
  };

  return (
    <main
      className={`min-h-screen ${theme.pageBg} ${theme.textMain} transition-colors duration-300`}
    >
      <div className="mx-auto max-w-7xl px-6 py-8">
        <section
          className={`relative overflow-hidden rounded-[30px] border ${theme.border} ${theme.panelBg} p-7 shadow-[0_30px_90px_-40px_rgba(15,23,42,0.65)] backdrop-blur-xl`}
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.16),transparent_32%)]" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,rgba(16,185,129,0.14),transparent_28%)]" />

          <div className="relative flex flex-col gap-8 xl:flex-row xl:items-start xl:justify-between">
            <div className="max-w-3xl space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/20 bg-sky-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-sky-500">
                AI Governance for Incident Response
              </div>

              <div className="space-y-3">
                <Title className={`text-4xl font-semibold tracking-tight md:text-5xl ${theme.textMain}`}>
                  OversightOS
                </Title>
                <Text className={`max-w-2xl text-base leading-7 ${theme.textSoft}`}>
                  Human oversight for autonomous incident-response actions, with risk scoring,
                  policy guardrails, and a review queue that keeps operators in control.
                </Text>
              </div>

              <div className="flex flex-wrap gap-3">
                <Badge color="emerald">Human Oversight Active</Badge>
                <Badge color="blue">Simulation Mode</Badge>
                <Badge color={darkMode ? "gray" : "cyan"}>
                  {darkMode ? "Dark Theme" : "Light Theme"}
                </Badge>
              </div>
            </div>

            <div className="flex w-full max-w-sm flex-col gap-3">
              <button
                onClick={() => setDarkMode((prev) => !prev)}
                className={`rounded-2xl border px-4 py-3 text-sm font-medium transition ${
                  darkMode
                    ? "border-white/10 bg-white/5 text-white hover:bg-white/10"
                    : "border-slate-200 bg-white/80 text-slate-900 hover:bg-white"
                }`}
              >
                {darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
              </button>

              <div
                className={`rounded-2xl border ${theme.border} ${theme.panelMuted} p-4 backdrop-blur`}
              >
                <Text className={theme.textSoft}>Highest risk action</Text>
                <p className={`mt-2 text-sm font-semibold ${theme.textMain}`}>
                  {highestRiskAction?.title ?? "No action selected"}
                </p>
                <div className="mt-3 flex items-center justify-between">
                  <Badge color={getRiskColor(highestRiskAction?.risk.level ?? "Low") as never}>
                    {highestRiskAction?.risk.level ?? "Low"}
                  </Badge>
                  <span className={`text-sm font-semibold ${theme.textMuted}`}>
                    Score {highestRiskAction?.risk.score ?? 0}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="relative mt-8 grid gap-4 md:grid-cols-3">
            <div className={`rounded-2xl border ${theme.border} ${theme.panelMuted} p-4`}>
              <Text className={theme.textSoft}>Open Incidents</Text>
              <p className={`mt-2 text-2xl font-semibold ${theme.textMain}`}>{incidents.length}</p>
              <Text className="mt-1 text-xs text-sky-500">Active queue requiring governance</Text>
            </div>
            <div className={`rounded-2xl border ${theme.border} ${theme.panelMuted} p-4`}>
              <Text className={theme.textSoft}>Policy Triggers</Text>
              <p className={`mt-2 text-2xl font-semibold ${theme.textMain}`}>
                {actions.reduce((count, action) => count + action.triggeredPolicies.length, 0)}
              </p>
              <Text className="mt-1 text-xs text-amber-500">Rules influencing final decisions</Text>
            </div>
            <div className={`rounded-2xl border ${theme.border} ${theme.panelMuted} p-4`}>
              <Text className={theme.textSoft}>Average AI Confidence</Text>
              <p className={`mt-2 text-2xl font-semibold ${theme.textMain}`}>
                {Math.round(
                  actions.reduce((sum, action) => sum + action.aiConfidence, 0) / actions.length
                )}
                %
              </p>
              <Text className="mt-1 text-xs text-emerald-500">Across all proposed actions</Text>
            </div>
          </div>
        </section>

        <section className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          <Card
            className={`${theme.border} ${theme.panelBg} rounded-[24px] border shadow-[0_18px_45px_-32px_rgba(15,23,42,0.9)] backdrop-blur`}
          >
            <Text className={theme.textSoft}>Total Actions</Text>
            <Metric className={`mt-2 ${theme.textMain}`}>{kpis.total}</Metric>
          </Card>
          <Card
            className={`${theme.border} ${theme.panelBg} rounded-[24px] border shadow-[0_18px_45px_-32px_rgba(15,23,42,0.9)] backdrop-blur`}
          >
            <Text className={theme.textSoft}>Approved</Text>
            <Metric className="mt-2 text-emerald-500">{kpis.approved}</Metric>
          </Card>
          <Card
            className={`${theme.border} ${theme.panelBg} rounded-[24px] border shadow-[0_18px_45px_-32px_rgba(15,23,42,0.9)] backdrop-blur`}
          >
            <Text className={theme.textSoft}>Pending Review</Text>
            <Metric className="mt-2 text-amber-500">{kpis.pending}</Metric>
          </Card>
          <Card
            className={`${theme.border} ${theme.panelBg} rounded-[24px] border shadow-[0_18px_45px_-32px_rgba(15,23,42,0.9)] backdrop-blur`}
          >
            <Text className={theme.textSoft}>Denied</Text>
            <Metric className="mt-2 text-rose-500">{kpis.denied}</Metric>
          </Card>
        </section>

        <section className="mt-8 grid gap-6 xl:grid-cols-3">
          <Card
            className={`${theme.border} ${theme.panelBg} rounded-[28px] border shadow-[0_22px_60px_-38px_rgba(15,23,42,0.9)] backdrop-blur`}
          >
            <Title className={theme.textMain}>Risk Distribution</Title>
            <Text className={theme.textSoft}>How actions are classified by risk</Text>
            <div className="mt-6 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={riskDistribution}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={64}
                    outerRadius={96}
                    paddingAngle={5}
                    stroke="none"
                  >
                    {riskDistribution.map((entry, index) => (
                      <Cell key={entry.name} fill={pieColors[index % pieColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    content={<GraphTooltip darkMode={darkMode} />}
                    cursor={false}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card
            className={`${theme.border} ${theme.panelBg} rounded-[28px] border shadow-[0_22px_60px_-38px_rgba(15,23,42,0.9)] backdrop-blur`}
          >
            <Title className={theme.textMain}>Decision Breakdown</Title>
            <Text className={theme.textSoft}>Human oversight outcomes</Text>
            <div className="mt-6 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={decisionDistribution} barCategoryGap={26}>
                  <CartesianGrid vertical={false} strokeDasharray="3 6" stroke={theme.gridStroke} />
                  <XAxis dataKey="name" stroke={theme.axisStroke} tickLine={false} axisLine={false} />
                  <YAxis stroke={theme.axisStroke} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip
                    content={<GraphTooltip darkMode={darkMode} />}
                    cursor={{ fill: darkMode ? "rgba(255,255,255,0.04)" : "rgba(14,165,233,0.08)" }}
                  />
                  <Bar dataKey="value" radius={[12, 12, 4, 4]} fill="#38bdf8" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card
            className={`${theme.border} ${theme.panelBg} rounded-[28px] border shadow-[0_22px_60px_-38px_rgba(15,23,42,0.9)] backdrop-blur`}
          >
            <Title className={theme.textMain}>Incident Severity</Title>
            <Text className={theme.textSoft}>Current incident mix</Text>
            <div className="mt-6 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={incidentSeverityData} barCategoryGap={26}>
                  <CartesianGrid vertical={false} strokeDasharray="3 6" stroke={theme.gridStroke} />
                  <XAxis dataKey="name" stroke={theme.axisStroke} tickLine={false} axisLine={false} />
                  <YAxis stroke={theme.axisStroke} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip
                    content={<GraphTooltip darkMode={darkMode} />}
                    cursor={{ fill: darkMode ? "rgba(255,255,255,0.04)" : "rgba(34,197,94,0.08)" }}
                  />
                  <Bar dataKey="value" radius={[12, 12, 4, 4]} fill="#22c55e" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </section>

        <section
          className={`mt-8 rounded-[28px] border ${theme.border} ${theme.panelBg} p-6 shadow-[0_22px_60px_-38px_rgba(15,23,42,0.9)] backdrop-blur`}
        >
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <Title className={theme.textMain}>Oversight Activity Trend</Title>
              <Text className={theme.textSoft}>
                Review, denials, and approvals as the queue is processed
              </Text>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <span
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 ${darkMode ? "border-white/10 bg-white/5 text-slate-300" : "border-slate-200 bg-white/80 text-slate-600"}`}
              >
                <span className="h-2 w-2 rounded-full bg-amber-400" />
                Reviewed
              </span>
              <span
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 ${darkMode ? "border-white/10 bg-white/5 text-slate-300" : "border-slate-200 bg-white/80 text-slate-600"}`}
              >
                <span className="h-2 w-2 rounded-full bg-rose-400" />
                Denied
              </span>
              <span
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 ${darkMode ? "border-white/10 bg-white/5 text-slate-300" : "border-slate-200 bg-white/80 text-slate-600"}`}
              >
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Approved
              </span>
            </div>
          </div>

          <div className="mt-6 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={oversightTrend} margin={{ top: 12, right: 12, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="reviewedFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="deniedFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.24} />
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="approvedFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                  </linearGradient>
                </defs>

                <CartesianGrid vertical={false} strokeDasharray="3 6" stroke={theme.gridStroke} />
                <XAxis dataKey="time" stroke={theme.axisStroke} tickLine={false} axisLine={false} />
                <YAxis stroke={theme.axisStroke} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip
                  content={<GraphTooltip darkMode={darkMode} />}
                  cursor={theme.chartCursor}
                />
                <Area
                  type="monotone"
                  dataKey="reviewed"
                  name="Reviewed"
                  stroke="#f59e0b"
                  strokeWidth={2.5}
                  fill="url(#reviewedFill)"
                  activeDot={{ r: 5, strokeWidth: 0, fill: "#fbbf24" }}
                />
                <Area
                  type="monotone"
                  dataKey="denied"
                  name="Denied"
                  stroke="#f43f5e"
                  strokeWidth={2.5}
                  fill="url(#deniedFill)"
                  activeDot={{ r: 5, strokeWidth: 0, fill: "#fb7185" }}
                />
                <Area
                  type="monotone"
                  dataKey="approved"
                  name="Approved"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  fill="url(#approvedFill)"
                  activeDot={{ r: 5, strokeWidth: 0, fill: "#34d399" }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="mt-8 grid gap-6 xl:grid-cols-3">
          <Card
            className={`xl:col-span-2 ${theme.border} ${theme.panelBg} rounded-[28px] border shadow-[0_22px_60px_-38px_rgba(15,23,42,0.9)] backdrop-blur`}
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <Title className={theme.textMain}>Action Queue</Title>
                <Text className={theme.textSoft}>
                  AI-proposed actions evaluated by the oversight engine
                </Text>
              </div>

              <div
                className={`rounded-2xl border px-3 py-2 text-sm ${darkMode ? "border-white/10 bg-white/5 text-slate-300" : "border-slate-200 bg-white/80 text-slate-600"}`}
              >
                {actions.length} actions
              </div>
            </div>

            <div className={`mt-6 overflow-hidden rounded-[24px] border ${theme.border}`}>
              <div className="overflow-x-auto">
                <table className="min-w-full border-collapse">
                  <thead className={darkMode ? "bg-white/[0.04] text-slate-300" : "bg-slate-100/80 text-slate-700"}>
                    <tr className="text-left text-sm">
                      <th className="px-4 py-4 font-semibold">Action</th>
                      <th className="px-4 py-4 font-semibold">Environment</th>
                      <th className="px-4 py-4 font-semibold">Confidence</th>
                      <th className="px-4 py-4 font-semibold">Risk</th>
                      <th className="px-4 py-4 font-semibold">Decision</th>
                      <th className="px-4 py-4 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {actions.map((action, index) => {
                      const isSelected = selectedAction?.id === action.id;

                      return (
                        <tr
                          key={action.id}
                          onClick={() => setSelectedAction(action)}
                          className={`cursor-pointer border-t transition ${theme.border} ${
                            isSelected
                              ? theme.selectedRow
                              : index % 2 === 0
                                ? theme.tableBase
                                : theme.tableStripe
                          } ${theme.hoverRow}`}
                        >
                          <td className="px-4 py-4 align-top">
                            <div className="space-y-1">
                              <p className={`font-semibold ${theme.textMain}`}>{action.title}</p>
                              <p className={`text-xs ${theme.textSoft}`}>Target: {action.targetAsset}</p>
                            </div>
                          </td>
                          <td className="px-4 py-4 align-top">
                            <span
                              className={`inline-flex rounded-full px-3 py-1 text-xs font-medium uppercase ${darkMode ? "bg-white/[0.06] text-slate-300" : "bg-slate-100 text-slate-700"}`}
                            >
                              {action.environment}
                            </span>
                          </td>
                          <td className="px-4 py-4 align-top">
                            <div className="flex items-center gap-3">
                              <div
                                className={`h-2.5 w-24 overflow-hidden rounded-full ${darkMode ? "bg-white/[0.08]" : "bg-slate-200"}`}
                              >
                                <div
                                  className="h-full rounded-full bg-gradient-to-r from-sky-400 to-cyan-500"
                                  style={{ width: `${action.aiConfidence}%` }}
                                />
                              </div>
                              <span className={`text-sm font-medium ${theme.textMain}`}>
                                {action.aiConfidence}%
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-4 align-top">
                            <Badge color={getRiskColor(action.risk.level) as never}>
                              {action.risk.level} ({action.risk.score})
                            </Badge>
                          </td>
                          <td className="px-4 py-4 align-top">
                            <Badge color={getDecisionColor(action.finalDecision) as never}>
                              {getDecisionLabel(action.finalDecision)}
                            </Badge>
                          </td>
                          <td className="px-4 py-4 align-top">
                            <span
                              className={`inline-flex rounded-full px-3 py-1 text-xs font-medium capitalize ${getStatusTone(action.status, darkMode)}`}
                            >
                              {action.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </Card>

          <Card
            className={`${theme.border} ${theme.panelBg} rounded-[28px] border shadow-[0_22px_60px_-38px_rgba(15,23,42,0.9)] backdrop-blur`}
          >
            {selectedAction ? (
              <div className="space-y-6">
                <div>
                  <Title className={theme.textMain}>Action Detail</Title>
                  <Text className={`mt-2 text-base font-semibold ${theme.textMuted}`}>
                    {selectedAction.title}
                  </Text>
                  <Text className={`mt-1 ${theme.textSoft}`}>{selectedAction.description}</Text>
                </div>

                <div className="grid gap-4 sm:grid-cols-3 xl:grid-cols-1">
                  <Card className={`${theme.border} ${theme.panelMuted} rounded-2xl border`}>
                    <Text className={theme.textSoft}>AI Confidence</Text>
                    <Metric className={`mt-2 ${theme.textMain}`}>{selectedAction.aiConfidence}%</Metric>
                  </Card>
                  <Card className={`${theme.border} ${theme.panelMuted} rounded-2xl border`}>
                    <Text className={theme.textSoft}>Risk Score</Text>
                    <Metric className={`mt-2 ${theme.textMain}`}>{selectedAction.risk.score}</Metric>
                  </Card>
                  <Card className={`${theme.border} ${theme.panelMuted} rounded-2xl border`}>
                    <Text className={theme.textSoft}>Status</Text>
                    <Metric className={`mt-2 text-lg ${theme.textMain}`}>{selectedAction.status}</Metric>
                  </Card>
                </div>

                <div>
                  <Title className={theme.textMain}>AI Reasoning</Title>
                  <Text className={`mt-2 leading-7 ${theme.textSoft}`}>
                    {selectedAction.reasoningSummary}
                  </Text>
                </div>

                <div>
                  <Title className={theme.textMain}>Triggered Policies</Title>
                  <div className="mt-3 space-y-2">
                    {selectedAction.triggeredPolicies.length > 0 ? (
                      selectedAction.triggeredPolicies.map((policy) => (
                        <div
                          key={policy.id}
                          className={`rounded-2xl border ${theme.border} ${theme.panelMuted} px-4 py-3`}
                        >
                          <p className={`font-medium ${theme.textMain}`}>
                            {policy.id} - {policy.title}
                          </p>
                          <p className={`mt-1 text-sm leading-6 ${theme.textSoft}`}>
                            {policy.reason}
                          </p>
                        </div>
                      ))
                    ) : (
                      <div
                        className={`rounded-2xl border ${theme.border} ${theme.panelMuted} px-4 py-3 text-sm ${theme.textSoft}`}
                      >
                        No policy overrides triggered.
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={handleApprove}
                    className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-500"
                  >
                    Approve
                  </button>
                  <button
                    onClick={handleDeny}
                    className="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-rose-500"
                  >
                    Deny
                  </button>
                </div>
              </div>
            ) : (
              <Text className={theme.textSoft}>Select an action to inspect it.</Text>
            )}
          </Card>
        </section>
      </div>
    </main>
  );
}
