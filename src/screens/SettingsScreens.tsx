import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BadgeCheck,
  Check,
  ChevronRight,
  Copy,
  Crosshair,
  Crown,
  ExternalLink,
  Gift,
  Globe,
  Info,
  KeyRound,
  Lock,
  Palette,
  RotateCcw,
  ShieldCheck,
  Sliders,
} from 'lucide-react';
import {
  AetherCard,
  LiquidSlider,
  LiquidToggle,
  PopupDialog,
  SectionHeader,
  SteppedSlider,
} from '../components/AetherControls';
import { CROSSHAIR_STYLES, CrosshairSvg } from '../components/CrosshairSvg';
import { useAether } from '../context/AetherContext';
import { CROSSHAIR_COLORS } from '../data/catalog';
import type { ThemeMode } from '../types/aether';

const BLUR_STEPS = [
  { value: 0, label: 'Off' },
  { value: 25, label: 'Soft' },
  { value: 50, label: 'Balanced' },
  { value: 75, label: 'Strong' },
  { value: 100, label: 'Ultra' },
];

const GLASS_STEPS = [
  { value: 0, label: 'Clear' },
  { value: 25, label: 'Thin' },
  { value: 50, label: 'Balanced' },
  { value: 75, label: 'Dense' },
  { value: 100, label: 'Solid' },
];

