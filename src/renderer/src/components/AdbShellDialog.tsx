import { useEffect, useRef, useState } from 'react'
import {
  Button,
  Dialog,
  DialogActions,
  DialogBody,
  DialogContent,
  DialogSurface,
  DialogTitle
} from '@fluentui/react-components'
import { useLabels } from '../design/theme'
import AdbShortcuts from './AdbShortcuts'

interface Entry {
  command: string
  output: string
  failed: boolean
}

interface AdbShellDialogProps {
  deviceId: string
  isOpen: boolean
  onDismiss: () => void
}

export function AdbShellDialog({
  deviceId,
  isOpen,
  onDismiss
}: AdbShellDialogProps): React.JSX.Element {
  const [command, setCommand] = useState('')
  const [entries, setEntries] = useState<Entry[]>([])
  const [running, setRunning] = useState(false)
  const historyIndex = useRef(-1)
  const input = useRef<HTMLInputElement>(null)
  const results = useRef<HTMLDivElement>(null)
  const t = useLabels()

  useEffect(() => {
    if (results.current) results.current.scrollTop = results.current.scrollHeight
  }, [entries])

  async function run(value: string): Promise<void> {
    const next = value.trim()
    if (!next || running) return
    setRunning(true)
    setCommand('')
    historyIndex.current = -1

    try {
      const output = /^adb(\s|$)/i.test(next)
        ? await window.api.adb.runLocalAdbCommand(next.replace(/^adb\s*/i, ''))
        : await window.api.adb.runShellCommand(deviceId, next)
      setEntries((current) => [
        ...current,
        {
          command: next,
          output: output || t('Aucune sortie', 'No output'),
          failed: false
        }
      ])
    } catch (error) {
      setEntries((current) => [
        ...current,
        {
          command: next,
          output: error instanceof Error ? error.message : String(error),
          failed: true
        }
      ])
    } finally {
      setRunning(false)
      requestAnimationFrame(() => input.current?.focus())
    }
  }

  function recall(event: React.KeyboardEvent<HTMLInputElement>): void {
    if ((event.key !== 'ArrowUp' && event.key !== 'ArrowDown') || entries.length === 0) return
    event.preventDefault()
    const delta = event.key === 'ArrowUp' ? 1 : -1
    historyIndex.current = Math.max(-1, Math.min(entries.length - 1, historyIndex.current + delta))
    setCommand(entries.at(-1 - historyIndex.current)?.command ?? '')
    if (historyIndex.current === -1) setCommand('')
  }

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(_, event) => {
        if (!event.open) onDismiss()
      }}
    >
      <DialogSurface className="sd-console">
        <DialogBody>
          <DialogTitle>{t('Console ADB', 'ADB console')}</DialogTitle>
          <DialogContent>
            <p className="sd-console-device">{deviceId}</p>
            <AdbShortcuts
              disabled={running}
              onRun={(value) => {
                void run(value)
              }}
            />
            <div ref={results} className="sd-console-results" role="log">
              {entries.length === 0 && (
                <p>
                  {t(
                    'Les résultats des commandes apparaissent ici.',
                    'Command output appears here.'
                  )}
                </p>
              )}
              {entries.map((entry, index) => (
                <section key={index}>
                  <strong>{entry.command}</strong>
                  <pre data-failed={entry.failed}>{entry.output}</pre>
                </section>
              ))}
            </div>
            <form
              className="sd-console-input"
              onSubmit={(event) => {
                event.preventDefault()
                void run(command)
              }}
            >
              <input
                ref={input}
                value={command}
                onChange={(event) => setCommand(event.target.value)}
                onKeyDown={recall}
                aria-label={t('Commande ADB', 'ADB command')}
                autoComplete="off"
                spellCheck={false}
              />
              <Button type="submit" appearance="primary" disabled={running || !command.trim()}>
                {t('Exécuter', 'Run')}
              </Button>
            </form>
          </DialogContent>
          <DialogActions>
            <Button
              onClick={() => {
                setEntries([])
                historyIndex.current = -1
              }}
            >
              {t('Effacer', 'Clear')}
            </Button>
            <Button onClick={onDismiss}>{t('Fermer', 'Close')}</Button>
          </DialogActions>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  )
}
