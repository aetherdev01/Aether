export type MainTab = 'HOME' | 'TWEAK' | 'GAME' | 'SETTINGS';

export type TweakSubRoute =
  | 'DASHBOARD'
  | 'TWEAK'
  | 'GAME_LIBRARY'
  | 'GAME_PROFILE'
  | 'GAME_MONITOR'
  | 'V310_CENTER'
  | 'DEVICE_HEALTH'
  | 'APP_MANAGER'
  | 'KERNEL_MANAGER'
  | 'BUILD_PROP'
  | 'ROOT_MONITOR'
  | 'KERNEL_TOOLS'
  | 'TERMINAL'
  | 'POWER';

export type SettingsSubRoute = 'ROOT' | 'MEMBERSHIP' | 'ABOUT' | 'PERMISSIONS';

export type AppLanguage = 'en' | 'id';
export type ThemeMode = 'LIGHT' | 'DARK' | 'SYSTEM';

export type CpuGovernor =
  | 'schedutil'
  | 'performance'
  | 'powersave'
  | 'ondemand'
  | 'conservative';

export type GameProfilePreset = 'LOW' | 'MID' | 'BOOST';

export type CrosshairStyle =
  | 'CROSS'
  | 'DOT'
  | 'CIRCLE'
  | 'CIRCLE_DOT'
  | 'PLUS_GAP'
  | 'X_SHAPE'
  | 'CROSS_DOT'
  | 'T_SHAPE'
  | 'DIAMOND'
  | 'SQUARE'
  | 'CHEVRON'
  | 'DOUBLE_RING'
  | 'PLUS'
  | 'BULLET'
  | 'CIRCLE_PLUS'
  | 'TICK_CROSS'
  | 'CIRCLE_DOT_TICKS'
  | 'CIRCLE_CROSS_TICKS';

export interface TweakState {
  pointerSpeed: number; // -7..7
  touchResponseOverride: boolean;
  forceMaxRefreshRate: boolean;
  lockOrientation: boolean;
  gameMode: boolean;
  cpuGovernor: CpuGovernor;
  swappinessOverride: boolean;
  swappinessValue: number;
  gpuGovernorPerformance: boolean;
  thermalThrottleOverride: boolean;
  ioSchedulerLowLatency: boolean;
  vmHeapBoost: boolean;
  disableDoze: boolean;
}

export interface GameProfileConfig {
  packageName: string;
  preset: GameProfilePreset;
  cpuPerf: boolean;
  gpuPerf: boolean;
  touchBoost: boolean;
  maxRefreshRate: boolean;
  dndOnLaunch: boolean;
  clearBgOnLaunch: boolean;
  thermalRelax: boolean;
  resolutionScale: number; // 100 | 90 | 85 | 80 | 75 | 70
  fpsCap: number; // 0 (Auto) | 30 | 40 | 60 | 90 | 120
  compiledSpeed: boolean;
}

export interface GameEntry {
  packageName: string;
  name: string;
  category: string;
  iconColor: string;
  shortTag: string;
  favorite: boolean;
  lastPlayedAt: number | null;
  playCount: number;
}

export interface FpsSample {
  timestamp: number;
  fps: number;
  cpuLoad: number;
  gpuLoad: number;
  tempC: number;
}

export interface GameSession {
  id: string;
  packageName: string;
  gameName: string;
  startedAt: number;
  endedAt: number | null;
  avgFps: number;
  minFps: number;
  maxFps: number;
  avgTempC: number;
  samples: FpsSample[];
}

export interface CpuCluster {
  id: string;
  name: string;
  cores: number[];
  minFreqMhz: number;
  maxFreqMhz: number;
  availableFreqs: number[];
  governor: CpuGovernor;
  availableGovernors: CpuGovernor[];
  currentFreqMhz: number;
}

export interface GpuDevfreq {
  model: string;
  minFreqMhz: number;
  maxFreqMhz: number;
  availableFreqs: number[];
  governor: string;
  availableGovernors: string[];
  currentFreqMhz: number;
  loadPercent: number;
  tempC: number;
}

export interface KernelToolsState {
  blockDevices: {
    name: string;
    scheduler: string;
    availableSchedulers: string[];
    readAheadKb: number;
  }[];
  tcpCongestion: string;
  availableTcp: string[];
  swappiness: number;
  vfsCachePressure: number;
  zramSizeGb: number;
  zramUsedMb: number;
  zramAlgorithm: string;
}

export type AppCategory = 'THIRD_PARTY' | 'BLOATWARE';

export interface AppManagerEntry {
  packageName: string;
  name: string;
  version: string;
  vendor: string;
  category: AppCategory;
  sizeMb: number;
  frozen: boolean;
  running: boolean;
  cacheMb: number;
}

export type PropPartition = 'system' | 'vendor' | 'product' | 'system_ext';

export interface BuildPropEntry {
  key: string;
  value: string;
  partition: PropPartition;
  description: string;
}

export interface BuildPropBackup {
  id: string;
  timestamp: number;
  partition: PropPartition;
  key: string;
  oldValue: string;
  newValue: string;
}

export interface TweakHistoryEntry {
  id: string;
  timestamp: number;
  action: string;
  detail: string;
  requiresRoot: boolean;
}

export interface CrosshairSettings {
  enabled: boolean;
  style: CrosshairStyle;
  color: string;
  size: number; // 12..80
  rotation: number; // 0..360
  offsetX: number; // -200..200
  offsetY: number; // -200..200
  opacity: number; // 0.3..1
}

export interface AppearanceSettings {
  themeMode: ThemeMode;
  blurStrength: number; // 0, 25, 50, 75, 100
  glassIntensity: number; // 0, 25, 50, 75, 100
  lowEndMode: boolean;
  reduceMotion: boolean;
  hapticsEnabled: boolean;
}

export interface FpsOverlaySettings {
  enabled: boolean;
  showTemp: boolean;
  showCpuGpu: boolean;
  compact: boolean;
}

export interface DailyBonusState {
  streakDay: number; // 0..7
  lastClaimDate: string | null; // YYYY-MM-DD
  bonusCredits: number;
  dailyFreePresetsUsed: number;
  lastQuotaDate: string; // YYYY-MM-DD
}

export type LicenseStatus = 'INACTIVE' | 'ACTIVE' | 'EXPIRED';

export interface LicenseState {
  status: LicenseStatus;
  code: string | null;
  activatedAt: number | null;
  expiresAt: number | null;
  failedAttempts: number;
  lockedUntil: number | null;
}

export interface DeviceInfoSnapshot {
  model: string;
  manufacturer: string;
  soc: string;
  kernelVersion: string;
  androidVersion: string;
  displayResolution: string;
  refreshRateHz: number;
  gpuRenderer: string;
  totalRamGb: number;
  usedRamGb: number;
  totalStorageGb: number;
  usedStorageGb: number;
  batteryLevel: number;
  batteryCharging: boolean;
  batteryTempC: number;
  batteryVoltageMv: number;
  batteryHealth: string;
  cpuTempC: number;
  coreLoads: number[]; // 8 cores
}

export interface ToastItem {
  id: string;
  message: string;
  tone: 'info' | 'success' | 'warning' | 'danger';
}
