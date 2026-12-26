import { transitionView } from '../design/motion'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { FluentProvider, teamsDarkTheme, teamsLightTheme } from '@fluentui/react-components'
import {
  Archive as ArchiveRegular,
  ArrowLeftRight as ArrowSwapRegular,
  List as AppsListRegular,
  Headset as HeadsetRegular,
  Info as InfoRegular,
  Settings as SettingsRegular
} from 'lucide-react'
import { AdbProvider } from '../context/AdbProvider'
import { DependencyProvider } from '../context/DependencyProvider'
import { DownloadProvider } from '../context/DownloadProvider'
import { GameDialogProvider } from '../context/GameDialogProvider'
import { GamesProvider } from '../context/GamesProvider'
import { SettingsProvider } from '../context/SettingsProvider'
import { UploadProvider } from '../context/UploadProvider'
import { useAdb } from '../hooks/useAdb'
import { useDependency } from '../hooks/useDependency'
import { useDownload } from '../hooks/useDownload'
import { useGames } from '../hooks/useGames'
import { useUpload } from '../hooks/useUpload'
import { appName, useAppearance, useLabels } from '../design/theme'
import { ToastStack } from '../design/toasts'
import { ErrorBoundary } from './ErrorBoundary'
import GamesView from './GamesView'
import DownloadStorageWarning from './DownloadStorageWarning'

const Gallery = lazy(() => import('../design/Gallery'))
const DeviceList = lazy(() => import('./DeviceList'))
const DownloadsView = lazy(() => import('./DownloadsView'))
const UploadsView = lazy(() => import('./UploadsView'))
const Settings = lazy(() => import('./Settings'))
const BackupPanel = lazy(() => import('./backup/BackupPanel'))
const UploadGamesDialog = lazy(() => import('./UploadGamesDialog'))
const CreditsDialog = lazy(() => import('./CreditsDialog'))

const navigation = [
  { id: 'catalog', fr: 'Catalogue', en: 'Catalog', Icon: AppsListRegular },
  { id: 'transfers', fr: 'Transferts', en: 'Transfers', Icon: ArrowSwapRegular },
  { id: 'device', fr: 'Casque', en: 'Headset', Icon: HeadsetRegular },
  { id: 'backups', fr: 'Sauvegardes', en: 'Backups', Icon: ArchiveRegular },
  { id: 'settings', fr: 'Réglages', en: 'Settings', Icon: SettingsRegular }
] as const
type View = (typeof navigation)[number]['id']

function DependencyState(): React.JSX.Element {
  const { error, progress } = useDependency()
  const t = useLabels()
  return (
    <section className="sd-state" role={error ? 'alert' : 'status'}>
      <h2>
        {error
          ? t('Préparation interrompue', 'Setup interrupted')
          : t('Préparation du catalogue', 'Preparing the catalog')}
      </h2>
      {error && <p>{error}</p>}
      {progress && <progress aria-label={progress.name} max={100} value={progress.percentage} />}
      {!error && !progress && <div className="sd-skeleton" aria-hidden />}
    </section>
  )
}

export function StatusBar(): React.JSX.Element {
  const { selectedDeviceDetails } = useAdb()
  const { lastSyncTime } = useGames()
  const { queue, storageStatus } = useDownload()
  const { queue: uploads } = useUpload()
  const closeDialog = useRef<HTMLDialogElement>(null)
  const active = queue.filter(
    (item) =>
      ['Downloading', 'Extracting', 'Installing'].includes(item.status) ||
      (item.status === 'Queued' && storageStatus.state === 'available')
  )
  const uploadCount = uploads.filter((item) =>
    ['Queued', 'Preparing', 'Uploading'].includes(item.status)
  ).length
  const busy = active.length + uploadCount > 0
  const busyRef = useRef(busy)
  const t = useLabels()

  useEffect(() => {
    busyRef.current = busy
  }, [busy])
  useEffect(
    () =>
      window.api.app.onCloseRequested(() => {
        if (!busyRef.current) {
          window.api.app.confirmClose()
        } else {
          const dialog = closeDialog.current
          if (dialog?.isConnected && !dialog.open) dialog.showModal()
        }
      }),
    []
  )

  return (
    <footer className="sd-status">
      <span>
        <i data-connected={Boolean(selectedDeviceDetails)} />
        {selectedDeviceDetails?.friendlyModelName ||
          selectedDeviceDetails?.model ||
          t('Aucun casque', 'No headset')}
      </span>
      <span>
        {busy
          ? t(
              `${active.length + uploadCount} transfert(s) en cours`,
              `${active.length + uploadCount} active transfer(s)`
            )
          : t('File inactive', 'Queue idle')}
      </span>
      <span>
        {lastSyncTime
          ? t('Synchronisé à ', 'Synced at ') +
            lastSyncTime.toLocaleTimeString(document.documentElement.lang || 'en', {
              hour: '2-digit',
              minute: '2-digit'
            })
          : t('Catalogue local', 'Local catalog')}
      </span>
      <dialog ref={closeDialog} className="sd-dialog" aria-labelledby="sd-close-title">
        <h2 id="sd-close-title">{t('Des transferts sont en cours', 'Transfers are active')}</h2>
        <p>
          {t(
            'Quitter interrompt les opérations en cours.',
            'Exiting interrupts active operations.'
          )}
        </p>
        <form method="dialog" className="sd-actions">
          <button type="submit" autoFocus>
            {t('Rester ouvert', 'Keep open')}
          </button>
          <button type="button" onClick={() => window.api.app.confirmClose()}>
            {t('Quitter', 'Exit')}
          </button>
        </form>
      </dialog>
    </footer>
  )
}

