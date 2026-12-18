import type {
  CategoryStat,
  ChallengeFilters,
  CtfEvent,
  DraftEventInput,
  EloBandStat,
  EventFilters,
  FaqItem,
  FlagValidationResult,
  LeaderboardAudience,
  LeaderboardEntry,
  LeaderboardTab,
  ParEvaluationResult,
  PlatformChallenge,
} from '../types/events';

const FLAG_SCHEMA_REGEX = /^ZD\{[A-Za-z0-9_.\-]{4,64}\}$/;

export function filterAndSortEvents(
  events: CtfEvent[],
  filters: EventFilters
): CtfEvent[] {
  const normalizedQuery = filters.query.trim().toLowerCase();

  const filtered = events.filter((event) => {
    if (filters.accessFilter !== 'ALL' && event.access !== filters.accessFilter) {
      return false;
    }

    if (filters.statusFilter === 'ACTIVE') {
      if (event.status !== 'LIVE' && event.status !== 'UPCOMING' && event.status !== 'DRAFT') {
        return false;
      }
    } else if (filters.statusFilter === 'ENDED') {
      if (event.status !== 'ENDED') {
        return false;
      }
    }

    if (filters.streamFilter !== 'ALL' && event.stream !== filters.streamFilter) {
      return false;
    }

    if (normalizedQuery.length > 0) {
      const haystack = [
        event.title,
        event.tagline,
        event.hostedBy,
        event.location,
        event.subdomain,
        event.stream,
        event.brief.id,
        event.brief.title,
      ]
        .join(' ')
        .toLowerCase();

      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }

    return true;
  });

  const statusRank: Record<CtfEvent['status'], number> = {
    LIVE: 0,
    UPCOMING: 1,
    DRAFT: 2,
    ENDED: 3,
  };

  return [...filtered].sort((a, b) => {
    const rankDiff = statusRank[a.status] - statusRank[b.status];
    if (rankDiff !== 0) {
      return rankDiff;
    }
    return b.startDate.localeCompare(a.startDate);
  });
}

