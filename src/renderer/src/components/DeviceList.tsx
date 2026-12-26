import React, { lazy, Suspense, useCallback, useState } from 'react'
import { useAdb } from '../hooks/useAdb'
import { ExtendedDeviceInfo, hasBookmarkData, isWiFiBookmark } from '@shared/types'
import { useLabels } from '../design/theme'

const AdbShellDialog = lazy(() =>
  import('./AdbShellDialog').then(({ AdbShellDialog }) => ({ default: AdbShellDialog }))
)

interface DeviceListProps {
  onSkip?: () => void
  onConnected?: () => void
}

// ─── Signal bar widget ────────────────────────────────────────────────────────
const SignalBars: React.FC<{ ms?: number | null }> = ({ ms }) => {
  const strength = ms == null ? 0 : ms < 20 ? 5 : ms < 50 ? 4 : ms < 100 ? 3 : ms < 200 ? 2 : 1
  return (
    <span style={{ display: 'inline-flex', alignItems: 'flex-end', gap: '2px', height: '14px' }}>
      {[1, 2, 3, 4, 5].map((bar) => (
        <span
          key={bar}
          style={{
            width: '3px',
            height: `${bar * 2 + 4}px`,
            background: bar <= strength ? 'var(--vrcd-neon)' : 'rgba(var(--vrcd-neon-raw),0.15)',
            boxShadow: bar <= strength ? '0 0 4px rgba(var(--vrcd-neon-raw),0.7)' : 'none',
            borderRadius: '1px',
            display: 'inline-block'
          }}
        />
      ))}
      {ms != null && (
        <span
          style={{
            color: 'rgba(var(--vrcd-neon-raw),0.55)',
            fontSize: '10px',
            fontFamily: 'monospace',
            marginLeft: '4px',
            lineHeight: 1,
            alignSelf: 'center'
          }}
        >
          {ms}ms
        </span>
      )}
    </span>
  )
}

// ─── Device target card ───────────────────────────────────────────────────────
interface TargetCardProps {
  device: ExtendedDeviceInfo
  isConnected: boolean
  isConnecting: boolean
  connectionError: boolean
  onConnect: () => void
  onDisconnect: () => void
  onBookmark: () => void
  onDeleteBookmark: () => void
  onOpenShell: () => void
  isAlreadyBookmarked: boolean
}

