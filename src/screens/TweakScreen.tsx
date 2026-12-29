import React, { useState } from 'react';
import {
  Cpu,
  Gamepad2,
  Lock,
  MousePointerClick,
  RefreshCw,
  RotateCcw,
  Sliders,
  Sparkles,
} from 'lucide-react';
import {
  AetherCard,
  LiquidSlider,
  LiquidToggle,
  PopupDialog,
  SectionHeader,
} from '../components/AetherControls';
import { useAether } from '../context/AetherContext';
import type { CpuGovernor } from '../types/aether';

const GOVERNORS: CpuGovernor[] = [
  'schedutil',
  'performance',
  'powersave',
  'ondemand',
  'conservative',
];

export const TweakScreen: React.FC = () => {
  const {
    t,
    tweaks,
    updateTweak,
    resetTweaks,
    rootGranted,
    setRootGranted,
    telemetry,
    isCleaningRam,
    lastFreedLabel,
    cleanRam,
  } = useAether();

  const [resetOpen, setResetOpen] = useState(false);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-xl sm:text-2xl text-[var(--aether-text)]">
            {t('tweakHeader')}
          </h1>
          <p className="text-xs text-[var(--aether-text-muted)] mt-0.5">
            Fine-tune input responsiveness, display pacing, memory management, and kernel governor flags.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setResetOpen(true)}
          className="min-h-[42px] px-4 rounded-xl text-xs font-semibold border inline-flex items-center gap-2 self-start cursor-pointer"
          style={{
            backgroundColor: 'var(--aether-surface-raised)',
            borderColor: 'var(--aether-stroke)',
            color: 'var(--aether-danger)',
          }}
        >
          <RotateCcw className="w-4 h-4" />
          {t('tweakReset')}
        </button>
      </div>

      {/* RAM Cleaner Card */}
      <AetherCard>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--aether-accent-soft)',
                color: 'var(--aether-accent)',
              }}
            >
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-semibold text-base text-[var(--aether-text)]">
                RAM Cleaner
              </h2>
              <p className="text-xs text-[var(--aether-text-muted)] font-mono-num">
                Using {telemetry.usedRamGb.toFixed(2)} / {telemetry.totalRamGb} GB · {t('freedPrefix')}{' '}
                {lastFreedLabel}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={cleanRam}
            disabled={isCleaningRam}
            className="min-h-[42px] px-4 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            style={{
              backgroundColor: 'var(--aether-accent)',
              color: 'var(--aether-accent-contrast)',
            }}
          >
            <RefreshCw className={`w-4 h-4 ${isCleaningRam ? 'animate-spin' : ''}`} />
            {isCleaningRam ? t('cleaningRam') : t('cleanRam')}
          </button>
        </div>
      </AetherCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Input Driver */}
        <AetherCard>
          <SectionHeader
            title="Input & Touch Driver"
            subtitle="Pointer velocity and low-latency touch sampling"
            icon={<MousePointerClick className="w-4 h-4" />}
          />
          <LiquidSlider
            label="Pointer Speed"
            value={tweaks.pointerSpeed}
            min={-7}
            max={7}
            step={1}
            onChange={(val) => updateTweak('pointerSpeed', val, 'Input Driver')}
            formatValue={(v) => (v > 0 ? `+${v}` : String(v))}
          />
          <div className="border-t border-[var(--aether-stroke-soft)] mt-2 pt-2">
            <LiquidToggle
              label="Touch Response Override"
              description="Increase touch polling priority during active motion events."
              checked={tweaks.touchResponseOverride}
              onChange={(v) => updateTweak('touchResponseOverride', v, 'Touch Response')}
            />
          </div>
        </AetherCard>

        {/* Display & Game */}
        <AetherCard>
          <SectionHeader
            title="Display & Game Mode"
            subtitle="Refresh rate lock, orientation, and priority scheduling"
            icon={<Gamepad2 className="w-4 h-4" />}
          />
          <div className="divide-y divide-[var(--aether-stroke-soft)]">
            <LiquidToggle
              label="Force Max Refresh Rate"
              description="Pin display composer to peak 120Hz panel refresh."
              checked={tweaks.forceMaxRefreshRate}
              onChange={(v) => updateTweak('forceMaxRefreshRate', v, 'Force Max Refresh Rate')}
            />
            <LiquidToggle
              label="Lock Screen Orientation"
              description="Prevent accidental landscape/portrait rotation flips."
              checked={tweaks.lockOrientation}
              onChange={(v) => updateTweak('lockOrientation', v, 'Lock Orientation')}
            />
            <LiquidToggle
              label="Global Game Mode"
              description="Elevate foreground rendering thread priority & reduce background jitter."
              checked={tweaks.gameMode}
              onChange={(v) => updateTweak('gameMode', v, 'Global Game Mode')}
            />
          </div>
        </AetherCard>
      </div>

      {/* Root CPU & System Section */}
      <AetherCard>
        <SectionHeader
          title="Root CPU & Kernel System Tweaks"
          subtitle={
            rootGranted
              ? 'Superuser sysfs & runtime flags active'
              : 'Requires Root Access — enable simulated root to modify'
          }
          icon={<Cpu className="w-4 h-4" />}
          action={
            !rootGranted ? (
              <button
                type="button"
                onClick={() => setRootGranted(true)}
                className="min-h-[36px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                style={{
                  backgroundColor: 'var(--aether-accent)',
                  color: 'var(--aether-accent-contrast)',
                }}
              >
                <Lock className="w-3.5 h-3.5" />
                Enable Root
              </button>
            ) : undefined
          }
        />

        <div className={!rootGranted ? 'opacity-55 pointer-events-none' : ''}>
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-[var(--aether-text)] flex items-center gap-2">
                <Sliders className="w-4 h-4 text-[var(--aether-accent)]" />
                CPU Scaling Governor
              </span>
              <span className="font-mono-num text-xs font-semibold text-[var(--aether-accent)]">
                {tweaks.cpuGovernor}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {GOVERNORS.map((gov) => {
                const active = tweaks.cpuGovernor === gov;
                return (
                  <button
                    key={gov}
                    type="button"
                    onClick={() => updateTweak('cpuGovernor', gov, 'CPU Governor')}
                    className="min-h-[40px] px-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer"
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
                    {gov}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 divide-y md:divide-y-0 border-t border-[var(--aether-stroke-soft)] pt-3">
            <div className="divide-y divide-[var(--aether-stroke-soft)]">
              <LiquidToggle
                label="Swappiness Override"
                description="Control kernel tendency to swap anonymous pages to ZRAM."
                checked={tweaks.swappinessOverride}
                onChange={(v) => updateTweak('swappinessOverride', v, 'Swappiness Override')}
              />
              {tweaks.swappinessOverride && (
                <LiquidSlider
                  label="vm.swappiness"
                  value={tweaks.swappinessValue}
                  min={0}
                  max={200}
                  step={5}
                  onChange={(v) => updateTweak('swappinessValue', v, 'vm.swappiness')}
                />
              )}
              <LiquidToggle
                label="GPU Governor Performance"
                description="Bias Adreno devfreq toward peak clock steps."
                checked={tweaks.gpuGovernorPerformance}
                onChange={(v) => updateTweak('gpuGovernorPerformance', v, 'GPU Perf Governor')}
              />
              <LiquidToggle
                label="Thermal Throttle Override"
                description="Relax soft thermal trip thresholds during sustained loads."
                checked={tweaks.thermalThrottleOverride}
                badge="Caution"
                onChange={(v) =>
                  updateTweak('thermalThrottleOverride', v, 'Thermal Throttle Override')
                }
              />
            </div>

            <div className="divide-y divide-[var(--aether-stroke-soft)]">
              <LiquidToggle
                label="I/O Scheduler Low Latency"
                description="Prefer kyber/none low-queue-depth scheduling for UFS flash."
                checked={tweaks.ioSchedulerLowLatency}
                onChange={(v) => updateTweak('ioSchedulerLowLatency', v, 'I/O Low Latency')}
              />
              <LiquidToggle
                label="VM Heap Boost"
                description="Raise dalvik.vm.heapgrowthlimit for asset-heavy engines."
                checked={tweaks.vmHeapBoost}
                onChange={(v) => updateTweak('vmHeapBoost', v, 'VM Heap Boost')}
              />
              <LiquidToggle
                label="Disable Doze Mode"
                description="Prevent background network sleep during game downloads/sessions."
                checked={tweaks.disableDoze}
                onChange={(v) => updateTweak('disableDoze', v, 'Disable Doze')}
              />
            </div>
          </div>
        </div>
      </AetherCard>

      <PopupDialog
        open={resetOpen}
        title={t('tweakReset')}
        description={t('tweakResetConfirm')}
        onClose={() => setResetOpen(false)}
        footer={
          <>
            <button
              type="button"
              onClick={() => setResetOpen(false)}
              className="min-h-[40px] px-4 rounded-xl text-xs font-semibold border cursor-pointer"
              style={{ borderColor: 'var(--aether-stroke)' }}
            >
              {t('cancel')}
            </button>
            <button
              type="button"
              onClick={() => {
                resetTweaks();
                setResetOpen(false);
              }}
              className="min-h-[40px] px-4 rounded-xl text-xs font-semibold cursor-pointer"
              style={{ backgroundColor: 'var(--aether-danger)', color: '#fff' }}
            >
              {t('confirm')}
            </button>
          </>
        }
      />
    </div>
  );
};
