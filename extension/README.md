# DevSniff Chrome Extension Scaffold

Cette extension MV3 est autonome et peut etre chargee telle quelle dans Chrome pour commencer a coder le vrai panneau DevTools.

## Charger l'extension

1. Ouvrir `chrome://extensions`
2. Activer `Developer mode`
3. Cliquer sur `Load unpacked`
4. Selectionner le dossier `extension/`
5. Ouvrir n'importe quelle page puis les DevTools
6. Ouvrir l'onglet `DevSniff`

## Structure

```txt
extension/
  manifest.json
  background.mjs
  devtools.html
  devtools.mjs
  panel.html
  panel.css
  panel.mjs
  shared/
    clipboard-utils.mjs
    request-utils.mjs
    codegen.mjs
```

## Ce qui est deja branche

- creation du panneau DevTools
- capture des requetes via `chrome.devtools.network.onRequestFinished`
- pont devtools -> background -> panel
- stockage de session par onglet inspecte avec persistance dans `chrome.storage.session`
- recherche, filtre methode, toggle `API only`
- vue details `headers / payload / response`
- generation `fetch`, `axios`, `typescript`
- copier presse-papiers avec etats `copying / copied / error`
- logique partagee avec le starter Next via `extension/shared/*`

## Limites volontaires du scaffold

- pas encore de persistance longue duree
- pas encore d'export HAR

Le starter Next dans `app/` reste utile pour le design rapide, mais `extension/` est maintenant le vrai squelette d'integration Chrome.
