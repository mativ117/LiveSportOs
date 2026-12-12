# Registre des décisions — LiveSportOS
Version 1.0 — 8 décembre 2026. Décisions explicitement validées dans les lots 01–11. Les choix d'implémentation proposés dans les autres documents ne constituent pas de nouvelles décisions produit. Les décisions historiques révisées restent traçables.

## Lot 01 — Produit
- Q01 — Grands sports et événements internationaux.
- Q02 — Afficher les événements sans stream gratuit et indiquer l'absence de source gratuite.
- Q03 — Sans compte en priorité ; compte gratuit en alternative. Précision : aucun compte prétendument gratuit nécessitant une carte bancaire.
- Q04 — Directs puis événements importants du jour.
- Q05 — Calendrier jour, semaine et mois.
- Q06 — Scores facultatifs, masqués par défaut.
- Q07 — Directs, replays et résumés officiels, séparés.
- Q08 — Favoris et préférences locales facultatives, effaçables.
- Q09 — Belgique par défaut ; sélection manuelle d'autres pays.
- Q10 — Français et anglais.

## Lot 02 — Sports et sources
- Q11 — Basketball, football et motorsport en priorité, extension progressive.
- Q12 — Grandes compétitions et compétitions secondaires avec diffusion gratuite.
- Q13 — Saison complète lorsque disponible, sinon 30 jours glissants.
- Q14 — Mise en avant : importance sportive, gratuité, favoris locaux.
- Q15 — Découverte de sports dans une section discrète.
- Q16 — Meilleure source en priorité, alternatives accessibles.
- Q17 — Événement principal avec sessions individuelles et horaires.
- Q18 — Diffuseur annoncé avec statut explicite, sans bouton de lecture validé si incertain.
- Q19 — Historique tant que pertinent, archivage automatique.
- Q20 — Découverte automatique, contrôle des droits et validation avant publication.
Précision : NBA, EuroLeague, grandes ligues de football, F1, Formula E, NASCAR ; F2 et rallye envisagés puis confirmés par Q107. Ne pas couvrir tous les sports au lancement.

## Lot 03 — Recherche et validation
- Q21 — Sources validées en priorité, puis recherche web élargie aux retransmissions autorisées.
- Q22 — Recherche approfondie si aucune bonne source ou si les sources existantes échouent.
- Q23 — Validation automatique sur preuves et contrôles suffisants, revue humaine en cas de doute.
- Q24 — Classement : sans compte, fiabilité, lecteur intégré puis qualité vidéo.
- Q25 — Recherche approfondie manuelle ciblée sur l'événement si nécessaire (serveur reporté selon Q104).
- Q26 — Vérifier automatiquement les alternatives et proposer un changement de source.
- Q27 — Conditions d'accès, langue, compatibilité, dernière vérification, détails techniques repliables.
- Q28 — Signalement anonyme prédéfini déclenchant une vérification contrôlée (centralisé en V1.1 selon Q105).
- Q29 — Toutes les langues, préférence FR et EN par défaut.
- Q30 — Historique technique agrégé des sources, sans suivi individuel.
Précisions : possibilité de cocher/signaler un lien mort ; signes ou labels compacts et cohérents, explications contextuelles.

## Lot 04 — Lecture
- Q31 — Lecteur intégré prioritaire, ouverture externe officielle alternative.
- Q32 — Charger/démarrer après action Regarder uniquement.
- Q33 — Chromecast, AirPlay et solutions natives selon compatibilité.
- Q34 — Multiview jusqu'à quatre lecteurs compatibles après le MVP.
- Q35 — Mini-lecteur selon compatibilité.
- Q36 — Plein écran et mode TV optimisé télécommande/manette.
- Q37 — Qualité adaptative par défaut, réglage manuel si disponible.
- Q38 — Reconnexion limitée puis proposition d'une alternative.
- Q39 — Lien permanent événement ou session.
- Q40 — Bloquer pop-ups et permissions inutiles ; aucune publicité propre ; respecter les publicités des diffuseurs.

