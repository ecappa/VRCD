import { useState } from 'react'
import { useLabels } from './theme'
import { notify } from './notify'

export default function Gallery(): React.JSX.Element {
  const t = useLabels()
  const [selected, setSelected] = useState(false)

  return (
    <section className="sd-settings-group">
      <h2>{t('États des contrôles', 'Control states')}</h2>
      <div className="sd-actions">
        <button type="button" aria-pressed={selected} onClick={() => setSelected(!selected)}>
          {t('Sélectionner', 'Select')}
        </button>
        <button type="button" disabled>
          {t('Indisponible', 'Unavailable')}
        </button>
        <button type="button" onClick={() => notify(t('Modification enregistrée', 'Change saved'))}>
          {t('Afficher une notification', 'Show notification')}
        </button>
        <button
          type="button"
          onClick={() =>
            notify(t('Le catalogue est indisponible', 'The catalog is unavailable'), true)
          }
        >
          {t('Afficher une erreur', 'Show error')}
        </button>
      </div>
      <div className="sd-skeleton" aria-hidden />
      <p>{t('Aucun résultat', 'No results')}</p>
    </section>
  )
}
