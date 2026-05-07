# DevSniff QA Checklist

Cette checklist sert a valider manuellement l'extension Chrome avant une demo ou une release.

## 1. Verification de base

- l'extension se charge sans erreur dans `chrome://extensions`
- l'onglet `DevSniff` apparait dans les DevTools
- aucune erreur bloquante n'apparait dans la page d'extensions ou dans la console du panneau

## 2. Capture reseau

- ouvrir une page qui genere de vraies requetes API
- verifier que les requetes remontent bien dans DevSniff
- verifier que les assets statiques n'encombrent pas la vue quand le filtrage API est actif
- verifier qu'une requete `GET` et une requete `POST` apparaissent bien

## 3. Liste et filtres

- la recherche par URL filtre correctement la liste
- le filtre par methode affiche uniquement la methode selectionnee
- le bouton `Clear` vide la session courante
- apres `Restore` dans le starter web, la session mockee revient correctement

## 4. Vue detail

- la selection d'une requete met a jour les details
- l'onglet `headers` affiche les headers de requete et de reponse
- les headers sensibles sont masques dans l'affichage
- l'onglet `payload` gere JSON, texte et contenu vide
- l'onglet `response` gere JSON, texte et contenu vide

## 5. Generation de code

- `fetch` genere un snippet valide
- `axios` genere un snippet valide
- `typescript` genere des types quand la reponse est JSON
- les headers inutiles du navigateur ne sont pas conserves dans le snippet
- les requetes `application/x-www-form-urlencoded` sont generees proprement

## 6. Copie presse-papiers

- le bouton de copie est actif uniquement quand une requete est selectionnee
- l'etat du bouton passe par `copying`, `copied` puis revient a l'etat initial
- le contenu colle dans un editeur correspond bien a l'onglet actif

## 7. Persistance de session

- fermer puis rouvrir le panneau sans recharger la page conserve la session attendue
- la session est vide apres la deconnexion du port DevTools si le flux le demande
- la session par onglet reste isolee entre deux pages testees

## 8. Localisation

- la version FR affiche des textes coherents dans le starter web
- la version EN affiche des textes coherents dans le starter web
- le panneau d'extension suit bien la langue detectee
- aucun texte visible important ne reste en dur dans une mauvaise langue

## 9. Packaging

- `npm run test` passe
- `npm run lint` passe
- `npm run package:extension` produit bien `dist/extension-unpacked` et `dist/devsniff-extension.zip`
- le zip contient bien le manifest, les icones, le panel et le worker

## 10. Validation finale

- tester au moins un endpoint JSON reussi
- tester au moins un endpoint en erreur
- tester au moins une reponse texte ou vide
- verifier une derniere fois la documentation `README.md` et `extension/README.md`
