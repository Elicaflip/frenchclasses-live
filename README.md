# frenchclasses live

Outil de cours en direct : l'élève ouvre un lien, clique sur son prénom (ou l'écrit la première fois), et le prof voit ses réponses de QCM en direct. Toutes les réponses sont rangées par élève.

## Pages
- `index.html` : la page élève. Lien à envoyer : `…/index.html?s=CODE`.
- `prof.html` : le tableau du prof (connexion par email et mot de passe Supabase).

- `niveau.html` : le test de niveau, à envoyer à un élève. Il donne un niveau (A1 à B2) et les points faibles, enregistrés dans la fiche de l'élève (`prof.html`, onglet Élèves). Questions et calcul dans `niveau.js`.

## Installation
1. Créer un projet Supabase et exécuter `schema.sql` dans SQL Editor.
2. Créer le compte prof dans Authentication > Users.
3. Remplir `config.js` avec la Project URL et la clé anon public (jamais la clé service_role).
4. Activer GitHub Pages : Settings > Pages > Deploy from a branch > main / root.

## Données
Seuls le prénom de l'élève et ses réponses sont enregistrés. Les élèves ne voient pas les réponses des autres ; seul le prof connecté peut tout lire et supprimer.

Les questions viennent de `data.js`, généré à partir de l'appli frenchclasses (situations, niveaux A1 à B2, français parlé, argot).

Les traductions (interface, fiches, questions, exemples) sont dans `i18n.js`, en anglais et en espagnol.

## Élève-testeur
`node tools/student-test/run.mjs` parcourt tout le site comme un élève débutant anglophone puis hispanophone, avec une fausse base de données, et liste ce qui le bloque. L'agent `.claude/agents/student-tester.md` s'en sert pour trouver les problèmes, les corriger et écrire de nouvelles leçons.
