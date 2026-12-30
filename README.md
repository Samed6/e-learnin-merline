# Merline Académie : maquette de la plateforme

Maquette cliquable de la plateforme de formation de Merline Académie, l'école de coiffure afro de Merline Djounzo (Paris 10e). Elle montre les pages publiques, l'espace élève et l'espace d'administration avant le développement.

C'est une maquette en HTML, CSS et JavaScript, sans serveur : aucun formulaire n'envoie de données, aucun paiement n'est réel. Les prénoms, chiffres et messages sont des exemples.

## Voir la maquette

En ligne : https://samed6.github.io/e-learnin-merline/

En local : ouvrir `index.html` dans un navigateur.

## Les pages

| Fichier | Contenu |
| --- | --- |
| `index.html` | Accueil de l'académie : formations en ligne, compte gratuit, sessions en salle occasionnelles |
| `formation.html` | Page de vente de la formation en ligne « Les bases de la coiffure afro » (4 parties), les autres formations en ligne et, à part, la prochaine session en salle |
| `packs.html` | Les packs (Essentiel, Pro, Intégral), leur contenu, un tableau qui les compare, et un bouton pour payer chaque pack |
| `paiement.html` | Paiement direct d'un pack : récapitulatif, en une fois ou en plusieurs fois, création du compte avec Google ou e-mail |
| `inscription.html` | Création d'un compte gratuit, avec Google ou avec prénom, nom, e-mail et mot de passe |
| `contact.html` | Formulaire de contact et moyens de joindre l'école |
| `espace.html` | L'application de l'élève (connexion, accueil, parcours, leçon vidéo, quiz, badges, catalogue, paiements, attestation) |
| `admin.html` | L'espace d'administration de l'équipe (vue d'ensemble, constructeur de formation, leçons, quiz, badges et points, élèves, questions, communauté, paiements, packs, session en salle, pages du site, contact, annonces, équipe, réglages) |

Dans `espace.html`, le bouton « Écrans de la maquette » en bas à droite liste tous les écrans dans l'ordre du parcours de l'élève. Dans `admin.html`, le bouton « Écrans de l'administration » fait de même pour l'équipe. On entre dans l'administration par le lien « Espace équipe » en bas du site, ou directement : https://samed6.github.io/e-learnin-merline/admin.html

## Ce que la maquette fixe

- Packs : le visiteur peut payer un pack directement depuis les pages publiques, son compte se crée pendant le paiement. Contenu et prix des packs à confirmer avec Merline.
- Compte gratuit : les 3 premières vidéos de chaque formation sont offertes. L'achat se fait ensuite depuis l'espace élève (fenêtre de bienvenue, fenêtre après une vidéo offerte, bandeau sur l'accueil).
- Paiement d'une formation en une fois (accès à vie) ou en plusieurs fois (chaque mois ou toutes les 2 semaines, chaque paiement ouvre la partie suivante). Le prestataire de paiement reste à choisir.
- Parcours en chemin de leçons, points, paliers et badges symboliques.
- Administration : le constructeur de formation suit le chemin de l'élève. Une formation se découpe en parties, chaque partie aligne ses leçons, coffres bonus et quiz dans l'ordre vu par l'élève, et le badge reste en fin de partie. On réordonne par glisser-déposer ou avec les flèches, on choisit l'échéance qui ouvre chaque partie, et un aperçu montre le chemin. Rien ne change pour les élèves avant « Publier les changements ». Trois rôles prévus pour l'équipe : administratrice, assistante, technique.
- Menu mobile en pilule flottante sur les pages publiques et barre flottante avec un bouton central « Continuer » dans l'espace élève.

## Charte

Noir `#0B0906`, brun `#1C150C`, or `#E8B12A` (dégradé `#F8D46A` vers `#C9921A`), ivoire `#FBF6F1`, crème `#F4EEE4`, sable `#B9AE9C`. Polices Plus Jakarta Sans et Cinzel (Google Fonts). L'or est réservé aux grands titres et au bouton « Inscris-toi ».

## Fichiers

- `style.css`, `app.js` : pages publiques. `insc.js` : inscription. `contact.js` : contact. `paiement.js` : paiement d'un pack.
- `espace.css`, `espace.js` : espace élève.
- `admin.css`, `admin.js` : espace d'administration.
- `img/` : photos tirées des vidéos de la campagne de janvier (à remplacer par les fichiers d'origine) et captures de l'application.
- `img/badges/` : images des badges, tirées de [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) de Microsoft (licence MIT, voir `img/badges/LICENCE-fluentui-emoji.txt`), recolorées en or.

## Suite prévue

Front en React installable (PWA) et back en Laravel, dans deux dépôts séparés, mise en ligne sur Hostinger.
