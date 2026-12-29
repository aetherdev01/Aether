import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  INITIAL_APPS,
  INITIAL_BUILD_PROPS,
  INITIAL_CPU_CLUSTERS,
  INITIAL_GAMES,
  INITIAL_GAME_SESSIONS,
  INITIAL_GPU_DEVFREQ,
  INITIAL_KERNEL_TOOLS,
  VALID_DEMO_LICENSE_CODES,
} from '../data/catalog';
import { translations, type TranslationKey } from '../i18n/translations';
import type {
  AppearanceSettings,
  AppLanguage,
  AppManagerEntry,
  BuildPropBackup,
  BuildPropEntry,
  CpuCluster,
  CpuGovernor,
  CrosshairSettings,
  DailyBonusState,
  DeviceInfoSnapshot,
  FpsOverlaySettings,
  GameEntry,
  GameProfileConfig,
  GameProfilePreset,
  GameSession,
  GpuDevfreq,
  KernelToolsState,
  LicenseState,
  MainTab,
  PropPartition,
  SettingsSubRoute,
  ToastItem,
  TweakHistoryEntry,
  TweakState,
  TweakSubRoute,
} from '../types/aether';

const STORAGE_KEY = 'aetherx_web_state_v312';

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function getDefaultTweakState(): TweakState {
  return {
    pointerSpeed: 0,
    touchResponseOverride: false,
    forceMaxRefreshRate: false,
    lockOrientation: false,
    gameMode: false,
    cpuGovernor: 'schedutil',
    swappinessOverride: false,
    swappinessValue: 60,
    gpuGovernorPerformance: false,
    thermalThrottleOverride: false,
    ioSchedulerLowLatency: false,
    vmHeapBoost: false,
    disableDoze: false,
  };
}

function getDefaultAppearance(): AppearanceSettings {
  return {
    themeMode: 'LIGHT',
    blurStrength: 50,
    glassIntensity: 50,
    lowEndMode: false,
    reduceMotion: false,
    hapticsEnabled: true,
  };
}

function getDefaultCrosshair(): CrosshairSettings {
  return {
    enabled: false,
    style: 'CROSS_DOT',
    color: '#00FF88',
    size: 32,
    rotation: 0,
    offsetX: 0,
    offsetY: 0,
    opacity: 0.92,
  };
}

function getDefaultFpsOverlay(): FpsOverlaySettings {
  return {
    enabled: false,
    showTemp: true,
    showCpuGpu: true,
    compact: false,
  };
}

function detectWebGlGpu(): string {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (gl && 'getExtension' in gl) {
      const webgl = gl as WebGLRenderingContext;
      const ext = webgl.getExtension('WEBGL_debug_renderer_info');
      if (ext) {
        const renderer = webgl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
        if (typeof renderer === 'string' && renderer.trim()) {
          return renderer.replace(/ANGLE \((.*?)\)/, '$1').slice(0, 48);
        }
      }
    }
  } catch {
    // ignore WebGL detection issues
  }
  return 'Adreno 750 / Vulkan 1.3';
}

function createInitialDeviceId(): string {
  const existing = localStorage.getItem('aetherx_device_id');
  if (existing) return existing;
  const randomHex = Array.from({ length: 16 }, () =>
    Math.floor(Math.random() * 16).toString(16)
  )
    .join('')
    .toUpperCase();
  const id = `AEX-${randomHex.slice(0, 4)}-${randomHex.slice(4, 8)}-${randomHex.slice(8, 12)}`;
  localStorage.setItem('aetherx_device_id', id);
  return id;
}

export function createDefaultGameProfile(
  packageName: string,
  preset: GameProfilePreset = 'MID'
): GameProfileConfig {
  if (preset === 'LOW') {
    return {
      packageName,
      preset: 'LOW',
      cpuPerf: false,
      gpuPerf: false,
      touchBoost: false,
      maxRefreshRate: false,
      dndOnLaunch: true,
      clearBgOnLaunch: true,
      thermalRelax: false,
      resolutionScale: 80,
      fpsCap: 30,
      compiledSpeed: false,
    };
  }
  if (preset === 'BOOST') {
    return {
      packageName,
      preset: 'BOOST',
      cpuPerf: true,
      gpuPerf: true,
      touchBoost: true,
      maxRefreshRate: true,
      dndOnLaunch: true,
      clearBgOnLaunch: true,
      thermalRelax: true,
      resolutionScale: 100,
      fpsCap: 90,
      compiledSpeed: true,
    };
  }
  return {
    packageName,
    preset: 'MID',
    cpuPerf: true,
    gpuPerf: false,
    touchBoost: true,
    maxRefreshRate: true,
    dndOnLaunch: true,
    clearBgOnLaunch: false,
    thermalRelax: false,
    resolutionScale: 90,
    fpsCap: 60,
    compiledSpeed: false,
  };
}

interface PersistedSlice {
  language: AppLanguage;
  rootGranted: boolean;
  shizukuGranted: boolean;
  appearance: AppearanceSettings;
  crosshair: CrosshairSettings;
  fpsOverlay: FpsOverlaySettings;
  tweaks: TweakState;
  games: GameEntry[];
  gameProfiles: Record<string, GameProfileConfig>;
  sessions: GameSession[];
  cpuClusters: CpuCluster[];
  gpu: GpuDevfreq;
  kernelTools: KernelToolsState;
  apps: AppManagerEntry[];
  buildProps: BuildPropEntry[];
  buildPropBackups: BuildPropBackup[];
  history: TweakHistoryEntry[];
  dailyBonus: DailyBonusState;
  license: LicenseState;
  lastFreedLabel: string;
}

