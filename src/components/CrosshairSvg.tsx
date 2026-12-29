import React from 'react';
import { useAether } from '../context/AetherContext';
import type { CrosshairStyle } from '../types/aether';

export const CROSSHAIR_STYLES: { id: CrosshairStyle; label: string }[] = [
  { id: 'CROSS', label: 'Cross' },
  { id: 'DOT', label: 'Dot' },
  { id: 'CIRCLE', label: 'Circle' },
  { id: 'CIRCLE_DOT', label: 'Circle Dot' },
  { id: 'PLUS_GAP', label: 'Plus Gap' },
  { id: 'X_SHAPE', label: 'X-Shape' },
  { id: 'CROSS_DOT', label: 'Cross Dot' },
  { id: 'T_SHAPE', label: 'T-Shape' },
  { id: 'DIAMOND', label: 'Diamond' },
  { id: 'SQUARE', label: 'Square' },
  { id: 'CHEVRON', label: 'Chevron' },
  { id: 'DOUBLE_RING', label: 'Double Ring' },
  { id: 'PLUS', label: 'Solid Plus' },
  { id: 'BULLET', label: 'Bullet' },
  { id: 'CIRCLE_PLUS', label: 'Circle Plus' },
  { id: 'TICK_CROSS', label: 'Tick Cross' },
  { id: 'CIRCLE_DOT_TICKS', label: 'Ring Dot Ticks' },
  { id: 'CIRCLE_CROSS_TICKS', label: 'Ring Cross Ticks' },
];

export const CrosshairSvg: React.FC<{
  styleId: CrosshairStyle;
  color: string;
  size: number;
  rotation?: number;
  opacity?: number;
}> = ({ styleId, color, size, rotation = 0, opacity = 1 }) => {
  const c = 50;
  const sw = 4.2;

  const renderShape = () => {
    switch (styleId) {
      case 'DOT':
        return <circle cx={c} cy={c} r="6.5" fill={color} />;
      case 'BULLET':
        return (
          <>
            <circle cx={c} cy={c} r="10" fill={color} fillOpacity="0.28" stroke={color} strokeWidth="2.5" />
            <circle cx={c} cy={c} r="4" fill={color} />
          </>
        );
      case 'CIRCLE':
        return <circle cx={c} cy={c} r="28" fill="none" stroke={color} strokeWidth={sw} />;
      case 'CIRCLE_DOT':
        return (
          <>
            <circle cx={c} cy={c} r="28" fill="none" stroke={color} strokeWidth={sw} />
            <circle cx={c} cy={c} r="4.8" fill={color} />
          </>
        );
      case 'DOUBLE_RING':
        return (
          <>
            <circle cx={c} cy={c} r="32" fill="none" stroke={color} strokeWidth="3.2" />
            <circle cx={c} cy={c} r="16" fill="none" stroke={color} strokeWidth="3.2" />
            <circle cx={c} cy={c} r="3.5" fill={color} />
          </>
        );
      case 'PLUS':
        return (
          <>
            <line x1={c} y1="16" x2={c} y2="84" stroke={color} strokeWidth={sw} strokeLinecap="round" />
            <line x1="16" y1={c} x2="84" y2={c} stroke={color} strokeWidth={sw} strokeLinecap="round" />
          </>
        );
      case 'CROSS':
      case 'PLUS_GAP':
        return (
          <>
            <line x1={c} y1="14" x2={c} y2="38" stroke={color} strokeWidth={sw} strokeLinecap="round" />
            <line x1={c} y1="62" x2={c} y2="86" stroke={color} strokeWidth={sw} strokeLinecap="round" />
            <line x1="14" y1={c} x2="38" y2={c} stroke={color} strokeWidth={sw} strokeLinecap="round" />
            <line x1="62" y1={c} x2="86" y2={c} stroke={color} strokeWidth={sw} strokeLinecap="round" />
          </>
        );
      case 'CROSS_DOT':
        return (
          <>
            <line x1={c} y1="14" x2={c} y2="38" stroke={color} strokeWidth={sw} strokeLinecap="round" />
            <line x1={c} y1="62" x2={c} y2="86" stroke={color} strokeWidth={sw} strokeLinecap="round" />
            <line x1="14" y1={c} x2="38" y2={c} stroke={color} strokeWidth={sw} strokeLinecap="round" />
            <line x1="62" y1={c} x2="86" y2={c} stroke={color} strokeWidth={sw} strokeLinecap="round" />
            <circle cx={c} cy={c} r="4.5" fill={color} />
          </>
        );
      case 'X_SHAPE':
        return (
          <>
            <line x1="20" y1="20" x2="40" y2="40" stroke={color} strokeWidth={sw} strokeLinecap="round" />
            <line x1="60" y1="60" x2="80" y2="80" stroke={color} strokeWidth={sw} strokeLinecap="round" />
            <line x1="80" y1="20" x2="60" y2="40" stroke={color} strokeWidth={sw} strokeLinecap="round" />
            <line x1="40" y1="60" x2="20" y2="80" stroke={color} strokeWidth={sw} strokeLinecap="round" />
          </>
        );
      case 'T_SHAPE':
        return (
          <>
            <line x1={c} y1="60" x2={c} y2="86" stroke={color} strokeWidth={sw} strokeLinecap="round" />
            <line x1="14" y1={c} x2="38" y2={c} stroke={color} strokeWidth={sw} strokeLinecap="round" />
            <line x1="62" y1={c} x2="86" y2={c} stroke={color} strokeWidth={sw} strokeLinecap="round" />
            <circle cx={c} cy={c} r="4" fill={color} />
          </>
        );
      case 'DIAMOND':
        return (
          <>
            <polygon points="50,14 86,50 50,86 14,50" fill="none" stroke={color} strokeWidth={sw} />
            <circle cx={c} cy={c} r="4" fill={color} />
          </>
        );
      case 'SQUARE':
        return (
          <>
            <rect x="20" y="20" width="60" height="60" rx="4" fill="none" stroke={color} strokeWidth={sw} />
            <circle cx={c} cy={c} r="4" fill={color} />
          </>
        );
      case 'CHEVRON':
        return (
          <>
            <polyline points="22,64 50,36 78,64" fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx={c} cy="24" r="3.5" fill={color} />
          </>
        );
      case 'CIRCLE_PLUS':
        return (
          <>
            <circle cx={c} cy={c} r="28" fill="none" stroke={color} strokeWidth="3.5" />
            <line x1={c} y1="16" x2={c} y2="84" stroke={color} strokeWidth="3" />
            <line x1="16" y1={c} x2="84" y2={c} stroke={color} strokeWidth="3" />
          </>
        );
      case 'TICK_CROSS':
        return (
          <>
            <line x1={c} y1="12" x2={c} y2="38" stroke={color} strokeWidth={sw} strokeLinecap="round" />
            <line x1={c} y1="62" x2={c} y2="88" stroke={color} strokeWidth={sw} strokeLinecap="round" />
            <line x1="12" y1={c} x2="38" y2={c} stroke={color} strokeWidth={sw} strokeLinecap="round" />
            <line x1="62" y1={c} x2="88" y2={c} stroke={color} strokeWidth={sw} strokeLinecap="round" />
            <line x1="42" y1="24" x2="58" y2="24" stroke={color} strokeWidth="3" />
            <line x1="42" y1="76" x2="58" y2="76" stroke={color} strokeWidth="3" />
          </>
        );
      case 'CIRCLE_DOT_TICKS':
        return (
          <>
            <circle cx={c} cy={c} r="26" fill="none" stroke={color} strokeWidth="3.5" />
            <circle cx={c} cy={c} r="4.5" fill={color} />
            <line x1={c} y1="8" x2={c} y2="20" stroke={color} strokeWidth="3.5" />
            <line x1={c} y1="80" x2={c} y2="92" stroke={color} strokeWidth="3.5" />
            <line x1="8" y1={c} x2="20" y2={c} stroke={color} strokeWidth="3.5" />
            <line x1="80" y1={c} x2="92" y2={c} stroke={color} strokeWidth="3.5" />
          </>
        );
      case 'CIRCLE_CROSS_TICKS':
      default:
        return (
          <>
            <circle cx={c} cy={c} r="26" fill="none" stroke={color} strokeWidth="3.5" />
            <line x1={c} y1="10" x2={c} y2="38" stroke={color} strokeWidth="3.5" strokeLinecap="round" />
            <line x1={c} y1="62" x2={c} y2="90" stroke={color} strokeWidth="3.5" strokeLinecap="round" />
            <line x1="10" y1={c} x2="38" y2={c} stroke={color} strokeWidth="3.5" strokeLinecap="round" />
            <line x1="62" y1={c} x2="90" y2={c} stroke={color} strokeWidth="3.5" strokeLinecap="round" />
          </>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      style={{
        transform: `rotate(${rotation}deg)`,
        opacity,
        filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.65))',
      }}
    >
      {renderShape()}
    </svg>
  );
};

