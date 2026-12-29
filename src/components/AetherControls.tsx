import React, { useEffect } from 'react';
import { Lock, ShieldCheck, X } from 'lucide-react';
import { useAether } from '../context/AetherContext';

export const AetherCard: React.FC<{
  children: React.ReactNode;
  className?: string;
  glass?: boolean;
}> = ({ children, className = '', glass = false }) => (
  <div
    className={`rounded-2xl p-4 sm:p-5 transition-colors ${
      glass ? 'aether-glass' : 'aether-card'
    } ${className}`}
  >
    {children}
  </div>
);

export const SectionHeader: React.FC<{
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}> = ({ title, subtitle, icon, action }) => (
  <div className="flex items-start justify-between gap-3 mb-3.5">
    <div className="flex items-center gap-2.5 min-w-0">
      {icon && (
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
          style={{
            backgroundColor: 'var(--aether-accent-soft)',
            color: 'var(--aether-accent)',
          }}
        >
          {icon}
        </div>
      )}
      <div className="min-w-0">
        <h3 className="font-display font-semibold text-base text-[var(--aether-text)] leading-tight truncate">
          {title}
        </h3>
        {subtitle && (
          <p className="text-xs text-[var(--aether-text-muted)] mt-0.5 leading-snug">
            {subtitle}
          </p>
        )}
      </div>
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);

export const LiquidToggle: React.FC<{
  label: string;
  description?: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
  badge?: string;
}> = ({ label, description, checked, onChange, disabled = false, badge }) => (
  <div
    className={`flex items-center justify-between gap-3 py-2.5 ${
      disabled ? 'opacity-50 pointer-events-none' : ''
    }`}
  >
    <div className="min-w-0 flex-1">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-[var(--aether-text)]">{label}</span>
        {badge && (
          <span
            className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded"
            style={{
              backgroundColor: 'var(--aether-accent-soft)',
              color: 'var(--aether-accent)',
            }}
          >
            {badge}
          </span>
        )}
      </div>
      {description && (
        <p className="text-xs text-[var(--aether-text-muted)] mt-0.5 leading-relaxed">
          {description}
        </p>
      )}
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aether-accent)]"
      style={{
        backgroundColor: checked ? 'var(--aether-accent)' : 'var(--aether-surface-raised)',
        borderColor: checked ? 'var(--aether-accent)' : 'var(--aether-stroke)',
      }}
    >
      <span
        className={`pointer-events-none inline-block h-5 w-5 rounded-full shadow-sm transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
        style={{
          backgroundColor: checked ? 'var(--aether-accent-contrast)' : 'var(--aether-text-muted)',
        }}
      />
    </button>
  </div>
);

export const LiquidSlider: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (value: number) => void;
  disabled?: boolean;
  formatValue?: (val: number) => string;
}> = ({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  onChange,
  disabled = false,
  formatValue,
}) => {
  const pct = max > min ? ((value - min) / (max - min)) * 100 : 0;
  return (
    <div className={`py-2 ${disabled ? 'opacity-50 pointer-events-none' : ''}`}>
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-sm font-medium text-[var(--aether-text)]">{label}</span>
        <span
          className="font-mono-num text-xs font-semibold px-2 py-0.5 rounded-md"
          style={{
            backgroundColor: 'var(--aether-surface-raised)',
            color: 'var(--aether-accent)',
          }}
        >
          {formatValue ? formatValue(value) : `${value}${unit}`}
        </span>
      </div>
      <div className="relative flex items-center h-6">
        <div
          className="w-full h-2 rounded-full overflow-hidden"
          style={{ backgroundColor: 'var(--aether-surface-raised)' }}
        >
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${Math.min(100, Math.max(0, pct))}%`,
              backgroundColor: 'var(--aether-accent)',
            }}
          />
        </div>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={disabled}
          aria-label={label}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute inset-0 w-full opacity-0 cursor-pointer"
        />
        <div
          className="pointer-events-none absolute w-4 h-4 rounded-full shadow border-2"
          style={{
            left: `calc(${Math.min(100, Math.max(0, pct))}% - 8px)`,
            backgroundColor: 'var(--aether-bg)',
            borderColor: 'var(--aether-accent)',
          }}
        />
      </div>
    </div>
  );
};

