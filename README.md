# DevSniff Starter

Starter Next.js pour maquetter et coder DevSniff avant de brancher les APIs Chrome DevTools.

Le projet fournit deja:

- une UI de panneau reseau inspiree des DevTools
- des captures mockees de requetes API
- un filtrage recherche + methode
- un detail headers / payload / response
- des generateurs `fetch`, `axios` et `typescript`
- un nettoyage de headers "bruiteux"

## Getting Started

Lancer le serveur de dev:

```bash
npm run dev
```

Puis ouvrir [http://localhost:3000](http://localhost:3000).

## Structure

```txt
app/
  layout.tsx
  page.tsx
src/
  panel/
    devsniff-starter.tsx
  shared/
    mocks/
    types/
  generators/
    fetch.ts
    axios.ts
    typescript.ts
  utils/
    devsniff.ts
```

## Fichiers a modifier en premier

- `src/shared/mocks/captured-requests.ts`
  pour enrichir les cas de donnees de demo
- `src/generators/*`
  pour ajuster le code produit par format
- `src/panel/devsniff-starter.tsx`
  pour brancher la vraie source de donnees ou faire evoluer l'UX
- `src/utils/devsniff.ts`
  pour affiner les regles de filtrage et de nettoyage de headers
- `extension/shared/*`
  source de verite commune pour l'extension Chrome et le starter Next

## Etape suivante conseillee

Remplacer `mockCapturedRequests` par un adaptateur de capture reel issu de l'extension Chrome:

1. creer une couche `src/adapters/devtools`
2. mapper les objets Chrome vers `CapturedRequest`
3. injecter cette source dans le panneau
4. garder les generateurs inchanges

## Verification

```bash
npm run lint
npm run build
```

Le starter reste volontairement mock-driven pour accelerer le design produit avant l'integration MV3.

## Extension Chrome

Un scaffold Chrome DevTools MV3 autonome est maintenant disponible dans `extension/`.

- page DevTools
- panneau `DevSniff`
- bridge de capture via background worker
- session par onglet persistée dans `chrome.storage.session`
- UI de filtre, details et generation de code
- copier presse-papiers avec feedback fin
- noyau runtime mutualise dans `extension/shared/*`

Voir [extension/README.md](d:/code/dev/devsniff/extension/README.md) pour le chargement en mode unpacked.