const TargetCard: React.FC<TargetCardProps> = ({
  device,
  isConnected,
  isConnecting,
  connectionError,
  onConnect,
  onDisconnect,
  onBookmark,
  onDeleteBookmark,
  onOpenShell,
  isAlreadyBookmarked
}) => {
  const isWifiBook = isWiFiBookmark(device)
  const hasBook = hasBookmarkData(device)
  const isTcp = device.id.includes(':')
  const isConnectable = device.type === 'device' || device.type === 'emulator'
  const isOffline = device.type === 'offline'
  const isUnauth = device.type === 'unauthorized'
  const isNoPerms = device.type === 'no-permissions'
  const [usbFixing, setUsbFixing] = useState(false)
  const [usbFixResult, setUsbFixResult] = useState<{ success: boolean; message: string } | null>(
    null
  )
  const handleFixUsbAccess = async (): Promise<void> => {
    setUsbFixing(true)
    setUsbFixResult(null)
    try {
      setUsbFixResult(await window.api.adb.fixLinuxUsbAccess())
    } catch (e) {
      setUsbFixResult({ success: false, message: e instanceof Error ? e.message : String(e) })
    } finally {
      setUsbFixing(false)
    }
  }
  const isWifi = isWifiBook || (hasBook && isTcp && isConnectable)
  const name = device.friendlyModelName || device.model || device.id
  const statusBadgeColor = isConnected
    ? 'var(--vrcd-neon)'
    : connectionError
      ? '#ff4444'
      : isConnecting
        ? 'var(--vrcd-purple)'
        : isOffline
          ? '#666'
          : 'rgba(var(--vrcd-neon-raw),0.4)'
  const statusText = isConnected
    ? 'LINKED'
    : connectionError
      ? 'FAILED'
      : isConnecting
        ? 'BREACHING...'
        : isUnauth
          ? 'UNAUTHORIZED'
          : isNoPerms
            ? 'NO USB ACCESS'
            : isOffline
              ? 'OFFLINE'
              : isWifiBook
                ? 'STANDBY'
                : 'DETECTED'

  const S = { fontFamily: 'var(--vrcd-font-mono)' }

  return (
    <div
      className={isConnected ? 'breach-target-card' : ''}
      style={{
        background: isConnected
          ? 'linear-gradient(135deg, rgba(var(--vrcd-neon-raw),0.06) 0%, rgba(var(--vrcd-purple-raw),0.04) 100%)'
          : connectionError
            ? 'rgba(255,68,68,0.04)'
            : 'rgba(var(--vrcd-neon-raw),0.025)',
        border: `1px solid ${isConnected ? 'rgba(var(--vrcd-neon-raw),0.5)' : connectionError ? 'rgba(255,68,68,0.4)' : isWifi ? 'rgba(var(--vrcd-purple-raw),0.35)' : 'rgba(var(--vrcd-neon-raw),0.2)'}`,
        borderRadius: '6px',
        padding: '12px 16px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '12px',
        marginBottom: '8px',
        transition: 'border-color 0.2s, background 0.2s',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Connecting shimmer */}
      {isConnecting && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: '-100%',
            width: '100%',
            height: '100%',
            background:
              'linear-gradient(90deg, transparent 0%, rgba(var(--vrcd-purple-raw),0.08) 50%, transparent 100%)',
            animation: 'radarSweep 1.5s linear infinite',
            pointerEvents: 'none'
          }}
        />
      )}

      {/* Left: icon + info */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', flex: 1, minWidth: 0 }}>
        {/* Icon block */}
        <div style={{ fontSize: '24px', flexShrink: 0, lineHeight: 1, paddingTop: '2px' }}>
          {isWifi ? '📡' : '🥽'}
        </div>

        {/* Text */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span
              style={{
                ...S,
                color: 'var(--vrcd-neon)',
                fontWeight: 'bold',
                fontSize: '14px',
                letterSpacing: '0.06em',
                textShadow: isConnected ? '0 0 8px rgba(var(--vrcd-neon-raw),0.6)' : 'none'
              }}
            >
              {name.toUpperCase()}
            </span>
            {/* Status badge */}
            <span
              style={{
                ...S,
                fontSize: '9px',
                letterSpacing: '0.14em',
                padding: '2px 7px',
                border: `1px solid ${statusBadgeColor}`,
                color: statusBadgeColor,
                borderRadius: '3px',
                textShadow: isConnected ? `0 0 6px ${statusBadgeColor}` : 'none',
                boxShadow: isConnected ? `0 0 6px ${statusBadgeColor}40` : 'none',
                flexShrink: 0
              }}
            >
              {statusText}
            </span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
            {/* Type label */}
            <span
              style={{
                ...S,
                fontSize: '10px',
                color: isWifi
                  ? 'rgba(var(--vrcd-purple-raw),0.7)'
                  : 'rgba(var(--vrcd-neon-raw),0.45)',
                letterSpacing: '0.08em'
              }}
            >
              {isWifiBook ? '◈ WiFi Bookmark' : isWifi ? '◈ WiFi Device' : '◈ USB'}
              {!isConnectable && ` · ${device.type.toUpperCase()}`}
            </span>

            {/* IP */}
            {device.ipAddress && (
              <span
                style={{
                  ...S,
                  fontSize: '10px',
                  color: 'rgba(var(--vrcd-neon-raw),0.5)',
                  letterSpacing: '0.06em'
                }}
              >
                IP: {device.ipAddress}
              </span>
            )}

            {/* Battery */}
            {device.batteryLevel != null && (
              <span style={{ ...S, fontSize: '10px', color: 'rgba(var(--vrcd-neon-raw),0.5)' }}>
                ⚡ {device.batteryLevel}%
              </span>
            )}

            {/* Storage */}
            {device.storageFree && (
              <span style={{ ...S, fontSize: '10px', color: 'rgba(var(--vrcd-neon-raw),0.5)' }}>
                💾 {device.storageFree} free
              </span>
            )}

            {/* Ping / signal */}
            {isWifi && (
              <span>
                {device.pingStatus === 'reachable' && (
                  <SignalBars ms={device.pingResponseTime ?? null} />
                )}
                {device.pingStatus === 'unreachable' && (
                  <span style={{ ...S, fontSize: '10px', color: '#ff4444' }}>OFFLINE</span>
                )}
                {device.pingStatus === 'checking' && (
                  <span style={{ ...S, fontSize: '10px', color: 'rgba(var(--vrcd-neon-raw),0.4)' }}>
                    PINGING...
                  </span>
                )}
              </span>
            )}

            {/* Non-Quest warning */}
            {isConnectable && !device.isQuestDevice && !isWifi && (
              <span style={{ ...S, fontSize: '10px', color: '#f5a623' }}>⚠ UNKNOWN DEVICE</span>
            )}
          </div>

          {/* Connection error */}
          {connectionError && (
            <span
              style={{
                ...S,
                fontSize: '10px',
                color: '#ff4444',
                textShadow: '0 0 6px rgba(255,68,68,0.5)'
              }}
            >
              ✗ Connection failed — check device
            </span>
          )}

          {/* Unauthorized help */}
          {isUnauth && (
            <div
              style={{
                ...S,
                fontSize: '10px',
                color: 'var(--sd-warning)',
                lineHeight: 1.5,
                marginTop: '4px',
                padding: '6px 8px',
                background: 'rgba(255,170,0,0.06)',
                border: '1px solid rgba(255,170,0,0.2)',
                borderRadius: '4px'
              }}
            >
              <strong>USB debugging not authorized.</strong> Put on the headset and accept the
              &quot;Allow USB debugging?&quot; prompt. If you accidentally denied it:
              <br />
              <span style={{ color: 'rgba(255,170,0,0.75)' }}>
                On the Quest: Settings → System → Developer → Revoke USB debugging authorizations
              </span>
              <br />
              Then unplug and replug the cable.
            </div>
          )}

          {/* Linux: no udev rule, so adb can't open the headset */}
          {isNoPerms && (
            <div
              style={{
                ...S,
                fontSize: '10px',
                color: 'var(--sd-warning)',
                lineHeight: 1.5,
                marginTop: '4px',
                padding: '6px 8px',
                background: 'rgba(255,170,0,0.06)',
                border: '1px solid rgba(255,170,0,0.2)',
                borderRadius: '4px'
              }}
            >
              <strong>Linux USB access not set up.</strong> Linux needs a udev rule before it lets
              ADB talk to the Quest. Without it, the headset only connects after you accept the
              &quot;Allow access to data&quot; prompt. Click <strong>FIX USB ACCESS</strong> to
              install the rule once (asks for your password), then unplug and replug the cable.
              {usbFixResult && (
                <div
                  style={{
                    marginTop: '6px',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-all',
                    userSelect: 'text',
                    color: usbFixResult.success ? 'var(--vrcd-neon)' : '#ff4444'
                  }}
                >
                  {usbFixResult.success ? '✓ ' : '✗ '}
                  {usbFixResult.message}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right: actions */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '6px',
          alignItems: 'flex-end',
          flexShrink: 0
        }}
      >
        {isConnected ? (
          <>
            <button
              className="breach-btn breach-btn-primary"
              onClick={onOpenShell}
              style={{ fontSize: '10px', padding: '5px 12px' }}
            >
              ⌨ SHELL
            </button>
            <button
              className="breach-btn breach-btn-purple"
              onClick={onDisconnect}
              style={{ fontSize: '10px', padding: '5px 12px' }}
            >
              ✗ SEVER LINK
            </button>
          </>
        ) : isConnecting ? (
          <button
            className="breach-btn"
            disabled
            style={{
              fontSize: '10px',
              padding: '5px 14px',
              color: 'var(--vrcd-purple)',
              borderColor: 'rgba(var(--vrcd-purple-raw),0.5)'
            }}
          >
            BREACHING...
          </button>
        ) : isWifiBook ? (
          <>
            <button
              className="breach-btn breach-btn-primary"
              onClick={onConnect}
              disabled={device.pingStatus === 'unreachable'}
              style={{ fontSize: '10px', padding: '5px 12px' }}
            >
              ▶ BREACH
            </button>
            <button
              className="breach-btn breach-btn-purple"
              onClick={onDeleteBookmark}
              style={{ fontSize: '10px', padding: '5px 12px' }}
            >
              ✗ PURGE
            </button>
          </>
        ) : isConnectable ? (
          <>
            <button
              className="breach-btn breach-btn-primary"
              onClick={onConnect}
              style={{ fontSize: '10px', padding: '5px 12px' }}
            >
              ▶ BREACH
            </button>
            {device.ipAddress && !isTcp && !isAlreadyBookmarked && (
              <button
                className="breach-btn"
                onClick={onBookmark}
                style={{
                  fontSize: '10px',
                  padding: '4px 10px',
                  borderColor: 'rgba(var(--vrcd-purple-raw),0.4)',
                  color: 'var(--vrcd-purple)'
                }}
              >
                ◈ SAVE TARGET
              </button>
            )}
            {isAlreadyBookmarked && (
              <span
                style={{
                  fontFamily: 'monospace',
                  fontSize: '9px',
                  color: 'rgba(var(--vrcd-purple-raw),0.5)',
                  letterSpacing: '0.1em'
                }}
              >
                SAVED
              </span>
            )}
          </>
        ) : isUnauth ? (
          <button
            className="breach-btn"
            onClick={async () => {
              try {
                await window.api.adb.runLocalAdbCommand('kill-server')
                await new Promise((r) => setTimeout(r, 1000))
                await window.api.adb.runLocalAdbCommand('start-server')
              } catch {
                /* ignore */
              }
            }}
            style={{
              fontSize: '10px',
              padding: '5px 12px',
              borderColor: 'rgba(255,170,0,0.5)',
              color: 'var(--sd-warning)'
            }}
          >
            ↻ RESET ADB
          </button>
        ) : isNoPerms ? (
          <button
            className="breach-btn"
            onClick={handleFixUsbAccess}
            disabled={usbFixing}
            style={{
              fontSize: '10px',
              padding: '5px 12px',
              borderColor: 'rgba(255,170,0,0.5)',
              color: 'var(--sd-warning)'
            }}
          >
            {usbFixing ? 'FIXING...' : '⚙ FIX USB ACCESS'}
          </button>
        ) : (
          <button className="breach-btn" disabled style={{ fontSize: '10px', padding: '5px 12px' }}>
            INACCESSIBLE
          </button>
        )}
      </div>
    </div>
  )
}

// ─── TCP Add Form ──────────────────────────────────────────────────────────────
const AddTargetForm: React.FC<{
  onAdd: (ip: string, port: number) => Promise<void>
  disabled: boolean
}> = ({ onAdd, disabled }) => {
  const [ip, setIp] = useState('')
  const [port, setPort] = useState('5555')
  const [loading, setLoading] = useState(false)
  const S = { fontFamily: 'var(--vrcd-font-mono)', fontSize: '11px' }

  const handleAdd = async (): Promise<void> => {
    if (!ip.trim()) return
    setLoading(true)
    try {
      await onAdd(ip.trim(), parseInt(port) || 5555)
    } finally {
      setLoading(false)
      setIp('')
    }
  }

  const isValidIp = /^[\d.]+$/.test(ip)
  const portColor = 'rgba(var(--vrcd-purple-raw),0.7)'

  return (
    <div
      style={{
        padding: '12px 0 16px',
        borderBottom: '1px solid rgba(var(--vrcd-neon-raw),0.1)',
        marginBottom: '12px'
      }}
    >
      <div
        style={{
          ...S,
          color: 'rgba(var(--vrcd-neon-raw),0.5)',
          letterSpacing: '0.12em',
          marginBottom: '8px',
          fontSize: '9px'
        }}
      >
        ◈ MANUAL TARGET ENTRY
      </div>
      <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
        <input
          className="breach-input"
          placeholder="TARGET IP (192.168.x.x)"
          value={ip}
          onChange={(e) => setIp(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          style={{
            flex: '1 1 160px',
            minWidth: '120px',
            padding: '7px 10px',
            borderRadius: '4px',
            outline: 'none',
            background: 'rgba(var(--vrcd-neon-raw),0.04)',
            border: `1px solid ${ip && isValidIp ? 'rgba(var(--vrcd-neon-raw),0.6)' : ip ? 'rgba(255,68,68,0.5)' : 'rgba(var(--vrcd-neon-raw),0.3)'}`,
            color:
              ip && isValidIp
                ? 'var(--vrcd-neon)'
                : ip
                  ? '#ff6666'
                  : 'rgba(var(--vrcd-neon-raw),0.6)',
            fontFamily: 'var(--vrcd-font-mono)',
            fontSize: '12px',
            letterSpacing: '0.05em',
            boxShadow: ip && isValidIp ? '0 0 6px rgba(var(--vrcd-neon-raw),0.1)' : 'none'
          }}
        />
        <input
          className="breach-input"
          placeholder="PORT"
          value={port}
          onChange={(e) => setPort(e.target.value)}
          style={{
            width: '72px',
            padding: '7px 10px',
            borderRadius: '4px',
            outline: 'none',
            background: 'rgba(var(--vrcd-purple-raw),0.03)',
            border: `1px solid rgba(var(--vrcd-purple-raw),0.35)`,
            color: portColor,
            fontFamily: 'var(--vrcd-font-mono)',
            fontSize: '12px',
            letterSpacing: '0.05em'
          }}
        />
        <button
          className="breach-btn"
          onClick={handleAdd}
          disabled={!ip.trim() || loading || disabled}
          style={{ padding: '7px 14px' }}
        >
          {loading ? 'ADDING...' : '◈ SAVE TARGET'}
        </button>
      </div>
    </div>
  )
}

// ─── Main DeviceList component ─────────────────────────────────────────────────
const DeviceList: React.FC<DeviceListProps> = ({ onSkip, onConnected }) => {
  const {
    devices,
    selectedDevice,
    isConnected,
    isLoading,
    error,
    connectToDevice,
    connectTcpDevice,
    disconnectTcpDevice,
    refreshDevices,
    disconnectDevice
  } = useAdb()

  const t = useLabels()
  const [connectingDeviceId, setConnectingDeviceId] = useState<string | null>(null)
  const [connectionErrorId, setConnectionErrorId] = useState<string | null>(null)
  const [shellDialogDeviceId, setShellDialogDeviceId] = useState<string | null>(null)

  const bookmarkedIps = React.useMemo(
    () =>
      devices
        .filter((d) => isWiFiBookmark(d) || hasBookmarkData(d))
        .map((d) =>
          isWiFiBookmark(d) ? d.ipAddress : hasBookmarkData(d) ? d.bookmarkData.ipAddress : null
        )
        .filter(Boolean) as string[],
    [devices]
  )

  const handleConnect = useCallback(
    async (serial: string): Promise<void> => {
      setConnectingDeviceId(serial)
      setConnectionErrorId(null)

      try {
        const success = await connectToDevice(serial)
        if (success) {
          setConnectionErrorId(null)
          onConnected?.()
        } else {
          setConnectionErrorId(serial)
        }
      } catch {
        setConnectionErrorId(serial)
      } finally {
        setConnectingDeviceId(null)
      }
    },
    [connectToDevice, onConnected]
  )

  const handleConnectBookmark = useCallback(
    async (device: ExtendedDeviceInfo): Promise<void> => {
      if (!hasBookmarkData(device)) return
      const { ipAddress, port, id } = device.bookmarkData
      setConnectingDeviceId(device.id)
      setConnectionErrorId(null)

      try {
        const success = await connectTcpDevice(ipAddress, port)
        if (success) {
          await window.api.wifiBookmarks.updateLastConnected(id)
          onConnected?.()
        } else {
          setConnectionErrorId(device.id)
        }
      } catch {
        setConnectionErrorId(device.id)
      } finally {
        setConnectingDeviceId(null)
      }
    },
    [connectTcpDevice, onConnected]
  )

  const handleAddTcp = useCallback(
    async (ip: string, port: number): Promise<void> => {
      await window.api.wifiBookmarks.add(`${ip}:${port}`, ip, port)
      refreshDevices()
    },
    [refreshDevices]
  )

  const handleBookmark = useCallback(
    async (device: ExtendedDeviceInfo): Promise<void> => {
      const ip = device.ipAddress
      if (!ip) return
      const name = device.friendlyModelName || device.model || device.id
      await window.api.wifiBookmarks.add(`${name} (${ip})`, ip, 5555)
      refreshDevices()
    },
    [refreshDevices]
  )

  const handleDeleteBookmark = useCallback(
    async (device: ExtendedDeviceInfo): Promise<void> => {
      if (!hasBookmarkData(device)) return
      await window.api.wifiBookmarks.remove(device.bookmarkData.id)
      refreshDevices()
    },
    [refreshDevices]
  )

  const handleDisconnect = useCallback(
    async (device: ExtendedDeviceInfo): Promise<void> => {
      const isTcp = device.id.includes(':')
      if (isTcp) {
        const [ip, portStr] = device.id.split(':')
        await disconnectTcpDevice(ip, parseInt(portStr) || 5555)
      } else {
        disconnectDevice()
      }
    },
    [disconnectDevice, disconnectTcpDevice]
  )

  // ── rendering helpers ──
  const S = { fontFamily: 'var(--vrcd-font-mono)' }

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100%',
        padding: '24px',
        background: 'var(--sd-surface)',
        backgroundImage:
          'linear-gradient(rgba(var(--vrcd-neon-raw),0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(var(--vrcd-neon-raw),0.025) 1px, transparent 1px)',
        backgroundSize: '40px 40px',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Main panel */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          width: '100%',
          maxWidth: '640px',
          background: 'var(--sd-surface)',
          border: '1px solid rgba(var(--vrcd-neon-raw),0.28)',
          borderRadius: '8px',
          backdropFilter: 'blur(6px)',
          boxShadow:
            '0 0 40px rgba(var(--vrcd-neon-raw),0.06), 0 0 80px rgba(var(--vrcd-purple-raw),0.04)',
          overflow: 'hidden'
        }}
      >
        {/* Header bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '12px 20px',
            borderBottom: '1px solid rgba(var(--vrcd-neon-raw),0.15)',
            background: 'rgba(var(--vrcd-neon-raw),0.03)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span
              style={{
                ...S,
                color: 'var(--vrcd-neon)',
                fontSize: '13px',
                letterSpacing: '0.16em',
                fontWeight: 'bold',
                textShadow: '0 0 10px rgba(var(--vrcd-neon-raw),0.6)'
              }}
            >
              {t('Appareils détectés', 'Connected devices')}
            </span>
            {isLoading && (
              <span
                style={{
                  ...S,
                  fontSize: '10px',
                  color: 'rgba(var(--vrcd-purple-raw),0.7)',
                  letterSpacing: '0.12em',
                  animation: 'cursorBlink 1s step-end infinite'
                }}
              >
                {t('Recherche…', 'Scanning…')}
              </span>
            )}
          </div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <button
              className="breach-btn"
              onClick={() => refreshDevices()}
              disabled={isLoading}
              style={{ fontSize: '10px', padding: '5px 12px' }}
            >
              {isLoading ? t('Recherche…', 'Scanning…') : t('Actualiser', 'Refresh')}
            </button>
            {onSkip && !isConnected && (
              <button
                className="breach-btn breach-btn-purple"
                onClick={onSkip}
                style={{ fontSize: '10px', padding: '5px 12px' }}
              >
                {t('Catalogue hors ligne', 'Offline catalog')}
              </button>
            )}
            {onSkip && isConnected && (
              <button
                className="breach-btn breach-btn-primary"
                onClick={onSkip}
                style={{ fontSize: '10px', padding: '5px 12px' }}
              >
                {t('Retour au catalogue', 'Return to catalog')}
              </button>
            )}
          </div>
        </div>

        <div style={{ padding: '16px 20px' }}>
          {/* Error banner */}
          {error && (
            <div
              style={{
                ...S,
                fontSize: '12px',
                color: '#ff4444',
                padding: '10px 14px',
                background: 'rgba(255,68,68,0.05)',
                border: '1px solid rgba(255,68,68,0.3)',
                borderRadius: '4px',
                marginBottom: '12px'
              }}
            >
              ✗ ERROR: {error}
            </div>
          )}

          {/* Add target form */}
          <AddTargetForm onAdd={handleAddTcp} disabled={isLoading} />

          {/* Device list area */}
          <div style={{ minHeight: '140px' }}>
            {!error && isLoading && devices.length === 0 && (
              <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                <div
                  style={{
                    ...S,
                    color: 'rgba(var(--vrcd-neon-raw),0.5)',
                    fontSize: '12px',
                    letterSpacing: '0.14em',
                    marginBottom: '8px'
                  }}
                >
                  SCANNING NETWORK...
                </div>
                <div
                  style={{
                    ...S,
                    color: 'rgba(var(--vrcd-neon-raw),0.25)',
                    fontSize: '10px',
                    letterSpacing: '0.1em'
                  }}
                >
                  NO TARGETS FOUND
                </div>
              </div>
            )}

            {!error && !isLoading && devices.length === 0 && (
              <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                <div
                  style={{
                    ...S,
                    color: 'rgba(var(--vrcd-neon-raw),0.35)',
                    fontSize: '13px',
                    letterSpacing: '0.1em',
                    marginBottom: '6px'
                  }}
                >
                  NO TARGETS DETECTED
                </div>
                <div
                  style={{
                    ...S,
                    color: 'rgba(var(--vrcd-neon-raw),0.2)',
                    fontSize: '11px',
                    lineHeight: 1.7
                  }}
                >
                  Connect device via USB or save a WiFi target above.
                  <br />
                  Ensure ADB debugging is enabled on the headset.
                </div>
              </div>
            )}

            {devices.map((device) => {
              const isCurrent = selectedDevice === device.id && isConnected
              const isConnecting = connectingDeviceId === device.id
              const hasError = connectionErrorId === device.id

              return (
                <TargetCard
                  key={device.id}
                  device={device}
                  isConnected={isCurrent}
                  isConnecting={isConnecting}
                  connectionError={hasError}
                  onConnect={() => {
                    if (hasBookmarkData(device)) {
                      handleConnectBookmark(device)
                    } else {
                      handleConnect(device.id)
                    }
                  }}
                  onDisconnect={() => handleDisconnect(device)}
                  onBookmark={() => handleBookmark(device)}
                  onDeleteBookmark={() => handleDeleteBookmark(device)}
                  onOpenShell={() => setShellDialogDeviceId(device.id)}
                  isAlreadyBookmarked={
                    !!device.ipAddress && bookmarkedIps.includes(device.ipAddress)
                  }
                />
              )
            })}
          </div>

          {/* Footer: connected status */}
          {isConnected && (
            <div
              style={{
                marginTop: '12px',
                paddingTop: '12px',
                borderTop: '1px solid rgba(var(--vrcd-neon-raw),0.1)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <span
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: 'var(--vrcd-neon)',
                  boxShadow: '0 0 8px rgba(var(--vrcd-neon-raw),0.8)',
                  display: 'inline-block',
                  flexShrink: 0
                }}
              />
              <span
                style={{
                  ...S,
                  fontSize: '11px',
                  color: 'rgba(var(--vrcd-neon-raw),0.7)',
                  letterSpacing: '0.08em'
                }}
              >
                {t('Casque connecté', 'Headset connected')}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* ADB Shell Dialog */}
      <Suspense fallback={null}>
        {shellDialogDeviceId && (
          <AdbShellDialog
            deviceId={shellDialogDeviceId}
            isOpen
            onDismiss={() => setShellDialogDeviceId(null)}
          />
        )}
      </Suspense>
    </div>
  )
}

export default DeviceList
