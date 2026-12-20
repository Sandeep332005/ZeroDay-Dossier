import { useEffect, useMemo, useState } from 'react';
import { SEED_EVENTS } from './data/events';
import type {
  AppModule,
  CtfEvent,
  CtfStream,
  EventFilters,
  PlatformChallenge,
  ViewMode,
} from './types/events';
import { computeDashboardStats, filterAndSortEvents } from './utils/eventLogic';
import { Header } from './components/Header';
import { OverviewModule } from './components/OverviewModule';
import { EventsModule } from './components/EventsModule';
import { ChallengesModule } from './components/ChallengesModule';
import { PipelineModule } from './components/PipelineModule';
import { LeaderboardModule } from './components/LeaderboardModule';
import { EnterpriseModule } from './components/EnterpriseModule';
import { DossierDrawer } from './components/DossierDrawer';
import { ChallengeDrawer } from './components/ChallengeDrawer';
import { HostEventModal } from './components/HostEventModal';
import { Footer } from './components/Footer';
import { DeepCtfModule } from './components/DeepCtfModule';

const STORAGE_KEYS = {
  registered: 'zd_registered_events_v1',
  solved: 'zd_solved_briefs_v1',
  solvedChallenges: 'zd_solved_challenges_v1',
  eagles: 'zd_eagle_challenges_v1',
  unlocked: 'zd_unlocked_events_v1',
  drafts: 'zd_draft_events_v1',
};

