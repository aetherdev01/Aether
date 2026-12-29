import React from 'react';
import {
  Activity,
  AppWindow,
  Cpu,
  FileCode2,
  Gamepad2,
  Gauge,
  HeartPulse,
  Home,
  Layers,
  Lock,
  Menu,
  Power,
  Settings,
  ShieldCheck,
  Sliders,
  Terminal,
  Wrench,
  X,
} from 'lucide-react';
import { useAether } from '../context/AetherContext';
import type { MainTab, TweakSubRoute } from '../types/aether';

interface NavGroupItem {
  route: TweakSubRoute;
  label: string;
  icon: React.ReactNode;
  requiresRoot?: boolean;
}

export const NavigationShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    activeTab,
    setActiveTab,
    tweakRoute,
    navigateToTool,
    drawerOpen,
    setDrawerOpen,
    rootGranted,
    isPro,
    setSettingsRoute,
    toasts,
    t,
  } = useAether();

  const navGroups: { title: string; items: NavGroupItem[] }[] = [
    {
      title: t('sectionMain'),
      items: [
        { route: 'DASHBOARD', label: t('routeDashboard'), icon: <Home className="w-4 h-4" /> },
        { route: 'TWEAK', label: t('routeTweak'), icon: <Sliders className="w-4 h-4" /> },
      ],
    },
    {
      title: t('sectionGaming'),
      items: [
        {
          route: 'GAME_LIBRARY',
          label: t('routeGameLibrary'),
          icon: <Gamepad2 className="w-4 h-4" />,
        },
        {
          route: 'GAME_PROFILE',
          label: t('routeGameProfile'),
          icon: <Layers className="w-4 h-4" />,
          requiresRoot: true,
        },
        {
          route: 'GAME_MONITOR',
          label: t('routeGameMonitor'),
          icon: <Activity className="w-4 h-4" />,
        },
      ],
    },
    {
      title: t('sectionTools'),
      items: [
        {
          route: 'V310_CENTER',
          label: t('routeControlCenter'),
          icon: <Gauge className="w-4 h-4" />,
        },
        {
          route: 'DEVICE_HEALTH',
          label: t('routeDeviceHealth'),
          icon: <HeartPulse className="w-4 h-4" />,
        },
      ],
    },
    {
      title: t('sectionRootTools'),
      items: [
        {
          route: 'APP_MANAGER',
          label: t('routeAppManager'),
          icon: <AppWindow className="w-4 h-4" />,
          requiresRoot: true,
        },
        {
          route: 'KERNEL_MANAGER',
          label: t('routeKernelManager'),
          icon: <Cpu className="w-4 h-4" />,
          requiresRoot: true,
        },
        {
          route: 'BUILD_PROP',
          label: t('routeBuildProp'),
          icon: <FileCode2 className="w-4 h-4" />,
          requiresRoot: true,
        },
        {
          route: 'ROOT_MONITOR',
          label: t('routeRootMonitor'),
          icon: <Activity className="w-4 h-4" />,
          requiresRoot: true,
        },
        {
          route: 'KERNEL_TOOLS',
          label: t('routeKernelTools'),
          icon: <Wrench className="w-4 h-4" />,
          requiresRoot: true,
        },
        {
          route: 'TERMINAL',
          label: t('routeTerminal'),
          icon: <Terminal className="w-4 h-4" />,
          requiresRoot: true,
        },
        {
          route: 'POWER',
          label: t('routePowerMenu'),
          icon: <Power className="w-4 h-4" />,
          requiresRoot: true,
        },
      ],
    },
  ];

  const mainTabs: { id: MainTab; label: string; icon: React.ReactNode }[] = [
    { id: 'HOME', label: t('navHome'), icon: <Home className="w-4 h-4" /> },
    { id: 'TWEAK', label: t('navTweak'), icon: <Sliders className="w-4 h-4" /> },
    { id: 'GAME', label: t('navGame'), icon: <Gamepad2 className="w-4 h-4" /> },
    { id: 'SETTINGS', label: t('navSettings'), icon: <Settings className="w-4 h-4" /> },
  ];

  const renderDrawerLinks = () => (
    <div className="space-y-4 py-2">
      <div className="px-2">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--aether-text-muted)] mb-2">
          Primary Views
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          {mainTabs.map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setDrawerOpen(false);
                }}
                className="min-h-[40px] px-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 border transition-colors cursor-pointer"
                style={{
                  backgroundColor: selected
                    ? 'var(--aether-accent)'
                    : 'var(--aether-surface-raised)',
                  color: selected
                    ? 'var(--aether-accent-contrast)'
                    : 'var(--aether-text-secondary)',
                  borderColor: selected ? 'var(--aether-accent)' : 'var(--aether-stroke-soft)',
                }}
              >
                {tab.icon}
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {navGroups.map((group) => (
        <div key={group.title} className="px-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--aether-text-muted)] px-1 mb-1.5">
            {group.title}
          </p>
          <div className="space-y-1">
            {group.items.map((item) => {
              const isSelected =
                (activeTab === 'HOME' && item.route === 'DASHBOARD') ||
                (activeTab === 'TWEAK' && tweakRoute === item.route);
              const locked = Boolean(item.requiresRoot && !rootGranted);
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => navigateToTool(item.route)}
                  className="w-full min-h-[40px] px-3 rounded-xl text-xs font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer"
                  style={{
                    backgroundColor: isSelected ? 'var(--aether-accent-soft)' : 'transparent',
                    color: isSelected
                      ? 'var(--aether-accent)'
                      : locked
                        ? 'var(--aether-text-muted)'
                        : 'var(--aether-text)',
                  }}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </span>
                  {locked && <Lock className="w-3.5 h-3.5 shrink-0 opacity-75" />}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen aether-ambient-bg flex flex-col lg:flex-row">
      {/* Desktop Persistent Sidebar */}
      <aside
        className="hidden lg:flex lg:w-72 lg:flex-col lg:fixed lg:inset-y-0 z-30 border-r aether-glass"
        style={{ borderColor: 'var(--aether-stroke-soft)' }}
      >
        <div
          className="flex items-center justify-between px-4 py-4 border-b"
          style={{ borderColor: 'var(--aether-stroke-soft)' }}
        >
          <div className="flex items-center gap-3">
            <img
              src="/assets/ic_aetherx_logo.png"
              alt="AetherX"
              className="w-9 h-9 rounded-xl object-contain"
            />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-display font-bold text-base text-[var(--aether-text)]">
                  {t('appName')}
                </span>
                <span
                  className="text-[10px] font-bold px-1.5 py-0.5 rounded"
                  style={{
                    backgroundColor: isPro
                      ? 'var(--aether-premium-soft)'
                      : 'var(--aether-accent-soft)',
                    color: isPro ? 'var(--aether-premium)' : 'var(--aether-accent)',
                  }}
                >
                  {isPro ? t('proBadge') : t('freeBadge')}
                </span>
              </div>
              <p className="text-[11px] font-mono-num text-[var(--aether-text-muted)]">
                {t('versionLabel')}
              </p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-2 py-2">{renderDrawerLinks()}</div>

        <div
          className="p-3 border-t"
          style={{ borderColor: 'var(--aether-stroke-soft)' }}
        >
          <button
            type="button"
            onClick={() => {
              setActiveTab('SETTINGS');
              setSettingsRoute('PERMISSIONS');
            }}
            className="w-full min-h-[42px] px-3 rounded-xl flex items-center justify-between text-xs font-semibold border cursor-pointer"
            style={{
              backgroundColor: rootGranted
                ? 'var(--aether-accent-soft)'
                : 'rgba(214, 47, 47, 0.08)',
              borderColor: rootGranted ? 'var(--aether-accent)' : 'rgba(214, 47, 47, 0.35)',
              color: rootGranted ? 'var(--aether-accent)' : 'var(--aether-danger)',
            }}
          >
            <span className="flex items-center gap-2">
              {rootGranted ? <ShieldCheck className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
              {rootGranted ? t('rootActive') : t('limitedMode')}
            </span>
            <span className="underline text-[11px]">{t('manageAccess')}</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-72 flex flex-col min-h-screen">
        {/* Top Bar */}
        <header
          className="sticky top-0 z-20 aether-glass border-b px-4 sm:px-6 h-14 flex items-center justify-between gap-3"
          style={{ borderColor: 'var(--aether-stroke-soft)' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation drawer"
              className="lg:hidden w-10 h-10 rounded-xl flex items-center justify-center border cursor-pointer"
              style={{
                backgroundColor: 'var(--aether-surface-raised)',
                borderColor: 'var(--aether-stroke-soft)',
              }}
            >
              <Menu className="w-5 h-5 text-[var(--aether-text)]" />
            </button>
            <div className="flex items-center gap-2 lg:hidden">
              <img
                src="/assets/ic_aetherx_logo.png"
                alt="AetherX"
                className="w-7 h-7 rounded-lg object-contain"
              />
              <span className="font-display font-bold text-base text-[var(--aether-text)]">
                AetherX
              </span>
            </div>
            <span className="hidden lg:inline-block text-xs font-medium text-[var(--aether-text-muted)]">
              {t('browserSimNotice')}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveTab('SETTINGS');
                setSettingsRoute('PERMISSIONS');
              }}
              className="lg:hidden min-h-[36px] px-2.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1.5 border cursor-pointer"
              style={{
                backgroundColor: rootGranted
                  ? 'var(--aether-accent-soft)'
                  : 'rgba(214, 47, 47, 0.08)',
                borderColor: 'transparent',
                color: rootGranted ? 'var(--aether-accent)' : 'var(--aether-danger)',
              }}
            >
              {rootGranted ? <ShieldCheck className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
              {rootGranted ? 'Root' : 'Limited'}
            </button>

            <button
              type="button"
              onClick={() => navigateToTool('POWER')}
              title={t('routePowerMenu')}
              className="w-9 h-9 rounded-xl flex items-center justify-center border cursor-pointer"
              style={{
                backgroundColor: 'var(--aether-surface-raised)',
                borderColor: 'var(--aether-stroke-soft)',
                color: 'var(--aether-text)',
              }}
            >
              <Power className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Scrollable Page Content */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-24 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Mobile Slide-out Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/50 backdrop-blur-sm flex"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="w-72 max-w-[85vw] h-full aether-glass overflow-y-auto p-3 shadow-2xl border-r"
            style={{
              backgroundColor: 'var(--aether-surface)',
              borderColor: 'var(--aether-stroke)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-2 py-2 mb-2">
              <div className="flex items-center gap-2.5">
                <img
                  src="/assets/ic_aetherx_logo.png"
                  alt="AetherX"
                  className="w-8 h-8 rounded-lg object-contain"
                />
                <span className="font-display font-bold text-base">{t('drawerTitle')}</span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close drawer"
                className="w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderDrawerLinks()}
          </div>
        </div>
      )}

      {/* Mobile Bottom Liquid Glass Navigation */}
      <nav
        className="lg:hidden fixed bottom-2 inset-x-3 z-30 aether-glass rounded-2xl px-2 py-1.5 shadow-lg grid grid-cols-4 gap-1"
        aria-label="Primary navigation"
      >
        {mainTabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className="min-h-[46px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors cursor-pointer"
              style={{
                backgroundColor: active ? 'var(--aether-accent-soft)' : 'transparent',
                color: active ? 'var(--aether-accent)' : 'var(--aether-text-muted)',
              }}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Toast Notifications */}
      <div className="fixed bottom-20 lg:bottom-5 right-4 z-50 flex flex-col gap-2 max-w-xs w-full pointer-events-none">
        {toasts.map((toast) => {
          const border =
            toast.tone === 'success'
              ? 'var(--aether-success)'
              : toast.tone === 'warning'
                ? 'var(--aether-warning)'
                : toast.tone === 'danger'
                  ? 'var(--aether-danger)'
                  : 'var(--aether-accent)';
          return (
            <div
              key={toast.id}
              className="pointer-events-auto aether-glass rounded-xl px-3.5 py-2.5 text-xs font-medium shadow-xl border-l-4"
              style={{
                backgroundColor: 'var(--aether-surface)',
                color: 'var(--aether-text)',
                borderLeftColor: border,
              }}
            >
              {toast.message}
            </div>
          );
        })}
      </div>
    </div>
  );
};