function loadPersisted(): PersistedSlice {
  const defaults: PersistedSlice = {
    language: 'en',
    rootGranted: true,
    shizukuGranted: false,
    appearance: getDefaultAppearance(),
    crosshair: getDefaultCrosshair(),
    fpsOverlay: getDefaultFpsOverlay(),
    tweaks: getDefaultTweakState(),
    games: INITIAL_GAMES,
    gameProfiles: {
      'com.miHoYo.GenshinImpact': createDefaultGameProfile('com.miHoYo.GenshinImpact', 'BOOST'),
      'com.mobile.legends': createDefaultGameProfile('com.mobile.legends', 'BOOST'),
      'com.kurogame.wutheringwaves.global': createDefaultGameProfile(
        'com.kurogame.wutheringwaves.global',
        'MID'
      ),
    },
    sessions: INITIAL_GAME_SESSIONS,
    cpuClusters: INITIAL_CPU_CLUSTERS,
    gpu: INITIAL_GPU_DEVFREQ,
    kernelTools: INITIAL_KERNEL_TOOLS,
    apps: INITIAL_APPS,
    buildProps: INITIAL_BUILD_PROPS,
    buildPropBackups: [],
    history: [
      {
        id: 'hist-init-1',
        timestamp: Date.now() - 1000 * 60 * 35,
        action: 'Game Mode Profile',
        detail: 'Applied BOOST profile to Genshin Impact',
        requiresRoot: true,
      },
      {
        id: 'hist-init-2',
        timestamp: Date.now() - 1000 * 60 * 95,
        action: 'Kernel I/O Scheduler',
        detail: 'Set sda scheduler to kyber (512 KB read-ahead)',
        requiresRoot: true,
      },
    ],
    dailyBonus: {
      streakDay: 2,
      lastClaimDate: null,
      bonusCredits: 3,
      dailyFreePresetsUsed: 0,
      lastQuotaDate: todayIso(),
    },
    license: {
      status: 'INACTIVE',
      code: null,
      activatedAt: null,
      expiresAt: null,
      failedAttempts: 0,
      lockedUntil: null,
    },
    lastFreedLabel: '642 MB',
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<PersistedSlice>;
    const merged: PersistedSlice = {
      ...defaults,
      ...parsed,
      appearance: { ...defaults.appearance, ...(parsed.appearance || {}) },
      crosshair: { ...defaults.crosshair, ...(parsed.crosshair || {}) },
      fpsOverlay: { ...defaults.fpsOverlay, ...(parsed.fpsOverlay || {}) },
      tweaks: { ...defaults.tweaks, ...(parsed.tweaks || {}) },
      kernelTools: { ...defaults.kernelTools, ...(parsed.kernelTools || {}) },
      dailyBonus: { ...defaults.dailyBonus, ...(parsed.dailyBonus || {}) },
      license: { ...defaults.license, ...(parsed.license || {}) },
    };
    if (merged.dailyBonus.lastQuotaDate !== todayIso()) {
      merged.dailyBonus.dailyFreePresetsUsed = 0;
      merged.dailyBonus.lastQuotaDate = todayIso();
    }
    return merged;
  } catch {
    return defaults;
  }
}

interface AetherContextValue {
  // Navigation
  activeTab: MainTab;
  setActiveTab: (tab: MainTab) => void;
  tweakRoute: TweakSubRoute;
  setTweakRoute: (route: TweakSubRoute) => void;
  settingsRoute: SettingsSubRoute;
  setSettingsRoute: (route: SettingsSubRoute) => void;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  navigateToTool: (route: TweakSubRoute) => void;

  // Localization
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  t: (key: TranslationKey) => string;

  // Privileges & Identity
  deviceId: string;
  rootGranted: boolean;
  setRootGranted: (v: boolean) => void;
  shizukuGranted: boolean;
  setShizukuGranted: (v: boolean) => void;

  // Telemetry & Device Snapshot
  telemetry: DeviceInfoSnapshot;
  isCleaningRam: boolean;
  lastFreedLabel: string;
  cleanRam: () => void;

  // Appearance, Crosshair, FPS Overlay
  appearance: AppearanceSettings;
  updateAppearance: (patch: Partial<AppearanceSettings>) => void;
  crosshair: CrosshairSettings;
  updateCrosshair: (patch: Partial<CrosshairSettings>) => void;
  fpsOverlay: FpsOverlaySettings;
  updateFpsOverlay: (patch: Partial<FpsOverlaySettings>) => void;

  // Tweaks & History
  tweaks: TweakState;
  updateTweak: <K extends keyof TweakState>(key: K, value: TweakState[K], label?: string) => void;
  resetTweaks: () => void;
  history: TweakHistoryEntry[];
  clearHistory: () => void;
  logHistory: (action: string, detail: string, requiresRoot?: boolean) => void;

  // Games & Game Monitor
  games: GameEntry[];
  toggleGameFavorite: (packageName: string) => void;
  gameProfiles: Record<string, GameProfileConfig>;
  getGameProfile: (packageName: string) => GameProfileConfig;
  updateGameProfile: (packageName: string, patch: Partial<GameProfileConfig>) => void;
  applyGamePreset: (packageName: string, preset: GameProfilePreset) => void;
  compileGameArt: (packageName: string) => void;
  sessions: GameSession[];
  activeSession: GameSession | null;
  launchGame: (packageName: string) => void;
  stopActiveSession: () => void;
  deleteSession: (sessionId: string) => void;
  exportProfilesJson: () => void;
  importProfilesJson: (rawJson: string) => { ok: boolean; count: number; error?: string };

  // Kernel Manager & Tools
  cpuClusters: CpuCluster[];
  updateCpuCluster: (clusterId: string, patch: Partial<CpuCluster>) => void;
  gpu: GpuDevfreq;
  updateGpu: (patch: Partial<GpuDevfreq>) => void;
  applyKernelPreset: (preset: 'BATTERY' | 'BALANCED' | 'PERFORMANCE') => boolean;
  kernelTools: KernelToolsState;
  updateBlockDevice: (name: string, patch: { scheduler?: string; readAheadKb?: number }) => void;
  updateKernelTools: (patch: Partial<KernelToolsState>) => void;

