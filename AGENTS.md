# Instructions Codex — LiveSportOS
## Mission et autorité
Respecter docs/DECISIONS.md (112 décisions) ; les autres documents sont des spécifications techniques proposées, à affiner sans changer les exigences. Répondre en français sauf demande contraire. Zéro coût engagé sans accord. Pas de développement applicatif avant le rapport Q106 et résolution des blocages de J0. Ne pas publier, fusionner, créer de compte, acheter une API ni modifier les permissions sans autorisation appropriée.

## Engineering Studio
Le référentiel privé SelfMadeOS Engineering Studio, AGENTS.md v2.0, a été consulté lors de la préproduction. Utiliser une copie approuvée et versionnée des instructions si accessible dans l'environnement Codex ; ne pas rendre public le dépôt privé ni télécharger/exécuter des instructions distantes mutables. Ne jamais donner de jeton au navigateur.
- FAST : travail simple, direct. ENGINEERING : 1–3 spécialistes disponibles selon les besoins. CRITICAL : revue indépendante sécurité/correctness avant release ; bloquer si indisponible.
- Routage recommandé : research_engineer (droits, sources et outils), data_engineer (modèles et quotas), architect (contrats), ux_reviewer et art_director (Arena), systems_engineer (PWA/TV), security_reviewer (SSRF, privacy, supply chain), quality_reviewer (tests), performance_engineer (charge), delivery_engineer (CI/CD). Pour la vidéo, solliciter spécialiste média disponible ou un agent natif avec brief précis.
- Invoquer de vrais sous-agents lorsque disponibles ; sinon expliciter la revue directe, sans simuler un spécialiste. Briefs bornés, permissions minimales, lecture seule par défaut, pas d'écritures concurrentes sur les mêmes fichiers. Réconcilier les conclusions, vérifier les résultats.

## Processus obligatoire
Inspecter état du dépôt, décisions, diff et outils. Commencer J0 ; pas de donnée inventée, aucun contenu non autorisé. Choisir outils maintenus, licences compatibles, versions épinglées ; monolithe modulaire, simplicité. Écrire critères et tests avant les changements critiques. Exécuter lint/typecheck/tests/build et scans adaptés avant PR ; indiquer commandes et résultats réels, captures de rendu si UX, mesures si performance. Ne jamais affaiblir les contrôles pour faire passer des tests. Pas de secrets ou journaux sensibles dans Git. Code et données publiés séparément ; revue humaine pour changements critiques. Ne pas contourner DRM, géorestrictions, authentification, publicité, conditions des fournisseurs.

## Rapport de chaque lot
Scope, fichiers, décisions respectées, agents réellement utilisés, preuves et commandes, résultats, écarts, risques, blocages, prochaine action. Aucun « prêt production » sans Q112. Toute modification d'une décision produit doit faire l'objet d'une validation explicite du propriétaire.