export const SettingsRootScreen: React.FC = () => {
  const {
    t,
    language,
    setLanguage,
    appearance,
    updateAppearance,
    crosshair,
    updateCrosshair,
    fpsOverlay,
    updateFpsOverlay,
    setSettingsRoute,
    isPro,
    rootGranted,
  } = useAether();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display font-bold text-xl sm:text-2xl text-[var(--aether-text)]">
          {t('navSettings')}
        </h1>
        <p className="text-xs text-[var(--aether-text-muted)] mt-0.5">
          Personalize Liquid Glass rendering, crosshair overlay, floating HUD, language, and access.
        </p>
      </div>

      {/* Quick Sub-pages Navigation */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => setSettingsRoute('MEMBERSHIP')}
          className="p-4 rounded-2xl aether-card text-left flex items-center justify-between gap-3 hover:border-[var(--aether-accent)] cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--aether-premium-soft)',
                color: 'var(--aether-premium)',
              }}
            >
              <Crown className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-[var(--aether-text)] truncate">
                {t('settingsMembership')}
              </div>
              <div className="text-xs text-[var(--aether-text-muted)]">
                {isPro ? 'Pro Active' : 'Free · Daily Bonus'}
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[var(--aether-text-muted)] shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => setSettingsRoute('PERMISSIONS')}
          className="p-4 rounded-2xl aether-card text-left flex items-center justify-between gap-3 hover:border-[var(--aether-accent)] cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: rootGranted
                  ? 'var(--aether-accent-soft)'
                  : 'rgba(214,47,47,0.12)',
                color: rootGranted ? 'var(--aether-accent)' : 'var(--aether-danger)',
              }}
            >
              {rootGranted ? <ShieldCheck className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-[var(--aether-text)] truncate">
                {t('settingsPermissions')}
              </div>
              <div className="text-xs text-[var(--aether-text-muted)]">
                {rootGranted ? t('rootActive') : t('limitedMode')}
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[var(--aether-text-muted)] shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => setSettingsRoute('ABOUT')}
          className="p-4 rounded-2xl aether-card text-left flex items-center justify-between gap-3 hover:border-[var(--aether-accent)] cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--aether-accent-soft)',
                color: 'var(--aether-accent)',
              }}
            >
              <Info className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-[var(--aether-text)] truncate">
                {t('settingsAbout')}
              </div>
              <div className="text-xs text-[var(--aether-text-muted)]">
                v3.12.0 · @getkecill127
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[var(--aether-text-muted)] shrink-0" />
        </button>
      </div>

      {/* Language & Appearance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <AetherCard>
          <SectionHeader
            title={t('settingsAppearance')}
            subtitle="Organic sage-forest theme & real-time Liquid Glass shaders"
            icon={<Palette className="w-4 h-4" />}
          />

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--aether-text-muted)] mb-2">
                Theme Mode
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'LIGHT', label: t('themeLight') },
                    { id: 'DARK', label: t('themeDark') },
                    { id: 'SYSTEM', label: t('themeSystem') },
                  ] as { id: ThemeMode; label: string }[]
                ).map((mode) => {
                  const active = appearance.themeMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => updateAppearance({ themeMode: mode.id })}
                      className="min-h-[40px] rounded-xl text-xs font-semibold border cursor-pointer"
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
                      {mode.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <SteppedSlider
              label={t('blurStrength')}
              value={appearance.blurStrength}
              steps={BLUR_STEPS}
              onChange={(blurStrength) => updateAppearance({ blurStrength })}
            />

            <SteppedSlider
              label={t('glassIntensity')}
              value={appearance.glassIntensity}
              steps={GLASS_STEPS}
              onChange={(glassIntensity) => updateAppearance({ glassIntensity })}
            />

            <div className="divide-y divide-[var(--aether-stroke-soft)] border-t border-[var(--aether-stroke-soft)] pt-2">
              <LiquidToggle
                label={t('adaptivePerformance')}
                description="Cap glass blur & disable heavy animations for low-end devices."
                checked={appearance.lowEndMode}
                onChange={(lowEndMode) => updateAppearance({ lowEndMode })}
              />
              <LiquidToggle
                label={t('reduceMotion')}
                checked={appearance.reduceMotion}
                onChange={(reduceMotion) => updateAppearance({ reduceMotion })}
              />
              <LiquidToggle
                label={t('haptics')}
                checked={appearance.hapticsEnabled}
                onChange={(hapticsEnabled) => updateAppearance({ hapticsEnabled })}
              />
            </div>
          </div>
        </AetherCard>

        <div className="space-y-4">
          {/* Language */}
          <AetherCard>
            <SectionHeader
              title={t('settingsLanguage')}
              subtitle="Bilingual UI dictionary (English / Bahasa Indonesia)"
              icon={<Globe className="w-4 h-4" />}
            />
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { id: 'en' as const, label: 'English (US)' },
                { id: 'id' as const, label: 'Bahasa Indonesia' },
              ].map((lang) => {
                const active = language === lang.id;
                return (
                  <button
                    key={lang.id}
                    type="button"
                    onClick={() => setLanguage(lang.id)}
                    className="min-h-[42px] px-3 rounded-xl text-xs font-semibold border flex items-center justify-between cursor-pointer"
                    style={{
                      backgroundColor: active
                        ? 'var(--aether-accent-soft)'
                        : 'var(--aether-surface-raised)',
                      borderColor: active ? 'var(--aether-accent)' : 'var(--aether-stroke-soft)',
                      color: active ? 'var(--aether-accent)' : 'var(--aether-text)',
                    }}
                  >
                    <span>{lang.label}</span>
                    {active && <Check className="w-4 h-4" />}
                  </button>
                );
              })}
            </div>
          </AetherCard>

          {/* Floating FPS Monitor */}
          <AetherCard>
            <SectionHeader
              title={t('settingsFpsOverlay')}
              subtitle="Pin a live translucent FPS & thermal HUD on top of the viewport"
              icon={<Sliders className="w-4 h-4" />}
            />
            <div className="divide-y divide-[var(--aether-stroke-soft)]">
              <LiquidToggle
                label="Enable Floating FPS HUD"
                checked={fpsOverlay.enabled}
                onChange={(enabled) => updateFpsOverlay({ enabled })}
              />
              <LiquidToggle
                label="Show CPU & GPU Load"
                checked={fpsOverlay.showCpuGpu}
                disabled={!fpsOverlay.enabled}
                onChange={(showCpuGpu) => updateFpsOverlay({ showCpuGpu })}
              />
              <LiquidToggle
                label="Show Temperature (°C)"
                checked={fpsOverlay.showTemp}
                disabled={!fpsOverlay.enabled}
                onChange={(showTemp) => updateFpsOverlay({ showTemp })}
              />
              <LiquidToggle
                label="Compact Pill Mode"
                checked={fpsOverlay.compact}
                disabled={!fpsOverlay.enabled}
                onChange={(compact) => updateFpsOverlay({ compact })}
              />
            </div>
          </AetherCard>
        </div>
      </div>

      {/* Crosshair Overlay Configurator */}
      <AetherCard>
        <SectionHeader
          title={t('settingsCrosshair')}
          subtitle="18 precision reticle styles, custom tint, rotation, and pixel offset D-Pad"
          icon={<Crosshair className="w-4 h-4" />}
          action={
            <button
              type="button"
              onClick={() => updateCrosshair({ enabled: !crosshair.enabled })}
              className="min-h-[38px] px-4 rounded-xl text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: crosshair.enabled
                  ? 'var(--aether-danger)'
                  : 'var(--aether-accent)',
                color: crosshair.enabled ? '#fff' : 'var(--aether-accent-contrast)',
              }}
            >
              {crosshair.enabled ? 'Disable Overlay' : 'Enable Overlay'}
            </button>
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Preview Box & D-Pad */}
          <div className="lg:col-span-5 space-y-4">
            <div
              className="h-52 rounded-2xl border flex items-center justify-center relative overflow-hidden"
              style={{
                backgroundColor: '#151912',
                borderColor: 'var(--aether-stroke)',
                backgroundImage:
                  'radial-gradient(circle at center, rgba(173,210,138,0.12), transparent 65%)',
              }}
            >
              <div className="absolute top-2.5 left-3 font-mono-num text-[11px] text-white/60">
                Offset ({crosshair.offsetX}, {crosshair.offsetY}) px
              </div>
              <div
                style={{
                  transform: `translate(${crosshair.offsetX * 0.35}px, ${
                    crosshair.offsetY * 0.35
                  }px)`,
                }}
              >
                <CrosshairSvg
                  styleId={crosshair.style}
                  color={crosshair.color}
                  size={crosshair.size}
                  rotation={crosshair.rotation}
                  opacity={crosshair.opacity}
                />
              </div>
            </div>

            {/* Position D-Pad */}
            <div className="flex items-center justify-between gap-4 p-3 rounded-xl aether-card-raised">
              <div>
                <div className="text-xs font-semibold text-[var(--aether-text)]">
                  Screen Position Nudge
                </div>
                <div className="text-[11px] text-[var(--aether-text-muted)] font-mono-num mt-0.5">
                  X: {crosshair.offsetX}px · Y: {crosshair.offsetY}px
                </div>
              </div>
              <div className="grid grid-cols-3 gap-1 w-28">
                <div />
                <button
                  type="button"
                  aria-label="Move crosshair up"
                  onClick={() => updateCrosshair({ offsetY: crosshair.offsetY - 4 })}
                  className="h-8 rounded-lg aether-card flex items-center justify-center cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <div />
                <button
                  type="button"
                  aria-label="Move crosshair left"
                  onClick={() => updateCrosshair({ offsetX: crosshair.offsetX - 4 })}
                  className="h-8 rounded-lg aether-card flex items-center justify-center cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Reset crosshair center"
                  onClick={() => updateCrosshair({ offsetX: 0, offsetY: 0 })}
                  className="h-8 rounded-lg aether-card flex items-center justify-center cursor-pointer"
                  title="Center"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  aria-label="Move crosshair right"
                  onClick={() => updateCrosshair({ offsetX: crosshair.offsetX + 4 })}
                  className="h-8 rounded-lg aether-card flex items-center justify-center cursor-pointer"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <div />
                <button
                  type="button"
                  aria-label="Move crosshair down"
                  onClick={() => updateCrosshair({ offsetY: crosshair.offsetY + 4 })}
                  className="h-8 rounded-lg aether-card flex items-center justify-center cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <div />
              </div>
            </div>
          </div>

          {/* Styles, Colors, Sliders */}
          <div className="lg:col-span-7 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--aether-text-muted)] mb-2">
                Reticle Style (18 Presets)
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 max-h-44 overflow-y-auto pr-1">
                {CROSSHAIR_STYLES.map((st) => {
                  const active = crosshair.style === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => updateCrosshair({ style: st.id })}
                      className="p-2 rounded-xl border flex flex-col items-center gap-1 cursor-pointer"
                      style={{
                        backgroundColor: active
                          ? 'var(--aether-accent-soft)'
                          : 'var(--aether-surface-raised)',
                        borderColor: active
                          ? 'var(--aether-accent)'
                          : 'var(--aether-stroke-soft)',
                      }}
                    >
                      <div className="w-7 h-7 rounded-lg bg-[#141711] flex items-center justify-center">
                        <CrosshairSvg styleId={st.id} color={crosshair.color} size={20} />
                      </div>
                      <span className="text-[10px] font-medium text-[var(--aether-text)] truncate w-full text-center">
                        {st.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--aether-text-muted)] mb-2">
                Reticle Color
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {CROSSHAIR_COLORS.map((hex) => {
                  const active = crosshair.color.toLowerCase() === hex.toLowerCase();
                  return (
                    <button
                      key={hex}
                      type="button"
                      aria-label={`Color ${hex}`}
                      onClick={() => updateCrosshair({ color: hex })}
                      className={`w-7 h-7 rounded-full border-2 cursor-pointer ${
                        active ? 'scale-110 ring-2 ring-[var(--aether-accent)]' : ''
                      }`}
                      style={{
                        backgroundColor: hex,
                        borderColor: 'var(--aether-stroke)',
                      }}
                    />
                  );
                })}
                <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--aether-text-muted)] ml-1 cursor-pointer">
                  <span>Custom</span>
                  <input
                    type="color"
                    value={crosshair.color}
                    onChange={(e) => updateCrosshair({ color: e.target.value })}
                    className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent"
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <LiquidSlider
                label="Size"
                value={crosshair.size}
                min={12}
                max={80}
                unit=" px"
                onChange={(size) => updateCrosshair({ size })}
              />
              <LiquidSlider
                label="Rotation"
                value={crosshair.rotation}
                min={0}
                max={360}
                step={5}
                unit="°"
                onChange={(rotation) => updateCrosshair({ rotation })}
              />
            </div>
          </div>
        </div>
      </AetherCard>
    </div>
  );
};

