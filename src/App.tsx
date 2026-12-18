import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Coins,
  Compass,
  Flame,
  Hammer,
  Home,
  Map as MapIcon,
  MapPin,
  Menu,
  Package,
  Pause,
  ScrollText,
  Shield,
  Sparkles,
  Swords,
  User,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { CharacterCreation } from './components/CharacterCreation';
import { Combat2DModal } from './components/Combat2DModal';
import { LocationPage2D } from './components/LocationPage2D';
import { NarrativeModal } from './components/NarrativeModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SectMap2D } from './components/SectMap2D';
import { TitleScreen } from './components/TitleScreen';
import { PortraitArtwork2D } from './components/illustrations/SceneArtwork2D';
import {
  ArtisanatScreen,
  InventaireScreen,
  JournalScreen,
  MarcheScreen,
} from './components/screens/CraftAndMarketScreens';
import {
  AccueilScreen,
  CultivationScreen,
  PersonnageScreen,
  TechniquesScreen,
} from './components/screens/CultivationScreens';
import {
  AreneScreen,
  ExplorationScreen,
  MissionsScreen,
  RelationsScreen,
  SecteScreen,
} from './components/screens/WorldScreens';
import {
  MAX_OFFLINE_SIMULATED_HOURS,
  REAL_SECONDS_PER_GAME_HOUR,
} from './data/config';
import { REALMS } from './data/realms';
import { getSectLocationById, SectLocationDef } from './data/sectLocations';
import { audioEngine } from './systems/audio';
import {
  CombatActionType,
  createEnemyFromNPC,
  resolveCombatTurn,
  startCombatSession,
} from './systems/combat';
import { formatWalletCompact, spendStones } from './systems/economy';
import {
  loadGameFromIndexedDB,
  parseImportedSaveJson,
  saveGameToIndexedDB,
  SaveSlotRecord,
} from './systems/saveDb';
import {
  advanceGameTime,
  commitCrimeAgainstNpc,
  completeMission,
  createNewGameState,
  enterSectLocation,
  resolveNarrativeChoice,
} from './systems/worldSim';
import {
  CombatCue,
  CultivationPathId,
  GameScreenTab,
  GameState,
  GenderType,
  NarrativeChoice,
  NPC,
  ShellPhase,
  SpiritualRoot,
  TalentInfo,
} from './types/game';

const NAV_ITEMS: {
  id: GameScreenTab;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'carte', label: 'Carte de la Secte', shortLabel: 'Carte', icon: MapIcon },
  { id: 'lieu', label: 'Lieu Actuel', shortLabel: 'Lieu', icon: MapPin },
  { id: 'accueil', label: 'Accueil', shortLabel: 'Accueil', icon: Home },
  { id: 'personnage', label: 'Personnage', shortLabel: 'Perso', icon: User },
  { id: 'cultivation', label: 'Cultivation', shortLabel: 'Cultiver', icon: Sparkles },
  { id: 'inventaire', label: 'Inventaire', shortLabel: 'Sac', icon: Package },
  { id: 'techniques', label: 'Techniques', shortLabel: 'Arts', icon: BookOpen },
  { id: 'missions', label: 'Missions', shortLabel: 'Missions', icon: ScrollText },
  { id: 'relations', label: 'Relations', shortLabel: 'Relations', icon: Users },
  { id: 'secte', label: 'Secte', shortLabel: 'Secte', icon: Shield },
  { id: 'marche', label: 'Marché', shortLabel: 'Marché', icon: Coins },
  { id: 'alchimie', label: 'Alchimie', shortLabel: 'Alchimie', icon: Flame },
  { id: 'forge', label: 'Forge', shortLabel: 'Forge', icon: Hammer },
  { id: 'talismans', label: 'Talismans', shortLabel: 'Talismans', icon: ScrollText },
  { id: 'exploration', label: 'Exploration', shortLabel: 'Monde', icon: Compass },
  { id: 'arene', label: 'Arène', shortLabel: 'Arène', icon: Swords },
  { id: 'journal', label: 'Journal', shortLabel: 'Journal', icon: BookOpen },
];

