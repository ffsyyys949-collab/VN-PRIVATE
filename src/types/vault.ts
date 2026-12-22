export type ScreenRoute =
  | 'splash'
  | 'home'
  | 'hidden'
  | 'add'
  | 'settings'
  | 'pin'
  | 'success';

export type PinFlowMode =
  | 'unlock'
  | 'create'
  | 'confirm'
  | 'verify_change'
  | 'verify_delete';

export type TimeoutOption = 'immediate' | '1m' | '5m';

export type GlassThemeId = 'ocean' | 'glacier' | 'deep';

export type AppIconVariant = 'shield' | 'drop' | 'crystal';

export type HideMode = 'normal' | 'device_owner';

export interface AppItem {
  packageName: string;
  name: string;
  category: string;
  brandColor: string;
  brandBg: string;
  iconKey: string;
}

export interface VaultSecurityState {
  /** Salted SHA-256 hash stored as hex. Null means PIN has not been created yet. */
  pinHash: string | null;
  pinSalt: string | null;
  autoLock: boolean;
  timeout: TimeoutOption;
  fingerprintEnabled: boolean;
}

export interface VaultAppearanceState {
  theme: GlassThemeId;
  /** Percentage 20..100 (default 80%) */
  transparency: number;
}

export interface VaultAppOptionsState {
  hideIcon: boolean;
  appName: string;
  iconVariant: AppIconVariant;
  hideMode: HideMode;
}

export interface VaultPersistedState {
  hiddenPackages: string[];
  security: VaultSecurityState;
  appearance: VaultAppearanceState;
  appOptions: VaultAppOptionsState;
  lastBackgroundAt: number | null;
}

export interface SuccessPayload {
  title: string;
  message: string;
  nextScreen: ScreenRoute;
  openedAppName?: string;
}

export const TIMEOUT_LABELS: Record<TimeoutOption, string> = {
  immediate: 'Langsung',
  '1m': '1 Menit',
  '5m': '5 Menit',
};

export const TIMEOUT_MS: Record<TimeoutOption, number> = {
  immediate: 0,
  '1m': 60_000,
  '5m': 300_000,
};

export const THEME_OPTIONS: { id: GlassThemeId; label: string; gradient: string }[] = [
  {
    id: 'ocean',
    label: 'Biru Air',
    gradient: 'linear-gradient(170deg, #39b8f3 0%, #1479c9 46%, #083d7f 100%)',
  },
  {
    id: 'glacier',
    label: 'Kristal Es',
    gradient: 'linear-gradient(170deg, #67e8f9 0%, #0ea5e9 46%, #0c4a6e 100%)',
  },
  {
    id: 'deep',
    label: 'Samudra',
    gradient: 'linear-gradient(170deg, #2563eb 0%, #1d4ed8 42%, #07214c 100%)',
  },
];