export const GlobalOverlays: React.FC = () => {
  const { crosshair, fpsOverlay, activeSession, telemetry, gpu, updateFpsOverlay } = useAether();
  const latestSample = activeSession?.samples[activeSession.samples.length - 1];
  const fpsVal = latestSample?.fps ?? telemetry.refreshRateHz;

  return (
    <>
      {crosshair.enabled && (
        <div
          className="fixed inset-0 pointer-events-none z-40 flex items-center justify-center"
          aria-hidden="true"
        >
          <div
            style={{
              transform: `translate(${crosshair.offsetX}px, ${crosshair.offsetY}px)`,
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
      )}

      {fpsOverlay.enabled && (
        <div
          className="fixed top-16 right-4 z-40 aether-glass rounded-xl px-3 py-2 shadow-lg text-xs font-mono-num flex items-center gap-3"
          style={{
            backgroundColor: 'rgba(17, 20, 14, 0.84)',
            color: '#E2E4DA',
            borderColor: 'rgba(173, 210, 138, 0.35)',
          }}
        >
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#5BE38A] animate-pulse" />
            <span className="font-bold text-sm text-[#ADD28A]">{fpsVal}</span>
            <span className="text-[10px] opacity-75">FPS</span>
          </div>
          {!fpsOverlay.compact && fpsOverlay.showCpuGpu && (
            <span className="text-[11px] opacity-90">
              CPU {Math.round(telemetry.coreLoads.reduce((a, b) => a + b, 0) / 8)}% · GPU{' '}
              {gpu.loadPercent}%
            </span>
          )}
          {!fpsOverlay.compact && fpsOverlay.showTemp && (
            <span className="text-[11px] text-[#F2B84E]">{telemetry.cpuTempC}°C</span>
          )}
          <button
            type="button"
            onClick={() => updateFpsOverlay({ enabled: false })}
            className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/20 cursor-pointer"
            title="Hide floating FPS monitor"
          >
            ×
          </button>
        </div>
      )}
    </>
  );
};
