export type ScreenRoute =
  | 'splash'
  | 'home'
  | 'hidden'
  | 'media'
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

export type GlassThemeId = 'obsidian' | 'graphite' | 'charcoal';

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
  pinHash: string | null;
  pinSalt: string | null;
  autoLock: boolean;
  timeout: TimeoutOption;
  fingerprintEnabled: boolean;
}

export interface VaultAppearanceState {
  theme: GlassThemeId;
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
    id: 'obsidian',
    label: 'Hitam',
    gradient: 'linear-gradient(175deg, #16171c 0%, #090a0d 48%, #020203 100%)',
  },
  {
    id: 'graphite',
    label: 'Grafit',
    gradient: 'linear-gradient(175deg, #272932 0%, #14161b 50%, #08090c 100%)',
  },
  {
    id: 'charcoal',
    label: 'Arang',
    gradient: 'linear-gradient(175deg, #181c26 0%, #0c0f16 50%, #040507 100%)',
  },
];