export const SteppedSlider: React.FC<{
  label: string;
  value: number;
  steps: { value: number; label: string }[];
  onChange: (value: number) => void;
}> = ({ label, value, steps, onChange }) => (
  <div className="py-2">
    <div className="flex items-center justify-between mb-2">
      <span className="text-sm font-medium text-[var(--aether-text)]">{label}</span>
      <span
        className="font-mono-num text-xs font-semibold px-2 py-0.5 rounded-md"
        style={{
          backgroundColor: 'var(--aether-accent-soft)',
          color: 'var(--aether-accent)',
        }}
      >
        {steps.find((s) => s.value === value)?.label ?? `${value}%`}
      </span>
    </div>
    <div className="grid grid-cols-5 gap-1.5">
      {steps.map((s) => {
        const active = s.value === value;
        return (
          <button
            key={s.value}
            type="button"
            onClick={() => onChange(s.value)}
            className="min-h-[38px] rounded-xl text-xs font-medium transition-colors border cursor-pointer"
            style={{
              backgroundColor: active ? 'var(--aether-accent)' : 'var(--aether-surface-raised)',
              color: active ? 'var(--aether-accent-contrast)' : 'var(--aether-text-secondary)',
              borderColor: active ? 'var(--aether-accent)' : 'var(--aether-stroke-soft)',
            }}
          >
            {s.label}
          </button>
        );
      })}
    </div>
  </div>
);

export const PopupDialog: React.FC<{
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  children?: React.ReactNode;
  footer?: React.ReactNode;
}> = ({ open, title, description, onClose, children, footer }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl p-5 shadow-2xl aether-glass border"
        style={{
          backgroundColor: 'var(--aether-surface)',
          borderColor: 'var(--aether-stroke)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <h3 className="font-display font-semibold text-lg text-[var(--aether-text)]">
              {title}
            </h3>
            {description && (
              <p className="text-xs text-[var(--aether-text-muted)] mt-1 leading-relaxed">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4 text-[var(--aether-text-muted)]" />
          </button>
        </div>
        {children && <div className="mb-4">{children}</div>}
        {footer && <div className="flex items-center justify-end gap-2">{footer}</div>}
      </div>
    </div>
  );
};

export const RootGateNotice: React.FC<{ toolName: string }> = ({ toolName }) => {
  const { setActiveTab, setSettingsRoute, setRootGranted, t } = useAether();
  return (
    <AetherCard className="max-w-xl mx-auto my-6">
      <div className="flex flex-col items-center text-center py-4 px-2">
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
          style={{
            backgroundColor: 'rgba(214, 47, 47, 0.12)',
            color: 'var(--aether-danger)',
          }}
        >
          <Lock className="w-7 h-7" />
        </div>
        <h2 className="font-display text-lg font-semibold text-[var(--aether-text)]">
          {t('rootRequiredTitle')} — {toolName}
        </h2>
        <p className="text-sm text-[var(--aether-text-muted)] mt-2 max-w-md leading-relaxed">
          {t('rootRequiredDesc')}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2.5 mt-5">
          <button
            type="button"
            onClick={() => setRootGranted(true)}
            className="min-h-[44px] px-4 rounded-xl text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            style={{
              backgroundColor: 'var(--aether-accent)',
              color: 'var(--aether-accent-contrast)',
            }}
          >
            <ShieldCheck className="w-4 h-4" />
            Enable Simulated Root
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('SETTINGS');
              setSettingsRoute('PERMISSIONS');
            }}
            className="min-h-[44px] px-4 rounded-xl text-sm font-medium border cursor-pointer"
            style={{
              backgroundColor: 'var(--aether-surface-raised)',
              borderColor: 'var(--aether-stroke)',
              color: 'var(--aether-text)',
            }}
          >
            {t('enableAccessBtn')}
          </button>
        </div>
      </div>
    </AetherCard>
  );
};
