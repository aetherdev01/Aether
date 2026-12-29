import React, { useMemo, useRef, useState } from 'react';
import {
  AppWindow,
  Edit3,
  FileCode2,
  Power,
  RefreshCw,
  RotateCcw,
  Search,
  Snowflake,
  Square,
  Terminal as TerminalIcon,
  Trash2,
} from 'lucide-react';
import {
  AetherCard,
  PopupDialog,
  RootGateNotice,
  SectionHeader,
} from '../components/AetherControls';
import { useAether } from '../context/AetherContext';
import type { BuildPropBackup, BuildPropEntry, PropPartition } from '../types/aether';

export const AppManagerScreen: React.FC = () => {
  const { t, rootGranted, apps, toggleFreezeApp, forceStopApp, clearAppCache } = useAether();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'ALL' | 'THIRD_PARTY' | 'BLOATWARE'>('ALL');
  const [clearCachePkg, setClearCachePkg] = useState<string | null>(null);

  if (!rootGranted) {
    return <RootGateNotice toolName={t('routeAppManager')} />;
  }

  const filtered = apps.filter((a) => {
    const matchesCat = category === 'ALL' || a.category === category;
    const q = search.trim().toLowerCase();
    const matchesQ =
      !q || a.name.toLowerCase().includes(q) || a.packageName.toLowerCase().includes(q);
    return matchesCat && matchesQ;
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display font-bold text-xl sm:text-2xl text-[var(--aether-text)]">
          {t('routeAppManager')}
        </h1>
        <p className="text-xs text-[var(--aether-text-muted)] mt-0.5">
          Freeze vendor bloatware from AetherX whitelist, force-stop background services, or trim caches.
        </p>
      </div>

      <AetherCard>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[var(--aether-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search app name or package ID..."
              className="w-full min-h-[42px] pl-10 pr-3 rounded-xl text-sm border outline-none"
              style={{
                backgroundColor: 'var(--aether-surface-alt)',
                borderColor: 'var(--aether-stroke-soft)',
                color: 'var(--aether-text)',
              }}
            />
          </div>
          <div className="flex items-center gap-1.5">
            {(['ALL', 'BLOATWARE', 'THIRD_PARTY'] as const).map((cat) => {
              const active = category === cat;
              const label =
                cat === 'ALL' ? 'All' : cat === 'BLOATWARE' ? 'Bloatware' : 'Third-Party';
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className="min-h-[42px] px-3 rounded-xl text-xs font-semibold border cursor-pointer"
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

      <div className="space-y-2.5">
        {filtered.map((app) => (
          <AetherCard key={app.packageName}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <AppWindow className="w-4 h-4 text-[var(--aether-accent)] shrink-0" />
                  <h3 className="font-display font-semibold text-sm text-[var(--aether-text)]">
                    {app.name}
                  </h3>
                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[var(--aether-surface-raised)] text-[var(--aether-text-muted)]">
                    {app.vendor}
                  </span>
                  {app.frozen && (
                    <span
                      className="text-[10px] font-bold px-1.5 py-0.5 rounded"
                      style={{
                        backgroundColor: 'rgba(2, 132, 199, 0.14)',
                        color: '#0284C7',
                      }}
                    >
                      FROZEN
                    </span>
                  )}
                  {app.running && !app.frozen && (
                    <span
                      className="text-[10px] font-bold px-1.5 py-0.5 rounded"
                      style={{
                        backgroundColor: 'var(--aether-accent-soft)',
                        color: 'var(--aether-accent)',
                      }}
                    >
                      RUNNING
                    </span>
                  )}
                </div>
                <p className="text-[11px] font-mono-num text-[var(--aether-text-muted)] mt-0.5 truncate">
                  {app.packageName} · v{app.version} · {app.sizeMb} MB · Cache {app.cacheMb} MB
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleFreezeApp(app.packageName)}
                  className="min-h-[36px] px-3 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer"
                  style={{
                    backgroundColor: app.frozen
                      ? 'var(--aether-accent)'
                      : 'var(--aether-surface-raised)',
                    color: app.frozen ? 'var(--aether-accent-contrast)' : 'var(--aether-text)',
                    borderColor: app.frozen ? 'var(--aether-accent)' : 'var(--aether-stroke-soft)',
                  }}
                >
                  <Snowflake className="w-3.5 h-3.5" />
                  {app.frozen ? 'Unfreeze' : 'Freeze'}
                </button>
                <button
                  type="button"
                  disabled={!app.running}
                  onClick={() => forceStopApp(app.packageName)}
                  className="min-h-[36px] px-3 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                  style={{
                    backgroundColor: 'var(--aether-surface-raised)',
                    borderColor: 'var(--aether-stroke-soft)',
                  }}
                >
                  <Square className="w-3.5 h-3.5" />
                  Force Stop
                </button>
                <button
                  type="button"
                  disabled={app.cacheMb === 0}
                  onClick={() => setClearCachePkg(app.packageName)}
                  className="min-h-[36px] px-3 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                  style={{
                    backgroundColor: 'var(--aether-surface-raised)',
                    borderColor: 'var(--aether-stroke-soft)',
                  }}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear Cache
                </button>
              </div>
            </div>
          </AetherCard>
        ))}
      </div>

      <PopupDialog
        open={clearCachePkg !== null}
        title="Clear Application Cache"
        description={`Delete cached temporary files for ${clearCachePkg ?? ''}?`}
        onClose={() => setClearCachePkg(null)}
        footer={
          <>
            <button
              type="button"
              onClick={() => setClearCachePkg(null)}
              className="min-h-[40px] px-4 rounded-xl text-xs font-semibold border cursor-pointer"
              style={{ borderColor: 'var(--aether-stroke)' }}
            >
              {t('cancel')}
            </button>
            <button
              type="button"
              onClick={() => {
                if (clearCachePkg) clearAppCache(clearCachePkg);
                setClearCachePkg(null);
              }}
              className="min-h-[40px] px-4 rounded-xl text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: 'var(--aether-accent)',
                color: 'var(--aether-accent-contrast)',
              }}
            >
              {t('confirm')}
            </button>
          </>
        }
      />
    </div>
  );
};

