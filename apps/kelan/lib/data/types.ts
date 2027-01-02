// Shapes of the data each screen reads. Dates are 'YYYY-MM-DD' or
// 'YYYY-MM-DDTHH:mm' strings; durations are minutes unless named otherwise.
export type Localized = { es: string; en: string };
export type Plan = 'free' | 'pro' | 'scale' | 'enterprise';
export type Role = 'owner' | 'admin' | 'supervisor' | 'agent';
export type Sector = 'retail' | 'logistics' | 'tech' | 'education' | 'services' | 'health';

export type Account = {
  id: string;
  name: string;
  website: string;
  sector: Sector;
  language: 'es' | 'en';
  plan: Plan;
  memberCount: number;
  seatLimit: number | null;
  createdAt: string;
  channelConnectedAt: string | null;
  firstTicketAt: string | null;
  onboardedAt: string | null;
  tickets30d: number;
  lastTicketAt: string | null;
  firstResponseMinutes: number | null;
  resolutionMinutes: number | null;
  slaBreachedPercent: number | null;
  csat: number | null;
  csatAnswers: number;
  ticketsPerDay: number[];
  members: { name: string; email: string; role: Role; joinedAt: string }[];
  invitations: { email: string; role: Role; sentAt: string; expiresAt: string; status: 'pending' | 'expired' }[];
};

export type AccountsData = { asOf: string; accounts: Account[] };

export type MetricsData = {
  firstResponseMinutes: number;
  resolutionMinutes: number;
  slaBreached: number;
  tickets: number;
  csat: number;
  csatAnswers: number;
  weeks: { weekOf: string; received: number; resolved: number }[];
  scores: { score: number; answers: number }[];
  comments: { score: number; accountId: string; text: string }[];
};

export type ChannelStatus = 'ok' | 'delayed' | 'failing' | 'inactive';

export type Channel = {
  id: string;
  accountId: string;
  mailbox: string;
  provider: string;
  active: boolean;
  status: ChannelStatus;
  lastSyncAt: string;
  hours: ('ok' | 'failed' | 'none')[];
  processes: { schedule: 'every5' | 'hourlyRetry'; status: 'done' | 'failed'; seconds: number; startedAt: string; error: string | null }[];
};

export type AiFunction = 'classify' | 'summarize' | 'draft';

export type AiData = {
  calls: number;
  failed: number;
  medianSeconds: number;
  inputTokens: number;
  outputTokens: number;
  corrected: number;
  tickets30d: number;
  hours: { hour: number; ok: number; failed: number }[];
  /** Classifications per confidence range of one tenth, from 0 to 1. */
  confidence: number[];
  functions: { id: AiFunction; provider: string; model: string; prompt: string; calls: number; inputTokens: number; outputTokens: number; medianSeconds: number; p95Seconds: number; failed: number; confidence: number | null }[];
  corrections: { field: 'category' | 'priority' | 'type'; from: string; to: string; count: number }[];
};

export type ErrorKind = 'process' | 'model' | 'delivery';

export type ErrorGroup = {
  id: string;
  kind: ErrorKind;
  message: Localized;
  code: string;
  where: string;
  event: string;
  hours: number[];
  accountIds: string[];
  firstSeenAt: string;
  lastSeenAt: string;
  occurrences: { at: string; accountId: string; seconds: number; detail: string }[];
};

export type ErrorsData = { totals: Record<ErrorKind, number>; errors: ErrorGroup[] };

export type TicketStatus = 'open' | 'acknowledged' | 'awaiting' | 'resolved';

export type Ticket = {
  id: string;
  number: string;
  subject: string;
  accountId: string;
  status: TicketStatus;
  classification: 'done' | 'pending' | 'failed';
  category: string | null;
  priority: 'P1' | 'P2' | 'P3' | null;
  type: string | null;
  confidence: number | null;
  assignee: string | null;
  slaBreached: boolean;
  receivedAt: string;
  firstResponseAt: string | null;
  resolvedAt: string | null;
  messages: { direction: 'in' | 'out'; at: string; status: 'delivered' | 'failed'; error: string | null }[];
  audit: { at: string; actor: 'system' | 'ai' | 'agent'; action: 'received' | 'classified' | 'replied' }[];
};

export type Dataset = { id: string; name: string; labelVersion: string; date: string; emails: number };

export type RunRow = { index: number; subject: string; expected: string; predicted: string | null; confidence: number | null; reasoning: Localized | null };

export type Run = {
  id: string;
  number: number;
  datasetId: string;
  targetId: string;
  date: string;
  f1: Record<string, { f1: number; emails: number }>;
  averageF1: number;
  correct: number;
  emails: number;
  calibrationGap: number;
  calibration: { from: number; count: number; confidence: number | null; accuracy: number | null }[];
  rows: RunRow[];
};

export type RunsData = { targets: { id: string; name: Localized }[]; runs: Run[] };
