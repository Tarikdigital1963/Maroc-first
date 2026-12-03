# Assistant vocal Maroc First — intégration sécurisée

## État
Le module `assistant-vocal.js` est isolé dans la branche `feature/assistant-vocal-isole`.
Aucun fichier de la branche principale `main` n'a été modifié. Le site public n'est donc pas affecté.

## Fonctions de la première version
- Bouton flottant ouvrant une boîte de dialogue vocale.
- Saisie clavier en complément du microphone.
- Reconnaissance vocale du navigateur quand elle est prise en charge.
- Lecture audio des réponses par la synthèse vocale du navigateur.
- Interface en français, arabe et anglais.
- Réponses prédéfinies sur les rubriques et la présentation du journal.
- Aucun enregistrement audio et aucun appel à une API payante.

## Limites
Cette version est un prototype gratuit à réponses guidées, pas un agent IA capable de répondre à toute question. La reconnaissance vocale dépend du navigateur et de ses langues prises en charge. Certains navigateurs peuvent traiter la reconnaissance vocale via leurs propres services.

## Intégration ultérieure
Après validation, une seule balise de script pourra être ajoutée dans `index.html`, juste avant `</body>` :

```html
<script src="assistant-vocal.js" defer></script>
```

Pour annuler l'intégration, il suffira de retirer cette balise. Le module ne remplace ni ne modifie les rubriques, les commentaires, les menus, les flux, les statistiques ou les autres scripts du site.

## Retour arrière
Le déploiement doit d'abord se faire par fusion de cette branche après vérification. En cas de problème, retirer la balise d'intégration suffit à désactiver le module.