export default function App() {
  const [shellPhase, setShellPhase] = useState<ShellPhase>('TITLE');
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [autosaveRecord, setAutosaveRecord] = useState<SaveSlotRecord | null>(null);

  const [activeTab, setActiveTab] = useState<GameScreenTab>('carte');
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [pauseOpen, setPauseOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [selectedNpcId, setSelectedNpcId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [combatCues, setCombatCues] = useState<{ player: CombatCue; enemy: CombatCue }>({
    player: 'idle',
    enemy: 'idle',
  });

  const gameStateRef = useRef<GameState | null>(null);
  gameStateRef.current = gameState;
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg?: string) => {
    if (!msg) return;
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 3400);
  }, []);

  const updateGameState = useCallback(
    (next: GameState, notice?: string) => {
      setGameState(next);
      if (next.phase === 'DEAD' || !next.player.alive) {
        setShellPhase('DEAD');
      }
      if (notice) showToast(notice);
    },
    [showToast]
  );

  useEffect(() => {
    loadGameFromIndexedDB('autosave').then((rec) => {
      if (rec && rec.state.player.alive) {
        setAutosaveRecord(rec);
      }
    });
  }, []);

  useEffect(() => {
    if (shellPhase !== 'PLAYING') return;

    let saveCounter = 0;
    const timer = window.setInterval(() => {
      saveCounter += 5;
      setGameState((prev) => {
        if (!prev || !prev.player.alive || prev.combat || prev.pendingEvent) return prev;
        const nextAccum = prev.calendar.minuteRemainder + 5;
        if (nextAccum >= REAL_SECONDS_PER_GAME_HOUR) {
          const hours = Math.floor(nextAccum / REAL_SECONDS_PER_GAME_HOUR);
          const rem = nextAccum % REAL_SECONDS_PER_GAME_HOUR;
          const advanced = advanceGameTime(prev, hours, {
            meditateDuringTime: prev.player.meditating,
          });
          return {
            ...advanced,
            calendar: { ...advanced.calendar, minuteRemainder: rem },
          };
        }
        return {
          ...prev,
          calendar: { ...prev.calendar, minuteRemainder: nextAccum },
        };
      });

      if (saveCounter >= 20 && gameStateRef.current?.player.alive) {
        saveCounter = 0;
        saveGameToIndexedDB(gameStateRef.current, 'autosave', 'Sauvegarde Automatique');
      }
    }, 5000);

    return () => window.clearInterval(timer);
  }, [shellPhase]);

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    audioEngine.setMuted(next);
  };

  const handleStartNewConfirm = (params: {
    name: string;
    gender: GenderType;
    pathId: CultivationPathId;
    root: SpiritualRoot;
    talent: TalentInfo;
  }) => {
    const initial = createNewGameState(params);
    setGameState(initial);
    setActiveTab('lieu');
    setShellPhase('PLAYING');
    saveGameToIndexedDB(initial, 'autosave', 'Sauvegarde Automatique');
    audioEngine.playBreakthroughGong();
    showToast(`Bienvenue à la secte, ${initial.player.name} !`);
  };

  const handleResumeAutosave = async () => {
    const rec = autosaveRecord || (await loadGameFromIndexedDB('autosave'));
    if (!rec) return;
    const elapsedSec = Math.max(0, (Date.now() - rec.state.lastRealTimestamp) / 1000);
    const offlineHours = Math.min(
      MAX_OFFLINE_SIMULATED_HOURS,
      Math.floor(elapsedSec / REAL_SECONDS_PER_GAME_HOUR)
    );
    const resumed =
      offlineHours >= 1
        ? advanceGameTime(rec.state, offlineHours, {
            meditateDuringTime: rec.state.player.meditating,
          })
        : rec.state;
    setGameState(resumed);
    setActiveTab('carte');
    setShellPhase('PLAYING');
    showToast(
      offlineHours >= 1
        ? `Bon retour ! ${offlineHours}h de méditation hors-ligne simulées.`
        : 'Partie restaurée depuis IndexedDB.'
    );
  };

  const handleImportJson = (rawText: string): string | null => {
    const parsed = parseImportedSaveJson(rawText);
    if (!parsed.valid || !parsed.state) return parsed.error || 'Fichier invalide.';
    setGameState(parsed.state);
    setActiveTab('carte');
    setShellPhase('PLAYING');
    saveGameToIndexedDB(parsed.state, 'autosave', 'Sauvegarde Importée');
    showToast('Sauvegarde JSON restaurée avec succès.');
    return null;
  };

  const handleSelectSectLocation = (loc: SectLocationDef) => {
    if (!gameState) return;
    const next = enterSectLocation(gameState, loc.id, loc.linkedRegionId);
    audioEngine.playQiChime();
    updateGameState(next, `Arrivée : ${loc.name}`);
    setActiveTab('lieu');
    setMobileSheetOpen(false);
  };

  const handleCombatAction = (action: CombatActionType) => {
    if (!gameState) return;
    const res = resolveCombatTurn(gameState, action);
    if (res.playerPose === 'attack' || res.playerPose === 'technique') {
      audioEngine.playSwordSlash();
    }
    setCombatCues({ player: res.playerPose, enemy: res.enemyPose });
    updateGameState(res.state);
  };

  const handleCloseFinishedCombat = () => {
    if (!gameState || !gameState.combat) return;
    const finishedCombat = gameState.combat;
    let nextState: GameState = { ...gameState, combat: null };
    let msg: string | undefined;

    if (finishedCombat.victory && finishedCombat.missionId) {
      const mRes = completeMission(nextState, finishedCombat.missionId);
      nextState = mRes.state;
      msg = mRes.message;
    }
    setCombatCues({ player: 'idle', enemy: 'idle' });
    updateGameState(nextState, msg);
  };

  const handleNpcAction = (
    npcId: string,
    action: 'discuter' | 'cadeau' | 'duel' | 'vol' | 'agression'
  ) => {
    if (!gameState) return;
    const npc = gameState.npcs.find((n) => n.id === npcId);
    if (!npc) return;

    if (action === 'discuter') {
      const nextNpcs = gameState.npcs.map((n) =>
        n.id === npcId
          ? {
              ...n,
              relations: {
                ...n.relations,
                amitie: Math.min(100, n.relations.amitie + 6),
                respect: Math.min(100, n.relations.respect + 3),
              },
            }
          : n
      );
      updateGameState({ ...gameState, npcs: nextNpcs }, `Entretien courtois avec ${npc.name}.`);
    } else if (action === 'cadeau') {
      const nextWallet = spendStones(gameState.wallet, 20);
      if (!nextWallet) {
        showToast('Pierres spirituelles insuffisantes (20 requises).');
        return;
      }
      const nextNpcs = gameState.npcs.map((n) =>
        n.id === npcId
          ? {
              ...n,
              relations: {
                ...n.relations,
                amitie: Math.min(100, n.relations.amitie + 14),
                confiance: Math.min(100, n.relations.confiance + 12),
                loyaute: Math.min(100, n.relations.loyaute + 8),
              },
            }
          : n
      );
      updateGameState(
        { ...gameState, wallet: nextWallet, npcs: nextNpcs },
        `Cadeau offert à ${npc.name} (+14 Amitié).`
      );
    } else if (action === 'duel') {
      setSelectedNpcId(null);
      const enemy = createEnemyFromNPC(npc);
      const cbt = startCombatSession(gameState, { enemy, context: 'arene' });
      updateGameState(cbt.state, cbt.message);
    } else if (action === 'vol' || action === 'agression') {
      setSelectedNpcId(null);
      const res = commitCrimeAgainstNpc(gameState, npcId, action);
      updateGameState(res.state, res.message);
    }
  };

  const navigateToTab = (tab: GameScreenTab) => {
    setActiveTab(tab);
    setMobileSheetOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectedNpc: NPC | null =
    selectedNpcId && gameState
      ? gameState.npcs.find((n) => n.id === selectedNpcId) || null
      : null;

  if (shellPhase === 'TITLE') {
    return (
      <TitleScreen
        autosave={autosaveRecord}
        muted={muted}
        onToggleMute={handleToggleMute}
        onStartNew={() => setShellPhase('CREATION')}
        onResumeAutosave={handleResumeAutosave}
        onImportJson={handleImportJson}
      />
    );
  }

  if (shellPhase === 'CREATION') {
    return (
      <CharacterCreation
        onBack={() => setShellPhase('TITLE')}
        onConfirm={handleStartNewConfirm}
      />
    );
  }

  if (!gameState) return null;

  const realm = REALMS[gameState.player.realmIndex];
  const currentLoc = getSectLocationById(gameState.currentSectLocationId);
  const hpPct = Math.max(
    0,
    Math.min(100, Math.round((gameState.player.stats.hp / gameState.player.stats.maxHp) * 100))
  );
  const qiPct = Math.max(
    0,
    Math.min(100, Math.round((gameState.player.stats.qi / gameState.player.stats.maxQi) * 100))
  );

  const mobileTabs: {
    id: GameScreenTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'carte', label: 'Carte', icon: MapIcon },
    { id: 'lieu', label: 'Lieu', icon: MapPin },
    { id: 'cultivation', label: 'Cultiver', icon: Sparkles },
    { id: 'personnage', label: 'Perso', icon: User },
  ];

  return (
    <div className="flex min-h-dvh w-full flex-col bg-[#0A0D0E] text-[#F2EFE9]">
      {/* BARRE SUPÉRIEURE COMPACTE MOBILE-FIRST */}
      <header className="sticky top-0 z-30 flex h-[54px] items-center justify-between gap-2 border-b border-[#D4AF37]/25 bg-[#0A0D0E]/94 px-3 pt-safe backdrop-blur-md sm:h-16 sm:px-5">
        <button
          type="button"
          onClick={() => navigateToTab('personnage')}
          className="flex min-w-0 items-center gap-2.5 text-left"
        >
          <PortraitArtwork2D
            gender={gameState.player.gender || 'homme'}
            name={gameState.player.name}
            accentColor={realm.color}
            className="h-9 w-9 shrink-0 rounded-xl border sm:h-11 sm:w-11"
          />
          <div className="min-w-0">
            <div className="flex items-baseline gap-1.5">
              <span className="font-display truncate text-xs font-bold text-[#F2EFE9] sm:text-base">
                {gameState.player.name}
              </span>
              <span className="shrink-0 text-[10px] font-semibold sm:text-xs" style={{ color: realm.color }}>
                {realm.shortName} · N{gameState.player.realmLevel}
              </span>
            </div>
            <div className="font-mono-tabular flex items-center gap-2.5 text-[10px] sm:text-[11px]">
              <span className="text-[#FCA5A5]">
                PV {hpPct}%
              </span>
              <span className="text-[#2DD4BF]">
                Qi {qiPct}%
              </span>
              <span className="hidden text-[#D4AF37] xs:inline sm:hidden">
                {gameState.wallet.inferieure}p
              </span>
            </div>
          </div>
        </button>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          <div className="hidden text-right text-xs md:block">
            <div className="font-semibold text-[#D4AF37]">
              {formatWalletCompact(gameState.wallet)}
            </div>
            <div className="font-mono-tabular text-[11px] text-[#9CA6A8]">
              An {gameState.calendar.year} · M{gameState.calendar.month} J{gameState.calendar.day} ·{' '}
              {String(gameState.calendar.hour).padStart(2, '0')}h
            </div>
          </div>

          <PWAInstallButton compact className="hidden sm:flex rounded-xl" />

          <button
            type="button"
            onClick={handleToggleMute}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#F2EFE9]/15 bg-[#12181A] text-[#F2EFE9] hover:border-[#D4AF37]/50"
            aria-label={muted ? 'Activer le son' : 'Couper le son'}
          >
            {muted ? (
              <VolumeX className="h-4 w-4 text-[#9CA6A8]" />
            ) : (
              <Volume2 className="h-4 w-4 text-[#2DD4BF]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setPauseOpen(true)}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#F2EFE9]/15 bg-[#12181A] px-2.5 text-xs font-semibold text-[#D4AF37] hover:border-[#D4AF37]/50 sm:px-3"
            aria-label="Sauvegardes et pause"
          >
            <Pause className="h-4 w-4" />
            <span className="hidden sm:inline">Sauvegardes</span>
          </button>
        </div>
      </header>

      {/* NOTIFICATION FLOTTANTE (au-dessus de la barre du bas sur mobile) */}
      {toastMessage && (
        <div className="fixed bottom-[76px] left-3 right-3 z-40 rounded-xl border border-[#D4AF37]/55 bg-[#0A0D0E]/96 px-4 py-2.5 text-center text-xs font-medium text-[#F2EFE9] shadow-lg sm:left-auto sm:right-5 sm:text-left lg:bottom-5">
          {toastMessage}
        </div>
      )}

      {/* CORPS PRINCIPAL : SIDEBAR DESKTOP + CONTENU MOBILE-FIRST */}
      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-0 lg:gap-5 lg:p-5">
        {/* Sidebar permanente Desktop */}
        <aside className="hidden lg:block lg:w-60 lg:shrink-0">
          <nav className="sticky top-20 space-y-1 rounded-2xl border border-[#F2EFE9]/10 bg-[#12181A] p-2.5">
            <div className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-[#D4AF37]">
              Navigation 2D
            </div>
            {NAV_ITEMS.slice(0, 2).map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateToTab(item.id)}
                  className={`flex min-h-[44px] w-full items-center gap-2.5 rounded-xl border px-3 text-left text-xs font-semibold transition ${
                    active
                      ? 'border-[#2DD4BF] bg-[#10292D] text-[#2DD4BF]'
                      : 'border-transparent text-[#F2EFE9] hover:border-[#F2EFE9]/15 hover:bg-[#171F22]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">
                    {item.id === 'lieu' ? currentLoc.name : item.label}
                  </span>
                </button>
              );
            })}

            <div className="mt-3 border-t border-[#F2EFE9]/10 px-2.5 pt-2.5 pb-1 text-[10px] font-bold uppercase tracking-[0.22em] text-[#9CA6A8]">
              Codex & Systèmes RPG
            </div>
            {NAV_ITEMS.slice(2).map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateToTab(item.id)}
                  className={`flex min-h-[42px] w-full items-center gap-2.5 rounded-xl border px-3 text-left text-xs font-medium transition ${
                    active
                      ? 'border-[#D4AF37] bg-[#1E1B12] text-[#D4AF37]'
                      : 'border-transparent text-[#9CA6A8] hover:border-[#F2EFE9]/12 hover:bg-[#171F22] hover:text-[#F2EFE9]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Zone principale avec transition fluide entre pages */}
        <main className="min-w-0 flex-1 px-3 pt-3 pb-24 lg:p-0">
          <OfflineIndicator className="mb-3 rounded-xl" />

          <div key={activeTab} className="animate-page-enter">
            {activeTab === 'carte' && (
              <SectMap2D state={gameState} onSelectLocation={handleSelectSectLocation} />
            )}

            {activeTab === 'lieu' && (
              <LocationPage2D
                state={gameState}
                locationId={currentLoc.id}
                onReturnToMap={() => navigateToTab('carte')}
                onNavigateTab={navigateToTab}
                onUpdateState={updateGameState}
                onSelectNpc={(npc) => setSelectedNpcId(npc.id)}
              />
            )}

            {activeTab === 'accueil' && (
              <AccueilScreen
                state={gameState}
                onUpdateState={updateGameState}
                onNavigateTab={navigateToTab}
              />
            )}

            {activeTab === 'personnage' && (
              <PersonnageScreen
                state={gameState}
                onUpdateState={updateGameState}
                onNavigateTab={navigateToTab}
              />
            )}

            {activeTab === 'cultivation' && (
              <CultivationScreen state={gameState} onUpdateState={updateGameState} />
            )}

            {activeTab === 'inventaire' && (
              <InventaireScreen state={gameState} onUpdateState={updateGameState} />
            )}

            {activeTab === 'techniques' && (
              <TechniquesScreen state={gameState} onUpdateState={updateGameState} />
            )}

            {activeTab === 'missions' && (
              <MissionsScreen
                state={gameState}
                onUpdateState={updateGameState}
                onCloseCodex={() => {}}
              />
            )}

            {activeTab === 'relations' && (
              <RelationsScreen
                state={gameState}
                onUpdateState={updateGameState}
                onCloseCodex={() => {}}
              />
            )}

            {activeTab === 'secte' && (
              <SecteScreen
                state={gameState}
                onUpdateState={updateGameState}
                onCloseCodex={() => {}}
              />
            )}

            {activeTab === 'marche' && (
              <MarcheScreen state={gameState} onUpdateState={updateGameState} />
            )}

            {activeTab === 'alchimie' && (
              <ArtisanatScreen
                state={gameState}
                discipline="alchimie"
                onUpdateState={updateGameState}
              />
            )}

            {activeTab === 'forge' && (
              <ArtisanatScreen
                state={gameState}
                discipline="forge"
                onUpdateState={updateGameState}
              />
            )}

            {activeTab === 'talismans' && (
              <ArtisanatScreen
                state={gameState}
                discipline="talismans"
                onUpdateState={updateGameState}
              />
            )}

            {activeTab === 'exploration' && (
              <ExplorationScreen
                state={gameState}
                onUpdateState={updateGameState}
                onCloseCodex={() => {}}
              />
            )}

            {activeTab === 'arene' && (
              <AreneScreen
                state={gameState}
                onUpdateState={updateGameState}
                onCloseCodex={() => {}}
              />
            )}

            {activeTab === 'journal' && (
              <JournalScreen
                state={gameState}
                onUpdateState={updateGameState}
                onManualSave={async (slotKey, label) => {
                  await saveGameToIndexedDB(gameState, slotKey, label);
                }}
              />
            )}
          </div>
        </main>
      </div>

      {/* BARRE DE NAVIGATION FIXE EN BAS POUR MOBILE */}
      <nav
        aria-label="Navigation principale mobile"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[#D4AF37]/25 bg-[#0A0D0E]/95 pb-safe backdrop-blur-md lg:hidden"
      >
        <div className="grid h-[58px] grid-cols-5 items-center">
          {mobileTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id && !mobileSheetOpen;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => navigateToTab(tab.id)}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 px-1 transition ${
                  active ? 'text-[#2DD4BF]' : 'text-[#9CA6A8]'
                }`}
              >
                <Icon className="h-[20px] w-[20px] shrink-0" />
                <span className="truncate text-[10px] font-semibold tracking-tight">
                  {tab.label}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setMobileSheetOpen((v) => !v)}
            aria-expanded={mobileSheetOpen}
            className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 px-1 transition ${
              mobileSheetOpen ? 'text-[#D4AF37]' : 'text-[#9CA6A8]'
            }`}
          >
            {mobileSheetOpen ? (
              <X className="h-[20px] w-[20px] shrink-0" />
            ) : (
              <Menu className="h-[20px] w-[20px] shrink-0" />
            )}
            <span className="text-[10px] font-semibold tracking-tight">Menu</span>
          </button>
        </div>
      </nav>

      {/* TIROIR MOBILE (BOTTOM SHEET) POUR TOUS LES MODULES RPG */}
      {mobileSheetOpen && (
        <div
          className="fixed inset-0 z-40 flex items-end bg-black/65 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileSheetOpen(false)}
        >
          <div
            className="max-h-[82dvh] w-full overflow-y-auto rounded-t-3xl border-t border-[#D4AF37]/35 bg-[#0A0D0E] px-4 pb-8 pt-3 xianxia-scroll animate-sheet-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-[#F2EFE9]/20" />
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#D4AF37]">
                  Menu du Cultivateur
                </p>
                <div className="font-mono-tabular text-xs text-[#9CA6A8]">
                  {formatWalletCompact(gameState.wallet)} · An {gameState.calendar.year}
                </div>
              </div>
              <PWAInstallButton compact className="rounded-xl" />
            </div>

            <div className="grid grid-cols-3 gap-2">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateToTab(item.id)}
                    className={`flex min-h-[64px] flex-col items-center justify-center gap-1.5 rounded-2xl border p-2 text-center transition active:scale-[0.97] ${
                      active
                        ? 'border-[#2DD4BF] bg-[#10292D] text-[#2DD4BF]'
                        : 'border-[#F2EFE9]/10 bg-[#12181A] text-[#F2EFE9]'
                    }`}
                  >
                    <Icon className="h-5 w-5 shrink-0" />
                    <span className="line-clamp-1 text-[11px] font-medium">
                      {item.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Combat 2D Illustré */}
      {gameState.combat && (
        <Combat2DModal
          state={gameState}
          lastPlayerCue={combatCues.player}
          lastEnemyCue={combatCues.enemy}
          onCombatAction={handleCombatAction}
          onCloseFinishedCombat={handleCloseFinishedCombat}
        />
      )}

      {/* Événements narratifs, Dialogue PNJ, Pause & Mort */}
      <NarrativeModal
        state={gameState}
        pauseOpen={pauseOpen}
        selectedNpc={selectedNpc}
        onClosePause={() => setPauseOpen(false)}
        onResolveEvent={(choice: NarrativeChoice) => {
          const res = resolveNarrativeChoice(gameState, choice);
          updateGameState(res.state, res.summary);
        }}
        onCloseNpcDialog={() => setSelectedNpcId(null)}
        onNpcAction={handleNpcAction}
        onManualSave={async (slotKey, label) => {
          await saveGameToIndexedDB(gameState, slotKey, label);
        }}
        onLoadSlot={async (slotKey) => {
          const rec = await loadGameFromIndexedDB(slotKey);
          if (rec) {
            setGameState(rec.state);
            setShellPhase(rec.state.player.alive ? 'PLAYING' : 'DEAD');
            setPauseOpen(false);
            showToast(`Sauvegarde « ${rec.label} » chargée.`);
          }
        }}
        onReturnToTitle={() => {
          setPauseOpen(false);
          setSelectedNpcId(null);
          setMobileSheetOpen(false);
          setShellPhase('TITLE');
          loadGameFromIndexedDB('autosave').then((r) => {
            setAutosaveRecord(r && r.state.player.alive ? r : null);
          });
        }}
      />
    </div>
  );
}
