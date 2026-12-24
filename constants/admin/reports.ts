export interface SavedReportItem {
  id: string;
  name: string;
  sub: string;
  period: string;
  owner: string;
  program: string;
  lastGenerated: string;
  state: "Ready" | "Scheduled" | "Draft";
  action: string;
}

export interface RevenueBarItem {
  month: string;
  amount: string;
  height: number;
  current?: boolean;
}

export interface ProgramAttendanceItem {
  program: string;
  percent: string;
  score: string;
  width: number;
}

export const REPORT_CHART_COLORS = {
  currentBarClass: "bg-[#0A5C4C]",
  historicalBarClass: "bg-emerald-100",
  progressFillClass: "bg-[#0A5C4C]",
  progressTrackClass: "bg-slate-100",
} as const;

export const REPORT_PERIOD_FILTERS = [
  { value: "30d", label: "Last 30 days" },
  { value: "quarter", label: "This Quarter" },
  { value: "ytd", label: "Year to Date" },
];

export const REPORT_PROGRAM_FILTER_OPTIONS = [
  { value: "all", label: "All Programs" },
  { value: "All Programs", label: "General" },
  { value: "Algebra I", label: "Algebra I" },
];

export const REPORT_OWNER_FILTER_OPTIONS = [
  { value: "all", label: "All Owners" },
  { value: "Jamie Lee", label: "Jamie Lee" },
  { value: "Morgan Reed", label: "Morgan Reed" },
];

export const REPORT_KPI_CARDS = [
  {
    key: "activeLearners",
    label: "Active learners",
    value: "128",
    valueClass: "text-[#0B1E2B]",
  },
  {
    key: "attendance30d",
    label: "Attendance (30d)",
    value: "96%",
    valueClass: "text-[#0A5C4C]",
  },
  {
    key: "monthlyInvoiced",
    label: "Monthly invoiced",
    value: "$18,420",
    valueClass: "text-[#0B1E2B]",
  },
  {
    key: "reportsOnTime",
    label: "Reports on time",
    value: "91%",
    valueClass: "text-[#0B1E2B]",
  },
] as const;

export const REPORT_REVENUE_BARS: RevenueBarItem[] = [
  { month: "Jun", amount: "$12.8k", height: 50 },
  { month: "Jul", amount: "$13.6k", height: 55 },
  { month: "Aug", amount: "$14.2k", height: 60 },
  { month: "Sep", amount: "$16.1k", height: 72 },
  { month: "Oct", amount: "$17.4k", height: 80 },
  { month: "Nov", amount: "$18.4k", height: 92, current: true },
];

export const REPORT_PROGRAM_ATTENDANCE: ProgramAttendanceItem[] = [
  { program: "Algebra I", percent: "98%", score: "98 / 100", width: 98 },
  {
    program: "Math foundations",
    percent: "96%",
    score: "96 / 100",
    width: 96,
  },
  {
    program: "Reading & writing",
    percent: "95%",
    score: "76 / 80",
    width: 95,
  },
  {
    program: "Science explorers",
    percent: "96.7%",
    score: "58 / 60",
    width: 96.7,
  },
  {
    program: "Creative computing",
    percent: "93.3%",
    score: "56 / 60",
    width: 93.3,
  },
];

export const DEFAULT_SAVED_REPORTS: SavedReportItem[] = [
  {
    id: "RPT-01",
    name: "Weekly lesson delivery",
    sub: "Attendance, cancellations & tutor workload",
    period: "Nov 2–8",
    owner: "Jamie Lee",
    program: "All Programs",
    lastGenerated: "Nov 5 · 3:30 PM ET",
    state: "Ready",
    action: "Download CSV",
  },
  {
    id: "RPT-02",
    name: "November invoice exceptions",
    sub: "Outstanding balance & follow-up owners",
    period: "Nov 1–5",
    owner: "Morgan Reed",
    program: "All Programs",
    lastGenerated: "Nov 5 · 3:35 PM ET",
    state: "Ready",
    action: "View report",
  },
  {
    id: "RPT-03",
    name: "Monthly learner progress",
    sub: "Practice checks & academic mastery summary",
    period: "October 2026",
    owner: "Jamie Lee",
    program: "Algebra I",
    lastGenerated: "Nov 1 · 9:00 AM ET",
    state: "Ready",
    action: "Open summary",
  },
];

export const REPORT_TABLE_HEADERS = [
  { key: "report", label: "Report / Scope", align: "left" as const },
  { key: "period", label: "Period", align: "left" as const },
  { key: "owner", label: "Owner", align: "left" as const },
  { key: "lastGenerated", label: "Last Generated", align: "left" as const },
  { key: "state", label: "State", align: "left" as const },
  { key: "action", label: "Action", align: "right" as const },
];
