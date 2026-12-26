# Système visuel SideDeck

Les couleurs sémantiques, espacements, rayons et durées du shell sont dans [tokens.css](../src/renderer/src/design/tokens.css). [theme.ts](../src/renderer/src/design/theme.ts) charge des préférences bornées et les applique au document. La clé locale est `sidedeck:appearance:v1`. Choisir le thème, l’accent, la densité, le rayon, l’échelle, l’opacité et le mouvement dans Réglages → Apparence. La langue du shell et des principaux contrôles passe par le même panneau.

L’état d’un contrôle se distingue par le texte, le focus et le fond de sélection. Le réglage Réduit et la préférence système neutralisent les transitions du shell. Le catalogue, l’inspecteur et les panneaux secondaires partagent la palette sémantique. Certains composants hérités utilisent encore des styles intégrés et des alias de compatibilité.

La galerie s’affiche dans Réglages avec le paramètre `?gallery`. Elle montre les contrôles actifs et désactivés, la sélection, une liste vide, le chargement et les notifications.
