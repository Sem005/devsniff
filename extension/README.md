# DevSniff Chrome Extension

Ce dossier contient le scaffold Chrome DevTools MV3 de DevSniff.

L'objectif est de brancher la vraie capture reseau dans Chrome tout en reutilisant la logique partagee du projet.

## Ce que l'extension fait deja

- cree un onglet `DevSniff` dans les DevTools
- ecoute les requetes via `chrome.devtools.network.onRequestFinished`
- transmet les captures par le bridge `devtools -> background -> panel`
- conserve la session par onglet avec `chrome.storage.session`
- affiche la liste des requetes, les details et le code genere
- gere la copie presse-papiers avec feedback d'etat
- localise le panneau en fonction de la langue detectee
- dispose d'un packaging final simple pour produire une archive de livraison

## Charger l'extension dans Chrome

1. Ouvrir `chrome://extensions`
2. Activer `Developer mode`
3. Cliquer sur `Load unpacked`
4. Selectionner le dossier `extension/`
5. Cliquer sur l'icone `DevSniff` si besoin : elle affiche une aide rapide
6. Ouvrir une page web
7. Ouvrir les DevTools
8. Ouvrir l'onglet `DevSniff`

Important : le vrai produit n'apparait pas comme une popup classique. `DevSniff` est une extension `DevTools`, donc son interface principale vit dans les DevTools de Chrome.

## Test rapide

Pour generer une requete visible tout de suite :

1. ouvrir `https://jsonplaceholder.typicode.com/`
2. ouvrir les DevTools
3. lancer dans la console :

```js
fetch("https://jsonplaceholder.typicode.com/posts/1").then((response) =>
  response.json(),
);
```

La requete doit apparaitre dans `DevSniff` avec :

- la methode
- l'URL
- le statut
- les headers
- la reponse
- les snippets `fetch`, `axios` et `typescript`

## QA manuelle

Une checklist de validation complete est disponible dans `extension/QA-CHECKLIST.md`.

## Publication Chrome Web Store

Un pack de soumission est pret dans :

- `extension/WEBSTORE-SUBMISSION.md`
- `extension/PRIVACY-POLICY.md`

La commande de packaging reste :

```bash
npm run package:extension
```

Le zip a uploader dans le Chrome Developer Dashboard est :

- `dist/devsniff-extension.zip`

Les commandes les plus utiles avant une livraison sont :

```bash
npm run test
npm run lint
npm run package:extension
```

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
  icons/
  shared/
    clipboard-utils.mjs
    codegen.mjs
    panel-i18n.mjs
    request-utils.mjs
```

## Role des fichiers

- `manifest.json`
  definition MV3 de l'extension, permissions, icones et page DevTools
- `devtools.mjs`
  point d'entree DevTools, creation du panneau et capture reseau
- `background.mjs`
  worker central pour la session, les ports et la persistance
- `panel.html`
  squelette HTML du panneau
- `panel.mjs`
  rendu du panneau, filtres, details, copie et snippets
- `shared/request-utils.mjs`
  normalisation, filtrage, nettoyage et helpers d'affichage
- `shared/codegen.mjs`
  generation `fetch`, `axios`, `typescript`
- `shared/clipboard-utils.mjs`
  copie presse-papiers et messages de feedback
- `shared/panel-i18n.mjs`
  textes localises du panneau d'extension

## Architecture

La logique metier partagee vit dans `extension/shared/*`.

Le starter React dans le reste du repo consomme cette meme logique via des wrappers types dans `src/shared/runtime/*`. Cela permet de garder :

- les memes regles de filtrage
- les memes generateurs
- les memes comportements de copie
- des surfaces web et extension coherentes

## Limites actuelles

- pas de persistance longue duree au-dela de la session navigateur
- pas d'export HAR
- pas encore de selecteur de langue manuel dans le panneau
- packaging encore simple, sans pipeline CI/CD dedie

## A faire ensuite

Les prochaines evolutions naturelles sont :

- enrichir la capture reseau et les heuristiques de filtrage
- brancher une persistance plus longue si besoin produit
- ajouter plus de formats d'export ou d'actions rapides
- harmoniser encore davantage le starter web et le panneau Chrome
