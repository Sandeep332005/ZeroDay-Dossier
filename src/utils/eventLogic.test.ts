import test from 'node:test';
import assert from 'node:assert/strict';
import { SEED_EVENTS } from '../data/events';
import {
  CATEGORY_STATS,
  ELO_BANDS,
  FAQ_ITEMS,
  LEADERBOARD_ENTRIES,
  PLATFORM_CHALLENGES,
} from '../data/platformData';
import {
  buildDraftCtfEvent,
  classifyEloBand,
  computeCategoryEloMap,
  computeDashboardStats,
  evaluateParTimeAndEagle,
  filterAndSortEvents,
  filterAndSortLeaderboard,
  filterChallenges,
  filterFaqItems,
  parseCsvPlayerCount,
  sanitizeSubdomain,
  sortLeaderboardEntries,
  validateAndVerifyFlag,
  validateDraftEventInput,
  verifyInviteCode,
} from './eventLogic';

test('filterAndSortEvents sorts LIVE before UPCOMING before ENDED', () => {
  const results = filterAndSortEvents(SEED_EVENTS, {
    query: '',
    accessFilter: 'ALL',
    statusFilter: 'ALL',
    streamFilter: 'ALL',
  });
  assert.equal(results[0].status, 'LIVE');
  assert.equal(results[1].status, 'UPCOMING');
  assert.equal(results[results.length - 1].status, 'ENDED');
});

test('filterAndSortEvents filters by search query, access, and stream', () => {
  const sincon = filterAndSortEvents(SEED_EVENTS, {
    query: 'SINCON',
    accessFilter: 'INVITE_ONLY',
    statusFilter: 'ENDED',
    streamFilter: 'ALL',
  });
  assert.equal(sincon.length, 2);
  assert.ok(sincon.every((e) => e.hostedBy === 'SINCON 2026'));

  const redOpen = filterAndSortEvents(SEED_EVENTS, {
    query: '',
    accessFilter: 'OPEN',
    statusFilter: 'ACTIVE',
    streamFilter: 'RED',
  });
  assert.equal(redOpen.length, 1);
  assert.equal(redOpen[0].id, 'zd-season-4-open');
});

test('filterChallenges filters by stream, difficulty, HARD_EXPERT, category, and sortBy', () => {
  const otOnly = filterChallenges(PLATFORM_CHALLENGES, {
    query: '',
    stream: 'OT',
    difficulty: 'ALL',
    category: 'ALL',
  });
  assert.equal(otOnly.length, 1);
  assert.equal(otOnly[0].category, 'OT / ICS');

  const hardExpert = filterChallenges(PLATFORM_CHALLENGES, {
    query: '',
    stream: 'ALL',
    difficulty: 'HARD_EXPERT',
    category: 'ALL',
    sortBy: 'hardest',
  });
  assert.ok(hardExpert.length >= 2);
  assert.equal(hardExpert[0].difficulty, 'expert');

  const mostSolved = filterChallenges(PLATFORM_CHALLENGES, {
    query: '',
    stream: 'ALL',
    difficulty: 'ALL',
    category: 'ALL',
    sortBy: 'most_solved',
  });
  assert.ok(mostSolved[0].solvesCount >= mostSolved[1].solvesCount);
});

test('evaluateParTimeAndEagle awards 2x ELO when beating par time', () => {
  const eagle = evaluateParTimeAndEagle(1200, 1680);
  assert.equal(eagle.beatPar, true);
  assert.equal(eagle.deltaLabel, '-08m 00s');
  assert.equal(eagle.eloMultiplier, 2);

  const overPar = evaluateParTimeAndEagle(1805, 1680);
  assert.equal(overPar.beatPar, false);
  assert.equal(overPar.deltaLabel, '+02m 05s');
  assert.equal(overPar.eloMultiplier, 1);
});

test('filterAndSortLeaderboard filters Human vs AI and stream and sorts correctly', () => {
  const aiTop = filterAndSortLeaderboard(LEADERBOARD_ENTRIES, 'top_players', 'AI', 'ALL');
  assert.ok(aiTop.length > 0);
  assert.ok(aiTop.every((e) => e.entityType === 'AI'));
  assert.equal(aiTop[0].handle, 'hunt3rx99-AI');

  const humanBlue = filterAndSortLeaderboard(LEADERBOARD_ENTRIES, 'top_players', 'HUMAN', 'BLUE');
  assert.ok(humanBlue.length >= 2);
  assert.ok(humanBlue.every((e) => e.entityType === 'HUMAN' && e.stream === 'BLUE'));

  const byStreak = sortLeaderboardEntries(LEADERBOARD_ENTRIES, 'top_streaks');
  assert.equal(byStreak[0].handle, 'hunt3rx99-AI');
});

test('classifyEloBand maps player ratings into canonical Starter..Master bands', () => {
  assert.equal(classifyEloBand(950, ELO_BANDS).label, 'Starter');
  assert.equal(classifyEloBand(1450, ELO_BANDS).label, 'Practitioner');
  assert.equal(classifyEloBand(1650, ELO_BANDS).label, 'Player');
  assert.equal(classifyEloBand(2100, ELO_BANDS).label, 'Expert');
  assert.equal(classifyEloBand(2450, ELO_BANDS).label, 'Master');
});

