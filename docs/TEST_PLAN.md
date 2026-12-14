# Critères d'acceptation et plan de tests

Cette matrice décrit les exigences et l’état initial de préproduction. Pour les contrôles effectivement exécutés sur la V1, consulter le [rapport V1](../audit/V1.md) et les [workflows versionnés](../.github/workflows/). Les tests unitaires et le contrôle Chromium de `scripts/` sont automatisés en CI ; leur présence ne valide pas tous les critères de cette matrice. Les essais iPhone, Xbox et cast sur matériel réel restent distincts et ouverts.

Toutes les lignes sont NON TESTÉES à la clôture de préproduction. Priorité P0 = bloquant pour la release concernée ; P1 = à traiter ou limitation documentée et validée. Les seuils numériques hors décisions sont des propositions à confirmer en test. Un test simulé n'est pas preuve de compatibilité physique. Conserver commandes, date, commit, version, appareil, résultat, artefact et anomalies.

| ID | Priorité / phase | Critère observable | Références |
|---|---|---|---|
| A01 | P0 J0 | ≥50 événements réels, résultats par compétition, droits et accès documentés, inconnus explicités ; rapport validé avant application | Q106–107 |
| A02 | P0 J0 | Licence de réutilisation et quota documentés pour chaque fournisseur effectivement activé ; candidat non autorisé absent de publication | Q20, Q23 |
| A03 | P0 Core | Calendrier jour/semaine/mois, affiche événement sans lien ; saison si disponible sinon 30j, sessions groupées | Q02,05,13,17 |
| A04 | P0 Core | Événement reporté conserve ID et partage ; annulation signalée, pas de doublon | Q17,39 |
| A05 | P0 Core | Date/heure du lieu et spectateur, écart correct aux transitions DST et minuit, fuseau changeable sans GPS | Q57,57-A |
| A06 | P0 Core | Scores masqués par défaut sur toutes surfaces contrôlées ; replays/résumés distincts | Q06–07 |
| A07 | P0 Core | Filtres sport/compétition/pays/langue et recherche variantes/accent, priorité favorites locale | Q14,56 |
| A08 | P0 Core | Sources payantes, carte obligatoire, droits incertains, zone exclue, non-validées, expirées ou révoquées non jouables | Q03,18,23,61,108 |
| A09 | P0 Core | Ordre sans compte > fiabilité > embed > qualité ; labels inconnus non confirmés ; alternatives éligibles | Q16,24,27,29 |
| A10 | P0 Core | Aucune requête lecteur tiers avant action volontaire ; information/consentement requis ; mode renforcé | Q32,63–64 |
| A11 | P0 Core | Embed officiel uniquement si autorisé, fallback externe ; pas de contournement, publicité diffuseur intacte | Q31,40,62 |
| A12 | P1 Core | Plein écran, mini-lecteur, cast, qualité et reconnexion bornée selon capacités ; alternatives sans bascule forcée | Q33,35–38,26 |
| A13 | P0 Core | 50 refresh simultanés ne déclenchent aucun appel individuel aux fournisseurs ; une collecte centralisée ; lecteur et navigation stables | Q43–44,50,87,104 |
| A14 | P0 Core | Refresh charge dernier catalogue, prochaine vérification estimative ; pas de fausse recherche ; signalement local sans effet sur autrui | Q104–105 |
| A15 | P0 Core | Snapshot invalide, hors ordre, partiel ou corrompu rejeté ; dernière version valable conservée, fraîcheur affichée | Q45,50,97 |
| A16 | P0 Core | Offline calendrier/favoris fonctionnent, lecture tiers bloquée si validation indisponible, reprise après reconnexion | Q48,108 |
| A17 | P0 Core | Quota simulé épuisé : arrêt/repriorisation sans frais ; erreurs fournisseur avec backoff borné | Q41,47,89 |
| A18 | P0 Core | XSS/URL malveillante/SSRF DNS-rebinding et redirection vers réseau privé rejetés ; pas de contenu brut exécuté | Q61,70 |
| A19 | P0 Core | Aucune clé dans bundle, données, repo, logs ; permissions CI vérifiées ; vulnérabilités critiques connues corrigées ou release bloquée | Q65–70,98 |
| A20 | P0 Core | Révocation testée en lecture active ; arrêt concerné, autres lecteurs intacts ; rollback ne restaure pas source dangereuse | Q68–69,99,108 |
| A21 | P0 Core | Aucun cookie/analytics/historique propre ; inspection réseau et stockage ; centre efface toutes données locales applicatives | Q08,63–67 |
| A22 | P0 Core | FR/EN complets, thème sombre/clair/auto, labels accessibles, focus clavier/manette, contrastes WCAG AA cible | Q10,51–60 |
| A23 | P0 Core | Test réel iPhone Safari/PWA et Xbox Edge manette ; rapport PC/Android/TV selon disponibilité, fallback documenté | Q59,95 |
| A24 | P0 Core | URL événement/session fonctionne après partage/rechargement sur Pages ; PWA installable lorsque supportée | Q39,53,95 |
| A25 | P0 Core | Charge 50 simultanés (environnement contrôlé), simulation 500, budgets respectés ou écart approuvé ; pas de charge abusive sur hébergeur tiers | Q87,96 |
| A26 | P0 Core | Tests automatisés + revue critique, rollback réel de snapshot/build, procédure reproductible, audit final et feu vert humain | Q94,97–102,112 |
| A27 | P0 Dynamic | Demandes équivalentes coalescées par événement/pays, anti-abus TTL, signalements anonymes validés, protection contre résultats hors ordre | Q25,28,43,46,49,105 |
| A28 | P1 Arena+ | Jusqu'à 4 lecteurs autorisés sans surcharge bloquante, audio contrôlé, supervision admin privée | Q34,77 |

## Budgets proposés
- Poids initial (hors vidéo et catalogue différé) ≤500 Ko compressés ; recherche locale p95 ≤100 ms sur appareil représentatif ; Lighthouse mobile cible ≥95 (profil documenté, sans lecteur tiers), LCP ≤2,5 s, INP ≤200 ms, CLS ≤0,1. Définir fixtures de taille réelle après J0. Pas de promesse universelle de performance.
- Simuler 50 utilisateurs avec mélange accueil/calendrier/recherche/actualisation ; mesurer p95, taux erreur, débit, transfert, CPU navigateur et requêtes fournisseurs ; scénario de 500 en environnement contrôlé. Cibles proposées erreur <1 % et zéro corruption ; documenter limites et ressources. Ne pas tester charge sur diffuseurs ; substituer fixtures pour les flux tiers.
- Tests unitaires règles/dates/dédoublonnage ; intégration adaptateurs via fixtures réalistes autorisées ; E2E Playwright (Chromium/WebKit/Firefox si approprié), accessibilité automatisée + manuelle, tests sécurité ciblés, dépendances/secret scan. Vérifier iPhone et Xbox réels manuellement avec fiche appareil ; ne pas confondre WebKit desktop avec iOS ni émulation avec Xbox. Test cast réel lorsque matériel disponible.

## Gates
J0 : étude et autorisations, go/no-go documenté. J1–J5 : critères du lot, revues et CI verte. J6 : audit sécurité indépendant, tests réels, rollback, charge et décision propriétaire. J7 : pilote, suivi, puis groupe avec consentement de partage. Aucun « prêt production » sans preuve Q112.
