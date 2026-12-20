export type EventStatus = 'LIVE' | 'UPCOMING' | 'ENDED' | 'DRAFT';

export type EventAccess = 'OPEN' | 'INVITE_ONLY';

export type CtfStream = 'RED' | 'BLUE' | 'PURPLE' | 'OT';

export type ViewMode = 'grid' | 'table';

export type AppModule =
  | 'overview'
  | 'events'
  | 'challenges'
  | 'pipeline'
  | 'leaderboard'
  | 'enterprise'
  | 'deepctf';

export type DifficultyLevel = 'easy' | 'medium' | 'hard' | 'expert';

export type ChallengeSortOption = 'relevance' | 'newest' | 'most_solved' | 'hardest';

export type ChallengeGradingMode = 'Auto-graded' | 'AI-graded';

export type LeaderboardTab = 'eagles' | 'top_players' | 'rising_stars' | 'top_streaks';

export type LeaderboardAudience = 'ALL' | 'HUMAN' | 'AI';

export type PortalModeId = 'event' | 'corporate' | 'academia';

export interface TraceEntry {
  timestamp: string;
  command: string;
  highlight?: string;
}

export interface ChallengeBrief {
  id: string;
  title: string;
  stream: CtfStream;
  category?: string;
  difficulty?: DifficultyLevel;
  points: number;
  passRate: string;
  nuclearGate: string;
  summary: string;
  targetSpec: string;
  sampleFlagHint: string;
  expectedFlag: string;
  parSeconds?: number;
  hints?: string[];
  traceTitle: string;
  traceHash: string;
  traceMetrics: string;
  traceLogs: TraceEntry[];
}

export interface CtfEvent {
  id: string;
  monogram: string;
  title: string;
  tagline: string;
  hostedBy: string;
  organizerEmail: string;
  subdomain: string;
  startDate: string;
  endDate: string;
  dateLabel: string;
  status: EventStatus;
  access: EventAccess;
  stream: CtfStream;
  participantCount: number;
  challengeCount: number;
  passRate: string;
  nuclearGate: string;
  inviteCode?: string;
  location: string;
  brief: ChallengeBrief;
  isUserDraft?: boolean;
}

export interface PlatformChallenge {
  id: string;
  code: string;
  title: string;
  category: string;
  stream: CtfStream;
  difficulty: DifficultyLevel;
  gradingMode: ChallengeGradingMode;
  solvesCount: number;
  solveRatePercent: number;
  tags: string[];
  eloBand: number;
  parTimeLabel: string;
  parSeconds: number;
  isDailyMission?: boolean;
  isV2Verified: boolean;
  summary: string;
  targetSpec: string;
  expectedFlag: string;
  sampleFlagHint: string;
  hints: [string, string, string];
  traceTitle: string;
  traceHash: string;
  traceMetrics: string;
  traceLogs: TraceEntry[];
}

export interface PipelineAgent {
  code: string;
  name: string;
  stage: string;
  description: string;
  sampleOutput: string;
}

export interface OrchestratorStage {
  id: string;
  step: string;
  label: string;
  branch?: 'REPAIR' | 'DISCARD';
  summary: string;
  artifact: string;
  logs: TraceEntry[];
}

export interface EvolutionLoop {
  order: string;
  command: string;
  title: string;
  trigger: string;
  description: string;
  lastRunMetric: string;
}

export interface StreamDefinition {
  id: CtfStream;
  label: string;
  headline: string;
  description: string;
  toolkit: string;
  challengeTypesCount: number;
  liveCountLabel: string;
  tags: string[];
}

export interface CategoryStat {
  name: string;
  skillAxis: string;
  liveCount: number | null;
  stream: CtfStream;
  baseElo: number;
  delta30d: number;
}

export interface IncidentCampaign {
  id: string;
  sectorLabel: string;
  title: string;
  stagesCount: number;
  gradingMode: string;
  description: string;
  steps: string[];
  tags: string[];
  sampleBriefId: string;
}

export interface LeaderboardEntry {
  rank: number;
  handle: string;
  team: string;
  country?: string;
  entityType: 'HUMAN' | 'AI';
  stream: CtfStream;
  eagles: number;
  bestDelta: string;
  elo: number;
  delta7d: number;
  streakDays: number;
}

export interface EloBandStat {
  range: string;
  label: string;
  sharePercent: number;
  description: string;
}

export interface PortalModeSpec {
  id: PortalModeId;
  name: string;
  productName: string;
  audience: string;
  roles: string[];
  primaryNouns: string[];
  deliverables: string[];
  reportFocus: string;
}

export interface PricingTier {
  name: string;
  badge?: string;
  price: string;
  cadence: string;
  highlights: string[];
  ctaLabel: string;
}

export interface EnterpriseProduct {
  code: string;
  title: string;
  subtitle: string;
  summary: string;
  tiers: PricingTier[];
}

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

export interface EventFilters {
  query: string;
  accessFilter: 'ALL' | EventAccess;
  statusFilter: 'ALL' | 'ACTIVE' | 'ENDED';
  streamFilter: 'ALL' | CtfStream;
}

export interface ChallengeFilters {
  query: string;
  stream: 'ALL' | CtfStream;
  difficulty: 'ALL' | 'HARD_EXPERT' | DifficultyLevel;
  category: string;
  sortBy?: ChallengeSortOption;
}

export interface DraftEventInput {
  title: string;
  hostedBy: string;
  organizerEmail: string;
  subdomain: string;
  tagline: string;
  startDate: string;
  endDate: string;
  access: EventAccess;
  stream: CtfStream;
  expectedPlayers: number;
  csvRosterText?: string;
}

export interface FlagValidationResult {
  validFormat: boolean;
  isCorrect: boolean;
  status: 'empty' | 'invalid_format' | 'verified' | 'incorrect';
  message: string;
}

export interface ParEvaluationResult {
  beatPar: boolean;
  deltaSeconds: number;
  deltaLabel: string;
  eloMultiplier: number;
}
