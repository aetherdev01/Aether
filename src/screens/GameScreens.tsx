import React, { useMemo, useState } from 'react';
import {
  Activity,
  ChevronDown,
  ChevronUp,
  Cpu,
  Gamepad2,
  Layers,
  Play,
  Search,
  Sparkles,
  Square,
  Star,
  Trash2,
  Wrench,
} from 'lucide-react';
import {
  AetherCard,
  LiquidToggle,
  PopupDialog,
  RootGateNotice,
  SectionHeader,
} from '../components/AetherControls';
import { RealtimeLineChart } from '../components/RealtimeLineChart';
import { useAether } from '../context/AetherContext';
import type { GameProfilePreset } from '../types/aether';

const RES_SCALES = [100, 90, 85, 80, 75, 70];
const FPS_CAPS = [
  { label: 'Auto', value: 0 },
  { label: '30', value: 30 },
  { label: '40', value: 40 },
  { label: '60', value: 60 },
  { label: '90', value: 90 },
  { label: '120', value: 120 },
];

export const GameHubScreen: React.FC<{ onOpenProfiles: () => void }> = ({ onOpenProfiles }) => {
  const {
    t,
    games,
    getGameProfile,
    updateGameProfile,
    compileGameArt,
    launchGame,
    showToast,
    navigateToTool,
  } = useAether();

  const [selectedPkg, setSelectedPkg] = useState(games[0]?.packageName ?? '');
  const activeGame = games.find((g) => g.packageName === selectedPkg) ?? games[0];
  const profile = getGameProfile(activeGame.packageName);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-xl sm:text-2xl text-[var(--aether-text)]">
            {t('gameHubTitle')}
          </h1>
          <p className="text-xs text-[var(--aether-text-muted)] mt-0.5">{t('gameHubSubtitle')}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenProfiles}
            className="min-h-[42px] px-4 rounded-xl text-xs font-semibold border inline-flex items-center gap-2 cursor-pointer"
            style={{
              backgroundColor: 'var(--aether-surface-raised)',
              borderColor: 'var(--aether-stroke)',
            }}
          >
            <Layers className="w-4 h-4 text-[var(--aether-accent)]" />
            {t('openGameProfiles')}
          </button>
          <button
            type="button"
            onClick={() => navigateToTool('GAME_MONITOR')}
            className="min-h-[42px] px-4 rounded-xl text-xs font-semibold border inline-flex items-center gap-2 cursor-pointer"
            style={{
              backgroundColor: 'var(--aether-surface-raised)',
              borderColor: 'var(--aether-stroke)',
            }}
          >
            <Activity className="w-4 h-4 text-[var(--aether-accent)]" />
            {t('routeGameMonitor')}
          </button>
        </div>
      </div>

      {/* Game Selector */}
      <AetherCard>
        <SectionHeader
          title="Target Game"
          subtitle="Select an installed game to tune rendering & launch actions"
          icon={<Gamepad2 className="w-4 h-4" />}
          action={
            <button
              type="button"
              onClick={() => launchGame(activeGame.packageName)}
              className="min-h-[40px] px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              style={{
                backgroundColor: 'var(--aether-accent)',
                color: 'var(--aether-accent-contrast)',
              }}
            >
              <Play className="w-3.5 h-3.5" />
              {t('launchGame')}
            </button>
          }
        />

        <div className="flex gap-2 overflow-x-auto pb-1">
          {games.slice(0, 8).map((g) => {
            const selected = g.packageName === activeGame.packageName;
            return (
              <button
                key={g.packageName}
                type="button"
                onClick={() => setSelectedPkg(g.packageName)}
                className="shrink-0 min-h-[46px] px-3 py-2 rounded-xl border flex items-center gap-2.5 transition-colors cursor-pointer"
                style={{
                  backgroundColor: selected
                    ? 'var(--aether-accent-soft)'
                    : 'var(--aether-surface-raised)',
                  borderColor: selected ? 'var(--aether-accent)' : 'var(--aether-stroke-soft)',
                }}
              >
                <span
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-bold text-white"
                  style={{ backgroundColor: g.iconColor }}
                >
                  {g.shortTag}
                </span>
                <span className="text-xs font-semibold text-[var(--aether-text)] whitespace-nowrap">
                  {g.name}
                </span>
              </button>
            );
          })}
        </div>
      </AetherCard>

      {/* Rendering & Frame Pacing */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <AetherCard>
          <SectionHeader
            title="Android Game Intervention (Downscale & FPS)"
            subtitle={`Applies to ${activeGame.packageName}`}
            icon={<Wrench className="w-4 h-4" />}
          />

          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-medium text-[var(--aether-text)]">Resolution Scale</span>
                <span className="font-mono-num font-semibold text-[var(--aether-accent)]">
                  {profile.resolutionScale}%
                </span>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                {RES_SCALES.map((scale) => {
                  const active = profile.resolutionScale === scale;
                  return (
                    <button
                      key={scale}
                      type="button"
                      onClick={() =>
                        updateGameProfile(activeGame.packageName, { resolutionScale: scale })
                      }
                      className="min-h-[38px] rounded-xl text-xs font-mono-num font-semibold border cursor-pointer"
                      style={{
                        backgroundColor: active
                          ? 'var(--aether-accent)'
                          : 'var(--aether-surface-raised)',
                        color: active
                          ? 'var(--aether-accent-contrast)'
                          : 'var(--aether-text-secondary)',
                        borderColor: active
                          ? 'var(--aether-accent)'
                          : 'var(--aether-stroke-soft)',
                      }}
                    >
                      {scale}%
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-medium text-[var(--aether-text)]">Frame Rate Cap</span>
                <span className="font-mono-num font-semibold text-[var(--aether-accent)]">
                  {profile.fpsCap === 0 ? 'Auto' : `${profile.fpsCap} FPS`}
                </span>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                {FPS_CAPS.map((cap) => {
                  const active = profile.fpsCap === cap.value;
                  return (
                    <button
                      key={cap.label}
                      type="button"
                      onClick={() =>
                        updateGameProfile(activeGame.packageName, { fpsCap: cap.value })
                      }
                      className="min-h-[38px] rounded-xl text-xs font-mono-num font-semibold border cursor-pointer"
                      style={{
                        backgroundColor: active
                          ? 'var(--aether-accent)'
                          : 'var(--aether-surface-raised)',
                        color: active
                          ? 'var(--aether-accent-contrast)'
                          : 'var(--aether-text-secondary)',
                        borderColor: active
                          ? 'var(--aether-accent)'
                          : 'var(--aether-stroke-soft)',
                      }}
                    >
                      {cap.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </AetherCard>

        <AetherCard>
          <SectionHeader
            title="Launch & Compiler Actions"
            subtitle="Reduce shader stutter and background contention"
            icon={<Sparkles className="w-4 h-4" />}
          />

          <div className="divide-y divide-[var(--aether-stroke-soft)]">
            <LiquidToggle
              label="Enable Do Not Disturb on Launch"
              description="Mute heads-up notifications while playing."
              checked={profile.dndOnLaunch}
              onChange={(v) => updateGameProfile(activeGame.packageName, { dndOnLaunch: v })}
            />
            <LiquidToggle
              label="Clear Background Processes on Launch"
              description="Trim cached background apps before launching game."
              checked={profile.clearBgOnLaunch}
              onChange={(v) => updateGameProfile(activeGame.packageName, { clearBgOnLaunch: v })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-4">
            <button
              type="button"
              onClick={() => compileGameArt(activeGame.packageName)}
              className="min-h-[42px] px-3 rounded-xl text-xs font-semibold border cursor-pointer"
              style={{
                backgroundColor: profile.compiledSpeed
                  ? 'var(--aether-accent-soft)'
                  : 'var(--aether-surface-raised)',
                borderColor: profile.compiledSpeed
                  ? 'var(--aether-accent)'
                  : 'var(--aether-stroke)',
                color: profile.compiledSpeed
                  ? 'var(--aether-accent)'
                  : 'var(--aether-text)',
              }}
            >
              {profile.compiledSpeed ? 'ART Compiled (speed) ✓' : t('compileSpeed')}
            </button>
            <button
              type="button"
              onClick={() => showToast(`Trimmed background apps for ${activeGame.name}`, 'success')}
              className="min-h-[42px] px-3 rounded-xl text-xs font-semibold border cursor-pointer"
              style={{
                backgroundColor: 'var(--aether-surface-raised)',
                borderColor: 'var(--aether-stroke)',
              }}
            >
              {t('clearBackground')}
            </button>
          </div>
        </AetherCard>
      </div>
    </div>
  );
};

export const GameLibraryScreen: React.FC = () => {
  const { t, games, toggleGameFavorite, launchGame, getGameProfile, navigateToTool } =
    useAether();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'ALL' | 'RECENT' | 'FAVORITES'>('ALL');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = games.filter(
      (g) => g.name.toLowerCase().includes(q) || g.packageName.toLowerCase().includes(q)
    );
    if (filter === 'FAVORITES') {
      list = list.filter((g) => g.favorite);
    } else if (filter === 'RECENT') {
      list = list
        .filter((g) => g.lastPlayedAt !== null)
        .sort((a, b) => (b.lastPlayedAt ?? 0) - (a.lastPlayedAt ?? 0));
    }
    return list;
  }, [filter, games, search]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-xl sm:text-2xl text-[var(--aether-text)]">
            {t('routeGameLibrary')}
          </h1>
          <p className="text-xs text-[var(--aether-text-muted)] mt-0.5">
            {games.length} detected titles matched against AetherX gamelist catalog
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigateToTool('GAME_PROFILE')}
          className="min-h-[42px] px-4 rounded-xl text-xs font-semibold border self-start cursor-pointer"
          style={{
            backgroundColor: 'var(--aether-surface-raised)',
            borderColor: 'var(--aether-stroke)',
          }}
        >
          Manage Root Profiles
        </button>
      </div>

      {/* Search & Filter */}
      <AetherCard>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[var(--aether-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('searchGames')}
              className="w-full min-h-[42px] pl-10 pr-3 rounded-xl text-sm border outline-none focus:border-[var(--aether-accent)]"
              style={{
                backgroundColor: 'var(--aether-surface-alt)',
                borderColor: 'var(--aether-stroke-soft)',
                color: 'var(--aether-text)',
              }}
            />
          </div>
          <div className="flex items-center gap-1.5">
            {(['ALL', 'RECENT', 'FAVORITES'] as const).map((tab) => {
              const active = filter === tab;
              const label =
                tab === 'ALL'
                  ? t('filterAll')
                  : tab === 'RECENT'
                    ? t('filterRecent')
                    : t('filterFavorites');
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className="min-h-[42px] px-3.5 rounded-xl text-xs font-semibold border cursor-pointer"
                  style={{
                    backgroundColor: active
                      ? 'var(--aether-accent)'
                      : 'var(--aether-surface-raised)',
                    color: active
                      ? 'var(--aether-accent-contrast)'
                      : 'var(--aether-text-secondary)',
                    borderColor: active ? 'var(--aether-accent)' : 'var(--aether-stroke-soft)',
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </AetherCard>

      {/* Games Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
        {filtered.map((game) => {
          const prof = getGameProfile(game.packageName);
          return (
            <AetherCard key={game.packageName} className="flex flex-col justify-between gap-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center font-display font-bold text-xs text-white shrink-0"
                    style={{ backgroundColor: game.iconColor }}
                  >
                    {game.shortTag}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display font-semibold text-sm text-[var(--aether-text)] truncate">
                      {game.name}
                    </h3>
                    <p className="text-[11px] font-mono-num text-[var(--aether-text-muted)] truncate">
                      {game.packageName}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleGameFavorite(game.packageName)}
                  aria-label={`Favorite ${game.name}`}
                  className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer shrink-0"
                >
                  <Star
                    className="w-4 h-4"
                    fill={game.favorite ? 'var(--aether-warning)' : 'none'}
                    color={game.favorite ? 'var(--aether-warning)' : 'var(--aether-text-muted)'}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--aether-stroke-soft)]">
                <div className="flex items-center gap-2 text-[11px] font-mono-num text-[var(--aether-text-muted)]">
                  <span className="px-2 py-0.5 rounded bg-[var(--aether-surface-raised)] font-semibold text-[var(--aether-text)]">
                    {prof.preset}
                  </span>
                  <span>{prof.resolutionScale}%</span>
                  <span>{prof.fpsCap === 0 ? 'Auto' : `${prof.fpsCap} FPS`}</span>
                </div>
                <button
                  type="button"
                  onClick={() => launchGame(game.packageName)}
                  className="min-h-[38px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--aether-accent)',
                    color: 'var(--aether-accent-contrast)',
                  }}
                >
                  <Play className="w-3.5 h-3.5" />
                  {t('launchGame')}
                </button>
              </div>
            </AetherCard>
          );
        })}
      </div>
    </div>
  );
};

export const GameProfileScreen: React.FC = () => {
  const { rootGranted, games, getGameProfile, applyGamePreset, updateGameProfile, t } =
    useAether();
  const [selectedPkg, setSelectedPkg] = useState(games[0]?.packageName ?? '');

  if (!rootGranted) {
    return <RootGateNotice toolName={t('routeGameProfile')} />;
  }

  const game = games.find((g) => g.packageName === selectedPkg) ?? games[0];
  const profile = getGameProfile(game.packageName);
  const presets: { id: GameProfilePreset; title: string; desc: string }[] = [
    { id: 'LOW', title: 'LOW (Battery)', desc: '30 FPS cap · 80% scale · Power-saving clocks' },
    { id: 'MID', title: 'MID (Balanced)', desc: '60 FPS cap · 90% scale · Schedutil CPU' },
    { id: 'BOOST', title: 'BOOST (Esports)', desc: '90+ FPS · 100% scale · Max CPU/GPU/Touch' },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display font-bold text-xl sm:text-2xl text-[var(--aether-text)]">
          {t('routeGameProfile')}
        </h1>
        <p className="text-xs text-[var(--aether-text-muted)] mt-0.5">
          Root-enforced per-package CPU/GPU governor, touch boost, and thermal overrides.
        </p>
      </div>

      <AetherCard>
        <label className="block text-xs font-semibold text-[var(--aether-text-muted)] mb-2">
          Select Game Package
        </label>
        <select
          value={game.packageName}
          onChange={(e) => setSelectedPkg(e.target.value)}
          className="w-full min-h-[44px] px-3 rounded-xl text-sm border outline-none"
          style={{
            backgroundColor: 'var(--aether-surface-alt)',
            borderColor: 'var(--aether-stroke)',
            color: 'var(--aether-text)',
          }}
        >
          {games.map((g) => (
            <option key={g.packageName} value={g.packageName}>
              {g.name} ({g.packageName})
            </option>
          ))}
        </select>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-4">
          {presets.map((p) => {
            const active = profile.preset === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => applyGamePreset(game.packageName, p.id)}
                className="p-3 rounded-xl border text-left transition-colors cursor-pointer"
                style={{
                  backgroundColor: active
                    ? 'var(--aether-accent)'
                    : 'var(--aether-surface-raised)',
                  color: active ? 'var(--aether-accent-contrast)' : 'var(--aether-text)',
                  borderColor: active ? 'var(--aether-accent)' : 'var(--aether-stroke-soft)',
                }}
              >
                <div className="text-xs font-bold">{p.title}</div>
                <div className="text-[11px] opacity-80 mt-0.5">{p.desc}</div>
              </button>
            );
          })}
        </div>
      </AetherCard>

      <AetherCard>
        <SectionHeader
          title={`Switches for ${game.name}`}
          subtitle="Granular overrides applied automatically when launched"
          icon={<Cpu className="w-4 h-4" />}
        />
        <div className="divide-y divide-[var(--aether-stroke-soft)]">
          <LiquidToggle
            label="CPU Performance Boost"
            description="Raise minimum CPU cluster frequency floor while foregrounded."
            checked={profile.cpuPerf}
            onChange={(v) => updateGameProfile(game.packageName, { cpuPerf: v })}
          />
          <LiquidToggle
            label="GPU Performance Lock"
            description="Switch Adreno devfreq governor to performance."
            checked={profile.gpuPerf}
            onChange={(v) => updateGameProfile(game.packageName, { gpuPerf: v })}
          />
          <LiquidToggle
            label="Touch Sampling Boost"
            description="Maximize touch digitizer responsiveness."
            checked={profile.touchBoost}
            onChange={(v) => updateGameProfile(game.packageName, { touchBoost: v })}
          />
          <LiquidToggle
            label="Force Max Refresh Rate"
            description="Pin panel refresh to 120Hz for this package."
            checked={profile.maxRefreshRate}
            onChange={(v) => updateGameProfile(game.packageName, { maxRefreshRate: v })}
          />
          <LiquidToggle
            label="Do Not Disturb"
            description="Silence notifications during gameplay."
            checked={profile.dndOnLaunch}
            onChange={(v) => updateGameProfile(game.packageName, { dndOnLaunch: v })}
          />
          <LiquidToggle
            label="Clear Background Apps"
            description="Reclaim memory prior to starting process."
            checked={profile.clearBgOnLaunch}
            onChange={(v) => updateGameProfile(game.packageName, { clearBgOnLaunch: v })}
          />
          <LiquidToggle
            label="Thermal Relax"
            description="Delay frame-rate throttling under thermal pressure."
            checked={profile.thermalRelax}
            onChange={(v) => updateGameProfile(game.packageName, { thermalRelax: v })}
          />
        </div>
      </AetherCard>
    </div>
  );
};

export const GameMonitorScreen: React.FC = () => {
  const { t, sessions, activeSession, stopActiveSession, deleteSession, games, launchGame } =
    useAether();
  const [expandedId, setExpandedId] = useState<string | null>(sessions[0]?.id ?? null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-xl sm:text-2xl text-[var(--aether-text)]">
            {t('routeGameMonitor')}
          </h1>
          <p className="text-xs text-[var(--aether-text-muted)] mt-0.5">
            Real-time FPS pacing, thermal telemetry, and historical gameplay session logs.
          </p>
        </div>
        {!activeSession && games[0] && (
          <button
            type="button"
            onClick={() => launchGame(games[0].packageName)}
            className="min-h-[42px] px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-2 self-start cursor-pointer"
            style={{
              backgroundColor: 'var(--aether-accent)',
              color: 'var(--aether-accent-contrast)',
            }}
          >
            <Play className="w-4 h-4" />
            Start Live Session ({games[0].shortTag})
          </button>
        )}
      </div>

      {activeSession && (
        <AetherCard className="border-2 border-[var(--aether-accent)]">
          <SectionHeader
            title={`Live: ${activeSession.gameName}`}
            subtitle={`Avg ${activeSession.avgFps} FPS · Min ${activeSession.minFps} · Max ${activeSession.maxFps} · ${activeSession.avgTempC}°C`}
            icon={<Activity className="w-4 h-4" />}
            action={
              <button
                type="button"
                onClick={stopActiveSession}
                className="min-h-[38px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                style={{ backgroundColor: 'var(--aether-danger)', color: '#fff' }}
              >
                <Square className="w-3.5 h-3.5" />
                {t('stopSession')}
              </button>
            }
          />
          <RealtimeLineChart
            label="Real-Time FPS"
            data={activeSession.samples.map((s) => ({ value: s.fps }))}
            min={0}
            max={120}
            unit=" FPS"
            height={170}
          />
        </AetherCard>
      )}

      <div className="space-y-3">
        {sessions.map((sess) => {
          const isOpen = expandedId === sess.id;
          return (
            <AetherCard key={sess.id}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-display font-semibold text-base text-[var(--aether-text)] truncate">
                      {sess.gameName}
                    </h3>
                    {sess.endedAt === null && (
                      <span
                        className="text-[10px] font-bold px-2 py-0.5 rounded"
                        style={{
                          backgroundColor: 'var(--aether-accent-soft)',
                          color: 'var(--aether-accent)',
                        }}
                      >
                        LIVE
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--aether-text-muted)] font-mono-num mt-0.5">
                    {new Date(sess.startedAt).toLocaleString()} · AVG {sess.avgFps} FPS (Min{' '}
                    {sess.minFps} / Max {sess.maxFps}) · {sess.avgTempC}°C
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : sess.id)}
                    className="min-h-[38px] px-3 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer"
                    style={{
                      backgroundColor: 'var(--aether-surface-raised)',
                      borderColor: 'var(--aether-stroke-soft)',
                    }}
                  >
                    {isOpen ? (
                      <>
                        Hide Chart <ChevronUp className="w-3.5 h-3.5" />
                      </>
                    ) : (
                      <>
                        View Chart <ChevronDown className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(sess.id)}
                    aria-label={`Delete session ${sess.gameName}`}
                    className="w-9 h-9 rounded-xl flex items-center justify-center border cursor-pointer"
                    style={{
                      borderColor: 'var(--aether-stroke-soft)',
                      color: 'var(--aether-danger)',
                    }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {isOpen && (
                <div className="mt-4 pt-4 border-t border-[var(--aether-stroke-soft)] grid grid-cols-1 md:grid-cols-2 gap-4">
                  <RealtimeLineChart
                    label="Frame Rate History"
                    data={sess.samples.map((s) => ({ value: s.fps }))}
                    min={0}
                    max={120}
                    unit=" FPS"
                    height={135}
                  />
                  <RealtimeLineChart
                    label="Thermal Curve"
                    data={sess.samples.map((s) => ({ value: s.tempC }))}
                    min={25}
                    max={55}
                    unit="°C"
                    color="var(--aether-warning)"
                    height={135}
                  />
                </div>
              )}
            </AetherCard>
          );
        })}
      </div>

      <PopupDialog
        open={confirmDeleteId !== null}
        title="Delete Session Log"
        description="Remove this recorded gameplay session from history?"
        onClose={() => setConfirmDeleteId(null)}
        footer={
          <>
            <button
              type="button"
              onClick={() => setConfirmDeleteId(null)}
              className="min-h-[40px] px-4 rounded-xl text-xs font-semibold border cursor-pointer"
              style={{ borderColor: 'var(--aether-stroke)' }}
            >
              {t('cancel')}
            </button>
            <button
              type="button"
              onClick={() => {
                if (confirmDeleteId) deleteSession(confirmDeleteId);
                setConfirmDeleteId(null);
              }}
              className="min-h-[40px] px-4 rounded-xl text-xs font-semibold cursor-pointer"
              style={{ backgroundColor: 'var(--aether-danger)', color: '#fff' }}
            >
              {t('delete')}
            </button>
          </>
        }
      />
    </div>
  );
};
