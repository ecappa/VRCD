import React, { useState, useEffect, useRef } from 'react'
import {
  Card,
  CardHeader,
  Text,
  Button,
  Input,
  makeStyles,
  tokens,
  Spinner,
  Switch,
  Subtitle1,
  Dropdown,
  Option,
  Table,
  TableHeader,
  TableRow,
  TableHeaderCell,
  TableBody,
  TableCell,
  TableCellLayout
} from '@fluentui/react-components'
import {
  FolderOpen as FolderOpenRegular,
  CircleCheck as CheckmarkCircleRegular,
  Info as InfoRegular,
  Trash2 as DeleteRegular,
  Share2 as ShareRegular,
  FileText as DocumentTextRegular,
  Copy as CopyRegular,
  Pencil as EditRegular
} from 'lucide-react'
import { useSettings } from '../hooks/useSettings'
import { useGames } from '../hooks/useGames'
import { useLogs } from '../hooks/useLogs'
import { useAdb } from '../hooks/useAdb'
import { useExtrasSettings } from '../hooks/useExtrasSettings'
import BackupBetaWarningDialog from './backup/BackupBetaWarningDialog'
import AppearancePanel from '../design/AppearancePanel'
import { useLabels } from '../design/theme'
import { UpdateNotification } from './UpdateNotification'
import MirrorManagement from './MirrorManagement'
import type { DownloadProxySettings, TrailerScanProgress, TrailerScanResult } from '@shared/types'

// Supported speed units with conversion factors to KB/s
const SPEED_UNITS = [
  { label: 'KB/s', value: 'kbps', factor: 1 },
  { label: 'MB/s', value: 'mbps', factor: 1024 }
]

const neonBtn = {
  background: 'transparent',
  border: '1px solid rgba(var(--vrcd-neon-raw),0.5)',
  color: 'var(--vrcd-neon)',
  fontFamily: 'var(--vrcd-font-mono)',
  fontSize: '11px',
  letterSpacing: '0.12em',
  textTransform: 'uppercase' as const,
  padding: '8px 20px',
  borderRadius: '4px',
  cursor: 'pointer',
  boxShadow: '0 0 8px rgba(var(--vrcd-neon-raw),0.12)'
}

const useStyles = makeStyles({
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalL,
    position: 'relative',
    width: '100%',
    height: 'calc(92vh - 48px)',
    overflowY: 'auto',
    padding: '24px 32px',
    backgroundColor: 'var(--sd-surface)',
    boxSizing: 'border-box'
  },
  contentContainer: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalL
  },
  headerTitle: {
    marginBottom: tokens.spacingVerticalXS,
    color: 'var(--vrcd-neon)',
    fontFamily: 'var(--vrcd-font-mono)',
    letterSpacing: '0.04em'
  },
  headerSubtitle: {
    color: 'rgba(var(--vrcd-neon-raw),0.55)',
    display: 'block',
    marginBottom: tokens.spacingVerticalL,
    fontFamily: 'monospace',
    fontSize: '12px'
  },
  card: {
    width: '100%',
    background: 'rgba(var(--vrcd-neon-raw),0.03)',
    border: '1px solid rgba(var(--vrcd-neon-raw),0.18)',
    borderRadius: '6px',
    boxShadow: 'none'
  },
  cardContent: {
    padding: tokens.spacingHorizontalL,
    paddingBottom: tokens.spacingVerticalXL
  },
  formRow: {
    display: 'flex',
    alignItems: 'center',
    marginTop: tokens.spacingVerticalM,
    gap: tokens.spacingHorizontalM,
    width: '100%',
    maxWidth: '900px'
  },
  input: {
    flexGrow: 1
  },
  error: {
    color: tokens.colorPaletteRedForeground1,
    marginTop: tokens.spacingVerticalXS
  },
  success: {
    color: tokens.colorPaletteGreenForeground1,
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalXS,
    marginTop: tokens.spacingVerticalXS
  },
  hint: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalXS,
    marginTop: tokens.spacingVerticalS,
    color: tokens.colorNeutralForeground2
  },
  speedLimitSection: {
    marginTop: tokens.spacingVerticalL
  },
  speedFormRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: tokens.spacingHorizontalM,
    marginTop: tokens.spacingVerticalM,
    width: '100%',
    maxWidth: '900px'
  },
  speedControl: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalS
  },
  speedInputGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS
  },
  speedInput: {
    width: '140px',
    flexGrow: 1
  },
  unitDropdown: {
    width: '80px',
    minWidth: '80px'
  },
  blacklistTable: {
    marginTop: tokens.spacingVerticalM,
    width: '100%',
    maxWidth: '900px'
  },
  emptyState: {
    marginTop: tokens.spacingVerticalL,
    color: tokens.colorNeutralForeground2,
    textAlign: 'center',
    padding: tokens.spacingVerticalL
  },
  actionButton: {
    minWidth: 'auto'
  }
})

