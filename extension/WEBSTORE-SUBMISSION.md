# DevSniff Chrome Web Store Submission Pack

Ce document regroupe les informations a copier dans le Chrome Developer Dashboard pour publier `DevSniff`.

## 1. Package a uploader

- fichier : `dist/devsniff-extension.zip`
- generation :

```powershell
npm run test
npm run lint
npm run package:extension
```

## 2. Single purpose

`DevSniff helps developers inspect API calls from Chrome DevTools and convert them into reusable Fetch, Axios, and TypeScript snippets.`

## 3. Store listing

### Name

`DevSniff`

### Summary

`Capture API calls in DevTools and turn them into clean Fetch, Axios, and TypeScript snippets.`

### Description

`DevSniff is a Chrome DevTools extension built for developers who need to inspect real API traffic and reuse it quickly in their projects. The extension adds a dedicated DevTools panel where captured network requests can be filtered, inspected, and converted into clean code snippets.

Inside the panel, developers can review request headers, payloads, response bodies, and HTTP status codes. DevSniff also generates ready-to-use Fetch and Axios examples, plus TypeScript interfaces inferred from JSON responses. Browser-generated noise headers are removed from generated code to keep snippets focused and reusable.

DevSniff stores session data locally in the current browser session only. It does not send captured traffic to a remote server.`

### Category suggestion

`Developer Tools`

### Language

- anglais comme langue principale
- ajouter une localisation francaise dans le dashboard si tu veux une fiche FR

## 4. Privacy tab

### Single purpose description

`Capture API requests from the currently inspected page in Chrome DevTools and convert them into reusable code snippets for development workflows.`

### Permission justifications

- `storage`
  `Used to keep the captured request session available while the DevTools workflow is active in the browser session.`

## 5. User data / privacy declarations

Declaration recommandee d'apres le code actuel du repo :

- l'extension traite les requetes reseau de la page actuellement inspectee dans DevTools
- les donnees capturees restent locales au navigateur
- aucune transmission a un serveur distant n'est implemente dans l'extension
- aucune vente de donnees utilisateur
- aucun transfert a des tiers a des fins autres que le fonctionnement local de l'extension
- retention limitee a la session navigateur via `chrome.storage.session`

Important :
- selon les pages inspectees, les requetes peuvent contenir des tokens, payloads ou donnees sensibles
- la fiche privacy du dashboard doit decrire ce comportement avec precision
- si tu ajoutes plus tard de la synchro cloud, du telemetry, ou un backend, il faudra mettre a jour cette section avant publication

## 6. Test instructions for reviewers

Use the following scenario:

1. Open any website.
2. Open Chrome DevTools.
3. Open the `DevSniff` tab in DevTools.
4. Generate network traffic on the page.
5. Select a request in the DevSniff panel.
6. Verify headers, payload, response, and generated `fetch`, `axios`, and `typescript` snippets.

Quick reproducible test:

1. Open `https://jsonplaceholder.typicode.com/`
2. Open DevTools
3. Run in the page console:

```js
fetch("https://jsonplaceholder.typicode.com/posts/1").then((response) =>
  response.json(),
);
```

Expected result:

- the request appears in the DevSniff panel
- the request details are visible
- the generated code tabs can be copied

## 7. Assets to prepare manually

Le repo est pret pour le zip, mais il te manque encore les assets de store listing a fournir dans le dashboard :

- au moins 1 screenshot `1280x800` ou `640x400`
- idealement 3 a 5 screenshots
- petite image promotionnelle si tu veux une meilleure fiche store

References officielles :

- images store listing : `https://developer.chrome.com/webstore/images?csw=1`
- preparation de l'extension : `https://developer.chrome.com/docs/webstore/prepare/`
- publication : `https://developer.chrome.com/docs/webstore/publish`

## 8. Final checklist before submit

- `manifest.json` valide
- version correcte
- zip regenére
- screenshots prets
- privacy fields completes
- test instructions ajoutees
- verification manuelle terminee via `extension/QA-CHECKLIST.md`
