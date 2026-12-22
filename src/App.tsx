import { CSSProperties, useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Code2,
  Lock,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  TimerReset,
} from 'lucide-react';
import {
  AppItem,
  PinFlowMode,
  ScreenRoute,
  SuccessPayload,
  TIMEOUT_LABELS,
  TIMEOUT_MS,
  VaultAppOptionsState,
  VaultAppearanceState,
  VaultPersistedState,
  VaultSecurityState,
} from './types/vault';
import {
  DEFAULT_HIDDEN_PACKAGES,
  INSTALLED_ANDROID_APPS,
} from './data/mockInstalledApps';
import { generateSaltHex, hashPin, verifyPin } from './utils/crypto';
import {
  listMediaItems,
  MediaVaultItem,
  removeMediaItem,
  saveMediaFiles,
} from './utils/mediaVaultDb';
import { WaterBackdrop } from './components/WaterBackdrop';
import { SplashScreen } from './components/screens/SplashScreen';
import { HomeScreen } from './components/screens/HomeScreen';
import { HiddenAppsScreen } from './components/screens/HiddenAppsScreen';
import { MediaVaultScreen } from './components/screens/MediaVaultScreen';
import { AddAppsScreen } from './components/screens/AddAppsScreen';
import { SettingsScreen } from './components/screens/SettingsScreen';
import { PinScreen } from './components/screens/PinScreen';
import { SuccessScreen } from './components/screens/SuccessScreen';
import { LauncherTutorialModal } from './components/LauncherTutorialModal';
import { KotlinCodeViewer } from './components/KotlinCodeViewer';

const STORAGE_KEY = 'privat_vn_vault_v1';

const DEFAULT_STATE: VaultPersistedState = {
  hiddenPackages: DEFAULT_HIDDEN_PACKAGES,
  security: {
    pinHash: null,
    pinSalt: null,
    autoLock: true,
    timeout: 'immediate',
    fingerprintEnabled: true,
  },
  appearance: {
    theme: 'obsidian',
    transparency: 80,
  },
  appOptions: {
    hideIcon: false,
    appName: 'PRIVAT VN',
    iconVariant: 'shield',
    hideMode: 'normal',
  },
  lastBackgroundAt: null,
};

const VALID_THEMES = new Set(['obsidian', 'graphite', 'charcoal']);