const BlacklistSettings: React.FC = () => {
  const styles = useStyles()
  const { getBlacklistGames, removeGameFromBlacklist } = useGames()
  const [blacklistGames, setBlacklistGames] = useState<
    { packageName: string; version: number | 'any' }[]
  >([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [removeSuccess, setRemoveSuccess] = useState(false)

  const loadBlacklistGames = async (): Promise<void> => {
    try {
      setIsLoading(true)
      setError(null)
      const games = await getBlacklistGames()
      setBlacklistGames(games)
    } catch (err) {
      console.error('Error loading blacklisted games:', err)
      setError('Failed to load blacklisted games')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadBlacklistGames()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleRemoveFromBlacklist = async (packageName: string): Promise<void> => {
    try {
      setError(null)
      await removeGameFromBlacklist(packageName)
      await loadBlacklistGames()
      setRemoveSuccess(true)
      setTimeout(() => setRemoveSuccess(false), 3000)
    } catch (err) {
      console.error('Error removing game from blacklist:', err)
      setError('Failed to remove game from blacklist')
    }
  }

  return (
    <Card className={styles.card}>
      <CardHeader description={<Subtitle1>{'Blacklisted Games'}</Subtitle1>} />
      <div className={styles.cardContent}>
        <Text>{'Manage games that will not prompt for uploads'}</Text>

        {isLoading ? (
          <div
            style={{ display: 'flex', justifyContent: 'center', padding: tokens.spacingVerticalL }}
          >
            <Spinner size="small" label={'Loading blacklisted games...'} />
          </div>
        ) : (
          <>
            {blacklistGames.length === 0 ? (
              <div className={styles.emptyState}>
                <Text>{'No blacklisted games found'}</Text>
              </div>
            ) : (
              <Table className={styles.blacklistTable}>
                <TableHeader>
                  <TableRow>
                    <TableHeaderCell>{'Package Name'}</TableHeaderCell>
                    <TableHeaderCell>{'Version'}</TableHeaderCell>
                    <TableHeaderCell style={{ width: '100px' }}>{'Actions'}</TableHeaderCell>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {blacklistGames.map((game) => (
                    <TableRow key={`${game.packageName}-${game.version}`}>
                      <TableCell>
                        <TableCellLayout>{game.packageName}</TableCellLayout>
                      </TableCell>
                      <TableCell>
                        <TableCellLayout>
                          {game.version === 'any' ? 'All Versions' : game.version}
                        </TableCellLayout>
                      </TableCell>
                      <TableCell>
                        <Button
                          icon={<DeleteRegular />}
                          appearance="subtle"
                          className={styles.actionButton}
                          onClick={() => handleRemoveFromBlacklist(game.packageName)}
                          aria-label={'Remove'}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}

            {error && <Text className={styles.error}>{error}</Text>}
            {removeSuccess && (
              <Text className={styles.success}>
                <CheckmarkCircleRegular />
                {'Game removed from blacklist successfully'}
              </Text>
            )}
          </>
        )}
      </div>
    </Card>
  )
}

const LogUploadSettings: React.FC = () => {
  const styles = useStyles()
  const {
    isUploading,
    uploadError,
    uploadSuccess,
    shareableUrl,
    slug,
    uploadCurrentLog,
    clearUploadState,
    openLogFolder,
    openLogFile
  } = useLogs()

  const handleUploadLog = async (): Promise<void> => {
    clearUploadState()
    await uploadCurrentLog()
  }

  const handleCopySlug = (): void => {
    if (slug) navigator.clipboard.writeText(slug)
  }

  const handleCopyUrl = (): void => {
    if (shareableUrl) navigator.clipboard.writeText(shareableUrl)
  }

  return (
    <Card className={styles.card}>
      <CardHeader description={<Subtitle1>{'Log Upload'}</Subtitle1>} />
      <div className={styles.cardContent}>
        <Text>{'Upload the current log file to rentry.co and share the code with support'}</Text>

        <div
          className={styles.formRow}
          style={{ gap: tokens.spacingHorizontalS, flexWrap: 'wrap' }}
        >
          <Button
            onClick={() => openLogFolder()}
            appearance="secondary"
            size="medium"
            icon={<FolderOpenRegular />}
          >
            {'Open Log Folder'}
          </Button>
          <Button
            onClick={() => openLogFile()}
            appearance="secondary"
            size="medium"
            icon={<DocumentTextRegular />}
          >
            {'Open Log File'}
          </Button>
          <Button
            onClick={handleUploadLog}
            appearance="primary"
            size="medium"
            disabled={isUploading}
            icon={<ShareRegular />}
          >
            {isUploading ? 'Uploading...' : 'Upload to rentry.co'}
          </Button>
        </div>

        {uploadError && <Text className={styles.error}>{uploadError}</Text>}

        {uploadSuccess && shareableUrl && (
          <div className={styles.success}>
            <CheckmarkCircleRegular />
            <div style={{ display: 'flex', flexDirection: 'column', gap: tokens.spacingVerticalS }}>
              <Text>{'Log uploaded to rentry.co! Code copied to clipboard.'}</Text>

              {/* Rentry share code — prominently displayed, auto-copied on upload */}
              {slug && (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: tokens.spacingVerticalXS
                  }}
                >
                  <Text weight="semibold">{'Share Code (copied!):'}</Text>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: tokens.spacingHorizontalS
                    }}
                  >
                    <Input
                      value={slug}
                      readOnly
                      style={{
                        width: '220px',
                        fontFamily: 'monospace',
                        fontSize: '16px',
                        fontWeight: 'bold'
                      }}
                    />
                    <Button
                      onClick={handleCopySlug}
                      size="small"
                      appearance="primary"
                      icon={<CopyRegular />}
                    >
                      {'Copy Code'}
                    </Button>
                  </div>
                  <Text size={200} style={{ color: tokens.colorNeutralForeground3 }}>
                    {'Send this code to the dev — they can view it at rentry.co/code'}
                  </Text>
                </div>
              )}

              <div
                style={{ display: 'flex', flexDirection: 'column', gap: tokens.spacingVerticalXS }}
              >
                <Text weight="semibold">{'Full URL:'}</Text>
                <div
                  style={{ display: 'flex', alignItems: 'center', gap: tokens.spacingHorizontalS }}
                >
                  <Input
                    value={shareableUrl}
                    readOnly
                    style={{ flexGrow: 1, fontFamily: 'monospace', fontSize: '12px' }}
                  />
                  <Button
                    onClick={handleCopyUrl}
                    size="small"
                    appearance="secondary"
                    icon={<CopyRegular />}
                  >
                    {'Copy URL'}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        <Text className={styles.hint}>
          <InfoRegular />
          {
            'The log is uploaded to rentry.co as plain text. Share the short code (e.g. abc12345) with support so they can open rentry.co/abc12345.'
          }
        </Text>
      </div>
    </Card>
  )
}

// ─── Trailer Scan ─────────────────────────────────────────────────────────────
const TrailerScanSettings: React.FC = () => {
  const styles = useStyles()
  const [running, setRunning] = useState(false)
  const [progress, setProgress] = useState<TrailerScanProgress | null>(null)
  const [result, setResult] = useState<TrailerScanResult | null>(null)

  useEffect(() => window.api.games.onTrailerScanProgress(setProgress), [])

  const start = async (): Promise<void> => {
    setRunning(true)
    setResult(null)
    setProgress(null)
    try {
      setResult(await window.api.games.scanTrailers())
    } finally {
      setRunning(false)
    }
  }

  return (
    <Card className={styles.card}>
      <CardHeader description={<Subtitle1>{'Find missing trailers'}</Subtitle1>} />
      <div className={styles.cardContent}>
        <Text>
          Looks up a trailer for every game in the library, one at a time (about 1–2 seconds each,
          so a full scan takes a while). Games with no trailer found are saved to a report you can
          copy entries from into data/trailer-overrides.json. You can keep using the app, and
          cancelling keeps everything found so far.
        </Text>
        <div className={styles.formRow}>
          <Button appearance="primary" onClick={start} disabled={running}>
            {running ? <Spinner size="tiny" /> : 'Scan all games'}
          </Button>
          {running && (
            <Button appearance="subtle" onClick={() => void window.api.games.cancelTrailerScan()}>
              Cancel
            </Button>
          )}
          {result?.reportPath && (
            <Button
              appearance="outline"
              icon={<FolderOpenRegular />}
              onClick={() => void window.api.games.revealTrailerReport()}
            >
              Show report
            </Button>
          )}
        </div>
        {running && progress && (
          <Text>
            {progress.checked}/{progress.total} checked · {progress.found} found ·{' '}
            {progress.missing} missing — {progress.current}
          </Text>
        )}
        {result && (
          <Text>
            {result.cancelled ? 'Cancelled. ' : 'Done. '}
            {result.checked}/{result.total} checked, {result.found} with a trailer, {result.missing}{' '}
            without.
            {result.reportPath ? '' : ' (The report file could not be written.)'}
          </Text>
        )}
      </div>
    </Card>
  )
}

// ─── Reset App Data ───────────────────────────────────────────────────────────
const ResetAppDataSettings: React.FC = () => {
  const styles = useStyles()
  const [status, setStatus] = useState<'idle' | 'busy' | 'done' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const handleReset = async (): Promise<void> => {
    setStatus('busy')
    setErrorMsg(null)
    const result = await window.api.app.resetAppData()
    if (result.success) {
      setStatus('done')
    } else {
      setStatus('error')
      setErrorMsg(result.error ?? null)
    }
  }

  return (
    <Card className={styles.card}>
      <CardHeader description={<Subtitle1>{'Reset App Data'}</Subtitle1>} />
      <div className={styles.cardContent}>
        <Text>
          {
            'Removes cached files, old binaries, and stored app state from the app data folder. Your downloaded games are NOT deleted. Use this if the app is misbehaving after an upgrade.'
          }
        </Text>
        <div className={styles.formRow} style={{ gap: tokens.spacingHorizontalS }}>
          <Button
            appearance="primary"
            size="medium"
            icon={<DeleteRegular />}
            disabled={status === 'busy' || status === 'done'}
            onClick={handleReset}
          >
            {status === 'busy' ? <Spinner size="tiny" /> : 'Reset App Data'}
          </Button>
        </div>
        {status === 'done' && (
          <Text
            className={styles.success}
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <CheckmarkCircleRegular />
            {'Restarting…'}
          </Text>
        )}
        {status === 'error' && (
          <Text className={styles.error}>
            {'Reset failed'}
            {errorMsg ? `: ${errorMsg}` : ''}
          </Text>
        )}
      </div>
    </Card>
  )
}

function DevicePreferences(): React.JSX.Element {
  const t = useLabels()
  const {
    disableSideloading,
    setDisableSideloading,
    skipUninstallWarning,
    setSkipUninstallWarning,
    backupBetaAgreed,
    setBackupBetaAgreed
  } = useExtrasSettings()
  const [confirmBackup, setConfirmBackup] = useState(false)
  return (
    <div className="sd-settings-group">
      <h2>{t('Installation et sauvegardes', 'Installation and backups')}</h2>
      <Switch
        label={t('Désactiver l’installation manuelle', 'Disable sideloading')}
        checked={disableSideloading}
        onChange={(_, data) => setDisableSideloading(data.checked)}
      />
      <Switch
        label={t('Confirmer la désinstallation', 'Confirm uninstall')}
        checked={!skipUninstallWarning}
        onChange={(_, data) => setSkipUninstallWarning(!data.checked)}
      />
      <Switch
        label={t('Activer les sauvegardes bêta', 'Enable beta backups')}
        checked={backupBetaAgreed}
        onChange={(_, data) => (data.checked ? setConfirmBackup(true) : setBackupBetaAgreed(false))}
      />
      <BackupBetaWarningDialog
        open={confirmBackup}
        onCancel={() => setConfirmBackup(false)}
        onAgree={() => {
          setBackupBetaAgreed(true)
          setConfirmBackup(false)
        }}
      />
    </div>
  )
}

function QueuePreferences(): React.JSX.Element {
  const t = useLabels()
  const [concurrency, setConcurrency] = useState(3)
  const [existingAction, setExistingAction] = useState<'ask' | 'reinstall' | 'redownload'>('ask')
  const { deleteOnRemove, setDeleteOnRemove } = useExtrasSettings()
  useEffect(() => {
    void window.api.settings.getMaxConcurrentDownloads().then(setConcurrency).catch(console.error)
    void window.api.settings
      .getExistingDownloadAction()
      .then(setExistingAction)
      .catch(console.error)
  }, [])
  return (
    <section className="sd-settings-group">
      <h2>{t('File de téléchargement', 'Download queue')}</h2>
      <div className="sd-settings-fields">
        <label>
          {t('Téléchargements simultanés', 'Concurrent downloads')}
          <select
            value={concurrency}
            onChange={(event) => {
              const value = Number(event.target.value)
              void window.api.settings
                .setMaxConcurrentDownloads(value)
                .then(() => setConcurrency(value))
                .catch(console.error)
            }}
          >
            {[1, 2, 3, 4, 5, 6].map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </label>
        <label>
          {t('Si les fichiers existent déjà', 'When files already exist')}
          <select
            value={existingAction}
            onChange={(event) => {
              const value = event.target.value as typeof existingAction
              void window.api.settings
                .setExistingDownloadAction(value)
                .then(() => setExistingAction(value))
                .catch(console.error)
            }}
          >
            <option value="ask">{t('Demander', 'Ask')}</option>
            <option value="reinstall">
              {t('Utiliser les fichiers locaux', 'Use existing files')}
            </option>
            <option value="redownload">{t('Retélécharger', 'Download again')}</option>
          </select>
        </label>
        <label>
          {t('Au retrait de la file', 'When removing from the queue')}
          <select
            value={deleteOnRemove}
            onChange={(event) => setDeleteOnRemove(event.target.value as typeof deleteOnRemove)}
          >
            <option value="ask">{t('Demander', 'Ask')}</option>
            <option value="keep">{t('Conserver les fichiers', 'Keep files')}</option>
            <option value="delete">{t('Supprimer les fichiers', 'Delete files')}</option>
          </select>
        </label>
      </div>
    </section>
  )
}

const MpUsernameSettings: React.FC = () => {
  const styles = useStyles()
  const { userName, loadingUserName, setUserName, isConnected } = useAdb()
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState('')
  const [saved, setSaved] = useState(false)

  const handleEdit = (): void => {
    setEditValue(userName)
    setIsEditing(true)
  }

  const handleSave = async (): Promise<void> => {
    if (!editValue.trim()) return
    try {
      await setUserName(editValue.trim())
      setIsEditing(false)
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (e) {
      console.error('Failed to set username:', e)
    }
  }

  return (
    <Card className={styles.card}>
      <CardHeader description={<Subtitle1>Multiplayer Username</Subtitle1>} />
      <div className={styles.cardContent}>
        <Text>Your display name in VR multiplayer games.</Text>
        {!isConnected && (
          <Text
            size={200}
            style={{
              color: tokens.colorNeutralForeground3,
              display: 'block',
              marginTop: tokens.spacingVerticalXS
            }}
          >
            Connect a device to change your username.
          </Text>
        )}
        <div className={styles.formRow}>
          {isEditing ? (
            <>
              <Input
                className={styles.input}
                value={editValue}
                onChange={(_, data) => setEditValue(data.value)}
                placeholder="Enter VR display name"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSave()
                  if (e.key === 'Escape') setIsEditing(false)
                }}
              />
              <Button
                appearance="primary"
                size="medium"
                onClick={handleSave}
                disabled={loadingUserName || !editValue.trim()}
              >
                {loadingUserName ? <Spinner size="tiny" /> : 'Save'}
              </Button>
              <Button
                appearance="subtle"
                size="medium"
                onClick={() => setIsEditing(false)}
                disabled={loadingUserName}
              >
                Cancel
              </Button>
            </>
          ) : (
            <Button
              appearance="outline"
              size="medium"
              icon={<EditRegular />}
              onClick={handleEdit}
              disabled={!isConnected}
            >
              {userName || 'Click to set username'}
            </Button>
          )}
        </div>
        {saved && (
          <Text className={styles.success}>
            <CheckmarkCircleRegular />
            Username saved!
          </Text>
        )}
      </div>
    </Card>
  )
}

const DEFAULT_DOWNLOAD_PROXY: DownloadProxySettings = {
  enabled: false,
  protocol: 'http',
  host: '',
  port: 8080
}

const DownloadProxySettingsPanel: React.FC = () => {
  const styles = useStyles()
  const [settings, setSettings] = useState<DownloadProxySettings>(DEFAULT_DOWNLOAD_PROXY)
  const [portInput, setPortInput] = useState(String(DEFAULT_DOWNLOAD_PROXY.port))
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  const updateSettings = (
    next: (current: DownloadProxySettings) => DownloadProxySettings
  ): void => {
    setSaved(false)
    setSettings(next)
  }

  useEffect(() => {
    let mounted = true
    window.api.settings
      .getDownloadProxy()
      .then((loaded) => {
        if (!mounted) return
        setSettings(loaded)
        setPortInput(String(loaded.port))
      })
      .catch(() => {
        if (mounted) setError('Failed to load custom proxy settings.')
      })
      .finally(() => {
        if (mounted) setIsLoading(false)
      })
    return () => {
      mounted = false
    }
  }, [])

  const save = async (): Promise<void> => {
    try {
      setIsSaving(true)
      setSaved(false)
      setError(null)
      const normalized = await window.api.settings.setDownloadProxy({
        ...settings,
        port: Number(portInput)
      })
      setSettings(normalized)
      setPortInput(String(normalized.port))
      setSaved(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save custom proxy settings.')
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) return <Spinner size="small" label="Loading custom proxy settings..." />

  return (
    <div className={styles.speedLimitSection} aria-labelledby="download-proxy-heading">
      <Text id="download-proxy-heading" weight="semibold">
        {'Custom HTTP/HTTPS Proxy'}
      </Text>
      <div className={styles.formRow} style={{ flexWrap: 'wrap' }}>
        <Switch
          checked={settings.enabled}
          onChange={(_, data) =>
            updateSettings((current) => ({ ...current, enabled: data.checked }))
          }
          label="Route game archive downloads through this proxy"
        />
      </div>
      <div className={styles.speedFormRow}>
        <div className={styles.speedControl}>
          <Text>{'Protocol'}</Text>
          <Dropdown
            aria-label="Proxy protocol"
            selectedOptions={[settings.protocol]}
            value={settings.protocol.toUpperCase()}
            onOptionSelect={(_, data) => {
              // Hoist into a const so the narrowing survives into the closure below.
              const nextProtocol = data.optionValue
              if (
                nextProtocol === 'http' ||
                nextProtocol === 'https' ||
                nextProtocol === 'socks5'
              ) {
                updateSettings((current) => ({ ...current, protocol: nextProtocol }))
              }
            }}
            disabled={!settings.enabled}
          >
            <Option value="http">{'HTTP'}</Option>
            <Option value="https">{'HTTPS'}</Option>
            <Option value="socks5">{'SOCKS5'}</Option>
          </Dropdown>
        </div>
        <div className={styles.speedControl}>
          <Text>{'Port'}</Text>
          <Input
            aria-label="Proxy port"
            value={portInput}
            onChange={(_, data) => {
              setSaved(false)
              setPortInput(data.value)
            }}
            inputMode="numeric"
            disabled={!settings.enabled}
          />
        </div>
      </div>
      <div className={styles.formRow}>
        <Input
          className={styles.input}
          aria-label="Proxy host"
          value={settings.host}
          onChange={(_, data) => updateSettings((current) => ({ ...current, host: data.value }))}
          placeholder="proxy.example.com, 192.0.2.10, or 2001:db8::1"
          disabled={!settings.enabled}
        />
        <Button appearance="primary" onClick={save} disabled={isSaving}>
          {isSaving ? 'Saving...' : 'Save Proxy'}
        </Button>
      </div>
      <div className={styles.speedFormRow}>
        <div className={styles.speedControl}>
          <Text>{'Username (optional)'}</Text>
          <Input
            aria-label="Proxy username"
            value={settings.username ?? ''}
            onChange={(_, data) =>
              updateSettings((current) => ({ ...current, username: data.value }))
            }
            disabled={!settings.enabled}
          />
        </div>
        <div className={styles.speedControl}>
          <Text>{'Password'}</Text>
          <Input
            aria-label="Proxy password"
            type="password"
            value={settings.password ?? ''}
            onChange={(_, data) =>
              updateSettings((current) => ({ ...current, password: data.value }))
            }
            disabled={!settings.enabled || !settings.username}
          />
        </div>
      </div>
      {error && (
        <Text className={styles.error} role="alert">
          {error}
        </Text>
      )}
      {saved && (
        <Text className={styles.success} role="status">
          <CheckmarkCircleRegular />
          {'Custom proxy settings saved.'}
        </Text>
      )}
      <Text className={styles.hint}>
        <InfoRegular />
        {
          'This applies only to game archive downloads. Leave it disabled to use your system proxy settings.'
        }
      </Text>
    </div>
  )
}

const settingsPanels = [
  ['appearance', 'Apparence', 'Appearance'],
  ['downloads', 'Téléchargements', 'Downloads'],
  ['sources', 'Sources et miroirs', 'Sources and mirrors'],
  ['device', 'Casque et contenu', 'Headset and content'],
  ['diagnostics', 'Diagnostic', 'Diagnostics']
] as const

const Settings: React.FC = () => {
  const styles = useStyles()
  const {
    downloadPath,
    extractionPath,
    downloadSpeedLimit,
    uploadSpeedLimit,
    isLoading,
    error,
    setDownloadPath,
    setExtractionPath,
    setDownloadSpeedLimit,
    setUploadSpeedLimit
  } = useSettings()
  const [editedDownloadPath, setEditedDownloadPath] = useState(downloadPath)
  const [editedExtractionPath, setEditedExtractionPath] = useState(extractionPath)
  const [panel, setPanel] = useState<(typeof settingsPanels)[number][0]>('appearance')
  const [updatesOpen, setUpdatesOpen] = useState(false)
  const t = useLabels()
  const [hideAdultContent, setHideAdultContentLocal] = useState<boolean>(() => {
    try {
      return localStorage.getItem('vrcyberdeck:hideAdult') !== 'false'
    } catch {
      return true
    }
  })
  const [downloadSpeedInput, setDownloadSpeedInput] = useState(
    downloadSpeedLimit > 0 ? String(downloadSpeedLimit) : ''
  )
  const [uploadSpeedInput, setUploadSpeedInput] = useState(
    uploadSpeedLimit > 0 ? String(uploadSpeedLimit) : ''
  )
  const [downloadSpeedUnit, setDownloadSpeedUnit] = useState(SPEED_UNITS[0].value)
  const [uploadSpeedUnit, setUploadSpeedUnit] = useState(SPEED_UNITS[0].value)

  // Add refs to store original values in KB/s
  const originalDownloadKbps = useRef<number | null>(null)
  const originalUploadKbps = useRef<number | null>(null)

  const [localError, setLocalError] = useState<string | null>(null)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [appVersion, setAppVersion] = useState<string>('')

  useEffect(() => {
    let mounted = true
    const p = window.api.app?.getVersion?.()
    if (p)
      p.then((v) => {
        if (mounted) setAppVersion(v)
      }).catch(() => {})
    return () => {
      mounted = false
    }
  }, [])

  // Update local state when the context values change
  useEffect(() => {
    setEditedDownloadPath(downloadPath)
    setEditedExtractionPath(extractionPath)

    // Handle new download/upload speed state
    if (downloadSpeedLimit === 0) {
      setDownloadSpeedInput('')
      originalDownloadKbps.current = null
    } else {
      setDownloadSpeedInput(String(downloadSpeedLimit))
      setDownloadSpeedUnit('kbps') // Always reset to KB/s when loading from settings
      originalDownloadKbps.current = downloadSpeedLimit
    }

    if (uploadSpeedLimit === 0) {
      setUploadSpeedInput('')
      originalUploadKbps.current = null
    } else {
      setUploadSpeedInput(String(uploadSpeedLimit))
      setUploadSpeedUnit('kbps') // Always reset to KB/s when loading from settings
      originalUploadKbps.current = uploadSpeedLimit
    }
  }, [downloadPath, extractionPath, downloadSpeedLimit, uploadSpeedLimit])

  const handleSaveDownloadPath = async (): Promise<void> => {
    if (!editedDownloadPath) {
      setLocalError('Download path cannot be empty')
      return
    }

    try {
      setLocalError(null)
      setSaveSuccess(false)
      await setDownloadPath(editedDownloadPath)

      // Show success message
      setSaveSuccess(true)

      // Reset success message after 3 seconds
      setTimeout(() => {
        setSaveSuccess(false)
      }, 3000)
    } catch (err) {
      console.error('Error saving download path:', err)
      setLocalError('Failed to save download path')
    }
  }

  // An empty extraction path means "extract next to the download" (the default).
  const handleSaveExtractionPath = async (): Promise<void> => {
    try {
      setLocalError(null)
      setSaveSuccess(false)
      await setExtractionPath(editedExtractionPath.trim())
      setSaveSuccess(true)
      setTimeout(() => {
        setSaveSuccess(false)
      }, 3000)
    } catch (err) {
      console.error('Error saving extraction path:', err)
      setLocalError('Failed to save extraction path')
    }
  }

  const handleSelectExtractionFolder = async (): Promise<void> => {
    try {
      const selectedPath = await window.api.dialog.showDirectoryPicker()
      if (selectedPath) {
        setEditedExtractionPath(selectedPath)
      }
    } catch (err) {
      console.error('Error selecting extraction folder:', err)
      setLocalError('Failed to select folder')
    }
  }

  const handleSaveSpeedLimits = async (): Promise<void> => {
    try {
      setLocalError(null)
      setSaveSuccess(false)

      // Use the stored original KB/s values if available, otherwise calculate
      let downloadLimit: number
      let uploadLimit: number

      if (downloadSpeedInput.trim() === '') {
        downloadLimit = 0
      } else if (originalDownloadKbps.current !== null) {
        downloadLimit = originalDownloadKbps.current
      } else {
        const inputValue = parseFloat(downloadSpeedInput)
        if (isNaN(inputValue)) {
          setLocalError('Please enter valid numbers for speed limits')
          return
        }
        const factor = SPEED_UNITS.find((u) => u.value === downloadSpeedUnit)?.factor || 1
        downloadLimit = inputValue * factor
      }

      if (uploadSpeedInput.trim() === '') {
        uploadLimit = 0
      } else if (originalUploadKbps.current !== null) {
        uploadLimit = originalUploadKbps.current
      } else {
        const inputValue = parseFloat(uploadSpeedInput)
        if (isNaN(inputValue)) {
          setLocalError('Please enter valid numbers for speed limits')
          return
        }
        const factor = SPEED_UNITS.find((u) => u.value === uploadSpeedUnit)?.factor || 1
        uploadLimit = inputValue * factor
      }

      // Ensure values are non-negative
      downloadLimit = Math.max(0, downloadLimit)
      uploadLimit = Math.max(0, uploadLimit)

      // Round to integer for storage (as the API expects integers)
      const roundedDownloadLimit = Math.round(downloadLimit)
      const roundedUploadLimit = Math.round(uploadLimit)

      await setDownloadSpeedLimit(roundedDownloadLimit)
      await setUploadSpeedLimit(roundedUploadLimit)

      // Show success message
      setSaveSuccess(true)

      // Reset success message after 3 seconds
      setTimeout(() => {
        setSaveSuccess(false)
      }, 3000)
    } catch (err) {
      console.error('Error saving speed limits:', err)
      setLocalError('Failed to save speed limits')
    }
  }

  const handleSelectFolder = async (): Promise<void> => {
    try {
      const selectedPath = await window.api.dialog.showDirectoryPicker()
      if (selectedPath) {
        setEditedDownloadPath(selectedPath)
      }
    } catch (err) {
      console.error('Error selecting folder:', err)
      setLocalError('Failed to select folder')
    }
  }

  // Handle unit conversion when dropdown changes
  const handleDownloadUnitChange = (newUnit: string): void => {
    if (!downloadSpeedInput.trim()) {
      // If input is empty, just change the unit
      setDownloadSpeedUnit(newUnit)
      return
    }

    const currentValue = parseFloat(downloadSpeedInput)
    if (isNaN(currentValue)) {
      // If current input is not a valid number, just change the unit
      setDownloadSpeedUnit(newUnit)
      return
    }

    const currentUnitValue = SPEED_UNITS.find((u) => u.value === downloadSpeedUnit)
    const newUnitValue = SPEED_UNITS.find((u) => u.value === newUnit)

    if (!currentUnitValue || !newUnitValue) {
      setDownloadSpeedUnit(newUnit)
      return
    }

    // If this is the first unit change, store the original KB/s value
    if (originalDownloadKbps.current === null) {
      if (downloadSpeedUnit === 'kbps') {
        originalDownloadKbps.current = currentValue
      } else {
        // Convert from current unit to KB/s
        originalDownloadKbps.current = currentValue * currentUnitValue.factor
      }
    }

    // Use the original KB/s value for conversions to prevent rounding errors
    if (originalDownloadKbps.current !== null) {
      const valueInNewUnit = originalDownloadKbps.current / newUnitValue.factor

      // Format based on the unit
      let formattedValue: string
      if (newUnit === 'mbps') {
        // For MB/s, show up to 2 decimal places, but trim trailing zeros
        formattedValue = valueInNewUnit.toFixed(2).replace(/\.?0+$/, '')
        if (formattedValue.endsWith('.')) formattedValue = formattedValue.slice(0, -1)
      } else {
        // For KB/s, show as integer
        formattedValue = Math.round(valueInNewUnit).toString()
      }

      setDownloadSpeedInput(formattedValue)
    }

    setDownloadSpeedUnit(newUnit)
  }

  const handleUploadUnitChange = (newUnit: string): void => {
    if (!uploadSpeedInput.trim()) {
      // If input is empty, just change the unit
      setUploadSpeedUnit(newUnit)
      return
    }

    const currentValue = parseFloat(uploadSpeedInput)
    if (isNaN(currentValue)) {
      // If current input is not a valid number, just change the unit
      setUploadSpeedUnit(newUnit)
      return
    }

    const currentUnitValue = SPEED_UNITS.find((u) => u.value === uploadSpeedUnit)
    const newUnitValue = SPEED_UNITS.find((u) => u.value === newUnit)

    if (!currentUnitValue || !newUnitValue) {
      setUploadSpeedUnit(newUnit)
      return
    }

    // If this is the first unit change, store the original KB/s value
    if (originalUploadKbps.current === null) {
      if (uploadSpeedUnit === 'kbps') {
        originalUploadKbps.current = currentValue
      } else {
        // Convert from current unit to KB/s
        originalUploadKbps.current = currentValue * currentUnitValue.factor
      }
    }

    // Use the original KB/s value for conversions to prevent rounding errors
    if (originalUploadKbps.current !== null) {
      const valueInNewUnit = originalUploadKbps.current / newUnitValue.factor

      // Format based on the unit
      let formattedValue: string
      if (newUnit === 'mbps') {
        // For MB/s, show up to 2 decimal places, but trim trailing zeros
        formattedValue = valueInNewUnit.toFixed(2).replace(/\.?0+$/, '')
        if (formattedValue.endsWith('.')) formattedValue = formattedValue.slice(0, -1)
      } else {
        // For KB/s, show as integer
        formattedValue = Math.round(valueInNewUnit).toString()
      }

      setUploadSpeedInput(formattedValue)
    }

    setUploadSpeedUnit(newUnit)
  }

  // Update stored KB/s value when input changes
  const handleDownloadInputChange = (value: string): void => {
    setDownloadSpeedInput(value.replace(/[^0-9.]/g, ''))

    // If the input is valid, update the original KB/s value
    const numValue = parseFloat(value)
    if (!isNaN(numValue)) {
      if (downloadSpeedUnit === 'kbps') {
        originalDownloadKbps.current = numValue
      } else {
        const factor = SPEED_UNITS.find((u) => u.value === downloadSpeedUnit)?.factor || 1
        originalDownloadKbps.current = numValue * factor
      }
    } else if (value.trim() === '') {
      originalDownloadKbps.current = null
    }
  }

  const handleUploadInputChange = (value: string): void => {
    setUploadSpeedInput(value.replace(/[^0-9.]/g, ''))

    // If the input is valid, update the original KB/s value
    const numValue = parseFloat(value)
    if (!isNaN(numValue)) {
      if (uploadSpeedUnit === 'kbps') {
        originalUploadKbps.current = numValue
      } else {
        const factor = SPEED_UNITS.find((u) => u.value === uploadSpeedUnit)?.factor || 1
        originalUploadKbps.current = numValue * factor
      }
    } else if (value.trim() === '') {
      originalUploadKbps.current = null
    }
  }

  return (
    <div
      className={styles.root}
      style={
        {
          '--colorNeutralForeground1': 'var(--vrcd-neon)',
          '--colorNeutralForeground2': 'rgba(var(--vrcd-neon-raw),0.7)',
          '--colorNeutralForeground3': 'rgba(var(--vrcd-neon-raw),0.45)',
          '--colorNeutralForeground4': 'rgba(var(--vrcd-neon-raw),0.3)',
          '--colorNeutralBackground1': 'var(--sd-surface)',
          '--colorNeutralBackground1Hover': 'rgba(var(--vrcd-neon-raw),0.06)',
          '--colorNeutralBackground2': 'rgba(var(--vrcd-neon-raw),0.04)',
          '--colorNeutralBackground3': 'rgba(var(--vrcd-neon-raw),0.08)',
          '--colorNeutralStroke1': 'rgba(var(--vrcd-neon-raw),0.25)',
          '--colorNeutralStroke2': 'rgba(var(--vrcd-neon-raw),0.15)',
          '--colorNeutralStrokeAccessible': 'rgba(var(--vrcd-neon-raw),0.5)',
          '--colorBrandBackground': 'var(--vrcd-neon)',
          '--colorBrandBackgroundHover': 'rgba(var(--vrcd-neon-raw),0.8)',
          '--colorBrandBackgroundPressed': 'rgba(var(--vrcd-neon-raw),0.6)',
          '--colorCompoundBrandBackground': 'var(--vrcd-neon)',
          '--colorCompoundBrandBackgroundHover': 'rgba(var(--vrcd-neon-raw),0.8)',
          '--colorBrandForeground1': 'var(--vrcd-neon)',
          '--colorBrandStroke1': 'var(--vrcd-neon)',
          '--colorBrandStroke2': 'rgba(var(--vrcd-neon-raw),0.5)',
          '--colorNeutralForegroundOnBrand': 'var(--sd-surface)'
        } as React.CSSProperties
      }
    >
      <div className={styles.contentContainer}>
        {isLoading && (
          <Spinner size="small" label={t('Chargement des réglages', 'Loading settings')} />
        )}
        <div
          className="sd-actions sd-settings-navigation"
          aria-label={t('Catégories des réglages', 'Settings categories')}
        >
          {settingsPanels.map(([key, fr, en]) => (
            <button
              key={key}
              type="button"
              aria-pressed={panel === key}
              onClick={() => setPanel(key)}
            >
              {t(fr, en)}
            </button>
          ))}
        </div>
        {panel === 'appearance' && <AppearancePanel />}
        {panel === 'downloads' && (
          <>
            <QueuePreferences />
            <Card className={styles.card}>
              <CardHeader description={<Subtitle1>{'Download Settings'}</Subtitle1>} />
              <div className={styles.cardContent}>
                <Text>{'Set where your games will be downloaded and stored on your device'}</Text>

                <div className={styles.formRow}>
                  <Input
                    className={styles.input}
                    value={editedDownloadPath}
                    onChange={(_, data) => setEditedDownloadPath(data.value)}
                    placeholder={'Download path'}
                    contentAfter={
                      <Button
                        icon={<FolderOpenRegular />}
                        onClick={handleSelectFolder}
                        aria-label={'Browse folders'}
                      />
                    }
                    size="large"
                  />
                  <button onClick={handleSaveDownloadPath} style={neonBtn}>
                    {'Save Path'}
                  </button>
                </div>

                <Text>
                  {
                    'Optional: extract games to a different folder or drive (e.g. when the download drive is nearly full). Leave empty to extract next to the download.'
                  }
                </Text>
                <div className={styles.formRow}>
                  <Input
                    className={styles.input}
                    value={editedExtractionPath}
                    onChange={(_, data) => setEditedExtractionPath(data.value)}
                    placeholder={'Extraction path (same as download path if empty)'}
                    contentAfter={
                      <Button
                        icon={<FolderOpenRegular />}
                        onClick={handleSelectExtractionFolder}
                        aria-label={'Browse extraction folders'}
                      />
                    }
                    size="large"
                  />
                  <button onClick={handleSaveExtractionPath} style={neonBtn}>
                    {'Save Extraction Path'}
                  </button>
                </div>

                <div className={styles.speedLimitSection}>
                  <Text>{'Leave empty for unlimited speed'}</Text>

                  <div className={styles.speedFormRow}>
                    <div className={styles.speedControl}>
                      <Text>{'Download Speed Limit'}</Text>
                      <div className={styles.speedInputGroup}>
                        <Input
                          className={styles.speedInput}
                          value={downloadSpeedInput}
                          onChange={(_, data) => handleDownloadInputChange(data.value)}
                          placeholder={'Unlimited'}
                        />
                        <Dropdown
                          className={styles.unitDropdown}
                          value={SPEED_UNITS.find((u) => u.value === downloadSpeedUnit)?.label}
                          aria-label="Download Speed Limit Unit"
                          selectedOptions={[downloadSpeedUnit]}
                          onOptionSelect={(_, data) => {
                            if (data.optionValue) {
                              handleDownloadUnitChange(data.optionValue)
                            }
                          }}
                          mountNode={document.getElementById('portal')}
                        >
                          {SPEED_UNITS.map((unit) => (
                            <Option key={unit.value} value={unit.value} text={unit.label}>
                              {unit.label}
                            </Option>
                          ))}
                        </Dropdown>
                      </div>
                      <Text className={styles.hint}>
                        <InfoRegular />
                        {'Leave empty for unlimited speed'}
                      </Text>
                    </div>

                    <div className={styles.speedControl}>
                      <Text>{'Upload Speed Limit'}</Text>
                      <div className={styles.speedInputGroup}>
                        <Input
                          className={styles.speedInput}
                          value={uploadSpeedInput}
                          onChange={(_, data) => handleUploadInputChange(data.value)}
                          placeholder={'Unlimited'}
                        />
                        <Dropdown
                          className={styles.unitDropdown}
                          value={SPEED_UNITS.find((u) => u.value === uploadSpeedUnit)?.label}
                          selectedOptions={[uploadSpeedUnit]}
                          onOptionSelect={(_, data) => {
                            if (data.optionValue) {
                              handleUploadUnitChange(data.optionValue)
                            }
                          }}
                          mountNode={document.getElementById('portal')}
                        >
                          {SPEED_UNITS.map((unit) => (
                            <Option key={unit.value} value={unit.value} text={unit.label}>
                              {unit.label}
                            </Option>
                          ))}
                        </Dropdown>
                      </div>
                      <Text className={styles.hint}>
                        <InfoRegular />
                        {'Leave empty for unlimited speed'}
                      </Text>
                    </div>
                  </div>

                  <div
                    className={styles.formRow}
                    style={{ justifyContent: 'flex-end', marginTop: tokens.spacingVerticalM }}
                  >
                    <button onClick={handleSaveSpeedLimits} style={neonBtn}>
                      {'Save Speed Limits'}
                    </button>
                  </div>
                </div>

                {(error || localError) && (
                  <Text className={styles.error}>{error || localError}</Text>
                )}

                {saveSuccess && (
                  <Text className={styles.success}>
                    <CheckmarkCircleRegular />
                    {'Settings saved successfully'}
                  </Text>
                )}
              </div>
            </Card>
          </>
        )}
        {panel === 'sources' && (
          <>
            <div className="sd-settings-group">
              <h2>{t('Sources du catalogue', 'Catalog sources')}</h2>
              <MirrorManagement />
            </div>
            <DownloadProxySettingsPanel />
          </>
        )}
        {panel === 'device' && (
          <>
            <DevicePreferences />
            <MpUsernameSettings />
            <BlacklistSettings />

            <div
              style={{ padding: '12px 4px', display: 'flex', flexDirection: 'column', gap: '12px' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  style={
                    {
                      '--colorBrandBackground': 'var(--vrcd-neon)',
                      '--colorBrandBackgroundHover': 'rgba(var(--vrcd-neon-raw),0.8)',
                      '--colorBrandBackgroundPressed': 'rgba(var(--vrcd-neon-raw),0.6)',
                      '--colorCompoundBrandBackground': 'var(--vrcd-neon)',
                      '--colorCompoundBrandBackgroundHover': 'rgba(var(--vrcd-neon-raw),0.8)'
                    } as React.CSSProperties
                  }
                >
                  <Switch
                    checked={hideAdultContent}
                    onChange={(_, d) => {
                      setHideAdultContentLocal(d.checked)
                      try {
                        localStorage.setItem('vrcyberdeck:hideAdult', String(d.checked))
                      } catch {
                        /* ignore storage errors */
                      }
                    }}
                  />
                </div>
                <span
                  style={{ color: 'var(--vrcd-neon)', fontFamily: 'monospace', fontSize: '12px' }}
                >
                  {t('Masquer le contenu pour adultes', 'Hide adult content')}
                </span>
              </div>
              <span
                style={{
                  color: 'rgba(var(--vrcd-neon-raw),0.45)',
                  fontFamily: 'monospace',
                  fontSize: '11px',
                  lineHeight: 1.5
                }}
              >
                Filters explicit-tagged titles from the library. Requires a game refresh to take
                effect.
              </span>
            </div>
          </>
        )}
        {panel === 'diagnostics' && (
          <>
            <div className="sd-settings-group">
              <h2>{t('Version du moteur', 'Engine version')}</h2>
              {appVersion && <p>VR CyberDeck {appVersion}</p>}
              <Button onClick={() => setUpdatesOpen(!updatesOpen)}>
                {t('État des mises à jour', 'Update status')}
              </Button>
              {updatesOpen && <UpdateNotification />}
            </div>
            <LogUploadSettings />
            <TrailerScanSettings />
            <ResetAppDataSettings />
          </>
        )}
      </div>
    </div>
  )
}

export default Settings