export const MembershipScreen: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const {
    t,
    isPro,
    license,
    deviceId,
    activateLicense,
    deactivateLicense,
    dailyBonus,
    claimDailyBonus,
    showToast,
  } = useAether();

  const [codeInput, setCodeInput] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [logoutOpen, setLogoutOpen] = useState(false);

  const today = new Date().toISOString().slice(0, 10);
  const claimedToday = dailyBonus.lastClaimDate === today;

  const handleActivate = (e: React.FormEvent) => {
    e.preventDefault();
    const res = activateLicense(codeInput);
    setFeedback({ ok: res.ok, msg: res.message });
    if (res.ok) setCodeInput('');
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[40px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          style={{
            backgroundColor: 'var(--aether-surface)',
            borderColor: 'var(--aether-stroke)',
          }}
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        <div>
          <h1 className="font-display font-bold text-xl text-[var(--aether-text)]">
            {t('settingsMembership')}
          </h1>
          <p className="text-xs text-[var(--aether-text-muted)]">
            Manage license pass, daily preset credits, and Pro benefits
          </p>
        </div>
      </div>

      {/* Status Card */}
      <AetherCard glass>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: isPro ? 'var(--aether-premium-soft)' : 'var(--aether-accent-soft)',
                color: isPro ? 'var(--aether-premium)' : 'var(--aether-accent)',
              }}
            >
              <Crown className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display font-bold text-lg text-[var(--aether-text)]">
                  {isPro ? 'AetherX Pro Active' : 'Free Tier'}
                </h2>
                <span
                  className="text-[10px] font-bold px-2 py-0.5 rounded"
                  style={{
                    backgroundColor: isPro
                      ? 'var(--aether-premium)'
                      : 'var(--aether-surface-raised)',
                    color: isPro ? '#fff' : 'var(--aether-text-muted)',
                  }}
                >
                  {license.status}
                </span>
              </div>
              <p className="text-xs text-[var(--aether-text-muted)] mt-0.5 font-mono-num">
                {isPro && license.expiresAt
                  ? `Key ${license.code} · Valid until ${new Date(
                      license.expiresAt
                    ).toLocaleDateString()}`
                  : '3 daily kernel presets + daily streak bonus credits'}
              </p>
            </div>
          </div>

          {isPro && (
            <button
              type="button"
              onClick={() => setLogoutOpen(true)}
              className="min-h-[40px] px-4 rounded-xl text-xs font-semibold border cursor-pointer"
              style={{
                borderColor: 'var(--aether-danger)',
                color: 'var(--aether-danger)',
              }}
            >
              Unlink License
            </button>
          )}
        </div>
      </AetherCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* License Activation */}
        <AetherCard>
          <SectionHeader
            title="Activate License Key"
            subtitle="Demo test keys: AETHERX-PRO-2025 or AETHERX-VIP-777"
            icon={<KeyRound className="w-4 h-4" />}
          />
          <form onSubmit={handleActivate} className="space-y-3">
            <input
              type="text"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              placeholder="Enter AETHERX-XXXX-XXXX..."
              className="w-full min-h-[44px] px-3.5 rounded-xl text-sm font-mono-num border outline-none uppercase"
              style={{
                backgroundColor: 'var(--aether-surface-alt)',
                borderColor: 'var(--aether-stroke)',
                color: 'var(--aether-text)',
              }}
            />
            {feedback && (
              <p
                className="text-xs font-medium"
                style={{
                  color: feedback.ok ? 'var(--aether-success)' : 'var(--aether-danger)',
                }}
              >
                {feedback.msg}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="submit"
                className="min-h-[42px] px-5 rounded-xl text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor: 'var(--aether-accent)',
                  color: 'var(--aether-accent-contrast)',
                }}
              >
                Activate Pass
              </button>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(deviceId);
                  showToast('Device ID copied to clipboard', 'info');
                }}
                className="min-h-[42px] px-3.5 rounded-xl text-xs font-mono-num border inline-flex items-center gap-1.5 cursor-pointer"
                style={{
                  backgroundColor: 'var(--aether-surface-raised)',
                  borderColor: 'var(--aether-stroke-soft)',
                }}
              >
                <Copy className="w-3.5 h-3.5" />
                {deviceId}
              </button>
            </div>
          </form>
        </AetherCard>

        {/* Daily Bonus & Pro Info */}
        <div className="space-y-4">
          <AetherCard>
            <SectionHeader
              title={t('dailyBonusTitle')}
              subtitle={`Streak Day ${dailyBonus.streakDay}/7 · ${dailyBonus.bonusCredits} bonus credits`}
              icon={<Gift className="w-4 h-4" />}
            />
            <button
              type="button"
              onClick={claimDailyBonus}
              disabled={claimedToday}
              className="w-full min-h-[42px] rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-55"
              style={{
                backgroundColor: claimedToday
                  ? 'var(--aether-surface-raised)'
                  : 'var(--aether-bonus)',
                color: claimedToday ? 'var(--aether-text-muted)' : '#fff',
              }}
            >
              {claimedToday ? t('bonusClaimed') : t('claimBonus')}
            </button>
          </AetherCard>

          <AetherCard>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display font-semibold text-base text-[var(--aether-text)]">
                  AetherX Pro — Rp15.000 / month
                </h3>
                <p className="text-xs text-[var(--aether-text-muted)] mt-1 leading-relaxed">
                  Unlimited kernel presets, zero ad gates, priority cloud profile validation, and developer support.
                </p>
              </div>
              <a
                href="https://sociabuzz.com/aetheerdev22/tribe"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[40px] px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
                style={{
                  backgroundColor: 'var(--aether-premium)',
                  color: '#fff',
                }}
              >
                Support
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </AetherCard>
        </div>
      </div>

      <PopupDialog
        open={logoutOpen}
        title="Unlink License Key"
        description="Remove the active AetherX Pro pass from this browser profile?"
        onClose={() => setLogoutOpen(false)}
        footer={
          <>
            <button
              type="button"
              onClick={() => setLogoutOpen(false)}
              className="min-h-[40px] px-4 rounded-xl text-xs font-semibold border cursor-pointer"
              style={{ borderColor: 'var(--aether-stroke)' }}
            >
              {t('cancel')}
            </button>
            <button
              type="button"
              onClick={() => {
                deactivateLicense();
                setLogoutOpen(false);
              }}
              className="min-h-[40px] px-4 rounded-xl text-xs font-semibold cursor-pointer"
              style={{ backgroundColor: 'var(--aether-danger)', color: '#fff' }}
            >
              Unlink
            </button>
          </>
        }
      />
    </div>
  );
};

