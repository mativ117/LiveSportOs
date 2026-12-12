# Roadmap et clôture de préproduction
11/11 lots de décisions validés. Ce statut ne signifie ni faisabilité totale ni production prête. Aucun code applicatif, test réel, étude Q106 complète, dépôt initialisé ou maintenance active. Décisions Q81/Q84 révisées uniquement selon Q91/Q92. Q103–105 précisent phases.

| Jalon | Livrables | Conditions de sortie |
|---|---|---|
| J0 — Faisabilité | Échantillon ≥50 événements, preuves et couverture par compétition, liste fournisseurs et licences/quotas, contraintes de lecteur | Rapport vérifié, sources réellement exploitables, arbitrages approuvés ; aucun build applicatif avant ce gate |
| J1 — Fondations | Repo, TypeScript/React/Vite, lint/typecheck/tests, schémas, fixtures autorisées, contrats, CI, base-path | Build local reproductible, validation de schéma, aucun secret |
| J2 — Data & règles | Adaptateurs prioritaires, calendriers, dédoublonnage, classement, quarantaine, snapshots | Données réelles autorisées, tests erreurs/dates/quotas, publication candidate validée |
| J3 — Arena UI | Design system original, navigation, recherche, calendrier, fiche, replays, i18n, thème et favoris | Parcours et revue UX, accessibilité et sans spoilers |
| J4 — Lecture/PWA | Intégration autorisée, fallback, confidentialité, cast/TV, hors ligne, partage, signalements locaux | Tests navigateur puis appareils, isolation, revocation, lecteur stable |
| J5 — Opérations | Actions planifiées, versionnage, publication, limites, supervision, sauvegarde/rollback | Tests de défaillance et reprise, aucun coût, secrets contrôlés |
| J6 — Validation | Tests unitaires/intégration/E2E/sécurité/charge, audit indépendant, appareils iPhone/Xbox | Q112 : preuves, blocages levés, feu vert explicite avant lancement |
| J7 — Pilote | Publication contrôlée, usage personnel puis groupe, maintenance quotidienne et hebdomadaire | Retour d'expérience, décision ouverture élargie |
| V1.1 Dynamic | Recherche serveur, signalements partagés, coordination/révocation améliorées | Q110 approuvé, tests spécifiques et privacy |
| V2 Arena+ | Multiview, admin privé, extension progressive | Valeur démontrée, budgets et compatibilité vérifiés |

## Blocages actuels
- B01 P0 avant développement : Q106 étude ≥50, couverture et preuves manquantes.
- B02 P0 avant intégration fournisseur : licence, termes de redistribution et quotas non validés ; preuves de droits et gratuité territoriales.
- B03 P0 avant activation lecteur : compatibilité réelle et sécurité des embeds, consentement et limites headers Pages ; si protection insuffisante, ouverture externe ou décision Q110.
- B04 avant lancement : tests réels iPhone, Xbox, cast, charge, audit de sécurité, rollback ; appareils à mobiliser par le propriétaire si indisponibles pour Codex.
- B05 avant publication : configuration GitHub Pages/Actions, permissions et protection main, politique privacy et contact, licence propre au code à décider ; pilote URL publique non privé.
- B06 avant activation maintenance : vérifier droits et capacité d'exécution des tâches assistées ; pas d'automatisation active aujourd'hui.
- B07 au démarrage Codex : accès au studio privé et véritables spécialistes à vérifier ; fallback direct documenté si non disponible, revue critique indépendante requise pour release.

Le premier travail Codex est J0, non une génération massive d'interface. Lancer ensuite un lot à la fois. Ne pas remplacer des données inconnues par des exemples fictifs dans le catalogue publié ; fixtures clairement séparées.