## Lot 05 — Actualisation et concurrence
- Q41 — Fréquence adaptative selon proximité, statut, fraîcheur et quotas.
- Q42 — Actualiser le catalogue général et proposer une recherche approfondie par événement (Q104 précise le MVP).
- Q43 — Mutualiser les demandes équivalentes et partager les résultats.
- Q44 — Propager automatiquement en arrière-plan sans interrompre lecteurs ni navigation.
- Q45 — Conserver dernières données valides, afficher fraîcheur, retirer sources invalidées.
- Q46 — Temporisation par événement, quotas globaux, protection temporaire contre les abus.
- Q47 — Réduire recherches secondaires, privilégier événements imminents, aucun coût sans validation.
- Q48 — Dernier calendrier et favoris locaux hors ligne, avec indication.
- Q49 — Vérification mutualisée des signalements avant modification de statut, sauf risque de sécurité avéré (Q105 précise le MVP).
- Q50 — Publication contrôlée, version précédente récupérable, pas de rechargement forcé pendant le visionnage.

## Lot 06 — UX
- Q51 — Arena, gaming et technologique. Identité visuelle propre, non générique.
- Q52 — Sombre par défaut, clair et automatique disponibles.
- Q53 — Accueil, Calendrier, Replays, Favoris ; recherche globale.
- Q54 — Cartes pour événements importants, listes compactes pour les autres.
- Q55 — Indicateurs par sport et détail du jour sélectionné.
- Q56 — Recherche intelligente, filtres rapides sport/compétition, avancés repliables.
- Q57 — Heure locale automatique, fuseau modifiable, regroupement nocturne facultatif.
- Q58 — Icônes standardisées, labels courts, explications survol/toucher/focus.
- Q59 — Adaptation TV automatique si détectable, activation manuelle.
- Q60 — Favoris, sports préférés, langue, thème et quelques paramètres locaux.
- Q57-A — Précision explicite au lot 07 : décalage horaire entre lieu de l'événement et spectateur, par événement.

## Lot 07 — Sécurité
- Q61 — Quarantaine jusqu'à validation, sans lien de lecture actif.
- Q62 — Ouverture externe officielle sans affaiblissement de la sécurité globale.
- Q63 — Information contextuelle, consentement si requis, chargement volontaire.
- Q64 — Mode renforcé facultatif privilégiant les liens externes et bloquant intégrations non nécessaires.
- Q65 — Traitement réseau temporaire nécessaire à la sécurité, sans profil ni conservation applicative persistante.
- Q66 — Journaux techniques minimisés, sans historique individuel, durée limitée.
- Q67 — Centre de confidentialité, contrôle des préférences, effacement des données locales.
- Q68 — Quarantaine automatique, alerte administrative et interruption du lecteur concerné si nécessaire.
- Q69 — Kill Switch sécurisé, administration restreinte et restauration contrôlée.
- Q70 — Analyse autonome, quarantaine, actions prédéfinies réversibles ; validation humaine des changements critiques.

## Lot 08 — Automatisation
- Q71 — Modules spécialisés, orchestrateur central, automatisations classiques prioritaires.
- Q72 — Modèles interchangeables, gratuité privilégiée, fonctionnement sans IA.
- Q73 — Surveillance automatisée, interventions ciblées selon anomalies et quotas.
- Q74 — Corrections opérationnelles prédéfinies et réversibles, sans modification autonome du code de production.
- Q75 — Analyse problèmes récurrents, propositions de correctifs, PR, tests, validation humaine.
- Q76 — Base de connaissances versionnée : sources, incidents, solutions, performances ; aucune donnée personnelle.
- Q77 — Supervision simple au MVP puis Arena Control privé.
- Q78 — Alertes incidents importants, décisions nécessaires et synthèse périodique.
- Q79 — Veille automatisée, évaluation et intégration selon règles de validation.
- Q80 — Spécialistes SelfMadeOS ciblés, revues croisées critiques, documentation.
Précision : ne pas utiliser l'IA quand des règles correctement gérées suffisent.

