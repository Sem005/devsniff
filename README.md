# DevSniff

DevSniff est un projet de capture et d'exploration d'appels API pour developpeurs front-end et fullstack.

Le repo contient deux surfaces complementaires :

- un starter Next.js pour prototyper rapidement l'interface, les textes et les generateurs
- une extension Chrome DevTools MV3 pour brancher la vraie capture reseau

## Ce que le projet couvre deja

- liste de requetes avec recherche et filtre par methode
- vue detail `headers / payload / response`
- generation de snippets `fetch`, `axios` et `typescript`
- nettoyage intelligent des headers inutiles
- persistance de session cote extension avec `chrome.storage.session`
- interface bilingue FR / EN dans l'app React
- logique partagee entre le starter web et l'extension via `extension/shared/*`

## Demarrage rapide

Installer les dependances puis lancer l'app :

```bash
npm install
npm run dev
```

Puis ouvrir [http://localhost:3000](http://localhost:3000).

## Scripts utiles

```bash
npm run dev
npm run lint
npm run test
npm run package:extension
npm run build
npx tsc --noEmit
```

## Structure du projet

```txt
app/
  layout.tsx
  page.tsx
extension/
  manifest.json
  background.mjs
  devtools.mjs
  panel.html
  panel.mjs
  shared/
src/
  components/
  i18n/
  panel/
    components/
    devsniff-starter.tsx
    types.ts
  shared/
    mocks/
    runtime/
    types/
  generators/
  utils/
```

## Starter Next.js

Le starter dans `app/` et `src/` sert a travailler vite sur le produit sans dependre immediatement des APIs Chrome.

Il fournit deja :

- une UI de panneau proche du rendu final
- des captures mockees dans `src/shared/mocks/captured-requests.ts`
- des composants de panneau reutilisables dans `src/panel/components/`
- une couche i18n React dans `src/i18n/`
- des wrappers types vers le runtime partage

Fichiers utiles a modifier en premier :

- `src/panel/devsniff-starter.tsx`
- `src/panel/components/*`
- `src/i18n/resources.ts`
- `src/shared/mocks/captured-requests.ts`
- `src/utils/devsniff.ts`
- `src/generators/*`

## Extension Chrome

Le dossier `extension/` contient le scaffold MV3 du vrai panneau DevTools.

Fonctionnalites deja branchees :

- creation du panneau `DevSniff` dans les DevTools
- capture via `chrome.devtools.network.onRequestFinished`
- bridge `devtools -> background -> panel`
- persistance de session par onglet
- filtres, details, generation de code et copie presse-papiers
- textes localises dans le panneau de l'extension
- packaging de l'extension via `npm run package:extension`

Pour tester dans Chrome :

1. ouvrir `chrome://extensions`
2. activer `Developer mode`
3. cliquer sur `Load unpacked`
4. selectionner le dossier `extension/`
5. ouvrir une page web puis les DevTools
6. ouvrir l'onglet `DevSniff`

Voir aussi `extension/README.md`.
Pour la validation manuelle avant release, voir `extension/QA-CHECKLIST.md`.

## Architecture partagee

La source de verite metier vit dans `extension/shared/*`.

On y trouve notamment :

- le nettoyage et le filtrage des requetes
- la normalisation des donnees capturees
- la generation des snippets
- les utilitaires de copie

Le starter React consomme cette logique via des wrappers dans `src/shared/runtime/*`.

## Etat actuel

Le repo est aujourd'hui organise pour travailler en parallele sur :

- l'experience produit et les textes dans l'app Next
- la capture reelle et l'integration Chrome dans l'extension

Le starter web reste volontairement utile meme si l'extension existe deja, parce qu'il permet de faire evoluer rapidement l'UX, le copywriting et les generateurs avant les contraintes du navigateur.