export const BuildPropScreen: React.FC = () => {
  const { t, rootGranted, buildProps, buildPropBackups, updateBuildProp, restoreBuildPropBackup } =
    useAether();
  const [partition, setPartition] = useState<PropPartition>('system');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<BuildPropEntry | null>(null);
  const [draftVal, setDraftVal] = useState('');
  const [restoreTarget, setRestoreTarget] = useState<BuildPropBackup | null>(null);

  if (!rootGranted) {
    return <RootGateNotice toolName={t('routeBuildProp')} />;
  }

  const filtered = buildProps.filter((p) => {
    const matchesPart = p.partition === partition;
    const q = search.trim().toLowerCase();
    return matchesPart && (!q || p.key.toLowerCase().includes(q) || p.value.toLowerCase().includes(q));
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display font-bold text-xl sm:text-2xl text-[var(--aether-text)]">
          {t('routeBuildProp')}
        </h1>
        <p className="text-xs text-[var(--aether-text-muted)] mt-0.5">
          Inspect & modify system, vendor, product, and system_ext properties with automatic diff backup.
        </p>
      </div>

      <AetherCard>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="grid grid-cols-4 gap-1.5">
            {(['system', 'vendor', 'product', 'system_ext'] as PropPartition[]).map((part) => {
              const active = partition === part;
              return (
                <button
                  key={part}
                  type="button"
                  onClick={() => setPartition(part)}
                  className="min-h-[40px] px-2.5 rounded-xl text-xs font-mono-num font-semibold border cursor-pointer"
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
                  /{part}
                </button>
              );
            })}
          </div>
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[var(--aether-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search /${partition}/build.prop keys...`}
              className="w-full min-h-[40px] pl-10 pr-3 rounded-xl text-xs font-mono-num border outline-none"
              style={{
                backgroundColor: 'var(--aether-surface-alt)',
                borderColor: 'var(--aether-stroke-soft)',
                color: 'var(--aether-text)',
              }}
            />
          </div>
        </div>
      </AetherCard>

      <div className="space-y-2.5">
        {filtered.map((prop) => (
          <AetherCard key={`${prop.partition}-${prop.key}`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <FileCode2 className="w-4 h-4 text-[var(--aether-accent)] shrink-0" />
                  <span className="font-mono-num text-xs font-bold text-[var(--aether-text)] break-all">
                    {prop.key}
                  </span>
                </div>
                <p className="text-xs text-[var(--aether-text-muted)] mt-0.5">
                  {prop.description}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-mono-num text-xs font-semibold px-2.5 py-1.5 rounded-lg aether-card-raised">
                  {prop.value}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setEditing(prop);
                    setDraftVal(prop.value);
                  }}
                  className="min-h-[36px] px-3 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--aether-surface-raised)',
                    borderColor: 'var(--aether-stroke)',
                  }}
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Edit
                </button>
              </div>
            </div>
          </AetherCard>
        ))}
      </div>

      {/* Backups */}
      {buildPropBackups.length > 0 && (
        <AetherCard>
          <SectionHeader
            title="Automatic Property Backups"
            subtitle="Revert previous build.prop edits with one tap"
            icon={<RotateCcw className="w-4 h-4" />}
          />
          <div className="divide-y divide-[var(--aether-stroke-soft)]">
            {buildPropBackups.map((b) => (
              <div
                key={b.id}
                className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="font-mono-num min-w-0">
                  <div className="font-semibold text-[var(--aether-text)] truncate">
                    /{b.partition}/build.prop · {b.key}
                  </div>
                  <div className="text-[var(--aether-text-muted)]">
                    <span className="text-[var(--aether-danger)]">- {b.oldValue}</span>{' '}
                    <span className="text-[var(--aether-success)]">+ {b.newValue}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setRestoreTarget(b)}
                  className="min-h-[34px] px-3 rounded-xl text-xs font-semibold border self-start sm:self-center cursor-pointer"
                  style={{
                    backgroundColor: 'var(--aether-surface-raised)',
                    borderColor: 'var(--aether-stroke)',
                  }}
                >
                  {t('restore')}
                </button>
              </div>
            ))}
          </div>
        </AetherCard>
      )}

      {/* Edit Diff Modal */}
      <PopupDialog
        open={editing !== null}
        title={`Edit /${editing?.partition ?? ''}/build.prop`}
        description={editing?.key}
        onClose={() => setEditing(null)}
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="min-h-[40px] px-4 rounded-xl text-xs font-semibold border cursor-pointer"
              style={{ borderColor: 'var(--aether-stroke)' }}
            >
              {t('cancel')}
            </button>
            <button
              type="button"
              disabled={!editing || draftVal === editing.value}
              onClick={() => {
                if (editing) {
                  updateBuildProp(editing.partition, editing.key, draftVal);
                }
                setEditing(null);
              }}
              className="min-h-[40px] px-4 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50"
              style={{
                backgroundColor: 'var(--aether-accent)',
                color: 'var(--aether-accent-contrast)',
              }}
            >
              {t('save')}
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <input
            type="text"
            value={draftVal}
            onChange={(e) => setDraftVal(e.target.value)}
            className="w-full min-h-[42px] px-3 rounded-xl text-sm font-mono-num border outline-none"
            style={{
              backgroundColor: 'var(--aether-surface-alt)',
              borderColor: 'var(--aether-stroke)',
              color: 'var(--aether-text)',
            }}
          />
          {editing && (
            <div className="p-2.5 rounded-xl aether-card-raised font-mono-num text-xs space-y-1">
              <div className="text-[var(--aether-danger)]">- {editing.value}</div>
              <div className="text-[var(--aether-success)]">+ {draftVal}</div>
            </div>
          )}
        </div>
      </PopupDialog>

      {/* Restore Confirmation */}
      <PopupDialog
        open={restoreTarget !== null}
        title="Restore Property Value"
        description={
          restoreTarget
            ? `Revert ${restoreTarget.key} back to "${restoreTarget.oldValue}"?`
            : ''
        }
        onClose={() => setRestoreTarget(null)}
        footer={
          <>
            <button
              type="button"
              onClick={() => setRestoreTarget(null)}
              className="min-h-[40px] px-4 rounded-xl text-xs font-semibold border cursor-pointer"
              style={{ borderColor: 'var(--aether-stroke)' }}
            >
              {t('cancel')}
            </button>
            <button
              type="button"
              onClick={() => {
                if (restoreTarget) restoreBuildPropBackup(restoreTarget.id);
                setRestoreTarget(null);
              }}
              className="min-h-[40px] px-4 rounded-xl text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: 'var(--aether-accent)',
                color: 'var(--aether-accent-contrast)',
              }}
            >
              {t('restore')}
            </button>
          </>
        }
      />
    </div>
  );
};

interface TerminalLine {
  id: string;
  cmd?: string;
  output: string;
}

export const TerminalScreen: React.FC = () => {
  const { t, rootGranted, telemetry, cpuClusters, kernelTools, buildProps } = useAether();
  const [input, setInput] = useState('');
  const [lines, setLines] = useState<TerminalLine[]>([
    {
      id: 'init',
      output:
        'AetherX Interactive Root Shell (su -c)\nType a command or tap a quick preset chip below. Type "help" for built-in diagnostics.',
    },
  ]);
  const endRef = useRef<HTMLDivElement | null>(null);

  if (!rootGranted) {
    return <RootGateNotice toolName={t('routeTerminal')} />;
  }

  const runCommand = (raw: string) => {
    const cmd = raw.trim();
    if (!cmd) return;
    if (cmd === 'clear') {
      setLines([]);
      setInput('');
      return;
    }

    let out = '';
    if (cmd === 'help') {
      out =
        'Available simulated commands: uname -a, getprop ro.build.fingerprint, cat /proc/cpuinfo | head -n 20, dumpsys battery, df -h, free -m, sysctl -a, clear';
    } else if (cmd.startsWith('uname')) {
      out = `Linux localhost ${telemetry.kernelVersion} #1 SMP PREEMPT aarch64 Android`;
    } else if (cmd.startsWith('getprop')) {
      const arg = cmd.split(/\s+/)[1];
      if (!arg) {
        out = buildProps.map((p) => `[${p.key}]: [${p.value}]`).join('\n');
      } else if (arg === 'ro.build.fingerprint') {
        out = 'AetherX/SM8650/kalama:14/UKQ1.230917.001/31200000:user/release-keys';
      } else {
        const hit = buildProps.find((p) => p.key === arg);
        out = hit ? hit.value : '(empty)';
      }
    } else if (cmd.includes('/proc/cpuinfo')) {
      out = cpuClusters
        .flatMap((c) =>
          c.cores.map(
            (core) =>
              `processor\t: ${core}\nBogoMIPS\t: 38.40\nFeatures\t: fp asimd evtstrm aes pmull sha1 sha2 crc32 atomics\nCPU governor\t: ${c.governor} (${c.currentFreqMhz} MHz)`
          )
        )
        .join('\n\n');
    } else if (cmd.startsWith('dumpsys battery')) {
      out = `Current Battery Service state:\n  AC powered: false\n  USB powered: ${telemetry.batteryCharging}\n  level: ${telemetry.batteryLevel}\n  scale: 100\n  voltage: ${telemetry.batteryVoltageMv}\n  temperature: ${Math.round(telemetry.batteryTempC * 10)}`;
    } else if (cmd.startsWith('df')) {
      out = `Filesystem       Size  Used Avail Use% Mounted on\n/dev/block/sda   256G  ${telemetry.usedStorageGb.toFixed(
        0
      )}G  ${(telemetry.totalStorageGb - telemetry.usedStorageGb).toFixed(0)}G  ${Math.round(
        (telemetry.usedStorageGb / telemetry.totalStorageGb) * 100
      )}% /data`;
    } else if (cmd.startsWith('free')) {
      const totalMb = Math.round(telemetry.totalRamGb * 1024);
      const usedMb = Math.round(telemetry.usedRamGb * 1024);
      out = `              total        used        free\nMem:          ${totalMb}        ${usedMb}        ${
        totalMb - usedMb
      }\nSwap:          ${kernelTools.zramSizeGb * 1024}        ${kernelTools.zramUsedMb}        ${
        kernelTools.zramSizeGb * 1024 - kernelTools.zramUsedMb
      }`;
    } else if (cmd.startsWith('sysctl')) {
      out = `vm.swappiness = ${kernelTools.swappiness}\nvm.vfs_cache_pressure = ${kernelTools.vfsCachePressure}\nnet.ipv4.tcp_congestion_control = ${kernelTools.tcpCongestion}`;
    } else {
      out = `[sim-sh] executed "${cmd}" (exit code 0)`;
    }

    setLines((prev) => [...prev, { id: `cmd-${Date.now()}`, cmd, output: out }]);
    setInput('');
    window.setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 30);
  };

  const quickChips = [
    'uname -a',
    'getprop ro.build.fingerprint',
    'cat /proc/cpuinfo | head -n 20',
    'dumpsys battery',
    'df -h',
    'free -m',
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-xl sm:text-2xl text-[var(--aether-text)]">
            {t('routeTerminal')}
          </h1>
          <p className="text-xs text-[var(--aether-text-muted)] mt-0.5">
            Simulated root shell linked directly to live AetherX kernel & system state.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setLines([])}
          className="min-h-[38px] px-3.5 rounded-xl text-xs font-semibold border cursor-pointer"
          style={{
            backgroundColor: 'var(--aether-surface-raised)',
            borderColor: 'var(--aether-stroke)',
          }}
        >
          Clear
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {quickChips.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => runCommand(chip)}
            className="min-h-[34px] px-3 rounded-lg text-xs font-mono-num border cursor-pointer"
            style={{
              backgroundColor: 'var(--aether-surface)',
              borderColor: 'var(--aether-stroke-soft)',
              color: 'var(--aether-accent)',
            }}
          >
            {chip}
          </button>
        ))}
      </div>

      <div
        className="rounded-2xl p-4 font-mono-num text-xs border shadow-inner"
        style={{
          backgroundColor: '#0D100B',
          color: '#D7E2CC',
          borderColor: 'var(--aether-stroke)',
        }}
      >
        <div className="h-80 overflow-y-auto space-y-3 pr-1">
          {lines.map((entry) => (
            <div key={entry.id}>
              {entry.cmd && (
                <div className="text-[#ADD28A] font-semibold">
                  root@aetherx:/ # {entry.cmd}
                </div>
              )}
              <pre className="whitespace-pre-wrap break-words text-[#C5C8BA] mt-1 leading-relaxed">
                {entry.output}
              </pre>
            </div>
          ))}
          <div ref={endRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runCommand(input);
          }}
          className="mt-3 pt-3 border-t border-white/10 flex items-center gap-2"
        >
          <TerminalIcon className="w-4 h-4 text-[#ADD28A] shrink-0" />
          <span className="text-[#ADD28A] font-semibold shrink-0">#</span>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Enter command..."
            className="flex-1 bg-transparent outline-none text-white placeholder:text-white/35"
          />
          <button
            type="submit"
            className="min-h-[34px] px-3 rounded-lg text-xs font-semibold cursor-pointer"
            style={{ backgroundColor: '#ADD28A', color: '#11140E' }}
          >
            Run
          </button>
        </form>
      </div>
    </div>
  );
};

