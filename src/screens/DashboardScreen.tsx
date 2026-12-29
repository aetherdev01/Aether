import React from 'react';
import {
  Activity,
  Cpu,
  Crosshair,
  Flame,
  Gamepad2,
  Gauge,
  Gift,
  HardDrive,
  Lock,
  Play,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Square,
  Zap,
} from 'lucide-react';
import { AetherCard, SectionHeader } from '../components/AetherControls';
import { useAether } from '../context/AetherContext';

export const DashboardScreen: React.FC = () => {
  const {
    t,
    rootGranted,
    setActiveTab,
    setSettingsRoute,
    navigateToTool,
    telemetry,
    gpu,
    cpuClusters,
    isCleaningRam,
    lastFreedLabel,
    cleanRam,
    tweaks,
    updateTweak,
    fpsOverlay,
    updateFpsOverlay,
    crosshair,
    updateCrosshair,
    games,
    launchGame,
    activeSession,
    stopActiveSession,
    dailyBonus,
    claimDailyBonus,
    isPro,
  } = useAether();

  const ramPct = Math.min(100, Math.round((telemetry.usedRamGb / telemetry.totalRamGb) * 100));
  const storagePct = Math.min(
    100,
    Math.round((telemetry.usedStorageGb / telemetry.totalStorageGb) * 100)
  );
  const avgCpu = Math.round(
    telemetry.coreLoads.reduce((a, b) => a + b, 0) / telemetry.coreLoads.length
  );
  const recentGames = [...games]
    .sort((a, b) => (b.lastPlayedAt ?? 0) - (a.lastPlayedAt ?? 0))
    .slice(0, 4);

  const today = new Date().toISOString().slice(0, 10);
  const bonusClaimedToday = dailyBonus.lastClaimDate === today;

  const quickActions = [
    {
      label: 'Game Mode',
      active: tweaks.gameMode,
      icon: <Gamepad2 className="w-4 h-4" />,
      onClick: () => updateTweak('gameMode', !tweaks.gameMode, 'Quick Toggle: Game Mode'),
    },
    {
      label: `Max ${telemetry.refreshRateHz}Hz`,
      active: tweaks.forceMaxRefreshRate,
      icon: <Zap className="w-4 h-4" />,
      onClick: () =>
        updateTweak(
          'forceMaxRefreshRate',
          !tweaks.forceMaxRefreshRate,
          'Quick Toggle: Refresh Rate'
        ),
    },
    {
      label: 'Perf Governor',
      active: tweaks.cpuGovernor === 'performance',
      icon: <Cpu className="w-4 h-4" />,
      onClick: () =>
        updateTweak(
          'cpuGovernor',
          tweaks.cpuGovernor === 'performance' ? 'schedutil' : 'performance',
          'Quick Toggle: CPU Governor'
        ),
    },
    {
      label: 'FPS Overlay',
      active: fpsOverlay.enabled,
      icon: <Activity className="w-4 h-4" />,
      onClick: () => updateFpsOverlay({ enabled: !fpsOverlay.enabled }),
    },
    {
      label: 'Crosshair',
      active: crosshair.enabled,
      icon: <Crosshair className="w-4 h-4" />,
      onClick: () => updateCrosshair({ enabled: !crosshair.enabled }),
    },
    {
      label: 'Control Center',
      active: false,
      icon: <Gauge className="w-4 h-4" />,
      onClick: () => navigateToTool('V310_CENTER'),
    },
  ];

  return (
    <div className="space-y-5">
      {/* Status Banner + Active Session */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <AetherCard
          glass
          className={activeSession ? 'lg:col-span-7' : 'lg:col-span-12'}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: rootGranted
                    ? 'var(--aether-accent-soft)'
                    : 'rgba(214, 47, 47, 0.12)',
                  color: rootGranted ? 'var(--aether-accent)' : 'var(--aether-danger)',
                }}
              >
                {rootGranted ? (
                  <ShieldCheck className="w-6 h-6" />
                ) : (
                  <Lock className="w-6 h-6" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="font-display font-bold text-lg sm:text-xl text-[var(--aether-text)]">
                    {rootGranted ? t('rootActive') : t('limitedMode')}
                  </h1>
                  <span
                    className="text-[11px] font-bold px-2 py-0.5 rounded-md"
                    style={{
                      backgroundColor: isPro
                        ? 'var(--aether-premium-soft)'
                        : 'var(--aether-accent-soft)',
                      color: isPro ? 'var(--aether-premium)' : 'var(--aether-accent)',
                    }}
                  >
                    {isPro ? 'AETHERX PRO' : 'FREE EDITION'}
                  </span>
                </div>
                <p className="text-xs text-[var(--aether-text-muted)] mt-0.5">
                  {telemetry.soc} · {telemetry.kernelVersion}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('SETTINGS');
                  setSettingsRoute('PERMISSIONS');
                }}
                className="min-h-[42px] px-4 rounded-xl text-xs font-semibold border cursor-pointer"
                style={{
                  backgroundColor: 'var(--aether-surface-raised)',
                  borderColor: 'var(--aether-stroke)',
                  color: 'var(--aether-text)',
                }}
              >
                {t('manageAccess')}
              </button>
              <button
                type="button"
                onClick={() => navigateToTool('ROOT_MONITOR')}
                className="min-h-[42px] px-4 rounded-xl text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor: 'var(--aether-accent)',
                  color: 'var(--aether-accent-contrast)',
                }}
              >
                Live Monitor
              </button>
            </div>
          </div>
        </AetherCard>

        {activeSession && (
          <AetherCard className="lg:col-span-5 border-2 border-[var(--aether-accent)]">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span
                  className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded"
                  style={{
                    backgroundColor: 'var(--aether-accent-soft)',
                    color: 'var(--aether-accent)',
                  }}
                >
                  {t('activeSession')}
                </span>
                <h2 className="font-display font-semibold text-base text-[var(--aether-text)] mt-1 truncate">
                  {activeSession.gameName}
                </h2>
                <p className="font-mono-num text-xs text-[var(--aether-text-muted)] mt-0.5">
                  AVG {activeSession.avgFps} FPS · {activeSession.avgTempC}°C
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => navigateToTool('GAME_MONITOR')}
                  className="min-h-[40px] px-3 rounded-xl text-xs font-semibold border cursor-pointer"
                  style={{
                    backgroundColor: 'var(--aether-surface-raised)',
                    borderColor: 'var(--aether-stroke)',
                  }}
                >
                  Chart
                </button>
                <button
                  type="button"
                  onClick={stopActiveSession}
                  className="min-h-[40px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--aether-danger)',
                    color: '#fff',
                  }}
                >
                  <Square className="w-3.5 h-3.5" />
                  Stop
                </button>
              </div>
            </div>
          </AetherCard>
        )}
      </div>

      {/* Memory, Storage & Live SoC Snapshot */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <AetherCard>
          <SectionHeader
            title={t('ramTitle')}
            subtitle={`${telemetry.usedRamGb.toFixed(2)} / ${telemetry.totalRamGb} GB (${ramPct}%)`}
            icon={<Sparkles className="w-4 h-4" />}
            action={
              <button
                type="button"
                onClick={cleanRam}
                disabled={isCleaningRam}
                className="min-h-[36px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                style={{
                  backgroundColor: 'var(--aether-accent)',
                  color: 'var(--aether-accent-contrast)',
                }}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isCleaningRam ? 'animate-spin' : ''}`} />
                {isCleaningRam ? t('cleaningRam') : t('cleanRam')}
              </button>
            }
          />
          <div
            className="w-full h-2.5 rounded-full overflow-hidden mb-2.5"
            style={{ backgroundColor: 'var(--aether-surface-raised)' }}
          >
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${ramPct}%`, backgroundColor: 'var(--aether-accent)' }}
            />
          </div>
          <p className="text-xs text-[var(--aether-text-muted)] font-mono-num">
            {t('freedPrefix')} <span className="font-semibold text-[var(--aether-text)]">{lastFreedLabel}</span>
          </p>
        </AetherCard>

        <AetherCard>
          <SectionHeader
            title={t('storageTitle')}
            subtitle={`${telemetry.usedStorageGb.toFixed(1)} / ${telemetry.totalStorageGb} GB (${storagePct}%)`}
            icon={<HardDrive className="w-4 h-4" />}
          />
          <div
            className="w-full h-2.5 rounded-full overflow-hidden mb-2.5"
            style={{ backgroundColor: 'var(--aether-surface-raised)' }}
          >
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${storagePct}%`, backgroundColor: 'var(--aether-premium)' }}
            />
          </div>
          <p className="text-xs text-[var(--aether-text-muted)] font-mono-num">
            Free space: {(telemetry.totalStorageGb - telemetry.usedStorageGb).toFixed(1)} GB UFS 4.0
          </p>
        </AetherCard>

        <AetherCard className="md:col-span-2 lg:col-span-1">
          <SectionHeader
            title="Live SoC Telemetry"
            subtitle={`CPU ${avgCpu}% · GPU ${gpu.loadPercent}% · ${telemetry.cpuTempC}°C`}
            icon={<Flame className="w-4 h-4" />}
          />
          <div className="grid grid-cols-3 gap-2 font-mono-num text-center">
            <div className="rounded-xl p-2 aether-card-raised">
              <div className="text-[10px] text-[var(--aether-text-muted)]">PRIME</div>
              <div className="text-sm font-bold text-[var(--aether-accent)]">
                {cpuClusters[2]?.currentFreqMhz ?? 2496} MHz
              </div>
            </div>
            <div className="rounded-xl p-2 aether-card-raised">
              <div className="text-[10px] text-[var(--aether-text-muted)]">GPU</div>
              <div className="text-sm font-bold text-[var(--aether-text)]">
                {gpu.currentFreqMhz} MHz
              </div>
            </div>
            <div className="rounded-xl p-2 aether-card-raised">
              <div className="text-[10px] text-[var(--aether-text-muted)]">BATTERY</div>
              <div className="text-sm font-bold text-[var(--aether-success)]">
                {telemetry.batteryLevel}%
              </div>
            </div>
          </div>
        </AetherCard>
      </div>

      {/* Quick Controls + Daily Bonus */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <AetherCard className="lg:col-span-8">
          <SectionHeader
            title={t('quickControls')}
            subtitle="One-tap performance & overlay switches"
            icon={<Zap className="w-4 h-4" />}
          />
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {quickActions.map((qa) => (
              <button
                key={qa.label}
                type="button"
                onClick={qa.onClick}
                className="min-h-[54px] px-3 py-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-colors cursor-pointer"
                style={{
                  backgroundColor: qa.active
                    ? 'var(--aether-accent)'
                    : 'var(--aether-surface-raised)',
                  color: qa.active
                    ? 'var(--aether-accent-contrast)'
                    : 'var(--aether-text)',
                  borderColor: qa.active ? 'var(--aether-accent)' : 'var(--aether-stroke-soft)',
                }}
              >
                <span className="shrink-0">{qa.icon}</span>
                <span className="text-xs font-semibold leading-tight">{qa.label}</span>
              </button>
            ))}
          </div>
        </AetherCard>

        <AetherCard className="lg:col-span-4 flex flex-col justify-between">
          <div>
            <SectionHeader
              title={t('dailyBonusTitle')}
              subtitle={`Day ${dailyBonus.streakDay}/7 streak · ${dailyBonus.bonusCredits} bonus credits`}
              icon={<Gift className="w-4 h-4" />}
            />
            <div className="grid grid-cols-7 gap-1 mb-3">
              {[1, 2, 3, 4, 5, 6, 7].map((day) => {
                const done = day <= dailyBonus.streakDay;
                return (
                  <div
                    key={day}
                    className="h-8 rounded-lg flex items-center justify-center text-[11px] font-mono-num font-semibold border"
                    style={{
                      backgroundColor: done
                        ? 'var(--aether-accent-soft)'
                        : 'var(--aether-surface-alt)',
                      borderColor: done ? 'var(--aether-accent)' : 'var(--aether-stroke-soft)',
                      color: done ? 'var(--aether-accent)' : 'var(--aether-text-muted)',
                    }}
                  >
                    D{day}
                  </div>
                );
              })}
            </div>
          </div>
          <button
            type="button"
            onClick={claimDailyBonus}
            disabled={bonusClaimedToday}
            className="w-full min-h-[42px] rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-55"
            style={{
              backgroundColor: bonusClaimedToday
                ? 'var(--aether-surface-raised)'
                : 'var(--aether-bonus)',
              color: bonusClaimedToday ? 'var(--aether-text-muted)' : '#fff',
            }}
          >
            {bonusClaimedToday ? t('bonusClaimed') : t('claimBonus')}
          </button>
        </AetherCard>
      </div>

      {/* Recent Games + Device Specs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <AetherCard className="lg:col-span-7">
          <SectionHeader
            title={t('recentGames')}
            subtitle="Launch with active profile & live FPS recording"
            icon={<Gamepad2 className="w-4 h-4" />}
            action={
              <button
                type="button"
                onClick={() => navigateToTool('GAME_LIBRARY')}
                className="text-xs font-semibold text-[var(--aether-accent)] hover:underline cursor-pointer"
              >
                {t('openLibrary')}
              </button>
            }
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {recentGames.map((game) => (
              <div
                key={game.packageName}
                className="rounded-xl p-3 aether-card-raised flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-display font-bold text-xs shrink-0"
                    style={{ backgroundColor: game.iconColor }}
                  >
                    {game.shortTag}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--aether-text)] truncate">
                      {game.name}
                    </div>
                    <div className="text-[11px] text-[var(--aether-text-muted)] truncate">
                      {game.category} · {game.playCount} launches
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => launchGame(game.packageName)}
                  className="min-h-[38px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--aether-accent)',
                    color: 'var(--aether-accent-contrast)',
                  }}
                >
                  <Play className="w-3.5 h-3.5" />
                  {t('launchGame')}
                </button>
              </div>
            ))}
          </div>
        </AetherCard>

        <AetherCard className="lg:col-span-5">
          <SectionHeader
            title={t('deviceSpecs')}
            subtitle="Detected host & virtualized Android profile"
            icon={<Cpu className="w-4 h-4" />}
          />
          <dl className="divide-y divide-[var(--aether-stroke-soft)] text-xs">
            {[
              ['Model', telemetry.model],
              ['OS / API', telemetry.androidVersion],
              ['SoC', telemetry.soc],
              ['GPU', telemetry.gpuRenderer],
              ['Display', `${telemetry.displayResolution} @ ${telemetry.refreshRateHz}Hz`],
              ['Kernel', telemetry.kernelVersion],
            ].map(([k, v]) => (
              <div key={k} className="py-2 flex items-center justify-between gap-3">
                <dt className="text-[var(--aether-text-muted)] shrink-0">{k}</dt>
                <dd className="font-mono-num text-[var(--aether-text)] font-medium text-right truncate">
                  {v}
                </dd>
              </div>
            ))}
          </dl>
        </AetherCard>
      </div>
    </div>
  );
};