export function filterChallenges(
  challenges: PlatformChallenge[],
  filters: ChallengeFilters
): PlatformChallenge[] {
  const normalizedQuery = filters.query.trim().toLowerCase();

  const filtered = challenges.filter((chal) => {
    if (filters.stream !== 'ALL' && chal.stream !== filters.stream) {
      return false;
    }
    if (filters.difficulty === 'HARD_EXPERT') {
      if (chal.difficulty !== 'hard' && chal.difficulty !== 'expert') {
        return false;
      }
    } else if (filters.difficulty !== 'ALL' && chal.difficulty !== filters.difficulty) {
      return false;
    }
    if (filters.category !== 'ALL' && chal.category !== filters.category) {
      return false;
    }
    if (normalizedQuery.length > 0) {
      const haystack = [
        chal.code,
        chal.title,
        chal.category,
        chal.stream,
        chal.summary,
        ...chal.tags,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }
    return true;
  });

  const difficultyWeight: Record<PlatformChallenge['difficulty'], number> = {
    easy: 1,
    medium: 2,
    hard: 3,
    expert: 4,
  };

  const sortBy = filters.sortBy ?? 'relevance';
  if (sortBy === 'most_solved') {
    return [...filtered].sort((a, b) => b.solvesCount - a.solvesCount || b.eloBand - a.eloBand);
  }
  if (sortBy === 'hardest') {
    return [...filtered].sort(
      (a, b) =>
        difficultyWeight[b.difficulty] - difficultyWeight[a.difficulty] ||
        b.eloBand - a.eloBand
    );
  }
  if (sortBy === 'newest') {
    return [...filtered].reverse();
  }
  return filtered;
}

export function evaluateParTimeAndEagle(
  elapsedSeconds: number,
  parSeconds: number
): ParEvaluationResult {
  const safeElapsed = Math.max(1, Math.round(elapsedSeconds));
  const deltaSeconds = parSeconds - safeElapsed;
  const beatPar = deltaSeconds >= 0;
  const absDelta = Math.abs(deltaSeconds);
  const mins = Math.floor(absDelta / 60);
  const secs = absDelta % 60;
  const formatted = `${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;

  return {
    beatPar,
    deltaSeconds,
    deltaLabel: beatPar ? `-${formatted}` : `+${formatted}`,
    eloMultiplier: beatPar ? 2 : 1,
  };
}

export function filterAndSortLeaderboard(
  entries: LeaderboardEntry[],
  tab: LeaderboardTab,
  audience: LeaderboardAudience = 'ALL',
  streamFilter: 'ALL' | LeaderboardEntry['stream'] = 'ALL'
): LeaderboardEntry[] {
  const subset = entries.filter((entry) => {
    if (audience !== 'ALL' && entry.entityType !== audience) {
      return false;
    }
    if (streamFilter !== 'ALL' && entry.stream !== streamFilter) {
      return false;
    }
    return true;
  });

  return [...subset].sort((a, b) => {
    if (tab === 'eagles') {
      return b.eagles - a.eagles || b.elo - a.elo;
    }
    if (tab === 'top_players') {
      return b.elo - a.elo;
    }
    if (tab === 'rising_stars') {
      return b.delta7d - a.delta7d || b.elo - a.elo;
    }
    return b.streakDays - a.streakDays || b.elo - a.elo;
  });
}

export function sortLeaderboardEntries(
  entries: LeaderboardEntry[],
  tab: LeaderboardTab
): LeaderboardEntry[] {
  return filterAndSortLeaderboard(entries, tab, 'ALL', 'ALL');
}

export function classifyEloBand(elo: number, bands: EloBandStat[]): EloBandStat {
  if (elo < 1000) return bands[0];
  if (elo < 1500) return bands[1];
  if (elo < 2000) return bands[2];
  if (elo < 2400) return bands[3];
  return bands[4];
}

export function filterFaqItems(
  items: FaqItem[],
  category: string,
  query: string
): FaqItem[] {
  const q = query.trim().toLowerCase();
  return items.filter((item) => {
    if (category !== 'ALL' && item.category !== category) {
      return false;
    }
    if (q.length > 0) {
      const hay = `${item.category} ${item.question} ${item.answer}`.toLowerCase();
      if (!hay.includes(q)) {
        return false;
      }
    }
    return true;
  });
}

export function computeCategoryEloMap(
  categories: CategoryStat[],
  solvedChallenges: PlatformChallenge[]
): CategoryStat[] {
  const bonusByCategory: Record<string, number> = {};
  for (const ch of solvedChallenges) {
    bonusByCategory[ch.category] = (bonusByCategory[ch.category] ?? 0) + 24;
  }

  return categories.map((cat) => ({
    ...cat,
    baseElo: cat.baseElo + (bonusByCategory[cat.name] ?? 0),
  }));
}

export function validateAndVerifyFlag(
  rawInput: string,
  expectedFlag: string
): FlagValidationResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      validFormat: false,
      isCorrect: false,
      status: 'empty',
      message: '[ERR] Enter a flag token in ZD{...} format.',
    };
  }

  if (!FLAG_SCHEMA_REGEX.test(trimmed)) {
    return {
      validFormat: false,
      isCorrect: false,
      status: 'invalid_format',
      message: '[ERR] Expected format ZD{token_payload}.',
    };
  }

  if (trimmed === expectedFlag) {
    return {
      validFormat: true,
      isCorrect: true,
      status: 'verified',
      message: '[OK] Signed flag verified against Nuclear Core ledger.',
    };
  }

  return {
    validFormat: true,
    isCorrect: false,
    status: 'incorrect',
    message: '[ERR] Format matches ZD{...}, but payload hash does not match this dossier.',
  };
}

export function verifyInviteCode(rawCode: string, expectedCode?: string): boolean {
  if (!expectedCode) {
    return false;
  }
  return rawCode.trim().toUpperCase() === expectedCode.trim().toUpperCase();
}

export function sanitizeSubdomain(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 32);
}

export function parseCsvPlayerCount(csvText: string): number {
  if (!csvText.trim()) {
    return 0;
  }
  const lines = csvText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines.length === 0) {
    return 0;
  }
  const firstLower = lines[0].toLowerCase();
  const hasHeader =
    firstLower.includes('email') ||
    firstLower.includes('handle') ||
    firstLower.includes('player');
  return hasHeader ? Math.max(0, lines.length - 1) : lines.length;
}

export function validateDraftEventInput(
  input: DraftEventInput
): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!input.title.trim() || input.title.trim().length < 4) {
    errors.title = 'Enter an event title (at least 4 characters).';
  }
  if (!input.hostedBy.trim()) {
    errors.hostedBy = 'Specify the hosting organisation or team.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.organizerEmail.trim())) {
    errors.organizerEmail = 'Enter a valid organiser email address.';
  }
  const cleanSubdomain = sanitizeSubdomain(input.subdomain);
  if (!cleanSubdomain || cleanSubdomain.length < 3) {
    errors.subdomain = 'Subdomain must be at least 3 alphanumeric characters.';
  }
  if (!input.startDate || !input.endDate) {
    errors.dates = 'Select both start and end dates.';
  } else if (input.endDate < input.startDate) {
    errors.dates = 'End date cannot precede start date.';
  }
  if (!Number.isFinite(input.expectedPlayers) || input.expectedPlayers < 5) {
    errors.expectedPlayers = 'Expected player capacity must be at least 5.';
  }

  return errors;
}

export function formatShortDateRange(startDate: string, endDate: string): string {
  const fmt = (iso: string) => {
    const [year, month, day] = iso.split('-').map(Number);
    if (!year || !month || !day) {
      return iso;
    }
    const date = new Date(Date.UTC(year, month - 1, day));
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    });
  };
  return `${fmt(startDate)} → ${fmt(endDate)}`;
}

export function buildDraftCtfEvent(input: DraftEventInput): CtfEvent {
  const cleanTitle = input.title.trim();
  const cleanHost = input.hostedBy.trim();
  const cleanSub = sanitizeSubdomain(input.subdomain);
  const words = cleanHost.split(/\s+/).filter(Boolean);
  const monogram =
    words.length >= 2
      ? `${words[0][0]}${words[1][0]}`.toUpperCase()
      : cleanHost.slice(0, 2).toUpperCase();
  const csvCount = parseCsvPlayerCount(input.csvRosterText ?? '');
  const participantCount = csvCount > 0 ? csvCount : input.expectedPlayers;
  const slugId = `draft-${cleanSub}-${Date.now().toString(36)}`;

  return {
    id: slugId,
    monogram: monogram || 'ZD',
    title: cleanTitle,
    tagline: input.tagline.trim() || 'Custom calibrated CTF draft workspace.',
    hostedBy: cleanHost,
    organizerEmail: input.organizerEmail.trim(),
    subdomain: `${cleanSub}.zeroday.ctf`,
    startDate: input.startDate,
    endDate: input.endDate,
    dateLabel: formatShortDateRange(input.startDate, input.endDate),
    status: 'DRAFT',
    access: input.access,
    stream: input.stream,
    participantCount,
    challengeCount: 10,
    passRate: '—',
    nuclearGate: '1/4 DRAFTING',
    inviteCode: input.access === 'INVITE_ONLY' ? `${cleanSub.toUpperCase()}-2027` : undefined,
    location:
      input.access === 'INVITE_ONLY' ? 'Custom Subdomain · Invite Only' : 'Custom Subdomain · Open',
    isUserDraft: true,
    brief: {
      id: 'ZD-DRAFT',
      title: `ZD-DRAFT: ${cleanTitle} Calibration`,
      stream: input.stream,
      points: 300,
      passRate: '—',
      nuclearGate: '1/4 DRAFTING',
      summary: `Calibrated ${input.stream.toLowerCase()} stream challenge starter pack provisioned for ${cleanHost} (${participantCount} seats).`,
      targetSpec: `nuclear-core-v2 · ${cleanSub}.zeroday.ctf · isolated staging`,
      sampleFlagHint: 'Draft verification key: ZD{draft_calibration_ok}',
      expectedFlag: 'ZD{draft_calibration_ok}',
      traceTitle: 'Step 01 — Organiser Staging Provision',
      traceHash: 'd1f8a204...c910',
      traceMetrics: 'SEATS: ' + participantCount + ' · STAGING',
      traceLogs: [
        { timestamp: '00:00.120', command: `provision subdomain ${cleanSub}.zeroday.ctf` },
        {
          timestamp: '00:00.540',
          command: 'calibrated stream catalog:',
          highlight: `${input.stream}_STREAM`,
        },
        { timestamp: '00:00.910', command: 'organiser draft workspace ready' },
      ],
    },
  };
}

export function computeDashboardStats(
  events: CtfEvent[],
  solvedIds: string[],
  registeredIds: string[]
) {
  const openCount = events.filter((e) => e.access === 'OPEN').length;
  const inviteOnlyCount = events.filter((e) => e.access === 'INVITE_ONLY').length;
  const activeCount = events.filter(
    (e) => e.status === 'LIVE' || e.status === 'UPCOMING'
  ).length;
  const totalEloGain = solvedIds.length * 33;

  return {
    totalEvents: events.length,
    openCount,
    inviteOnlyCount,
    activeCount,
    solvedCount: solvedIds.length,
    registeredCount: registeredIds.length,
    totalEloGain,
  };
}
