import { useEffect, useRef, useState } from 'react'
import {
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogBody,
  DialogContent,
  DialogSurface,
  DialogTitle,
  DialogTrigger
} from '@fluentui/react-components'
import { useGames } from '../hooks/useGames'
import { useAdb } from '../hooks/useAdb'
import { useUpload } from '../hooks/useUpload'
import { useLabels } from '../design/theme'

export default function UploadGamesDialog(): React.JSX.Element {
  const { uploadCandidates, uploadCandidatesVersion, addGameToBlacklist } = useGames()
  const { selectedDevice } = useAdb()
  const { addToQueue } = useUpload()
  const t = useLabels()
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [modified, setModified] = useState<Set<string>>(new Set())
  const [completed, setCompleted] = useState<Set<string>>(new Set())
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState<{ queued: number; excluded: number; failed: number }>()
  const submitting = useRef(false)
  const lastShownVersion = useRef(0)

  useEffect(() => {
    if (
      submitting.current ||
      !uploadCandidates.length ||
      uploadCandidatesVersion <= lastShownVersion.current
    )
      return
    lastShownVersion.current = uploadCandidatesVersion
    setSelected(new Set())
    setModified(new Set())
    setCompleted(new Set())
    setFeedback(undefined)
    setOpen(true)
  }, [uploadCandidates, uploadCandidatesVersion, busy])

  const candidates = uploadCandidates.filter((item) => !completed.has(item.packageName))
  const selectedCount = candidates.filter((item) => selected.has(item.packageName)).length

  function toggle(current: Set<string>, name: string, checked: boolean): Set<string> {
    const next = new Set(current)
    if (checked) next.add(name)
    else next.delete(name)
    return next
  }

  async function apply(action: 'upload' | 'exclude' | 'both'): Promise<void> {
    const device = selectedDevice
    if (submitting.current || !selectedCount || (action !== 'exclude' && !device)) return
    submitting.current = true
    setBusy(true)
    setFeedback(undefined)
    const result = { queued: 0, excluded: 0, failed: 0 }
    const done = new Set<string>()
    try {
      for (const item of candidates) {
        const checked = selected.has(item.packageName)
        try {
          if ((action === 'exclude' && checked) || (action === 'both' && !checked)) {
            await addGameToBlacklist(item.packageName, item.versionCode)
            result.excluded++
          } else if (checked && device) {
            const name = modified.has(item.packageName) ? `${item.gameName}_CRACKED` : item.gameName
            if (!(await addToQueue(item.packageName, name, item.versionCode, device))) {
              result.failed++
              continue
            }
            result.queued++
          } else continue
          done.add(item.packageName)
        } catch {
          result.failed++
        }
      }
      setCompleted((previous) => new Set([...previous, ...done]))
      setFeedback(result)
    } finally {
      submitting.current = false
      setBusy(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(_, event) => {
        if (!submitting.current) setOpen(event.open)
      }}
    >
      <DialogSurface className="sd-upload-dialog" mountNode={document.getElementById('portal')}>
        <DialogBody>
          <DialogTitle>{t('Téléverser des jeux', 'Upload games')}</DialogTitle>
          <DialogContent className="sd-upload-content">
            <p>
              {t(
                'Choisissez les jeux du casque à ajouter à la file de téléversement.',
                'Choose which games from the headset to add to the upload queue.'
              )}
            </p>
            {candidates.length > 0 && (
              <>
                <Checkbox
                  label={t('Sélectionner tous les jeux affichés', 'Select all listed games')}
                  checked={
                    selectedCount === candidates.length || (selectedCount > 0 ? 'mixed' : false)
                  }
                  disabled={busy}
                  onChange={(_, data) =>
                    setSelected(
                      new Set(
                        data.checked === true ? candidates.map((item) => item.packageName) : []
                      )
                    )
                  }
                />
                <ul className="sd-upload-list">
                  {candidates.map((item) => (
                    <li key={item.packageName}>
                      <Checkbox
                        label={item.gameName}
                        checked={selected.has(item.packageName)}
                        disabled={busy}
                        onChange={(_, data) =>
                          setSelected((current) =>
                            toggle(current, item.packageName, data.checked === true)
                          )
                        }
                      />
                      <p className="sd-upload-meta">
                        <span>{item.packageName}</span>
                        <span>
                          {t('Version', 'Version')} {item.versionCode} ·{' '}
                          {item.reason === 'missing'
                            ? t('Absent du catalogue', 'Missing from catalog')
                            : t(
                                `Version catalogue : ${item.storeVersion}`,
                                `Catalog version: ${item.storeVersion}`
                              )}
                        </span>
                      </p>
                      <Checkbox
                        label={t('Version modifiée', 'Modified build')}
                        aria-label={t(
                          `Version modifiée : ${item.gameName}`,
                          `Modified build: ${item.gameName}`
                        )}
                        disabled={busy}
                        checked={modified.has(item.packageName)}
                        onChange={(_, data) =>
                          setModified((current) =>
                            toggle(current, item.packageName, data.checked === true)
                          )
                        }
                      />
                    </li>
                  ))}
                </ul>
              </>
            )}
            {!selectedDevice && candidates.length > 0 && (
              <p role="status">
                {t(
                  'Connectez le casque pour téléverser les jeux.',
                  'Connect the headset to upload games.'
                )}
              </p>
            )}
            {busy && (
              <p role="status">{t('Traitement de la sélection…', 'Processing selection…')}</p>
            )}
            {feedback && (
              <p
                role={feedback.failed ? 'alert' : 'status'}
                className={feedback.failed ? 'sd-upload-error' : undefined}
              >
                {t(
                  `Ajouts à la file : ${feedback.queued} · Exclusions : ${feedback.excluded} · Échecs : ${feedback.failed}`,
                  `Queued: ${feedback.queued} · Excluded: ${feedback.excluded} · Failed: ${feedback.failed}`
                )}
                {feedback.failed > 0 &&
                  t(
                    ' Vous pouvez réessayer les éléments restants.',
                    ' You can retry the remaining items.'
                  )}
              </p>
            )}
          </DialogContent>
          <DialogActions className="sd-upload-actions">
            <DialogTrigger disableButtonEnhancement>
              <Button disabled={busy}>{t('Fermer', 'Close')}</Button>
            </DialogTrigger>
            {candidates.length > 0 && (
              <>
                <Button
                  disabled={busy}
                  onClick={() =>
                    setSelected(
                      new Set(
                        candidates
                          .filter((item) => !selected.has(item.packageName))
                          .map((item) => item.packageName)
                      )
                    )
                  }
                >
                  {t('Inverser la sélection', 'Invert selection')}
                </Button>
                <Button disabled={!selectedCount || busy} onClick={() => void apply('exclude')}>
                  {t('Exclure la sélection', 'Exclude selected')}
                </Button>
                <Button
                  disabled={
                    !selectedDevice || !selectedCount || selectedCount === candidates.length || busy
                  }
                  onClick={() => void apply('both')}
                >
                  {t(
                    'Téléverser la sélection et exclure le reste',
                    'Upload selected and exclude the rest'
                  )}
                </Button>
                <Button
                  appearance="primary"
                  disabled={!selectedDevice || !selectedCount || busy}
                  onClick={() => void apply('upload')}
                >
                  {t(`Ajouter à la file (${selectedCount})`, `Add to queue (${selectedCount})`)}
                </Button>
              </>
            )}
          </DialogActions>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  )
}