export const PowerMenuScreen: React.FC = () => {
  const { t, rootGranted, showToast, logHistory } = useAether();
  const [pendingAction, setPendingAction] = useState<{
    title: string;
    cmd: string;
    desc: string;
  } | null>(null);

  if (!rootGranted) {
    return <RootGateNotice toolName={t('routePowerMenu')} />;
  }

  const actions = [
    {
      title: 'Reboot',
      cmd: 'svc power reboot',
      desc: 'Standard full system restart.',
      tone: 'var(--aether-accent)',
    },
    {
      title: 'Soft Reboot',
      cmd: 'setprop ctl.restart zygote',
      desc: 'Restart Zygote & Android framework without full kernel reset.',
      tone: 'var(--aether-accent)',
    },
    {
      title: 'Restart SystemUI',
      cmd: 'pkill -f com.android.systemui',
      desc: 'Reload status bar, Liquid Glass panels, and quick settings.',
      tone: 'var(--aether-accent)',
    },
    {
      title: 'Reboot to Recovery',
      cmd: 'reboot recovery',
      desc: 'Boot directly into TWRP / custom recovery environment.',
      tone: 'var(--aether-warning)',
    },
    {
      title: 'Reboot to Bootloader',
      cmd: 'reboot bootloader',
      desc: 'Enter Fastboot bootloader interface.',
      tone: 'var(--aether-warning)',
    },
    {
      title: 'Download Mode',
      cmd: 'reboot download',
      desc: 'Enter Odin / EDL firmware flashing mode.',
      tone: 'var(--aether-warning)',
    },
    {
      title: 'Power Off',
      cmd: 'svc power shutdown',
      desc: 'Safely unmount filesystems and shut down device.',
      tone: 'var(--aether-danger)',
    },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display font-bold text-xl sm:text-2xl text-[var(--aether-text)]">
          {t('routePowerMenu')}
        </h1>
        <p className="text-xs text-[var(--aether-text-muted)] mt-0.5">
          Advanced root reboot targets and SystemUI reload triggers (simulated in web sandbox).
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {actions.map((act) => (
          <button
            key={act.title}
            type="button"
            onClick={() => setPendingAction(act)}
            className="p-4 rounded-2xl aether-card text-left hover:border-[var(--aether-accent)] transition-colors cursor-pointer flex items-start gap-3"
          >
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--aether-surface-raised)',
                color: act.tone,
              }}
            >
              {act.title === 'Restart SystemUI' ? (
                <RefreshCw className="w-5 h-5" />
              ) : (
                <Power className="w-5 h-5" />
              )}
            </div>
            <div>
              <h3 className="font-display font-semibold text-sm text-[var(--aether-text)]">
                {act.title}
              </h3>
              <p className="text-xs text-[var(--aether-text-muted)] mt-0.5">{act.desc}</p>
              <code className="block text-[10px] font-mono-num text-[var(--aether-accent)] mt-1.5">
                $ su -c "{act.cmd}"
              </code>
            </div>
          </button>
        ))}
      </div>

      <PopupDialog
        open={pendingAction !== null}
        title={pendingAction?.title ?? ''}
        description={`Execute simulated root power action: "${pendingAction?.cmd ?? ''}"?`}
        onClose={() => setPendingAction(null)}
        footer={
          <>
            <button
              type="button"
              onClick={() => setPendingAction(null)}
              className="min-h-[40px] px-4 rounded-xl text-xs font-semibold border cursor-pointer"
              style={{ borderColor: 'var(--aether-stroke)' }}
            >
              {t('cancel')}
            </button>
            <button
              type="button"
              onClick={() => {
                if (pendingAction) {
                  logHistory('Power Menu', pendingAction.cmd, true);
                  showToast(`Simulated: ${pendingAction.title} (${pendingAction.cmd})`, 'info');
                }
                setPendingAction(null);
              }}
              className="min-h-[40px] px-4 rounded-xl text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: 'var(--aether-accent)',
                color: 'var(--aether-accent-contrast)',
              }}
            >
              {t('confirm')}
            </button>
          </>
        }
      />
    </div>
  );
};