function readStorageArray<T>(key: string, fallback: T[]): T[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return fallback;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeModule, setActiveModule] = useState<AppModule>(() => {
    const params = new URLSearchParams(window.location.search);
    const mod = params.get('module');
    if (
      mod === 'events' ||
      mod === 'challenges' ||
      mod === 'pipeline' ||
      mod === 'leaderboard' ||
      mod === 'enterprise' ||
      mod === 'deepctf'
    ) {
      return mod;
    }
    return 'overview';
  });

  const [challengeInitialStream, setChallengeInitialStream] = useState<'ALL' | CtfStream>('ALL');

  const [draftEvents, setDraftEvents] = useState<CtfEvent[]>(() =>
    readStorageArray<CtfEvent>(STORAGE_KEYS.drafts, [])
  );
  const [registeredIds, setRegisteredIds] = useState<string[]>(() =>
    readStorageArray<string>(STORAGE_KEYS.registered, [])
  );
  const [solvedIds, setSolvedIds] = useState<string[]>(() =>
    readStorageArray<string>(STORAGE_KEYS.solved, [])
  );
  const [solvedChallengeIds, setSolvedChallengeIds] = useState<string[]>(() =>
    readStorageArray<string>(STORAGE_KEYS.solvedChallenges, [])
  );
  const [eagleChallengeIds, setEagleChallengeIds] = useState<string[]>(() =>
    readStorageArray<string>(STORAGE_KEYS.eagles, [])
  );
  const [unlockedIds, setUnlockedIds] = useState<string[]>(() =>
    readStorageArray<string>(STORAGE_KEYS.unlocked, [])
  );

  const [filters, setFilters] = useState<EventFilters>({
    query: '',
    accessFilter: 'ALL',
    statusFilter: 'ALL',
    streamFilter: 'ALL',
  });
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [activeEventId, setActiveEventId] = useState<string | null>(null);
  const [activeChallenge, setActiveChallenge] = useState<PlatformChallenge | null>(null);
  const [hostModalOpen, setHostModalOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.drafts, JSON.stringify(draftEvents));
      window.localStorage.setItem(STORAGE_KEYS.registered, JSON.stringify(registeredIds));
      window.localStorage.setItem(STORAGE_KEYS.solved, JSON.stringify(solvedIds));
      window.localStorage.setItem(
        STORAGE_KEYS.solvedChallenges,
        JSON.stringify(solvedChallengeIds)
      );
      window.localStorage.setItem(STORAGE_KEYS.eagles, JSON.stringify(eagleChallengeIds));
      window.localStorage.setItem(STORAGE_KEYS.unlocked, JSON.stringify(unlockedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    draftEvents,
    registeredIds,
    solvedIds,
    solvedChallengeIds,
    eagleChallengeIds,
    unlockedIds,
  ]);

  const allEvents = useMemo(
    () => [...draftEvents, ...SEED_EVENTS],
    [draftEvents]
  );

  const filteredEvents = useMemo(
    () => filterAndSortEvents(allEvents, filters),
    [allEvents, filters]
  );

  const stats = useMemo(
    () => computeDashboardStats(allEvents, solvedIds, registeredIds),
    [allEvents, solvedIds, registeredIds]
  );

  const activeEvent = useMemo(
    () => allEvents.find((e) => e.id === activeEventId) ?? null,
    [allEvents, activeEventId]
  );

  const totalSolvedCount = solvedIds.length + solvedChallengeIds.length;
  const playerElo =
    1450 + solvedIds.length * 33 + solvedChallengeIds.length * 28 + eagleChallengeIds.length * 28;

  const handleSelectModule = (mod: AppModule, streamFilter?: CtfStream) => {
    if (mod === 'challenges') {
      setChallengeInitialStream(streamFilter ?? 'ALL');
    }
    setActiveModule(mod);
  };

  const handleToggleRegister = (eventId: string) => {
    setRegisteredIds((prev) =>
      prev.includes(eventId) ? prev.filter((id) => id !== eventId) : [...prev, eventId]
    );
  };

  const handleSolveBrief = (briefId: string) => {
    setSolvedIds((prev) => (prev.includes(briefId) ? prev : [...prev, briefId]));
  };

  const handleSolveChallenge = (challengeId: string, earnedEagle: boolean) => {
    setSolvedChallengeIds((prev) =>
      prev.includes(challengeId) ? prev : [...prev, challengeId]
    );
    if (earnedEagle) {
      setEagleChallengeIds((prev) =>
        prev.includes(challengeId) ? prev : [...prev, challengeId]
      );
    }
  };

  const handleUnlockEvent = (eventId: string) => {
    setUnlockedIds((prev) => (prev.includes(eventId) ? prev : [...prev, eventId]));
  };

  const handleCreateDraft = (draft: CtfEvent) => {
    setDraftEvents((prev) => [draft, ...prev]);
    setFilters({
      query: '',
      accessFilter: 'ALL',
      statusFilter: 'ALL',
      streamFilter: 'ALL',
    });
    setActiveModule('events');
    setActiveEventId(draft.id);
  };

  return (
    <div id="top" className="min-h-screen bg-paper text-ink flex flex-col">
      <Header
        activeModule={activeModule}
        onSelectModule={(mod) => handleSelectModule(mod)}
        onOpenHostModal={() => setHostModalOpen(true)}
      />

      <main className="flex-1 mx-auto w-full max-w-7xl px-6 py-10">
        {activeModule === 'overview' && (
          <OverviewModule
            events={allEvents}
            solvedCount={totalSolvedCount}
            eagleCount={eagleChallengeIds.length}
            onSelectModule={handleSelectModule}
            onInspectChallenge={(ch) => setActiveChallenge(ch)}
            onInspectEvent={(ev) => setActiveEventId(ev.id)}
            onOpenHostModal={() => setHostModalOpen(true)}
          />
        )}

        {activeModule === 'events' && (
          <EventsModule
            allEvents={allEvents}
            filteredEvents={filteredEvents}
            filters={filters}
            viewMode={viewMode}
            stats={stats}
            registeredIds={registeredIds}
            solvedIds={solvedIds}
            unlockedIds={unlockedIds}
            onChangeFilters={setFilters}
            onChangeViewMode={setViewMode}
            onInspectEvent={(ev) => setActiveEventId(ev.id)}
            onToggleRegister={handleToggleRegister}
            onOpenHostModal={() => setHostModalOpen(true)}
            onSelectPipeline={() => handleSelectModule('pipeline')}
          />
        )}

        {activeModule === 'challenges' && (
          <ChallengesModule
            key={challengeInitialStream}
            solvedChallengeIds={solvedChallengeIds}
            eagleChallengeIds={eagleChallengeIds}
            initialStreamFilter={challengeInitialStream}
            onInspectChallenge={(ch) => setActiveChallenge(ch)}
          />
        )}

        {activeModule === 'pipeline' && (
          <PipelineModule onSelectChallenges={() => handleSelectModule('challenges')} />
        )}

        {activeModule === 'leaderboard' && (
          <LeaderboardModule
            solvedCount={totalSolvedCount}
            eagleCount={eagleChallengeIds.length}
            playerElo={playerElo}
          />
        )}

        {activeModule === 'deepctf' && <DeepCtfModule />}

        {activeModule === 'enterprise' && (
          <EnterpriseModule
            onOpenHostModal={() => setHostModalOpen(true)}
            onSelectChallenges={() => handleSelectModule('challenges')}
          />
        )}
      </main>

      <Footer
        onSelectModule={handleSelectModule}
        onOpenHostModal={() => setHostModalOpen(true)}
      />

      <DossierDrawer
        event={activeEvent}
        isRegistered={activeEvent ? registeredIds.includes(activeEvent.id) : false}
        isSolved={activeEvent ? solvedIds.includes(activeEvent.brief.id) : false}
        isUnlocked={activeEvent ? unlockedIds.includes(activeEvent.id) : false}
        onClose={() => setActiveEventId(null)}
        onToggleRegister={handleToggleRegister}
        onSolveBrief={handleSolveBrief}
        onUnlockEvent={handleUnlockEvent}
      />

      <ChallengeDrawer
        challenge={activeChallenge}
        isSolved={
          activeChallenge ? solvedChallengeIds.includes(activeChallenge.id) : false
        }
        hasEagle={
          activeChallenge ? eagleChallengeIds.includes(activeChallenge.id) : false
        }
        onClose={() => setActiveChallenge(null)}
        onSolveChallenge={handleSolveChallenge}
      />

      <HostEventModal
        isOpen={hostModalOpen}
        onClose={() => setHostModalOpen(false)}
        onCreateDraft={handleCreateDraft}
      />
    </div>
  );
}
