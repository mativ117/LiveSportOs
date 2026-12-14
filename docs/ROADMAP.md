# Roadmap et clôture de préproduction
11/11 lots de décisions validés. Ce statut ne signifie ni faisabilité totale ni production prête. Décisions Q81/Q84 révisées uniquement selon Q91/Q92. Q103–105 précisent phases.

## État après déploiement enregistré de la V1

Le code 1.0.0, le catalogue, les contrôles automatisés et les workflows Validation/Pages sont présents ; un déploiement Pages est enregistré, mais l’adresse publique répond HTTP 404 lors du contrôle du 14 décembre 2026. Le succès du workflow ne suffit donc pas à confirmer l’accès à l’application. Le [rapport V1](../audit/V1.md) distingue couverture, contrôles exécutés et travaux ouverts. L’étude Q106 brute y est déclarée conservée chez le propriétaire ; elle n’est pas reproduite ici ni réauditée par cette maintenance. Les essais physiques, les calendriers encore manquants et la collecte planifiée ne deviennent pas validés du seul fait de ce déploiement.

Les jalons et blocages ci-dessous conservent le plan initial de préproduction du 8 décembre. Ils servent de critères et d’historique, pas de relevé courant de fonctions absentes : les fondations et l’interface ont depuis été réalisées dans le périmètre V1 ; un déploiement Pages est enregistré.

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

## Blocages du plan initial et points à réévaluer
- B01 P0 avant développement : Q106 étude ≥50, couverture et preuves manquantes.
- B02 P0 avant intégration fournisseur : licence, termes de redistribution et quotas non validés ; preuves de droits et gratuité territoriales.
- B03 P0 avant activation lecteur : compatibilité réelle et sécurité des embeds, consentement et limites headers Pages ; si protection insuffisante, ouverture externe ou décision Q110.
- B04 avant lancement : tests réels iPhone, Xbox, cast, charge, audit de sécurité, rollback ; appareils à mobiliser par le propriétaire si indisponibles pour Codex.
- B05 avant publication : configuration GitHub Pages/Actions, permissions et protection main, politique privacy et contact, licence propre au code à décider ; pilote URL publique non privé.
- B06 avant activation maintenance : vérifier droits et capacité d'exécution des tâches assistées ; pas d'automatisation active aujourd'hui.
- B07 au démarrage Codex : accès au studio privé et véritables spécialistes à vérifier ; fallback direct documenté si non disponible, revue critique indépendante requise pour release.

Au démarrage de la préproduction, le premier travail Codex était J0. Pour la maintenance de la V1 existante, partir du README et du rapport actuel, en conservant les décisions et les limites encore ouvertes. Lancer ensuite un lot à la fois. Ne pas remplacer des données inconnues par des exemples fictifs dans le catalogue publié ; fixtures clairement séparées.
