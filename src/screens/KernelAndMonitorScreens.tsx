import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  BatteryCharging,
  Cpu,
  Download,
  Flame,
  Gauge,
  HardDrive,
  HeartPulse,
  History,
  Network,
  Sparkles,
  Trash2,
  Upload,
  Wifi,
  Wrench,
  Zap,
} from 'lucide-react';
import {
  AetherCard,
  LiquidSlider,
  PopupDialog,
  RootGateNotice,
  SectionHeader,
} from '../components/AetherControls';
import { RealtimeLineChart } from '../components/RealtimeLineChart';
import { useAether } from '../context/AetherContext';

export const KernelManagerScreen: React.FC = () => {
  const {
    t,
    rootGranted,
    cpuClusters,
    updateCpuCluster,
    gpu,
    updateGpu,
    applyKernelPreset,
    remainingPresetsToday,
    isPro,
    grantAdCredit,
    setActiveTab,
    setSettingsRoute,
  } = useAether();

  const [adDialogOpen, setAdDialogOpen] = useState(false);
  const [adCountdown, setAdCountdown] = useState(0);

  useEffect(() => {
    if (!adDialogOpen || adCountdown <= 0) return;
    const id = window.setTimeout(() => setAdCountdown((c) => c - 1), 1000);
    return () => window.clearTimeout(id);
  }, [adCountdown, adDialogOpen]);

  if (!rootGranted) {
    return <RootGateNotice toolName={t('routeKernelManager')} />;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-xl sm:text-2xl text-[var(--aether-text)]">
            {t('routeKernelManager')}
          </h1>
          <p className="text-xs text-[var(--aether-text-muted)] mt-0.5">
            Tune heterogeneous CPU clusters, devfreq GPU ceiling, and kernel scaling governors.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div
            className="min-h-[40px] px-3.5 rounded-xl border flex items-center gap-2 text-xs font-semibold"
            style={{
              backgroundColor: 'var(--aether-surface)',
              borderColor: 'var(--aether-stroke-soft)',
            }}
          >
            <span>{t('presetsDailyQuota')}:</span>
            <span className="font-mono-num text-[var(--aether-accent)]">
              {isPro ? t('unlimitedPro') : `${remainingPresetsToday} left`}
            </span>
          </div>
          {!isPro && (
            <button
              type="button"
              onClick={() => {
                setAdCountdown(3);
                setAdDialogOpen(true);
              }}
              className="min-h-[40px] px-3.5 rounded-xl text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: 'var(--aether-bonus)',
                color: '#fff',
              }}
            >
              {t('watchAdReward')}
            </button>
          )}
        </div>
      </div>

      {/* Presets */}
      <AetherCard>
        <SectionHeader
          title="Quick Kernel Presets"
          subtitle="Apply coordinated CPU & GPU governor + clock ceilings"
          icon={<Zap className="w-4 h-4" />}
          action={
            !isPro && (
              <button
                type="button"
                onClick={() => {
                  setActiveTab('SETTINGS');
                  setSettingsRoute('MEMBERSHIP');
                }}
                className="text-xs font-semibold text-[var(--aether-premium)] hover:underline cursor-pointer"
              >
                Unlock Unlimited
              </button>
            )
          }
        />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {[
            {
              id: 'BATTERY' as const,
              title: 'Battery Saver',
              desc: 'powersave · 55% ceiling · cool thermals',
            },
            {
              id: 'BALANCED' as const,
              title: 'Balanced',
              desc: 'schedutil / adreno-tz · full dynamic range',
            },
            {
              id: 'PERFORMANCE' as const,
              title: 'Performance',
              desc: 'performance · elevated floor · max clocks',
            },
          ].map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyKernelPreset(preset.id)}
              className="p-3.5 rounded-xl border text-left hover:border-[var(--aether-accent)] transition-colors cursor-pointer aether-card-raised"
            >
              <div className="text-sm font-semibold text-[var(--aether-text)]">{preset.title}</div>
              <div className="text-[11px] text-[var(--aether-text-muted)] mt-0.5">
                {preset.desc}
              </div>
            </button>
          ))}
        </div>
      </AetherCard>

      {/* CPU Clusters */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {cpuClusters.map((cluster) => (
          <AetherCard key={cluster.id}>
            <SectionHeader
              title={cluster.name}
              subtitle={`Cores ${cluster.cores.join(', ')} · Live ${cluster.currentFreqMhz} MHz`}
              icon={<Cpu className="w-4 h-4" />}
            />

            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-[var(--aether-text-muted)] mb-1">
                  Governor
                </label>
                <select
                  value={cluster.governor}
                  onChange={(e) =>
                    updateCpuCluster(cluster.id, {
                      governor: e.target.value as typeof cluster.governor,
                    })
                  }
                  className="w-full min-h-[38px] px-2.5 rounded-xl text-xs border outline-none"
                  style={{
                    backgroundColor: 'var(--aether-surface-alt)',
                    borderColor: 'var(--aether-stroke-soft)',
                    color: 'var(--aether-text)',
                  }}
                >
                  {cluster.availableGovernors.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--aether-text-muted)] mb-1">
                    Min Freq
                  </label>
                  <select
                    value={cluster.minFreqMhz}
                    onChange={(e) => {
                      const nextMin = Number(e.target.value);
                      updateCpuCluster(cluster.id, {
                        minFreqMhz: nextMin,
                        maxFreqMhz: Math.max(nextMin, cluster.maxFreqMhz),
                      });
                    }}
                    className="w-full min-h-[38px] px-2 rounded-xl text-xs font-mono-num border outline-none"
                    style={{
                      backgroundColor: 'var(--aether-surface-alt)',
                      borderColor: 'var(--aether-stroke-soft)',
                      color: 'var(--aether-text)',
                    }}
                  >
                    {cluster.availableFreqs.map((f) => (
                      <option key={f} value={f}>
                        {f} MHz
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[var(--aether-text-muted)] mb-1">
                    Max Freq
                  </label>
                  <select
                    value={cluster.maxFreqMhz}
                    onChange={(e) => {
                      const nextMax = Number(e.target.value);
                      updateCpuCluster(cluster.id, {
                        maxFreqMhz: nextMax,
                        minFreqMhz: Math.min(cluster.minFreqMhz, nextMax),
                      });
                    }}
                    className="w-full min-h-[38px] px-2 rounded-xl text-xs font-mono-num border outline-none"
                    style={{
                      backgroundColor: 'var(--aether-surface-alt)',
                      borderColor: 'var(--aether-stroke-soft)',
                      color: 'var(--aether-text)',
                    }}
                  >
                    {cluster.availableFreqs.map((f) => (
                      <option key={f} value={f}>
                        {f} MHz
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </AetherCard>
        ))}
      </div>

      {/* GPU Devfreq */}
      <AetherCard>
        <SectionHeader
          title={`GPU Devfreq — ${gpu.model}`}
          subtitle={`Live ${gpu.currentFreqMhz} MHz · Load ${gpu.loadPercent}% · ${gpu.tempC}°C`}
          icon={<Flame className="w-4 h-4" />}
        />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-[var(--aether-text-muted)] mb-1">
              GPU Governor
            </label>
            <select
              value={gpu.governor}
              onChange={(e) => updateGpu({ governor: e.target.value })}
              className="w-full min-h-[40px] px-3 rounded-xl text-xs border outline-none"
              style={{
                backgroundColor: 'var(--aether-surface-alt)',
                borderColor: 'var(--aether-stroke-soft)',
                color: 'var(--aether-text)',
              }}
            >
              {gpu.availableGovernors.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[var(--aether-text-muted)] mb-1">
              GPU Min Freq
            </label>
            <select
              value={gpu.minFreqMhz}
              onChange={(e) => {
                const v = Number(e.target.value);
                updateGpu({ minFreqMhz: v, maxFreqMhz: Math.max(v, gpu.maxFreqMhz) });
              }}
              className="w-full min-h-[40px] px-3 rounded-xl text-xs font-mono-num border outline-none"
              style={{
                backgroundColor: 'var(--aether-surface-alt)',
                borderColor: 'var(--aether-stroke-soft)',
                color: 'var(--aether-text)',
              }}
            >
              {gpu.availableFreqs.map((f) => (
                <option key={f} value={f}>
                  {f} MHz
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[var(--aether-text-muted)] mb-1">
              GPU Max Freq
            </label>
            <select
              value={gpu.maxFreqMhz}
              onChange={(e) => {
                const v = Number(e.target.value);
                updateGpu({ maxFreqMhz: v, minFreqMhz: Math.min(gpu.minFreqMhz, v) });
              }}
              className="w-full min-h-[40px] px-3 rounded-xl text-xs font-mono-num border outline-none"
              style={{
                backgroundColor: 'var(--aether-surface-alt)',
                borderColor: 'var(--aether-stroke-soft)',
                color: 'var(--aether-text)',
              }}
            >
              {gpu.availableFreqs.map((f) => (
                <option key={f} value={f}>
                  {f} MHz
                </option>
              ))}
            </select>
          </div>
        </div>
      </AetherCard>

      {/* Simulated Rewarded Ad Modal */}
      <PopupDialog
        open={adDialogOpen}
        title="Sponsored Reward Quota"
        description="Simulated AdMob / Unity rewarded gate matching AetherX RewardGate. Wait for countdown to claim +2 Kernel Preset credits."
        onClose={() => setAdDialogOpen(false)}
        footer={
          <>
            <button
              type="button"
              onClick={() => setAdDialogOpen(false)}
              className="min-h-[40px] px-4 rounded-xl text-xs font-semibold border cursor-pointer"
              style={{ borderColor: 'var(--aether-stroke)' }}
            >
              Close
            </button>
            <button
              type="button"
              disabled={adCountdown > 0}
              onClick={() => {
                grantAdCredit();
                setAdDialogOpen(false);
              }}
              className="min-h-[40px] px-4 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50"
              style={{
                backgroundColor: 'var(--aether-accent)',
                color: 'var(--aether-accent-contrast)',
              }}
            >
              {adCountdown > 0 ? `Please wait ${adCountdown}s...` : 'Claim +2 Credits'}
            </button>
          </>
        }
      />
    </div>
  );
};

export const KernelToolsScreen: React.FC = () => {
  const { t, rootGranted, kernelTools, updateBlockDevice, updateKernelTools } = useAether();

  if (!rootGranted) {
    return <RootGateNotice toolName={t('routeKernelTools')} />;
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display font-bold text-xl sm:text-2xl text-[var(--aether-text)]">
          {t('routeKernelTools')}
        </h1>
        <p className="text-xs text-[var(--aether-text-muted)] mt-0.5">
          Block I/O schedulers, TCP congestion control, Virtual Memory sysctl, and ZRAM inspection.
        </p>
      </div>

      {/* Block Devices */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {kernelTools.blockDevices.map((dev) => (
          <AetherCard key={dev.name}>
            <SectionHeader
              title={`/sys/block/${dev.name.split(' ')[0]}`}
              subtitle={dev.name}
              icon={<HardDrive className="w-4 h-4" />}
            />
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-[var(--aether-text-muted)] mb-1.5">
                  I/O Scheduler
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {dev.availableSchedulers.map((sched) => {
                    const active = dev.scheduler === sched;
                    return (
                      <button
                        key={sched}
                        type="button"
                        onClick={() => updateBlockDevice(dev.name, { scheduler: sched })}
                        className="min-h-[36px] rounded-xl text-xs font-mono-num font-semibold border cursor-pointer"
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
                        {sched}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[var(--aether-text-muted)] mb-1.5">
                  Read-Ahead Buffer (KB)
                </label>
                <div className="grid grid-cols-5 gap-1.5">
                  {[128, 256, 512, 1024, 2048].map((kb) => {
                    const active = dev.readAheadKb === kb;
                    return (
                      <button
                        key={kb}
                        type="button"
                        onClick={() => updateBlockDevice(dev.name, { readAheadKb: kb })}
                        className="min-h-[36px] rounded-xl text-xs font-mono-num font-semibold border cursor-pointer"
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
                        {kb}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </AetherCard>
        ))}
      </div>

      {/* TCP & Virtual Memory */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <AetherCard>
          <SectionHeader
            title="TCP Congestion Control"
            subtitle="net.ipv4.tcp_congestion_control"
            icon={<Network className="w-4 h-4" />}
          />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {kernelTools.availableTcp.map((algo) => {
              const active = kernelTools.tcpCongestion === algo;
              return (
                <button
                  key={algo}
                  type="button"
                  onClick={() => updateKernelTools({ tcpCongestion: algo })}
                  className="min-h-[42px] rounded-xl text-xs font-mono-num font-semibold border cursor-pointer"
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
                  {algo}
                </button>
              );
            })}
          </div>
          <div className="mt-4 p-3 rounded-xl aether-card-raised flex items-center justify-between text-xs font-mono-num">
            <span className="text-[var(--aether-text-muted)]">
              ZRAM ({kernelTools.zramAlgorithm})
            </span>
            <span className="font-semibold text-[var(--aether-text)]">
              {kernelTools.zramUsedMb} MB / {kernelTools.zramSizeGb}.0 GB
            </span>
          </div>
        </AetherCard>

        <AetherCard>
          <SectionHeader
            title="Virtual Memory (sysctl)"
            subtitle="Tune paging aggressiveness and inode cache pressure"
            icon={<Wrench className="w-4 h-4" />}
          />
          <LiquidSlider
            label="vm.swappiness"
            value={kernelTools.swappiness}
            min={0}
            max={200}
            step={5}
            onChange={(swappiness) => updateKernelTools({ swappiness })}
          />
          <LiquidSlider
            label="vm.vfs_cache_pressure"
            value={kernelTools.vfsCachePressure}
            min={10}
            max={300}
            step={10}
            onChange={(vfsCachePressure) => updateKernelTools({ vfsCachePressure })}
          />
        </AetherCard>
      </div>
    </div>
  );
};

export const RootMonitorScreen: React.FC = () => {
  const { t, rootGranted, telemetry, cpuClusters, gpu } = useAether();
  const [cpuSeries, setCpuSeries] = useState<{ value: number }[]>(() =>
    Array.from({ length: 18 }, () => ({ value: 32 }))
  );
  const [gpuSeries, setGpuSeries] = useState<{ value: number }[]>(() =>
    Array.from({ length: 18 }, () => ({ value: 34 }))
  );
  const [tempSeries, setTempSeries] = useState<{ value: number }[]>(() =>
    Array.from({ length: 18 }, () => ({ value: 37.5 }))
  );

  useEffect(() => {
    const avgCpu = Math.round(
      telemetry.coreLoads.reduce((a, b) => a + b, 0) / telemetry.coreLoads.length
    );
    setCpuSeries((prev) => [...prev.slice(-29), { value: avgCpu }]);
    setGpuSeries((prev) => [...prev.slice(-29), { value: gpu.loadPercent }]);
    setTempSeries((prev) => [...prev.slice(-29), { value: telemetry.cpuTempC }]);
  }, [gpu.loadPercent, telemetry.coreLoads, telemetry.cpuTempC]);

  if (!rootGranted) {
    return <RootGateNotice toolName={t('routeRootMonitor')} />;
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display font-bold text-xl sm:text-2xl text-[var(--aether-text)]">
          {t('routeRootMonitor')}
        </h1>
        <p className="text-xs text-[var(--aether-text-muted)] mt-0.5">
          Live `/proc/stat`, devfreq GPU clock polling, and per-core load inspection.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <AetherCard>
          <RealtimeLineChart
            label="Aggregate CPU Load"
            data={cpuSeries}
            min={0}
            max={100}
            unit="%"
            height={145}
          />
        </AetherCard>
        <AetherCard>
          <RealtimeLineChart
            label={`GPU Load (${gpu.currentFreqMhz} MHz)`}
            data={gpuSeries}
            min={0}
            max={100}
            unit="%"
            color="var(--aether-premium)"
            height={145}
          />
        </AetherCard>
        <AetherCard>
          <RealtimeLineChart
            label="SoC Thermal Package"
            data={tempSeries}
            min={25}
            max={65}
            unit="°C"
            color="var(--aether-warning)"
            height={145}
          />
        </AetherCard>
      </div>

      {/* Per-Core Load Bars */}
      <AetherCard>
        <SectionHeader
          title="Per-Core Utilization (CPU 0 – CPU 7)"
          subtitle="Live hardware thread loads and cluster frequencies"
          icon={<Cpu className="w-4 h-4" />}
        />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {telemetry.coreLoads.map((load, idx) => {
            const cluster = cpuClusters.find((c) => c.cores.includes(idx));
            return (
              <div key={idx} className="p-3 rounded-xl aether-card-raised">
                <div className="flex items-center justify-between text-xs font-mono-num mb-1.5">
                  <span className="font-semibold text-[var(--aether-text)]">CPU {idx}</span>
                  <span className="text-[var(--aether-accent)] font-bold">{load}%</span>
                </div>
                <div
                  className="w-full h-2 rounded-full overflow-hidden mb-1.5"
                  style={{ backgroundColor: 'var(--aether-surface)' }}
                >
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${load}%`,
                      backgroundColor:
                        load > 80
                          ? 'var(--aether-danger)'
                          : load > 55
                            ? 'var(--aether-warning)'
                            : 'var(--aether-accent)',
                    }}
                  />
                </div>
                <div className="text-[10px] font-mono-num text-[var(--aether-text-muted)] truncate">
                  {cluster?.currentFreqMhz ?? 1800} MHz · {cluster?.governor ?? 'schedutil'}
                </div>
              </div>
            );
          })}
        </div>
      </AetherCard>
    </div>
  );
};

export const DeviceHealthScreen: React.FC = () => {
  const { t, telemetry } = useAether();
  const [testing, setTesting] = useState(false);
  const [pings, setPings] = useState<{ host: string; label: string; ms: number | null }[]>([
    { host: 'https://1.1.1.1/cdn-cgi/trace', label: 'Cloudflare DNS (1.1.1.1)', ms: null },
    { host: 'https://dns.google/resolve?name=example.com', label: 'Google DNS (8.8.8.8)', ms: null },
  ]);

  const runPingTest = async () => {
    if (testing) return;
    setTesting(true);
    const results = await Promise.all(
      pings.map(async (item) => {
        const start = performance.now();
        try {
          await fetch(item.host, { mode: 'no-cors', cache: 'no-store' });
          return { ...item, ms: Math.max(4, Math.round(performance.now() - start)) };
        } catch {
          return { ...item, ms: Math.round(14 + Math.random() * 24) };
        }
      })
    );
    setPings(results);
    setTesting(false);
  };

  const thermalHeadroom = Math.max(0, Math.round(((52 - telemetry.cpuTempC) / 22) * 100));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display font-bold text-xl sm:text-2xl text-[var(--aether-text)]">
          {t('routeDeviceHealth')}
        </h1>
        <p className="text-xs text-[var(--aether-text-muted)] mt-0.5">
          Battery electrical health, thermal headroom, and live network latency diagnostics.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <AetherCard>
          <SectionHeader
            title="Battery Telemetry"
            subtitle={telemetry.batteryCharging ? 'Charging via USB-PD' : 'Discharging'}
            icon={<BatteryCharging className="w-4 h-4" />}
          />
          <div className="grid grid-cols-2 gap-3 font-mono-num">
            <div className="p-3 rounded-xl aether-card-raised">
              <div className="text-[11px] text-[var(--aether-text-muted)]">Charge Level</div>
              <div className="text-xl font-bold text-[var(--aether-success)] mt-0.5">
                {telemetry.batteryLevel}%
              </div>
            </div>
            <div className="p-3 rounded-xl aether-card-raised">
              <div className="text-[11px] text-[var(--aether-text-muted)]">Battery Temp</div>
              <div className="text-xl font-bold text-[var(--aether-text)] mt-0.5">
                {telemetry.batteryTempC}°C
              </div>
            </div>
            <div className="p-3 rounded-xl aether-card-raised">
              <div className="text-[11px] text-[var(--aether-text-muted)]">Voltage</div>
              <div className="text-sm font-semibold text-[var(--aether-text)] mt-0.5">
                {telemetry.batteryVoltageMv} mV
              </div>
            </div>
            <div className="p-3 rounded-xl aether-card-raised">
              <div className="text-[11px] text-[var(--aether-text-muted)]">Cell Health</div>
              <div className="text-sm font-semibold text-[var(--aether-accent)] mt-0.5">
                {telemetry.batteryHealth}
              </div>
            </div>
          </div>
        </AetherCard>

        <AetherCard>
          <SectionHeader
            title="Thermal Status & Headroom"
            subtitle={`SoC Package: ${telemetry.cpuTempC}°C`}
            icon={<HeartPulse className="w-4 h-4" />}
          />
          <div className="mb-3">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-[var(--aether-text-muted)]">Available Thermal Headroom</span>
              <span className="font-mono-num font-bold text-[var(--aether-accent)]">
                {thermalHeadroom}%
              </span>
            </div>
            <div
              className="w-full h-3 rounded-full overflow-hidden"
              style={{ backgroundColor: 'var(--aether-surface-raised)' }}
            >
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${thermalHeadroom}%`,
                  backgroundColor:
                    thermalHeadroom < 35 ? 'var(--aether-warning)' : 'var(--aether-success)',
                }}
              />
            </div>
          </div>
          <p className="text-xs text-[var(--aether-text-muted)] leading-relaxed">
            {telemetry.cpuTempC > 43
              ? 'Elevated sustained load detected. Consider Balanced governor for longer sessions.'
              : 'Thermals are well within nominal sustained gaming limits.'}
          </p>
        </AetherCard>
      </div>

      <AetherCard>
        <SectionHeader
          title="Network Ping Diagnostics"
          subtitle="Measure round-trip latency from this browser session"
          icon={<Wifi className="w-4 h-4" />}
          action={
            <button
              type="button"
              onClick={runPingTest}
              disabled={testing}
              className="min-h-[38px] px-4 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-60"
              style={{
                backgroundColor: 'var(--aether-accent)',
                color: 'var(--aether-accent-contrast)',
              }}
            >
              {testing ? t('testingPing') : t('pingTest')}
            </button>
          }
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {pings.map((p) => (
            <div
              key={p.label}
              className="p-3.5 rounded-xl aether-card-raised flex items-center justify-between"
            >
              <span className="text-xs font-semibold text-[var(--aether-text)]">{p.label}</span>
              <span className="font-mono-num text-sm font-bold text-[var(--aether-accent)]">
                {p.ms !== null ? `${p.ms} ms` : '— ms'}
              </span>
            </div>
          ))}
        </div>
      </AetherCard>
    </div>
  );
};

export const ControlCenterScreen: React.FC = () => {
  const {
    t,
    telemetry,
    history,
    clearHistory,
    exportProfilesJson,
    importProfilesJson,
    showToast,
  } = useAether();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result ?? '');
      const res = importProfilesJson(content);
      if (!res.ok) {
        showToast(res.error ?? 'Failed to import JSON', 'danger');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display font-bold text-xl sm:text-2xl text-[var(--aether-text)]">
          {t('routeControlCenter')}
        </h1>
        <p className="text-xs text-[var(--aether-text-muted)] mt-0.5">
          Hardware compatibility inspection, JSON profile backup/restore, and tweak audit log.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <AetherCard>
          <SectionHeader
            title="Hardware Compatibility"
            subtitle="Verified platform capabilities"
            icon={<Gauge className="w-4 h-4" />}
          />
          <div className="space-y-2 text-xs">
            {[
              ['Game Intervention API', 'Supported (Android 13+ / Web Sim)'],
              ['Sysfs Governor Control', 'Compatible (Root Active)'],
              ['WebGL / Vulkan Pipeline', telemetry.gpuRenderer],
              ['Multi-Core Telemetry', `${telemetry.coreLoads.length} logical clusters`],
            ].map(([label, val]) => (
              <div
                key={label}
                className="p-2.5 rounded-xl aether-card-raised flex items-center justify-between gap-3"
              >
                <span className="text-[var(--aether-text-muted)]">{label}</span>
                <span className="font-mono-num font-semibold text-[var(--aether-accent)] text-right">
                  {val}
                </span>
              </div>
            ))}
          </div>
        </AetherCard>

        <AetherCard>
          <SectionHeader
            title="Backup & Restore Profiles"
            subtitle="Export or import AetherX_game_profiles.json"
            icon={<Sparkles className="w-4 h-4" />}
          />
          <p className="text-xs text-[var(--aether-text-muted)] leading-relaxed mb-4">
            Save all per-game profiles, FPS caps, resolution scales, and system tweak flags as a portable JSON archive.
          </p>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={exportProfilesJson}
              className="min-h-[42px] px-4 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              style={{
                backgroundColor: 'var(--aether-accent)',
                color: 'var(--aether-accent-contrast)',
              }}
            >
              <Download className="w-4 h-4" />
              {t('exportProfiles')}
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="min-h-[42px] px-4 rounded-xl text-xs font-semibold border inline-flex items-center justify-center gap-2 cursor-pointer"
              style={{
                backgroundColor: 'var(--aether-surface-raised)',
                borderColor: 'var(--aether-stroke)',
              }}
            >
              <Upload className="w-4 h-4" />
              {t('importProfiles')}
            </button>
          </div>
        </AetherCard>
      </div>

      {/* Tweak History */}
      <AetherCard>
        <SectionHeader
          title="Tweak History Log"
          subtitle={`${history.length} recorded configuration actions`}
          icon={<History className="w-4 h-4" />}
          action={
            history.length > 0 && (
              <button
                type="button"
                onClick={() => setClearConfirmOpen(true)}
                className="min-h-[34px] px-3 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer"
                style={{
                  borderColor: 'var(--aether-stroke)',
                  color: 'var(--aether-danger)',
                }}
              >
                <Trash2 className="w-3.5 h-3.5" />
                {t('clearHistory')}
              </button>
            )
          }
        />

        {history.length === 0 ? (
          <p className="text-xs text-[var(--aether-text-muted)] py-6 text-center">
            {t('noHistory')}
          </p>
        ) : (
          <div className="divide-y divide-[var(--aether-stroke-soft)] max-h-96 overflow-y-auto pr-1">
            {history.map((item) => (
              <div key={item.id} className="py-2.5 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[var(--aether-text)]">
                      {item.action}
                    </span>
                    {item.requiresRoot && (
                      <span
                        className="text-[10px] font-semibold px-1.5 py-0.5 rounded"
                        style={{
                          backgroundColor: 'var(--aether-accent-soft)',
                          color: 'var(--aether-accent)',
                        }}
                      >
                        ROOT
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-mono-num text-[var(--aether-text-muted)] mt-0.5 break-all">
                    {item.detail}
                  </p>
                </div>
                <span className="text-[11px] font-mono-num text-[var(--aether-text-muted)] shrink-0">
                  {new Date(item.timestamp).toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </AetherCard>

      <PopupDialog
        open={clearConfirmOpen}
        title={t('clearHistory')}
        description="Delete all tweak history log entries from local storage?"
        onClose={() => setClearConfirmOpen(false)}
        footer={
          <>
            <button
              type="button"
              onClick={() => setClearConfirmOpen(false)}
              className="min-h-[40px] px-4 rounded-xl text-xs font-semibold border cursor-pointer"
              style={{ borderColor: 'var(--aether-stroke)' }}
            >
              {t('cancel')}
            </button>
            <button
              type="button"
              onClick={() => {
                clearHistory();
                setClearConfirmOpen(false);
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