function loadInitialState(): VaultPersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<VaultPersistedState>;
    const rawTheme = parsed.appearance?.theme;
    const safeTheme = rawTheme && VALID_THEMES.has(rawTheme) ? rawTheme : 'obsidian';
    return {
      hiddenPackages: Array.isArray(parsed.hiddenPackages)
        ? parsed.hiddenPackages
        : DEFAULT_STATE.hiddenPackages,
      security: {
        ...DEFAULT_STATE.security,
        ...(parsed.security ?? {}),
      },
      appearance: {
        ...DEFAULT_STATE.appearance,
        ...(parsed.appearance ?? {}),
        theme: safeTheme,
      },
      appOptions: {
        ...DEFAULT_STATE.appOptions,
        ...(parsed.appOptions ?? {}),
      },
      lastBackgroundAt: parsed.lastBackgroundAt ?? null,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export default function App() {
  const [vault, setVault] = useState<VaultPersistedState>(loadInitialState);
  const [workspaceTab, setWorkspaceTab] = useState<'preview' | 'kotlin'>('preview');
  const [screen, setScreen] = useState<ScreenRoute>('splash');
  const [pinMode, setPinMode] = useState<PinFlowMode>('unlock');
  const [pendingPin, setPendingPin] = useState<string | null>(null);
  const [pinReturnTo, setPinReturnTo] = useState<ScreenRoute>('settings');
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [mediaItems, setMediaItems] = useState<MediaVaultItem[]>([]);
  const [successPayload, setSuccessPayload] = useState<SuccessPayload>({
    title: 'Berhasil!',
    message: 'Aplikasi berhasil dibuka.',
    nextScreen: 'home',
  });

  // Load real hidden photos & videos from IndexedDB
  useEffect(() => {
    void listMediaItems().then(setMediaItems);
  }, []);

  // Persist vault state (PIN is only ever stored as salted SHA-256 hash)
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(vault));
    } catch {
      // Ignore storage quota errors in private browsing
    }
  }, [vault]);

  // Listen to real background/resume visibility events for Auto-Lock + Timeout
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) {
        if (vault.security.pinHash && vault.security.autoLock) {
          setVault((prev) => ({ ...prev, lastBackgroundAt: Date.now() }));
        }
      } else {
        setVault((prev) => {
          if (
            prev.security.pinHash &&
            prev.security.autoLock &&
            prev.lastBackgroundAt
          ) {
            const elapsed = Date.now() - prev.lastBackgroundAt;
            if (elapsed >= TIMEOUT_MS[prev.security.timeout]) {
              setPinMode('unlock');
              setScreen('pin');
            }
          }
          return { ...prev, lastBackgroundAt: null };
        });
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [vault.security.pinHash, vault.security.autoLock, vault.security.timeout]);

  const hasPin = Boolean(vault.security.pinHash && vault.security.pinSalt);

  const hiddenApps = useMemo<AppItem[]>(
    () =>
      vault.hiddenPackages
        .map((pkg) => INSTALLED_ANDROID_APPS.find((a) => a.packageName === pkg))
        .filter((item): item is AppItem => Boolean(item)),
    [vault.hiddenPackages]
  );

  // CRITICAL FLOW: First open with NO PIN goes directly to Beranda!
  // PIN lock screen ONLY appears if user manually created a PIN in Settings.
  const handleSplashComplete = useCallback(() => {
    if (vault.security.pinHash && vault.security.pinSalt && vault.security.autoLock) {
      setPinMode('unlock');
      setScreen('pin');
    } else {
      setScreen('home');
    }
  }, [vault.security.pinHash, vault.security.pinSalt, vault.security.autoLock]);

  const showSuccess = (payload: SuccessPayload) => {
    setSuccessPayload(payload);
    setScreen('success');
  };

  const handleOpenHiddenApp = (app: AppItem) => {
    showSuccess({
      title: 'Berhasil!',
      message: `Aplikasi ${app.name} berhasil dibuka.`,
      nextScreen: 'hidden',
      openedAppName: app.name,
    });
  };

  const handleOpenAllHidden = () => {
    const count = vault.hiddenPackages.length;
    setVault((prev) => ({ ...prev, hiddenPackages: [] }));
    showSuccess({
      title: 'Berhasil!',
      message:
        count > 0
          ? `${count} aplikasi berhasil dibuka.`
          : 'Semua aplikasi berhasil dibuka.',
      nextScreen: 'home',
    });
  };

  const handleUnhideSingle = (packageName: string) => {
    setVault((prev) => ({
      ...prev,
      hiddenPackages: prev.hiddenPackages.filter((pkg) => pkg !== packageName),
    }));
  };

  const handleAddApps = (packageNames: string[]) => {
    setVault((prev) => ({
      ...prev,
      hiddenPackages: Array.from(new Set([...prev.hiddenPackages, ...packageNames])),
    }));
    showSuccess({
      title: 'Berhasil!',
      message:
        vault.appOptions.hideMode === 'device_owner'
          ? `${packageNames.length} aplikasi otomatis disembunyikan total dari beranda.`
          : `${packageNames.length} aplikasi ditambahkan ke brankas. Di Android dengan Device Owner / Root, ikon langsung hilang total dari beranda.`,
      nextScreen: 'hidden',
    });
  };

  const handleAddMediaFiles = async (files: FileList) => {
    const added = await saveMediaFiles(files);
    if (added.length > 0) {
      setMediaItems((prev) => [...added, ...prev]);
    }
  };

  const handleDeleteMediaItem = async (id: string) => {
    await removeMediaItem(id);
    setMediaItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleRestoreMediaItem = async (item: MediaVaultItem) => {
    const url = URL.createObjectURL(item.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = item.name;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    await handleDeleteMediaItem(item.id);
  };

  const startCreatePin = (returnTo: ScreenRoute = 'settings') => {
    setPendingPin(null);
    setPinReturnTo(returnTo);
    setPinMode('create');
    setScreen('pin');
  };

  const startChangePin = () => {
    setPendingPin(null);
    setPinReturnTo('settings');
    setPinMode('verify_change');
    setScreen('pin');
  };

  const startDeletePin = () => {
    setPendingPin(null);
    setPinReturnTo('settings');
    setPinMode('verify_delete');
    setScreen('pin');
  };

  const handleSubmitPin = async (
    enteredPin: string
  ): Promise<{ ok: boolean; error?: string }> => {
    if (pinMode === 'unlock') {
      if (!vault.security.pinHash || !vault.security.pinSalt) {
        setScreen('home');
        return { ok: true };
      }
      const ok = await verifyPin(
        enteredPin,
        vault.security.pinHash,
        vault.security.pinSalt
      );
      if (ok) {
        setScreen('home');
        return { ok: true };
      }
      return { ok: false, error: 'PIN salah. Silakan coba lagi.' };
    }

    if (pinMode === 'create') {
      setPendingPin(enteredPin);
      setPinMode('confirm');
      return { ok: true };
    }

    if (pinMode === 'confirm') {
      if (enteredPin !== pendingPin) {
        return { ok: false, error: 'Konfirmasi PIN tidak cocok.' };
      }
      const salt = generateSaltHex(16);
      const hashed = await hashPin(enteredPin, salt);
      setVault((prev) => ({
        ...prev,
        security: {
          ...prev.security,
          pinHash: hashed,
          pinSalt: salt,
        },
      }));
      setPendingPin(null);
      showSuccess({
        title: 'Berhasil!',
        message: 'PIN 5 digit berhasil disimpan secara aman (SHA-256).',
        nextScreen: pinReturnTo,
      });
      return { ok: true };
    }

    if (pinMode === 'verify_change') {
      if (!vault.security.pinHash || !vault.security.pinSalt) return { ok: false };
      const ok = await verifyPin(
        enteredPin,
        vault.security.pinHash,
        vault.security.pinSalt
      );
      if (!ok) {
        return { ok: false, error: 'PIN lama tidak sesuai.' };
      }
      setPinMode('create');
      return { ok: true };
    }

    if (pinMode === 'verify_delete') {
      if (!vault.security.pinHash || !vault.security.pinSalt) return { ok: false };
      const ok = await verifyPin(
        enteredPin,
        vault.security.pinHash,
        vault.security.pinSalt
      );
      if (!ok) {
        return { ok: false, error: 'PIN tidak sesuai. Gagal menghapus PIN.' };
      }
      setVault((prev) => ({
        ...prev,
        security: {
          ...prev.security,
          pinHash: null,
          pinSalt: null,
        },
      }));
      showSuccess({
        title: 'Berhasil!',
        message: 'PIN berhasil dihapus. Aplikasi kini dibuka tanpa kunci.',
        nextScreen: 'home',
      });
      return { ok: true };
    }

    return { ok: false };
  };

  const handleUpdateSecurity = (patch: Partial<VaultSecurityState>) => {
    setVault((prev) => ({
      ...prev,
      security: { ...prev.security, ...patch },
    }));
  };

  const handleUpdateAppearance = (patch: Partial<VaultAppearanceState>) => {
    setVault((prev) => ({
      ...prev,
      appearance: { ...prev.appearance, ...patch },
    }));
  };

  const handleUpdateAppOptions = (patch: Partial<VaultAppOptionsState>) => {
    setVault((prev) => ({
      ...prev,
      appOptions: { ...prev.appOptions, ...patch },
    }));
  };

  const simulateReopen = () => {
    setWorkspaceTab('preview');
    setScreen('splash');
  };

  const simulateLockNow = () => {
    if (!hasPin) return;
    setWorkspaceTab('preview');
    setPinMode('unlock');
    setScreen('pin');
  };

  const simulateResetFresh = () => {
    window.localStorage.removeItem(STORAGE_KEY);
    setVault(DEFAULT_STATE);
    setPendingPin(null);
    setWorkspaceTab('preview');
    setScreen('splash');
  };

  const glassStyle = {
    '--glass-alpha': String(vault.appearance.transparency / 100),
  } as CSSProperties;

  const renderPhoneScreen = () => {
    switch (screen) {
      case 'splash':
        return (
          <SplashScreen
            appName={vault.appOptions.appName}
            iconVariant={vault.appOptions.iconVariant}
            onComplete={handleSplashComplete}
          />
        );
      case 'home':
        return (
          <HomeScreen
            appName={vault.appOptions.appName}
            iconVariant={vault.appOptions.iconVariant}
            hiddenCount={hiddenApps.length}
            mediaCount={mediaItems.length}
            hasPin={hasPin}
            hideMode={vault.appOptions.hideMode}
            onOpenHiddenApps={() => setScreen('hidden')}
            onOpenMediaVault={() => setScreen('media')}
            onOpenAddApps={() => setScreen('add')}
            onOpenSettings={() => setScreen('settings')}
            onGoCreatePin={() => setScreen('settings')}
            onLockNow={hasPin ? simulateLockNow : undefined}
            onOpenKotlinCode={() => setWorkspaceTab('kotlin')}
          />
        );
      case 'hidden':
        return (
          <HiddenAppsScreen
            hiddenApps={hiddenApps}
            onBack={() => setScreen('home')}
            onOpenApp={handleOpenHiddenApp}
            onOpenAll={handleOpenAllHidden}
            onUnhideApp={handleUnhideSingle}
            onOpenAddApps={() => setScreen('add')}
          />
        );
      case 'media':
        return (
          <MediaVaultScreen
            items={mediaItems}
            onBack={() => setScreen('home')}
            onAddFiles={handleAddMediaFiles}
            onDeleteItem={handleDeleteMediaItem}
            onRestoreItem={handleRestoreMediaItem}
          />
        );
      case 'add':
        return (
          <AddAppsScreen
            installedApps={INSTALLED_ANDROID_APPS}
            hiddenPackages={vault.hiddenPackages}
            hideMode={vault.appOptions.hideMode}
            onBack={() => setScreen('home')}
            onConfirmAdd={handleAddApps}
            onOpenTutorial={() => setTutorialOpen(true)}
          />
        );
      case 'settings':
        return (
          <SettingsScreen
            security={vault.security}
            appearance={vault.appearance}
            appOptions={vault.appOptions}
            onBack={() => setScreen('home')}
            onCreatePin={() => startCreatePin('settings')}
            onChangePin={startChangePin}
            onDeletePin={startDeletePin}
            onUpdateSecurity={handleUpdateSecurity}
            onUpdateAppearance={handleUpdateAppearance}
            onUpdateAppOptions={handleUpdateAppOptions}
            onOpenTutorial={() => setTutorialOpen(true)}
          />
        );
      case 'pin':
        return (
          <PinScreen
            mode={pinMode}
            appName={vault.appOptions.appName}
            iconVariant={vault.appOptions.iconVariant}
            fingerprintAvailable={hasPin && vault.security.fingerprintEnabled}
            onBack={
              pinMode === 'unlock'
                ? undefined
                : () => {
                    setPendingPin(null);
                    setScreen(pinReturnTo);
                  }
            }
            onSubmitPin={handleSubmitPin}
            onFingerprintSuccess={() => setScreen('home')}
          />
        );
      case 'success':
        return (
          <SuccessScreen
            payload={successPayload}
            onConfirm={() => setScreen(successPayload.nextScreen)}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div
      style={glassStyle}
      className="relative min-h-[100dvh] w-full overflow-x-hidden bg-[#050507] text-white"
    >
      {/* Full-viewport ambient obsidian dark glass backdrop */}
      <WaterBackdrop theme={vault.appearance.theme} />

      {/* MOBILE: Pure 100% Full-Screen PRIVAT VN Android Experience + Kotlin ZIP Access */}
      <div className="relative z-10 flex h-[100dvh] w-full flex-col lg:hidden">
        {workspaceTab === 'kotlin' ? (
          <div className="flex h-full w-full flex-col p-3">
            <div className="mb-2 flex items-center justify-between px-1">
              <button
                type="button"
                onClick={() => setWorkspaceTab('preview')}
                className="glass-button flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold text-white"
              >
                <Smartphone className="h-4 w-4" />
                <span>Kembali ke Aplikasi</span>
              </button>
              <span className="text-xs font-bold text-white/90">Kode Kotlin &amp; ZIP</span>
            </div>
            <div className="min-h-0 flex-1">
              <KotlinCodeViewer />
            </div>
          </div>
        ) : (
          <>
            {renderPhoneScreen()}
            <LauncherTutorialModal
              open={tutorialOpen}
              onClose={() => setTutorialOpen(false)}
            />
          </>
        )}
      </div>

      {/* DESKTOP: Balanced Full-Width Studio with Live App + Complete Kotlin Code */}
      <div className="relative z-10 hidden min-h-screen w-full flex-col lg:flex">
        {/* Clean 3-Zone Top Bar */}
        <header className="flex items-center justify-between gap-8 px-10 py-4 border-b border-white/10 bg-[#050507]/70 backdrop-blur-md">
          <span className="text-lg font-extrabold tracking-[0.12em] text-white whitespace-nowrap shrink-0">
            PRIVAT VN
          </span>

          <nav className="flex items-center gap-6 text-sm font-medium text-zinc-400">
            <button
              type="button"
              onClick={() => setWorkspaceTab('preview')}
              className={`border-b-2 pb-1 transition-colors whitespace-nowrap shrink-0 ${
                workspaceTab === 'preview'
                  ? 'border-white text-white'
                  : 'border-transparent hover:text-white'
              }`}
            >
              Pratinjau Aplikasi
            </button>
            <button
              type="button"
              onClick={() => setWorkspaceTab('kotlin')}
              className={`border-b-2 pb-1 transition-colors whitespace-nowrap shrink-0 ${
                workspaceTab === 'kotlin'
                  ? 'border-white text-white'
                  : 'border-transparent hover:text-white'
              }`}
            >
              Kode Kotlin &amp; Compose
            </button>
            <button
              type="button"
              onClick={() => setTutorialOpen(true)}
              className="border-b-2 border-transparent pb-1 transition-colors hover:text-white whitespace-nowrap shrink-0"
            >
              Panduan Hide
            </button>
          </nav>

          <button
            type="button"
            onClick={() =>
              setWorkspaceTab((prev) => (prev === 'preview' ? 'kotlin' : 'preview'))
            }
            className="glass-button flex min-h-[40px] items-center gap-2 rounded-xl px-4 text-xs font-semibold text-white whitespace-nowrap shrink-0"
          >
            {workspaceTab === 'preview' ? (
              <>
                <Code2 className="h-4 w-4" />
                <span>Unduh Proyek Kotlin</span>
              </>
            ) : (
              <>
                <Smartphone className="h-4 w-4" />
                <span>Kembali ke Aplikasi</span>
              </>
            )}
          </button>
        </header>

        {/* Main Workspace Stage */}
        {workspaceTab === 'preview' ? (
          <main className="mx-auto flex w-full max-w-[1240px] flex-1 items-center justify-center gap-12 px-10 py-8">
            {/* Live Interactive Full-Screen Phone Canvas */}
            <div className="relative h-[min(812px,calc(100vh-124px))] w-[390px] shrink-0 overflow-hidden rounded-[42px] border border-white/25 bg-[#050507] shadow-[0_28px_80px_rgba(0,0,0,0.82)]">
              <WaterBackdrop theme={vault.appearance.theme} compact />
              <div className="relative z-10 h-full w-full">
                {renderPhoneScreen()}
              </div>
              <LauncherTutorialModal
                open={tutorialOpen}
                onClose={() => setTutorialOpen(false)}
              />
            </div>

            {/* Companion Interactive Flow Guide & Native Code Launcher */}
            <aside className="flex w-full max-w-[520px] flex-col gap-5">
              <div>
                <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-white [text-wrap:balance]">
                  PRIVAT VN
                </h1>
                <p className="mt-2.5 text-[15px] leading-relaxed text-zinc-300">
                  Prototipe interaktif penuh dan proyek Android native Kotlin + Jetpack Compose bertema hitam obsidian yang dibangun ulang tanpa KSP atau Room agar bebas error saat dikompilasi.
                </p>
              </div>

              {/* Live Security & Flow Status Card */}
              <div className="glass-surface rounded-[26px] p-6">
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border ${
                      hasPin
                        ? 'border-emerald-200/60 bg-emerald-400/25 text-emerald-50'
                        : 'border-amber-200/65 bg-amber-300/25 text-amber-50'
                    }`}
                  >
                    {hasPin ? (
                      <ShieldCheck className="h-5 w-5" />
                    ) : (
                      <ShieldAlert className="h-5 w-5" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">
                      {hasPin
                        ? 'Status Keamanan: Aktif (PIN SHA-256)'
                        : 'Status Keamanan: Belum Aktif'}
                    </p>
                    <p className="text-xs text-zinc-400">
                      {hasPin
                        ? `Kunci Otomatis: ${vault.security.autoLock ? 'Aktif' : 'Nonaktif'} · Timeout: ${TIMEOUT_LABELS[vault.security.timeout]}`
                        : 'Pertama dibuka langsung ke Beranda tanpa meminta PIN.'}
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-3 border-t border-white/10 pt-4 text-center">
                  <div>
                    <p className="text-2xl font-extrabold tabular-nums text-white">
                      {hiddenApps.length}
                    </p>
                    <p className="text-[11px] text-zinc-400">Aplikasi</p>
                  </div>
                  <div>
                    <p className="text-2xl font-extrabold tabular-nums text-white">
                      {mediaItems.length}
                    </p>
                    <p className="text-[11px] text-zinc-400">Foto &amp; Video</p>
                  </div>
                  <div>
                    <p className="text-2xl font-extrabold tabular-nums text-white">
                      {vault.appearance.transparency}%
                    </p>
                    <p className="text-[11px] text-zinc-400">Transparansi</p>
                  </div>
                </div>
              </div>

              {/* Flow Verification Actions */}
              <div className="glass-surface rounded-[26px] p-5">
                <p className="mb-3 text-xs font-semibold tracking-wide text-zinc-300">
                  Uji Alur Kunci &amp; Lifecycle
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={simulateReopen}
                    className="glass-button flex min-h-[46px] items-center justify-center gap-2 rounded-2xl px-3 text-xs font-semibold text-white"
                  >
                    <TimerReset className="h-4 w-4" />
                    <span>Simulasi Buka Ulang</span>
                  </button>
                  <button
                    type="button"
                    disabled={!hasPin}
                    onClick={simulateLockNow}
                    className="glass-button flex min-h-[46px] items-center justify-center gap-2 rounded-2xl px-3 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <Lock className="h-4 w-4" />
                    <span>Kunci Sekarang</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setWorkspaceTab('kotlin')}
                    className="glass-button flex min-h-[46px] items-center justify-center gap-2 rounded-2xl px-3 text-xs font-semibold text-white"
                  >
                    <Code2 className="h-4 w-4" />
                    <span>Buka Kode Kotlin</span>
                  </button>
                  <button
                    type="button"
                    onClick={simulateResetFresh}
                    className="glass-button flex min-h-[46px] items-center justify-center gap-2 rounded-2xl px-3 text-xs font-semibold text-white"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Reset Instalasi Baru</span>
                  </button>
                </div>
              </div>

              {/* Concise Native Tech Specs */}
              <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 px-1 text-xs text-zinc-300">
                {[
                  'Auto-Hide Device Owner & Root',
                  'Brankas Foto & Video Privat',
                  'Auto-Rehide Saat Kembali',
                  'DataStore Terpadu (Tanpa KSP)',
                  'SHA-256 Salted PIN Hash',
                  'BiometricPrompt Sidik Jari',
                ].map((item) => (
                  <div key={item} className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-zinc-200" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </aside>
          </main>
        ) : (
          <main className="mx-auto flex h-[calc(100vh-73px)] w-full max-w-[1380px] flex-1 p-6">
            <KotlinCodeViewer />
          </main>
        )}
      </div>

      {/* Global Tutorial Modal for Desktop header trigger when Kotlin tab is active */}
      {workspaceTab === 'kotlin' && (
        <div className="hidden lg:block">
          <LauncherTutorialModal
            open={tutorialOpen}
            onClose={() => setTutorialOpen(false)}
          />
        </div>
      )}
    </div>
  );
}