export const PermissionSetupScreen: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { rootGranted, setRootGranted, shizukuGranted, setShizukuGranted, t } = useAether();

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[40px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          style={{
            backgroundColor: 'var(--aether-surface)',
            borderColor: 'var(--aether-stroke)',
          }}
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        <div>
          <h1 className="font-display font-bold text-xl text-[var(--aether-text)]">
            {t('settingsPermissions')}
          </h1>
          <p className="text-xs text-[var(--aether-text-muted)]">
            Toggle privilege tiers to inspect Root Active vs Limited Mode gating
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <AetherCard className={rootGranted ? 'border-2 border-[var(--aether-accent)]' : ''}>
          <div className="flex items-center justify-between mb-3">
            <ShieldCheck className="w-6 h-6 text-[var(--aether-accent)]" />
            <span
              className="text-[10px] font-bold px-2 py-0.5 rounded"
              style={{
                backgroundColor: rootGranted
                  ? 'var(--aether-accent-soft)'
                  : 'var(--aether-surface-raised)',
                color: rootGranted ? 'var(--aether-accent)' : 'var(--aether-text-muted)',
              }}
            >
              {rootGranted ? 'GRANTED' : 'INACTIVE'}
            </span>
          </div>
          <h3 className="font-display font-semibold text-base text-[var(--aether-text)]">
            Root (Magisk / KernelSU)
          </h3>
          <p className="text-xs text-[var(--aether-text-muted)] mt-1 leading-relaxed mb-4">
            Full access to Kernel Manager, Build.prop Editor, App Manager, Root Terminal, and Power Menu.
          </p>
          <button
            type="button"
            onClick={() => setRootGranted(!rootGranted)}
            className="w-full min-h-[42px] rounded-xl text-xs font-semibold cursor-pointer"
            style={{
              backgroundColor: rootGranted
                ? 'var(--aether-surface-raised)'
                : 'var(--aether-accent)',
              color: rootGranted ? 'var(--aether-text)' : 'var(--aether-accent-contrast)',
            }}
          >
            {rootGranted ? 'Disable Simulated Root' : 'Grant Simulated Root'}
          </button>
        </AetherCard>

        <AetherCard className={shizukuGranted ? 'border-2 border-[var(--aether-accent)]' : ''}>
          <div className="flex items-center justify-between mb-3">
            <BadgeCheck className="w-6 h-6 text-[var(--aether-accent)]" />
            <span
              className="text-[10px] font-bold px-2 py-0.5 rounded"
              style={{
                backgroundColor: shizukuGranted
                  ? 'var(--aether-accent-soft)'
                  : 'var(--aether-surface-raised)',
                color: shizukuGranted ? 'var(--aether-accent)' : 'var(--aether-text-muted)',
              }}
            >
              {shizukuGranted ? 'AUTHORIZED' : 'STANDBY'}
            </span>
          </div>
          <h3 className="font-display font-semibold text-base text-[var(--aether-text)]">
            Shizuku ADB Bridge
          </h3>
          <p className="text-xs text-[var(--aether-text-muted)] mt-1 leading-relaxed mb-4">
            Non-root ADB elevated APIs for Android 13+ game downscaling and ART speed compilation.
          </p>
          <button
            type="button"
            onClick={() => setShizukuGranted(!shizukuGranted)}
            className="w-full min-h-[42px] rounded-xl text-xs font-semibold border cursor-pointer"
            style={{
              backgroundColor: 'var(--aether-surface-raised)',
              borderColor: 'var(--aether-stroke)',
            }}
          >
            {shizukuGranted ? 'Disconnect Shizuku' : 'Authorize Shizuku'}
          </button>
        </AetherCard>

        <AetherCard>
          <div className="flex items-center justify-between mb-3">
            <Sliders className="w-6 h-6 text-[var(--aether-text-muted)]" />
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[var(--aether-accent-soft)] text-[var(--aether-accent)]">
              ALWAYS ON
            </span>
          </div>
          <h3 className="font-display font-semibold text-base text-[var(--aether-text)]">
            Standard Mode
          </h3>
          <p className="text-xs text-[var(--aether-text-muted)] mt-1 leading-relaxed mb-4">
            Dashboard, RAM Cleaner, Game Library, Game Monitor, Device Health, Crosshair, and Liquid Glass UI.
          </p>
          <div className="min-h-[42px] rounded-xl text-xs font-semibold flex items-center justify-center bg-[var(--aether-surface-raised)] text-[var(--aether-text-muted)]">
            Active Baseline
          </div>
        </AetherCard>
      </div>
    </div>
  );
};