function AutoConnect(): null {
  const { devices, isConnected, isLoading, connectToDevice } = useAdb()
  const { isReady } = useDependency()
  const attempted = useRef(false)
  useEffect(() => {
    if (!isReady || attempted.current || isConnected || isLoading) return
    const device = devices.find(
      (item) => item.isQuestDevice && (item.type === 'device' || item.type === 'emulator')
    )
    if (!device) return
    attempted.current = true
    void connectToDevice(device.id).catch(console.error)
  }, [connectToDevice, devices, isConnected, isLoading, isReady])
  return null
}

function Shell(): React.JSX.Element {
  const [view, setView] = useState<View>('catalog')
  const navigate = (next: View): void => {
    if (next !== view) transitionView(() => setView(next))
  }
  const [transferTab, setTransferTab] = useState<'downloads' | 'uploads'>('downloads')
  const [credits, setCredits] = useState(false)
  const { isReady } = useDependency()
  const t = useLabels()
  const item = navigation.find(({ id }) => view === id) ?? navigation[0]

  return (
    <div className="sd-shell">
      <aside className="sd-rail">
        <div className="sd-brand">
          <span className="sd-brand-mark" aria-hidden>
            S
          </span>
          <strong>{appName}</strong>
        </div>
        <nav className="sd-nav" aria-label={t('Navigation principale', 'Main navigation')}>
          {navigation.map(({ id, fr, en, Icon }) => (
            <button
              key={id}
              onClick={() => navigate(id)}
              aria-current={view === id ? 'page' : undefined}
              aria-label={t(fr, en)}
              title={t(fr, en)}
            >
              <Icon aria-hidden /> <span>{t(fr, en)}</span>
            </button>
          ))}
        </nav>
        <button
          className="sd-about"
          onClick={() => setCredits(true)}
          title={t('À propos', 'About')}
          aria-label={t('À propos', 'About')}
        >
          <InfoRegular aria-hidden />
          <span>{t('À propos', 'About')}</span>
        </button>
      </aside>
      <main className="sd-workspace">
        <header className="sd-heading">
          <h1>{t(item.fr, item.en)}</h1>
        </header>
        {isReady && <DownloadStorageWarning onOpenSettings={() => navigate('settings')} />}
        <div className={view === 'catalog' ? 'sd-view sd-catalog' : 'sd-view sd-page'}>
          <Suspense fallback={<DependencyState />}>
            {!isReady && view !== 'settings' && <DependencyState />}
            {isReady && view === 'catalog' && (
              <ErrorBoundary>
                <GamesView
                  onBackToDevices={() => navigate('device')}
                  onTransfers={() => navigate('transfers')}
                  onSettings={() => navigate('settings')}
                />
              </ErrorBoundary>
            )}
            {isReady && view === 'transfers' && (
              <>
                <div className="sd-actions" aria-label={t('Type de transfert', 'Transfer type')}>
                  <button
                    onClick={() => setTransferTab('downloads')}
                    aria-pressed={transferTab === 'downloads'}
                  >
                    {t('Téléchargements', 'Downloads')}
                  </button>
                  <button
                    onClick={() => setTransferTab('uploads')}
                    aria-pressed={transferTab === 'uploads'}
                  >
                    {t('Téléversements', 'Uploads')}
                  </button>
                </div>
                {transferTab === 'downloads' ? (
                  <DownloadsView onClose={() => navigate('catalog')} />
                ) : (
                  <UploadsView />
                )}
              </>
            )}
            {isReady && view === 'device' && <DeviceList onSkip={() => navigate('catalog')} />}
            {isReady && view === 'backups' && <BackupPanel />}
            {view === 'settings' && <Settings />}
            {view === 'settings' && new URLSearchParams(window.location.search).has('gallery') && (
              <Gallery />
            )}
          </Suspense>
        </div>
      </main>
      <StatusBar />
      <ToastStack />
      <AutoConnect />
      <Suspense fallback={null}>
        {credits && (
          <CreditsDialog open={credits} onClose={() => setCredits(false)} variant="main" />
        )}
        {isReady && <UploadGamesDialog />}
      </Suspense>
      <div id="portal-parent">
        <div id="portal" />
      </div>
    </div>
  )
}

export default function AppLayout(): React.JSX.Element {
  const { dark } = useAppearance()
  return (
    <ErrorBoundary>
      <FluentProvider className="sd-fluent" theme={dark ? teamsDarkTheme : teamsLightTheme}>
        <SettingsProvider>
          <DependencyProvider>
            <DownloadProvider>
              <UploadProvider>
                <AdbProvider>
                  <GamesProvider>
                    <GameDialogProvider>
                      <Shell />
                    </GameDialogProvider>
                  </GamesProvider>
                </AdbProvider>
              </UploadProvider>
            </DownloadProvider>
          </DependencyProvider>
        </SettingsProvider>
      </FluentProvider>
    </ErrorBoundary>
  )
}