test('filterFaqItems filters by category and search keyword', () => {
  const splitInfra = filterFaqItems(FAQ_ITEMS, 'Government & Education', 'split-infra');
  assert.equal(splitInfra.length, 1);
  assert.equal(splitInfra[0].id, 'faq-gov-split');

  const allSecurity = filterFaqItems(FAQ_ITEMS, 'Security', '');
  assert.equal(allSecurity.length, 1);
});

test('computeCategoryEloMap has all 16 axes and increments ELO for solved categories', () => {
  assert.equal(CATEGORY_STATS.length, 16);
  const cryptoChallenge = PLATFORM_CHALLENGES.find((c) => c.category === 'Crypto');
  assert.ok(cryptoChallenge);
  const updated = computeCategoryEloMap(CATEGORY_STATS, [
    PLATFORM_CHALLENGES[0],
    cryptoChallenge,
  ]);
  const apiRow = updated.find((c) => c.name === 'API Security');
  const baseApi = CATEGORY_STATS.find((c) => c.name === 'API Security');
  assert.equal(apiRow!.baseElo, baseApi!.baseElo + 24);

  const cryptoRow = updated.find((c) => c.name === 'Crypto');
  const baseCrypto = CATEGORY_STATS.find((c) => c.name === 'Crypto');
  assert.equal(cryptoRow!.baseElo, baseCrypto!.baseElo + 24);
});

test('validateAndVerifyFlag rejects empty, bad format, and mismatched payloads', () => {
  const empty = validateAndVerifyFlag('   ', 'ZD{kernel_ring0_4f9a}');
  assert.equal(empty.status, 'empty');
  assert.equal(empty.isCorrect, false);

  const badFmt = validateAndVerifyFlag('flag{wrong}', 'ZD{kernel_ring0_4f9a}');
  assert.equal(badFmt.status, 'invalid_format');
  assert.equal(badFmt.validFormat, false);

  const mismatch = validateAndVerifyFlag('ZD{wrong_payload}', 'ZD{kernel_ring0_4f9a}');
  assert.equal(mismatch.status, 'incorrect');
  assert.equal(mismatch.validFormat, true);
  assert.equal(mismatch.isCorrect, false);

  const ok = validateAndVerifyFlag('  ZD{kernel_ring0_4f9a}  ', 'ZD{kernel_ring0_4f9a}');
  assert.equal(ok.status, 'verified');
  assert.equal(ok.isCorrect, true);
});

test('verifyInviteCode is case-insensitive and trims whitespace', () => {
  assert.equal(verifyInviteCode(' sincon-2026 ', 'SINCON-2026'), true);
  assert.equal(verifyInviteCode('wrong-code', 'SINCON-2026'), false);
});

test('parseCsvPlayerCount counts player rows ignoring header row', () => {
  const csv = 'handle,email\nalice,alice@sec.org\nbob,bob@sec.org\n';
  assert.equal(parseCsvPlayerCount(csv), 2);
  assert.equal(parseCsvPlayerCount(''), 0);
});

test('validateDraftEventInput catches invalid inputs and buildDraftCtfEvent creates draft', () => {
  const errors = validateDraftEventInput({
    title: 'ab',
    hostedBy: '',
    organizerEmail: 'bad-email',
    subdomain: 'x',
    tagline: '',
    startDate: '2027-03-10',
    endDate: '2027-03-08',
    access: 'OPEN',
    stream: 'BLUE',
    expectedPlayers: 2,
  });
  assert.ok(errors.title);
  assert.ok(errors.hostedBy);
  assert.ok(errors.organizerEmail);
  assert.ok(errors.subdomain);
  assert.ok(errors.dates);
  assert.ok(errors.expectedPlayers);

  assert.equal(sanitizeSubdomain('NullCon Goa 2027!'), 'nullcon-goa-2027');

  const draft = buildDraftCtfEvent({
    title: 'NullCon Goa Qualifier',
    hostedBy: 'NullCon Security',
    organizerEmail: 'team@nullcon.net',
    subdomain: 'nullcon-goa',
    tagline: 'Qualifier round for Goa 2027.',
    startDate: '2027-03-01',
    endDate: '2027-03-03',
    access: 'INVITE_ONLY',
    stream: 'OT',
    expectedPlayers: 150,
    csvRosterText: 'email\np1@example.com\np2@example.com\np3@example.com',
  });
  assert.equal(draft.status, 'DRAFT');
  assert.equal(draft.stream, 'OT');
  assert.equal(draft.monogram, 'NS');
  assert.equal(draft.subdomain, 'nullcon-goa.zeroday.ctf');
  assert.equal(draft.participantCount, 3);
  assert.equal(draft.inviteCode, 'NULLCON-GOA-2027');
});

test('computeDashboardStats summarizes totals and ELO gain', () => {
  const stats = computeDashboardStats(SEED_EVENTS, ['ZD-412'], ['zd-season-4-open']);
  assert.equal(stats.totalEvents, SEED_EVENTS.length);
  assert.equal(stats.solvedCount, 1);
  assert.equal(stats.registeredCount, 1);
  assert.equal(stats.totalEloGain, 33);
});