  // App Manager & Build.prop
  apps: AppManagerEntry[];
  toggleFreezeApp: (packageName: string) => void;
  forceStopApp: (packageName: string) => void;
  clearAppCache: (packageName: string) => void;
  buildProps: BuildPropEntry[];
  buildPropBackups: BuildPropBackup[];
  updateBuildProp: (partition: PropPartition, key: string, newValue: string) => void;
  restoreBuildPropBackup: (backupId: string) => void;

  // Membership & Daily Bonus
  dailyBonus: DailyBonusState;
  remainingPresetsToday: number;
  isPro: boolean;
  claimDailyBonus: () => void;
  grantAdCredit: () => void;
  license: LicenseState;
  activateLicense: (code: string) => { ok: boolean; message: string };
  deactivateLicense: () => void;

  // Toasts
  toasts: ToastItem[];
  showToast: (message: string, tone?: ToastItem['tone']) => void;
}

const AetherContext = createContext<AetherContextValue | null>(null);

export const AetherProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [persisted, setPersisted] = useState<PersistedSlice>(loadPersisted);
  const [activeTab, setActiveTabState] = useState<MainTab>('HOME');
  const [tweakRoute, setTweakRoute] = useState<TweakSubRoute>('DASHBOARD');
  const [settingsRoute, setSettingsRoute] = useState<SettingsSubRoute>('ROOT');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isCleaningRam, setIsCleaningRam] = useState(false);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [deviceId] = useState<string>(createInitialDeviceId);

  const [telemetry, setTelemetry] = useState<DeviceInfoSnapshot>(() => {
    const navMem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
    const totalRam = navMem && navMem >= 4 ? navMem : 12;
    const cores = navigator.hardwareConcurrency || 8;
    const gpuName = detectWebGlGpu();
    const width = Math.round(window.screen.width * (window.devicePixelRatio || 1));
    const height = Math.round(window.screen.height * (window.devicePixelRatio || 1));

    return {
      model: 'AetherX-SM8650 (Web)',
      manufacturer: 'Qualcomm / Browser Host',
      soc: `Snapdragon 8 Gen 3 (${cores} threads)`,
      kernelVersion: '6.1.75-android14-aetherx-g9f2c',
      androidVersion: 'Android 14 (API 34)',
      displayResolution: `${width} × ${height}`,
      refreshRateHz: 120,
      gpuRenderer: gpuName,
      totalRamGb: totalRam,
      usedRamGb: Number((totalRam * 0.56).toFixed(2)),
      totalStorageGb: 256,
      usedStorageGb: 138.4,
      batteryLevel: 84,
      batteryCharging: false,
      batteryTempC: 34.2,
      batteryVoltageMv: 4180,
      batteryHealth: 'Good (96%)',
      cpuTempC: 37.8,
      coreLoads: [22, 18, 36, 31, 29, 25, 42, 48],
    };
  });

  // Persist changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // ignore quota exceeded
    }
  }, [persisted]);

  // Apply theme & Liquid Glass variables to <html>
  useEffect(() => {
    const root = document.documentElement;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');

    const applyAppearance = () => {
      const { themeMode, blurStrength, glassIntensity, lowEndMode, reduceMotion } =
        persisted.appearance;
      const isDark = themeMode === 'DARK' || (themeMode === 'SYSTEM' && mq.matches);
      root.classList.toggle('dark', isDark);
      root.classList.toggle('reduce-motion', lowEndMode || reduceMotion);

      const effBlur = lowEndMode ? Math.min(blurStrength, 10) : blurStrength;
      const effGlass = lowEndMode ? Math.min(glassIntensity, 25) : glassIntensity;
      const blurPx = (effBlur / 100) * 26;
      const alpha = 0.08 + (effGlass / 100) * 0.82;

      root.style.setProperty('--aether-glass-blur', `${blurPx.toFixed(1)}px`);
      root.style.setProperty('--aether-glass-alpha', alpha.toFixed(2));
    };

    applyAppearance();
    mq.addEventListener('change', applyAppearance);
    return () => mq.removeEventListener('change', applyAppearance);
  }, [persisted.appearance]);

  // Enrich with real Battery Status API if supported
  useEffect(() => {
    const nav = navigator as Navigator & {
      getBattery?: () => Promise<{
        level: number;
        charging: boolean;
        addEventListener: (ev: string, cb: () => void) => void;
        removeEventListener: (ev: string, cb: () => void) => void;
      }>;
    };
    if (!nav.getBattery) return;

    let batteryObj: Awaited<ReturnType<NonNullable<typeof nav.getBattery>>> | null = null;
    const syncBattery = () => {
      if (!batteryObj) return;
      setTelemetry((prev) => ({
        ...prev,
        batteryLevel: Math.round(batteryObj!.level * 100),
        batteryCharging: batteryObj!.charging,
      }));
    };

    nav
      .getBattery()
      .then((bat) => {
        batteryObj = bat;
        syncBattery();
        bat.addEventListener('levelchange', syncBattery);
        bat.addEventListener('chargingchange', syncBattery);
      })
      .catch(() => {});

    return () => {
      if (batteryObj) {
        batteryObj.removeEventListener('levelchange', syncBattery);
        batteryObj.removeEventListener('chargingchange', syncBattery);
      }
    };
  }, []);

  const showToast = useCallback(
    (message: string, tone: ToastItem['tone'] = 'info') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 2800);
    },
    []
  );

  // Live telemetry & active game session sampling tick
  useEffect(() => {
    const interval = window.setInterval(() => {
      const isPerf =
        persisted.tweaks.gameMode ||
        persisted.tweaks.cpuGovernor === 'performance' ||
        activeSessionId !== null;
      const isPowerSave = persisted.tweaks.cpuGovernor === 'powersave';

      setTelemetry((prev) => {
        const baseCore = isPerf ? 58 : isPowerSave ? 16 : 28;
        const nextCores = prev.coreLoads.map((_, idx) => {
          const primeBoost = idx >= 6 ? 12 : idx >= 2 ? 5 : 0;
          const jitter = Math.round((Math.random() - 0.45) * 18);
          return Math.max(4, Math.min(99, baseCore + primeBoost + jitter));
        });

        const avgLoad = nextCores.reduce((a, b) => a + b, 0) / nextCores.length;
        const targetTemp = 32.5 + avgLoad * 0.16 + (persisted.tweaks.thermalThrottleOverride ? 2.1 : 0);
        const nextTemp = Number((prev.cpuTempC * 0.7 + targetTemp * 0.3).toFixed(1));
        const ramDrift = (Math.random() - 0.5) * 0.08;
        const nextRam = Math.max(
          prev.totalRamGb * 0.25,
          Math.min(prev.totalRamGb * 0.92, Number((prev.usedRamGb + ramDrift).toFixed(2)))
        );

        return {
          ...prev,
          coreLoads: nextCores,
          cpuTempC: nextTemp,
          batteryTempC: Number((nextTemp - 3.2).toFixed(1)),
          usedRamGb: nextRam,
          refreshRateHz: persisted.tweaks.forceMaxRefreshRate ? 120 : 90,
        };
      });

      // Update CPU cluster & GPU current clocks + active game session FPS sample
      setPersisted((prev) => {
        const updatedClusters = prev.cpuClusters.map((c) => {
          const idxRatio =
            c.governor === 'performance'
              ? 0.92
              : c.governor === 'powersave'
                ? 0.2
                : activeSessionId
                  ? 0.76
                  : 0.45;
          const valid = c.availableFreqs.filter(
            (f) => f >= c.minFreqMhz && f <= c.maxFreqMhz
          );
          const pool = valid.length ? valid : c.availableFreqs;
          const baseIdx = Math.min(
            pool.length - 1,
            Math.max(0, Math.round(idxRatio * (pool.length - 1) + (Math.random() - 0.5) * 1.4))
          );
          return { ...c, currentFreqMhz: pool[baseIdx] };
        });

        const gpuPool = prev.gpu.availableFreqs.filter(
          (f) => f >= prev.gpu.minFreqMhz && f <= prev.gpu.maxFreqMhz
        );
        const gPool = gpuPool.length ? gpuPool : prev.gpu.availableFreqs;
        const gpuTarget =
          prev.gpu.governor === 'performance' || prev.tweaks.gpuGovernorPerformance
            ? 0.88
            : activeSessionId
              ? 0.74
              : 0.34;
        const gpuIdx = Math.min(
          gPool.length - 1,
          Math.max(0, Math.round(gpuTarget * (gPool.length - 1) + (Math.random() - 0.5) * 1.2))
        );
        const nextGpuLoad = Math.max(
          8,
          Math.min(98, Math.round(gpuTarget * 88 + (Math.random() - 0.5) * 14))
        );

        let nextSessions = prev.sessions;
        if (activeSessionId) {
          nextSessions = prev.sessions.map((s) => {
            if (s.id !== activeSessionId) return s;
            const profile = prev.gameProfiles[s.packageName];
            const cap = profile?.fpsCap && profile.fpsCap > 0 ? profile.fpsCap : 90;
            const perfBonus = (profile?.gpuPerf ? 4 : 0) + (profile?.cpuPerf ? 3 : 0);
            const rawFps = Math.round(
              Math.min(cap, Math.max(26, cap - 5 + perfBonus + (Math.random() - 0.45) * 9))
            );
            const sample = {
              timestamp: Date.now(),
              fps: rawFps,
              cpuLoad: Math.round(52 + Math.random() * 28),
              gpuLoad: nextGpuLoad,
              tempC: Number((39 + Math.random() * 3.5).toFixed(1)),
            };
            const samples = [...s.samples.slice(-59), sample];
            const avgFps = Number(
              (samples.reduce((acc, item) => acc + item.fps, 0) / samples.length).toFixed(1)
            );
            const minFps = Math.min(...samples.map((x) => x.fps));
            const maxFps = Math.max(...samples.map((x) => x.fps));
            const avgTempC = Number(
              (samples.reduce((acc, item) => acc + item.tempC, 0) / samples.length).toFixed(1)
            );
            return { ...s, samples, avgFps, minFps, maxFps, avgTempC };
          });
        }

        return {
          ...prev,
          cpuClusters: updatedClusters,
          gpu: {
            ...prev.gpu,
            currentFreqMhz: gPool[gpuIdx],
            loadPercent: nextGpuLoad,
            tempC: Number((35 + nextGpuLoad * 0.11).toFixed(1)),
          },
          sessions: nextSessions,
        };
      });
    }, 1500);

    return () => window.clearInterval(interval);
  }, [activeSessionId, persisted.tweaks]);

  const t = useCallback(
    (key: TranslationKey): string => translations[persisted.language][key] ?? translations.en[key],
    [persisted.language]
  );

  const setActiveTab = useCallback((tab: MainTab) => {
    setActiveTabState(tab);
    if (tab === 'HOME') setTweakRoute('DASHBOARD');
    if (tab === 'TWEAK') setTweakRoute('TWEAK');
    if (tab === 'SETTINGS') setSettingsRoute('ROOT');
  }, []);

  const navigateToTool = useCallback((route: TweakSubRoute) => {
    setDrawerOpen(false);
    if (route === 'DASHBOARD') {
      setActiveTabState('HOME');
      setTweakRoute('DASHBOARD');
      return;
    }
    setActiveTabState('TWEAK');
    setTweakRoute(route);
  }, []);

  const logHistory = useCallback((action: string, detail: string, requiresRoot = false) => {
    const entry: TweakHistoryEntry = {
      id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: Date.now(),
      action,
      detail,
      requiresRoot,
    };
    setPersisted((prev) => ({
      ...prev,
      history: [entry, ...prev.history].slice(0, 60),
    }));
  }, []);

  const setLanguage = useCallback((language: AppLanguage) => {
    setPersisted((prev) => ({ ...prev, language }));
  }, []);

  const setRootGranted = useCallback(
    (rootGranted: boolean) => {
      setPersisted((prev) => ({ ...prev, rootGranted }));
      showToast(
        rootGranted ? 'Simulated Root access enabled' : 'Switched to Limited Mode',
        rootGranted ? 'success' : 'warning'
      );
    },
    [showToast]
  );

  const setShizukuGranted = useCallback(
    (shizukuGranted: boolean) => {
      setPersisted((prev) => ({ ...prev, shizukuGranted }));
      showToast(
        shizukuGranted ? 'Shizuku bridge authorized' : 'Shizuku bridge disconnected',
        'info'
      );
    },
    [showToast]
  );

  const cleanRam = useCallback(() => {
    if (isCleaningRam) return;
    setIsCleaningRam(true);
    window.setTimeout(() => {
      const freedMb = Math.round(380 + Math.random() * 540);
      const freedGb = freedMb / 1024;
      setTelemetry((prev) => ({
        ...prev,
        usedRamGb: Math.max(prev.totalRamGb * 0.28, Number((prev.usedRamGb - freedGb).toFixed(2))),
      }));
      const label = freedMb >= 1024 ? `${(freedMb / 1024).toFixed(2)} GB` : `${freedMb} MB`;
      setPersisted((prev) => ({ ...prev, lastFreedLabel: label }));
      logHistory('RAM Cleaner', `Freed ${label} cached background memory`, false);
      showToast(`RAM cleaned — freed ${label}`, 'success');
      setIsCleaningRam(false);
    }, 850);
  }, [isCleaningRam, logHistory, showToast]);

  const updateAppearance = useCallback((patch: Partial<AppearanceSettings>) => {
    setPersisted((prev) => ({
      ...prev,
      appearance: { ...prev.appearance, ...patch },
    }));
  }, []);

  const updateCrosshair = useCallback((patch: Partial<CrosshairSettings>) => {
    setPersisted((prev) => ({
      ...prev,
      crosshair: { ...prev.crosshair, ...patch },
    }));
  }, []);

  const updateFpsOverlay = useCallback((patch: Partial<FpsOverlaySettings>) => {
    setPersisted((prev) => ({
      ...prev,
      fpsOverlay: { ...prev.fpsOverlay, ...patch },
    }));
  }, []);

  const updateTweak = useCallback(
    <K extends keyof TweakState>(key: K, value: TweakState[K], label?: string) => {
      setPersisted((prev) => ({
        ...prev,
        tweaks: { ...prev.tweaks, [key]: value },
      }));
      if (label) {
        logHistory(label, `${String(key)} -> ${String(value)}`, false);
      }
    },
    [logHistory]
  );

  const resetTweaks = useCallback(() => {
    setPersisted((prev) => ({ ...prev, tweaks: getDefaultTweakState() }));
    logHistory('Factory Reset', 'Restored all system tweaks to default values', false);
    showToast('System tweaks reset to defaults', 'info');
  }, [logHistory, showToast]);

  const clearHistory = useCallback(() => {
    setPersisted((prev) => ({ ...prev, history: [] }));
    showToast('Tweak history cleared', 'info');
  }, [showToast]);

  const toggleGameFavorite = useCallback((packageName: string) => {
    setPersisted((prev) => ({
      ...prev,
      games: prev.games.map((g) =>
        g.packageName === packageName ? { ...g, favorite: !g.favorite } : g
      ),
    }));
  }, []);

  const getGameProfile = useCallback(
    (packageName: string): GameProfileConfig =>
      persisted.gameProfiles[packageName] || createDefaultGameProfile(packageName, 'MID'),
    [persisted.gameProfiles]
  );

  const updateGameProfile = useCallback(
    (packageName: string, patch: Partial<GameProfileConfig>) => {
      setPersisted((prev) => {
        const current = prev.gameProfiles[packageName] || createDefaultGameProfile(packageName);
        return {
          ...prev,
          gameProfiles: {
            ...prev.gameProfiles,
            [packageName]: { ...current, ...patch },
          },
        };
      });
    },
    []
  );

  const applyGamePreset = useCallback(
    (packageName: string, preset: GameProfilePreset) => {
      const next = createDefaultGameProfile(packageName, preset);
      setPersisted((prev) => ({
        ...prev,
        gameProfiles: { ...prev.gameProfiles, [packageName]: next },
      }));
      logHistory('Game Profile Preset', `Applied ${preset} preset to ${packageName}`, true);
      showToast(`Applied ${preset} profile`, 'success');
    },
    [logHistory, showToast]
  );

  const compileGameArt = useCallback(
    (packageName: string) => {
      updateGameProfile(packageName, { compiledSpeed: true });
      logHistory('ART Compiler', `cmd package compile -m speed ${packageName}`, true);
      showToast(`Compiled ${packageName} with speed profile`, 'success');
    },
    [logHistory, showToast, updateGameProfile]
  );

  const launchGame = useCallback(
    (packageName: string) => {
      const game = persisted.games.find((g) => g.packageName === packageName);
      if (!game) return;
      const profile = getGameProfile(packageName);
      const sessId = `sess-${Date.now()}`;
      const startFps = profile.fpsCap > 0 ? Math.min(profile.fpsCap, 60) : 60;
      const newSession: GameSession = {
        id: sessId,
        packageName,
        gameName: game.name,
        startedAt: Date.now(),
        endedAt: null,
        avgFps: startFps,
        minFps: startFps - 3,
        maxFps: startFps,
        avgTempC: telemetry.cpuTempC,
        samples: [
          {
            timestamp: Date.now(),
            fps: startFps,
            cpuLoad: 58,
            gpuLoad: 72,
            tempC: telemetry.cpuTempC,
          },
        ],
      };

      setPersisted((prev) => ({
        ...prev,
        games: prev.games.map((g) =>
          g.packageName === packageName
            ? { ...g, lastPlayedAt: Date.now(), playCount: g.playCount + 1 }
            : g
        ),
        sessions: [newSession, ...prev.sessions],
      }));
      setActiveSessionId(sessId);
      logHistory(
        'Game Launch',
        `Launched ${game.name} (${profile.preset}, ${profile.resolutionScale}% res)`,
        false
      );
      showToast(`Launched ${game.name} — FPS monitor active`, 'success');
    },
    [getGameProfile, logHistory, persisted.games, showToast, telemetry.cpuTempC]
  );

  const stopActiveSession = useCallback(() => {
    if (!activeSessionId) return;
    setPersisted((prev) => ({
      ...prev,
      sessions: prev.sessions.map((s) =>
        s.id === activeSessionId ? { ...s, endedAt: Date.now() } : s
      ),
    }));
    setActiveSessionId(null);
    showToast('Game session saved to Monitor history', 'info');
  }, [activeSessionId, showToast]);

  const deleteSession = useCallback(
    (sessionId: string) => {
      if (activeSessionId === sessionId) setActiveSessionId(null);
      setPersisted((prev) => ({
        ...prev,
        sessions: prev.sessions.filter((s) => s.id !== sessionId),
      }));
      showToast('Session log removed', 'info');
    },
    [activeSessionId, showToast]
  );

  const exportProfilesJson = useCallback(() => {
    const payload = {
      app: 'AetherX',
      version: '3.12.0',
      exportedAt: new Date().toISOString(),
      tweaks: persisted.tweaks,
      gameProfiles: persisted.gameProfiles,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'AetherX_game_profiles.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported AetherX_game_profiles.json', 'success');
  }, [persisted.gameProfiles, persisted.tweaks, showToast]);

  const importProfilesJson = useCallback(
    (rawJson: string): { ok: boolean; count: number; error?: string } => {
      try {
        const parsed = JSON.parse(rawJson) as {
          gameProfiles?: Record<string, GameProfileConfig>;
          tweaks?: Partial<TweakState>;
        };
        if (!parsed || typeof parsed !== 'object' || !parsed.gameProfiles) {
          return { ok: false, count: 0, error: 'Missing gameProfiles object in JSON.' };
        }
        const keys = Object.keys(parsed.gameProfiles);
        setPersisted((prev) => ({
          ...prev,
          gameProfiles: { ...prev.gameProfiles, ...parsed.gameProfiles },
          tweaks: parsed.tweaks ? { ...prev.tweaks, ...parsed.tweaks } : prev.tweaks,
        }));
        logHistory('Import Backup', `Imported ${keys.length} game profiles from JSON`, false);
        showToast(`Imported ${keys.length} game profiles`, 'success');
        return { ok: true, count: keys.length };
      } catch (err) {
        return {
          ok: false,
          count: 0,
          error: err instanceof Error ? err.message : 'Invalid JSON syntax',
        };
      }
    },
    [logHistory, showToast]
  );

  const isPro = useMemo(() => {
    if (persisted.license.status !== 'ACTIVE') return false;
    if (persisted.license.expiresAt && persisted.license.expiresAt < Date.now()) return false;
    return true;
  }, [persisted.license]);

  const remainingPresetsToday = useMemo(() => {
    if (isPro) return 999;
    const baseDaily = 3;
    return Math.max(
      0,
      baseDaily - persisted.dailyBonus.dailyFreePresetsUsed + persisted.dailyBonus.bonusCredits
    );
  }, [isPro, persisted.dailyBonus]);

  const updateCpuCluster = useCallback(
    (clusterId: string, patch: Partial<CpuCluster>) => {
      setPersisted((prev) => ({
        ...prev,
        cpuClusters: prev.cpuClusters.map((c) => (c.id === clusterId ? { ...c, ...patch } : c)),
      }));
      logHistory('Kernel CPU', `Updated ${clusterId} tuning parameters`, true);
    },
    [logHistory]
  );

  const updateGpu = useCallback(
    (patch: Partial<GpuDevfreq>) => {
      setPersisted((prev) => ({
        ...prev,
        gpu: { ...prev.gpu, ...patch },
      }));
      logHistory('Kernel GPU', 'Updated Adreno devfreq ceiling/governor', true);
    },
    [logHistory]
  );

  const applyKernelPreset = useCallback(
    (preset: 'BATTERY' | 'BALANCED' | 'PERFORMANCE'): boolean => {
      if (!isPro && remainingPresetsToday <= 0) {
        showToast('Daily preset quota exhausted. Claim Daily Bonus or watch reward!', 'warning');
        return false;
      }

      setPersisted((prev) => {
        const nextClusters = prev.cpuClusters.map((c) => {
          const freqs = c.availableFreqs;
          if (preset === 'BATTERY') {
            return {
              ...c,
              governor: 'powersave' as CpuGovernor,
              minFreqMhz: freqs[0],
              maxFreqMhz: freqs[Math.floor(freqs.length * 0.55)],
            };
          }
          if (preset === 'PERFORMANCE') {
            return {
              ...c,
              governor: 'performance' as CpuGovernor,
              minFreqMhz: freqs[Math.floor(freqs.length * 0.35)],
              maxFreqMhz: freqs[freqs.length - 1],
            };
          }
          return {
            ...c,
            governor: 'schedutil' as CpuGovernor,
            minFreqMhz: freqs[1] ?? freqs[0],
            maxFreqMhz: freqs[freqs.length - 1],
          };
        });

        const gpuFreqs = prev.gpu.availableFreqs;
        const nextGpu: GpuDevfreq =
          preset === 'BATTERY'
            ? {
                ...prev.gpu,
                governor: 'powersave',
                minFreqMhz: gpuFreqs[0],
                maxFreqMhz: gpuFreqs[Math.floor(gpuFreqs.length * 0.6)],
              }
            : preset === 'PERFORMANCE'
              ? {
                  ...prev.gpu,
                  governor: 'performance',
                  minFreqMhz: gpuFreqs[2] ?? gpuFreqs[0],
                  maxFreqMhz: gpuFreqs[gpuFreqs.length - 1],
                }
              : {
                  ...prev.gpu,
                  governor: 'msm-adreno-tz',
                  minFreqMhz: gpuFreqs[0],
                  maxFreqMhz: gpuFreqs[gpuFreqs.length - 1],
                };

        const consumeBonus = !isPro && prev.dailyBonus.dailyFreePresetsUsed >= 3;
        return {
          ...prev,
          cpuClusters: nextClusters,
          gpu: nextGpu,
          dailyBonus: isPro
            ? prev.dailyBonus
            : {
                ...prev.dailyBonus,
                dailyFreePresetsUsed: consumeBonus
                  ? prev.dailyBonus.dailyFreePresetsUsed
                  : prev.dailyBonus.dailyFreePresetsUsed + 1,
                bonusCredits: consumeBonus
                  ? Math.max(0, prev.dailyBonus.bonusCredits - 1)
                  : prev.dailyBonus.bonusCredits,
              },
        };
      });
      logHistory('Kernel Preset', `Applied ${preset} kernel preset`, true);
      showToast(`Applied ${preset} kernel preset`, 'success');
      return true;
    },
    [isPro, logHistory, remainingPresetsToday, showToast]
  );

  const updateBlockDevice = useCallback(
    (name: string, patch: { scheduler?: string; readAheadKb?: number }) => {
      setPersisted((prev) => ({
        ...prev,
        kernelTools: {
          ...prev.kernelTools,
          blockDevices: prev.kernelTools.blockDevices.map((d) =>
            d.name === name ? { ...d, ...patch } : d
          ),
        },
      }));
      logHistory('Block I/O', `Updated ${name} (${patch.scheduler ?? ''} ${patch.readAheadKb ?? ''}KB)`, true);
    },
    [logHistory]
  );

  const updateKernelTools = useCallback(
    (patch: Partial<KernelToolsState>) => {
      setPersisted((prev) => ({
        ...prev,
        kernelTools: { ...prev.kernelTools, ...patch },
      }));
      logHistory('Kernel VM/Net', 'Updated TCP congestion / VM sysctl parameter', true);
    },
    [logHistory]
  );

  const toggleFreezeApp = useCallback(
    (packageName: string) => {
      setPersisted((prev) => ({
        ...prev,
        apps: prev.apps.map((app) =>
          app.packageName === packageName
            ? { ...app, frozen: !app.frozen, running: !app.frozen ? false : app.running }
            : app
        ),
      }));
      logHistory('App Manager', `Toggled freeze state for ${packageName}`, true);
      showToast(`Updated package state: ${packageName}`, 'info');
    },
    [logHistory, showToast]
  );

  const forceStopApp = useCallback(
    (packageName: string) => {
      setPersisted((prev) => ({
        ...prev,
        apps: prev.apps.map((app) =>
          app.packageName === packageName ? { ...app, running: false } : app
        ),
      }));
      logHistory('App Manager', `am force-stop ${packageName}`, true);
      showToast(`Force-stopped ${packageName}`, 'success');
    },
    [logHistory, showToast]
  );

  const clearAppCache = useCallback(
    (packageName: string) => {
      setPersisted((prev) => ({
        ...prev,
        apps: prev.apps.map((app) =>
          app.packageName === packageName ? { ...app, cacheMb: 0 } : app
        ),
      }));
      logHistory('App Manager', `Cleared cache for ${packageName}`, true);
      showToast(`Cleared cache for ${packageName}`, 'success');
    },
    [logHistory, showToast]
  );

  const updateBuildProp = useCallback(
    (partition: PropPartition, key: string, newValue: string) => {
      setPersisted((prev) => {
        const existing = prev.buildProps.find(
          (p) => p.partition === partition && p.key === key
        );
        const backup: BuildPropBackup | null = existing
          ? {
              id: `bkp-${Date.now()}`,
              timestamp: Date.now(),
              partition,
              key,
              oldValue: existing.value,
              newValue,
            }
          : null;
        return {
          ...prev,
          buildProps: prev.buildProps.map((p) =>
            p.partition === partition && p.key === key ? { ...p, value: newValue } : p
          ),
          buildPropBackups: backup
            ? [backup, ...prev.buildPropBackups].slice(0, 30)
            : prev.buildPropBackups,
        };
      });
      logHistory('Build.prop', `/${partition}/build.prop: ${key}=${newValue}`, true);
      showToast(`Updated ${key} in /${partition}/build.prop`, 'success');
    },
    [logHistory, showToast]
  );

  const restoreBuildPropBackup = useCallback(
    (backupId: string) => {
      const target = persisted.buildPropBackups.find((b) => b.id === backupId);
      if (!target) return;
      setPersisted((prev) => ({
        ...prev,
        buildProps: prev.buildProps.map((p) =>
          p.partition === target.partition && p.key === target.key
            ? { ...p, value: target.oldValue }
            : p
        ),
      }));
      logHistory('Build.prop Restore', `Restored ${target.key}=${target.oldValue}`, true);
      showToast(`Restored ${target.key} to ${target.oldValue}`, 'success');
    },
    [logHistory, persisted.buildPropBackups, showToast]
  );

  const claimDailyBonus = useCallback(() => {
    const today = todayIso();
    if (persisted.dailyBonus.lastClaimDate === today) {
      showToast('Daily bonus already claimed today', 'info');
      return;
    }
    const nextDay = (persisted.dailyBonus.streakDay % 7) + 1;
    const reward = nextDay >= 7 ? 7 : nextDay >= 4 ? 4 : 3;
    setPersisted((prev) => ({
      ...prev,
      dailyBonus: {
        ...prev.dailyBonus,
        streakDay: nextDay,
        lastClaimDate: today,
        bonusCredits: prev.dailyBonus.bonusCredits + reward,
      },
    }));
    showToast(`Claimed Day ${nextDay} streak: +${reward} preset credits!`, 'success');
  }, [persisted.dailyBonus, showToast]);

  const grantAdCredit = useCallback(() => {
    setPersisted((prev) => ({
      ...prev,
      dailyBonus: {
        ...prev.dailyBonus,
        bonusCredits: prev.dailyBonus.bonusCredits + 2,
      },
    }));
    showToast('+2 Preset Credits rewarded', 'success');
  }, [showToast]);

  const activateLicense = useCallback(
    (rawCode: string): { ok: boolean; message: string } => {
      const nowMs = Date.now();
      if (persisted.license.lockedUntil && persisted.license.lockedUntil > nowMs) {
        const secs = Math.ceil((persisted.license.lockedUntil - nowMs) / 1000);
        return {
          ok: false,
          message: `Too many invalid attempts. Locked for ${secs}s.`,
        };
      }
      const normalized = rawCode.trim().toUpperCase();
      if (!normalized) {
        return { ok: false, message: 'Please enter a license key.' };
      }

      const valid =
        VALID_DEMO_LICENSE_CODES.includes(normalized) || /^AETHERX-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(normalized);

      if (!valid) {
        const attempts = persisted.license.failedAttempts + 1;
        const lockedUntil = attempts >= 5 ? nowMs + 60_000 : null;
        setPersisted((prev) => ({
          ...prev,
          license: {
            ...prev.license,
            failedAttempts: attempts >= 5 ? 0 : attempts,
            lockedUntil,
          },
        }));
        return {
          ok: false,
          message: lockedUntil
            ? 'Invalid code. Rate-limited for 60 seconds.'
            : `Invalid license code (${attempts}/5 attempts). Try AETHERX-PRO-2025`,
        };
      }

      setPersisted((prev) => ({
        ...prev,
        license: {
          status: 'ACTIVE',
          code: normalized,
          activatedAt: nowMs,
          expiresAt: nowMs + 1000 * 60 * 60 * 24 * 30,
          failedAttempts: 0,
          lockedUntil: null,
        },
      }));
      logHistory('Membership', `Activated Pro license ${normalized}`, false);
      showToast('AetherX Pro Membership Activated!', 'success');
      return { ok: true, message: 'AetherX Pro activated for 30 days.' };
    },
    [logHistory, persisted.license, showToast]
  );

  const deactivateLicense = useCallback(() => {
    setPersisted((prev) => ({
      ...prev,
      license: {
        status: 'INACTIVE',
        code: null,
        activatedAt: null,
        expiresAt: null,
        failedAttempts: 0,
        lockedUntil: null,
      },
    }));
    showToast('License unlinked from this device', 'info');
  }, [showToast]);

  const activeSession = useMemo(
    () => persisted.sessions.find((s) => s.id === activeSessionId) ?? null,
    [activeSessionId, persisted.sessions]
  );

  const value: AetherContextValue = {
    activeTab,
    setActiveTab,
    tweakRoute,
    setTweakRoute,
    settingsRoute,
    setSettingsRoute,
    drawerOpen,
    setDrawerOpen,
    navigateToTool,
    language: persisted.language,
    setLanguage,
    t,
    deviceId,
    rootGranted: persisted.rootGranted,
    setRootGranted,
    shizukuGranted: persisted.shizukuGranted,
    setShizukuGranted,
    telemetry,
    isCleaningRam,
    lastFreedLabel: persisted.lastFreedLabel,
    cleanRam,
    appearance: persisted.appearance,
    updateAppearance,
    crosshair: persisted.crosshair,
    updateCrosshair,
    fpsOverlay: persisted.fpsOverlay,
    updateFpsOverlay,
    tweaks: persisted.tweaks,
    updateTweak,
    resetTweaks,
    history: persisted.history,
    clearHistory,
    logHistory,
    games: persisted.games,
    toggleGameFavorite,
    gameProfiles: persisted.gameProfiles,
    getGameProfile,
    updateGameProfile,
    applyGamePreset,
    compileGameArt,
    sessions: persisted.sessions,
    activeSession,
    launchGame,
    stopActiveSession,
    deleteSession,
    exportProfilesJson,
    importProfilesJson,
    cpuClusters: persisted.cpuClusters,
    updateCpuCluster,
    gpu: persisted.gpu,
    updateGpu,
    applyKernelPreset,
    kernelTools: persisted.kernelTools,
    updateBlockDevice,
    updateKernelTools,
    apps: persisted.apps,
    toggleFreezeApp,
    forceStopApp,
    clearAppCache,
    buildProps: persisted.buildProps,
    buildPropBackups: persisted.buildPropBackups,
    updateBuildProp,
    restoreBuildPropBackup,
    dailyBonus: persisted.dailyBonus,
    remainingPresetsToday,
    isPro,
    claimDailyBonus,
    grantAdCredit,
    license: persisted.license,
    activateLicense,
    deactivateLicense,
    toasts,
    showToast,
  };

  return <AetherContext.Provider value={value}>{children}</AetherContext.Provider>;
};

export function useAether(): AetherContextValue {
  const ctx = useContext(AetherContext);
  if (!ctx) {
    throw new Error('useAether must be used within AetherProvider');
  }
  return ctx;
}
