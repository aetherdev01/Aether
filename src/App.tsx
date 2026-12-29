import React, { useState } from 'react';
import { GlobalOverlays } from './components/CrosshairSvg';
import { NavigationShell } from './components/NavigationShell';
import { AetherProvider, useAether } from './context/AetherContext';
import { DashboardScreen } from './screens/DashboardScreen';
import {
  GameHubScreen,
  GameLibraryScreen,
  GameMonitorScreen,
  GameProfileScreen,
} from './screens/GameScreens';
import {
  ControlCenterScreen,
  DeviceHealthScreen,
  KernelManagerScreen,
  KernelToolsScreen,
  RootMonitorScreen,
} from './screens/KernelAndMonitorScreens';
import {
  AppManagerScreen,
  BuildPropScreen,
  PowerMenuScreen,
  TerminalScreen,
} from './screens/RootToolsScreens';
import {
  AboutScreen,
  MembershipScreen,
  PermissionSetupScreen,
  SettingsRootScreen,
} from './screens/SettingsScreens';
import { TweakScreen } from './screens/TweakScreen';

const MainViewRouter: React.FC = () => {
  const { activeTab, tweakRoute, settingsRoute, setSettingsRoute } = useAether();
  const [gameShowProfiles, setGameShowProfiles] = useState(false);

  if (activeTab === 'HOME') {
    return <DashboardScreen />;
  }

  if (activeTab === 'GAME') {
    if (gameShowProfiles) {
      return (
        <div className="space-y-4">
          <div>
            <button
              type="button"
              onClick={() => setGameShowProfiles(false)}
              className="min-h-[38px] px-3.5 rounded-xl text-xs font-semibold border cursor-pointer"
              style={{
                backgroundColor: 'var(--aether-surface)',
                borderColor: 'var(--aether-stroke)',
              }}
            >
              ← Back to Game Hub
            </button>
          </div>
          <GameProfileScreen />
        </div>
      );
    }
    return <GameHubScreen onOpenProfiles={() => setGameShowProfiles(true)} />;
  }

  if (activeTab === 'SETTINGS') {
    if (settingsRoute === 'MEMBERSHIP') {
      return <MembershipScreen onBack={() => setSettingsRoute('ROOT')} />;
    }
    if (settingsRoute === 'PERMISSIONS') {
      return <PermissionSetupScreen onBack={() => setSettingsRoute('ROOT')} />;
    }
    if (settingsRoute === 'ABOUT') {
      return <AboutScreen onBack={() => setSettingsRoute('ROOT')} />;
    }
    return <SettingsRootScreen />;
  }

  // activeTab === 'TWEAK' -> routes across 14 sub-tools
  switch (tweakRoute) {
    case 'DASHBOARD':
      return <DashboardScreen />;
    case 'GAME_LIBRARY':
      return <GameLibraryScreen />;
    case 'GAME_PROFILE':
      return <GameProfileScreen />;
    case 'GAME_MONITOR':
      return <GameMonitorScreen />;
    case 'V310_CENTER':
      return <ControlCenterScreen />;
    case 'DEVICE_HEALTH':
      return <DeviceHealthScreen />;
    case 'APP_MANAGER':
      return <AppManagerScreen />;
    case 'KERNEL_MANAGER':
      return <KernelManagerScreen />;
    case 'BUILD_PROP':
      return <BuildPropScreen />;
    case 'ROOT_MONITOR':
      return <RootMonitorScreen />;
    case 'KERNEL_TOOLS':
      return <KernelToolsScreen />;
    case 'TERMINAL':
      return <TerminalScreen />;
    case 'POWER':
      return <PowerMenuScreen />;
    case 'TWEAK':
    default:
      return <TweakScreen />;
  }
};

export function App() {
  return (
    <AetherProvider>
      <NavigationShell>
        <MainViewRouter />
      </NavigationShell>
      <GlobalOverlays />
    </AetherProvider>
  );
}

export default App;