export const AboutScreen: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { t } = useAether();

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[40px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          style={{
            backgroundColor: 'var(--aether-surface)',
            borderColor: 'var(--aether-stroke)',
          }}
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        <h1 className="font-display font-bold text-xl text-[var(--aether-text)]">
          {t('settingsAbout')}
        </h1>
      </div>

      <AetherCard glass>
        <div className="flex flex-col sm:flex-row items-center gap-5">
          <img
            src="/assets/ic_aetherx_logo.png"
            alt="AetherX Logo"
            className="w-20 h-20 rounded-2xl object-contain shrink-0"
          />
          <div className="text-center sm:text-left">
            <h2 className="font-display font-bold text-2xl text-[var(--aether-text)]">
              AetherX v3.12.0
            </h2>
            <p className="text-xs text-[var(--aether-text-muted)] mt-1 leading-relaxed">
              System Performance, Game Optimization, Kernel Manager, Build.prop Editor, and Liquid Glass Control Center — rewritten from Android/Kotlin to React + TypeScript.
            </p>
          </div>
        </div>
      </AetherCard>

      <AetherCard>
        <SectionHeader title="Developer" subtitle="Creator & Lead Maintainer" />
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <img
              src="/assets/dev.png"
              alt="Aldi Ahmad Khoirudin"
              className="w-14 h-14 rounded-2xl object-cover border border-[var(--aether-stroke)]"
            />
            <div>
              <h3 className="font-display font-semibold text-base text-[var(--aether-text)]">
                Aldi Ahmad Khoirudin
              </h3>
              <p className="text-xs font-mono-num text-[var(--aether-text-muted)]">
                @getkecill127 · AetherDev
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href="https://t.me/getkecill127"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] px-3.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-2"
              style={{
                backgroundColor: 'var(--aether-surface-raised)',
                borderColor: 'var(--aether-stroke-soft)',
              }}
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#29A9EA"
                  d="M12,0.5C5.65,0.5 0.5,5.65 0.5,12S5.65,23.5 12,23.5 23.5,18.35 23.5,12 18.35,0.5 12,0.5Z"
                />
                <path
                  fill="#FFFFFF"
                  d="M17.94,7.08 L15.94,17.12c-0.15,0.67 -0.55,0.83 -1.11,0.52l-3.07,-2.27 -1.48,1.43c-0.16,0.16 -0.3,0.3 -0.62,0.3l0.22,-3.13 5.7,-5.15c0.25,-0.22 -0.05,-0.34 -0.38,-0.13l-7.04,4.43 -3.03,-0.95c-0.66,-0.21 -0.67,-0.66 0.14,-0.97l11.85,-4.57c0.55,-0.2 1.03,0.13 0.85,1Z"
                />
              </svg>
              Telegram
            </a>
            <a
              href="https://www.youtube.com/@getkecill127"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] px-3.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-2"
              style={{
                backgroundColor: 'var(--aether-surface-raised)',
                borderColor: 'var(--aether-stroke-soft)',
              }}
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#FF0000"
                  d="M23.5,12c0,0 0,-3.63 -0.46,-5.38 -0.26,-0.96 -1.02,-1.72 -1.98,-1.98C19.31,4.18 12,4.18 12,4.18s-7.31,0 -9.06,0.46c-0.96,0.26 -1.72,1.02 -1.98,1.98C0.5,8.37 0.5,12 0.5,12s0,3.63 0.46,5.38c0.26,0.96 1.02,1.72 1.98,1.98C4.69,19.82 12,19.82 12,19.82s7.31,0 9.06,-0.46c0.96,-0.26 1.72,-1.02 1.98,-1.98C23.5,15.63 23.5,12 23.5,12Z"
                />
                <path fill="#FFFFFF" d="M9.75,15.02 L15.5,12 9.75,8.98Z" />
              </svg>
              YouTube
            </a>
          </div>
        </div>
      </AetherCard>
    </div>
  );
};
