# Architecture — proposition d'implémentation du Core

## Implémentation V1 et cible

La V1 repose sur `src/App.tsx`, `calendar.ts`, `catalog.ts`, `state.ts`, `official-links.ts` et `i18n.ts`, avec un catalogue `public/data/catalog.json` et un registre `public/revocations.json`. Les workflows existants assurent la validation et la publication Pages manuelle ; aucune collecte planifiée n’est définie. Les liens vidéo sont des ouvertures externes officielles ; aucun lecteur intégré ni backend dynamique n’est livré.

Les dossiers, contrats de données, manifestes découpés et protocoles détaillés ci-dessous restent des propositions de cible, pas la description exacte de cette arborescence ni la preuve de contrôles tous implémentés. Voir le [rapport V1](../audit/V1.md) et les [commandes actuelles](../README.md).

## Contraintes
GitHub Pages + GitHub Actions, JSON versionné, React/Vite/TypeScript, monolithe modulaire. Pas de serveur permanent, base distante, IA runtime ni clé côté client. Adresse déclarée par GitHub Pages : https://mativ117.github.io/LiveSportOs/. Le [README](../README.md) consigne le contrôle de disponibilité du 14 décembre 2026 (HTTP 404 malgré le succès du workflow). Repo public ; conserver les preuves sensibles éventuelles hors Git public. Choisir versions stables maintenues au démarrage, lockfile obligatoire. Éviter les frameworks et dépendances redondants.

## Flux
Sources officielles autorisées → adaptateurs de collecte → normalisation → rapprochement → validation métier/sécurité → classement → catalogue candidat → tests et publication → client statique. Le lecteur tiers ne charge qu'après action volontaire et reçoit directement le flux du diffuseur. GitHub Actions et maintenance assistée hors requête utilisateur.

## Structure proposée
- src/domain/ : types, dates, identifiants, éligibilité et classement purs.
- src/catalog/ : parsing, chargement versionné, index de recherche, invalidation/révocation.
- src/features/ : home, calendar, event, replays, favorites, privacy, settings, tv.
- src/player/ : adaptateurs par lecteur, état stable indépendant du catalogue, capacités explicites.
- src/ui/ : tokens Arena, composants accessibles, i18n.
- src/storage/ : préférences et cache local contrôlés, migrations de schéma.
- tools/collect/ : fournisseurs interchangeables, orchestration, quotas, validation réseau, normalisation ; exécution CI seulement.
- config/ : registre d'autorisation, politiques d'accès, budgets, révocations, identifiants de compétition.
- data/ : snapshots publics strictement filtrés ; audit privé si contenu sensible. tests/ : unit, integration, e2e, security, performance. .github/workflows/ : collecte, validation, build/deploy et audit.

## Contrats de données proposés (version de schéma obligatoire)
Competition {id, sport, names, country?, season}; Event {id stable, competitionId, participants[], title, startUtc, venueZone?, endUtc?, status: scheduled|live|finished|postponed|cancelled|unknown, sessions[], updatedAt, provenanceIds[]}; Session {id stable, eventId, startUtc, endUtc?, type, status}; Source {id, providerId, eventId, sessionId?, kind: live|replay|highlights, officialUrl, countries, access: free_no_account|free_account_no_card|paid|unknown, languages, embed: allowed|denied|unknown, capabilityFlags, rightsEvidenceIds, checkedAt, expiresAt, status, quality?}; Provider {id, officialDomains, permittedEmbedOrigins, rulesVersion, provenance, licenceStatus}; Evidence {id, url, observedAt, scope, finding, expiresAt?, verificationMethod}; Manifest {schemaVersion, catalogVersion, generatedAt, nextCheckEstimate?, shards[], revocationVersion}. Public evidence only if redistributable, never raw page bodies or secrets. Unknown fields explicit, not falsified. Do not equate viewer country with venue or time zone.

## Publishing protocol
Separate calendar/catalog data updates from code releases. One writer workflow per catalogue; concurrency group with controlled cancellation, version ordering and compare-and-swap before publication. Generate all shards and hashes, validate schemas, cross-references, timestamps, rights and security; publish immutable version first and pointer only after successful validation (or a validated complete Pages deployment). Client loads one snapshot version, verifies manifest/shards, keeps previous valid snapshot on error. Use independent small revocation file with cache revalidation; never resurrect revoked/expired sources on rollback. Recheck on foreground and before play; if revocation freshness cannot be established, fail closed for integrated reading. Active player survives normal data updates; confirmed threat may stop it. Offline calendar remains usable; no third-party player load offline. SW update deferred during viewing. Cache partition by version, no video caching; clean old caches when safe. Prefer base-path-safe hash routes or equivalent GitHub Pages deep-link strategy, with shared stable event/session IDs and browser refresh tested. Versioned schema with backward compatibility where useful.

## Concurrency and quotas
All 50 users read shared published data; refresh fetches manifest only (cache-busting/revalidation as needed). No per-user provider call. Foreground-only polling with jitter, backoff and tab coordination where supported. Draft frequency targets: calendar 6–24h, imminent events 15–30min as quotas permit; no SLA implied. Adaptive priorities, dedupe by provider/event/country and request budget. GitHub schedule may lag or be disabled; show observed timestamp and estimated next check, not false promises. On provider failure preserve valid data with age; skip expired playback; no paid fallback. Pages soft bandwidth limit 100 GB/month (see SOURCES.md); actual load must be tested. For illustration 50 users x 100 KB refreshed payload x 60 checks = 300 MB, excluding headers/assets; use small manifests rather than full catalog downloads.

## Dynamic migration boundary
Keep CatalogReader, SourceProvider, Clock, Publisher and future RefreshCoordinator interfaces narrow and portable. Only if owner approves Q110: Worker/D1 or appropriate alternative, idempotency key (event/session + country + check type), lease TTL and fencing tokens, bounded queue, per-provider budgets, no browser token, temporary anti-abuse identifiers, no persistent individual tracking. Authenticated admin endpoints and data separation. Re-evaluate headers/hosting when needed.
