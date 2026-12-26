import { setAppearance, useAppearance, useLabels, type Appearance } from './theme'

export default function AppearancePanel(): React.JSX.Element {
  const appearance = useAppearance()
  const t = useLabels()

  return (
    <section className="sd-settings-group" aria-labelledby="appearance-heading">
      <h2 id="appearance-heading">{t('Apparence', 'Appearance')}</h2>
      <div className="sd-settings-fields">
        <label>
          {t('Thème', 'Theme')}
          <select
            value={appearance.mode}
            onChange={(event) => setAppearance({ mode: event.target.value as Appearance['mode'] })}
          >
            <option value="system">{t('Système', 'System')}</option>
            <option value="light">{t('Clair', 'Light')}</option>
            <option value="dark">{t('Sombre', 'Dark')}</option>
          </select>
        </label>
        <label>
          {t('Couleur d’accent', 'Accent color')}
          <input
            type="color"
            value={appearance.accent}
            onChange={(event) => setAppearance({ accent: event.target.value })}
          />
        </label>
        <label>
          {t('Densité', 'Density')}
          <select
            value={appearance.density}
            onChange={(event) =>
              setAppearance({ density: event.target.value as Appearance['density'] })
            }
          >
            <option value="comfortable">{t('Confortable', 'Comfortable')}</option>
            <option value="compact">{t('Compacte', 'Compact')}</option>
          </select>
        </label>
        <label>
          {t('Langue', 'Language')}
          <select
            value={appearance.language}
            onChange={(event) =>
              setAppearance({ language: event.target.value as Appearance['language'] })
            }
          >
            <option value="fr">Français</option>
            <option value="en">English</option>
          </select>
        </label>
        <label>
          {t('Rayon', 'Radius')} · {appearance.radius} px
          <input
            type="range"
            min="0"
            max="24"
            value={appearance.radius}
            onChange={(event) => setAppearance({ radius: event.target.valueAsNumber })}
          />
        </label>
        <label>
          {t('Taille du texte', 'Text size')} · {appearance.scale} %
          <input
            type="range"
            min="90"
            max="150"
            step="5"
            value={appearance.scale}
            onChange={(event) => setAppearance({ scale: event.target.valueAsNumber })}
          />
        </label>
        <label>
          {t('Mouvement', 'Motion')}
          <select
            value={appearance.motion}
            onChange={(event) =>
              setAppearance({ motion: event.target.value as Appearance['motion'] })
            }
          >
            <option value="reduced">{t('Réduit', 'Reduced')}</option>
            <option value="standard">{t('Standard', 'Standard')}</option>
            <option value="rich">{t('Complet', 'Full')}</option>
          </select>
        </label>
        <label>
          {t('Opacité des superpositions', 'Overlay opacity')} · {appearance.transparency} %
          <input
            type="range"
            min="0"
            max="70"
            step="5"
            value={appearance.transparency}
            onChange={(event) => setAppearance({ transparency: event.target.valueAsNumber })}
          />
        </label>
      </div>
    </section>
  )
}