## Lot 09 — Infrastructure
- Q81 — HISTORIQUE : GitHub pour le code et Cloudflare Workers avec Static Assets pour l'hébergement. RÉVISÉ par Q91 : GitHub uniquement au MVP, Cloudflare si nécessaire.
- Q82 — Monolithe modulaire, composants indépendants et interfaces documentées.
- Q83 — TypeScript, React, Vite et backend léger ; pas de backend dynamique obligatoire au MVP (Q91/Q103–105).
- Q84 — HISTORIQUE : SQLite/D1 et cache. RÉVISÉ par Q92 : JSON versionné au MVP, D1 si nécessaire.
- Q85 — Moteur de règles au MVP, IA facultative ensuite si valeur et coût justifiés.
- Q86 — Adresse gratuite de l'hébergeur, domaine personnalisé facultatif ultérieurement.
- Q87 — 50 utilisateurs simultanés minimum testé ; extensible vers 500 et plus.
- Q88 — Interfaces portables, adaptateurs interchangeables, export des données, sans complexité excessive.
- Q89 — Budgets techniques, réserves, seuils d'alerte, arrêt contrôlé avant dépenses.
- Q90 — CI/CD automatisée, environnement de test, validations et restauration.

## Lot 10 — Tests et maintenance
- Q91 — GitHub uniquement pour le MVP, Cloudflare ajouté si nécessaire (révision Q81).
- Q92 — Catalogue JSON versionné au MVP, D1 si nécessaire (révision Q84).
- Q93 — Veille régulière des sources, contrôle des anomalies et propositions de corrections GitHub.
- Q94 — Tests unitaires, intégration, end-to-end et sécurité adaptés à la criticité.
- Q95 — Tests automatisés et vérifications sur appareils réels, dont iPhone et Xbox.
- Q96 — Budgets de performance, tests à 50 utilisateurs, simulation de montée en charge.
- Q97 — Publication automatique des données après contrôles, restauration possible.
- Q98 — Tests obligatoires, validation humaine des changements critiques, déploiement contrôlé.
- Q99 — Versions précédentes récupérables, sauvegardes adaptées, restauration testée.
- Q100 — README, architecture, règles métier, registre des décisions, procédures de maintenance.
- Q101 — Pilote personnel, petit groupe, puis ouverture élargie.
- Q102 — Audit régulier des sources, performances, sécurité, dépendances et coûts.

## Lot 11 — Clôture
- Q103 — Valider le découpage Core, Dynamic et Arena+ proposé.
- Q104 — Recharger le catalogue disponible et indiquer prochaine vérification prévue ; recherche serveur en V1.1.
- Q105 — Masquer ou signaler localement un lien ; transmission centralisée en V1.1.
- Q106 — Étude préalable sur au moins 50 événements représentatifs, résultats documentés par compétition.
- Q107 — NBA, EuroLeague, principales ligues européennes, Champions League, Europa League, F1, F2, Formula E, NASCAR et WRC.
- Q108 — Conserver l'événement mais désactiver la lecture si validation de sécurité expirée, jusqu'à nouvelle validation.
- Q109 — GitHub Actions pour mises à jour, veille assistée quotidienne et audit technique hebdomadaire après lancement.
- Q110 — Cloudflare uniquement si fonctionnalité validée ou limite mesurée le justifie, avec validation préalable.
- Q111 — Lots incrémentaux, tests et revues spécialisées à chaque étape.
- Q112 — Lancement après critères d'acceptation, contrôle des sources, audit de sécurité et tests réels.

Total : 112 décisions numérotées et précisions complémentaires. Aucune autre révision implicite.
