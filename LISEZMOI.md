# L'exposé qui vous veut du bien

Performance technocritique participative, inspirée du travail de Gwenola Wagon.

La classe vote depuis son téléphone pendant tout l'exposé. Toutes les 15 secondes, l'option majoritaire est appliquée à la slide affichée. À la fin, la révélation montre chaque slide avant et après, et le décompte des votes.

## Mise en ligne gratuite (environ 15 minutes)

1. **GitHub** : crée un compte sur github.com, puis « New repository » (public, nom au choix). Sur la page du dépôt, clique sur « uploading an existing file » et glisse **le contenu** du dossier (server.js, package.json, LISEZMOI.md et le dossier public). Valide avec « Commit changes ».
2. **Render** : crée un compte sur render.com (connexion avec GitHub), puis « New » → « Web Service » et choisis ton dépôt.
   - Language : Node
   - Build Command : `npm install`
   - Start Command : `node server.js`
   - Instance type : Free
   - Dans « Environment Variables », ajoute `REGIE_KEY` avec un mot de passe de ton choix (ex. `wagon2026`).
3. Après le déploiement, Render donne une adresse du type `https://ton-projet.onrender.com`.
   - Page de vote (à envoyer dans le chat Jitsi) : `https://ton-projet.onrender.com/`
   - Projection (toi seul, onglet à partager) : `https://ton-projet.onrender.com/projection?key=wagon2026`

L'offre gratuite se met en veille après 15 minutes sans visite et met environ une minute à se réveiller. Ouvre la projection 5 minutes avant le passage et garde-la ouverte : elle maintient le serveur éveillé.

## Pendant l'exposé (clavier de la projection)

- → / ← ou télécommande : slide suivante / précédente
- V : ouvrir / mettre en pause les votes (le compteur apparaît à droite)
- \+ / − : durée d'une fenêtre de vote (20 s par défaut)
- 1 à 5 : appliquer un choix à la main (secours si le réseau tombe : on vote dans le chat)
- Retour arrière : annuler la dernière optimisation de la slide affichée
- 0 : remettre la slide affichée à l'original
- M : mémoire des préférences (chaque nouvelle slide arrive déjà optimisée)
- C : révélation · F : phrase finale · Échap : fermer
- R deux fois : tout remettre à zéro, votes compris (on reste sur la slide)
- H : aide

Toutes les slides se transforment, sauf l'introduction (slide 2) et la conclusion (slide 16). Pendant ces deux slides, les votes continuent mais ne s'appliquent qu'à la slide suivante.

## Tester sur son ordinateur

Avec Node.js installé : `node server.js`, puis ouvrir l'adresse de projection affichée dans le terminal et `http://localhost:3000/` dans un autre onglet pour voter.
