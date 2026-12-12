# Règles métier
## Éligibilité (avant classement)
1. Identifier précisément événement/session et type de contenu. Un résumé ne vaut jamais un direct ou replay complet.
2. Vérifier source officielle ou explicitement autorisée, preuve datée et territorialisée ; licence des données distincte des droits vidéo. Doute → quarantaine, pas de lien de lecture actif. Diffuseur annoncé peut être affiché comme information sans action de lecture.
3. Vérifier gratuité réelle sans paiement ni carte bancaire ; compte gratuit accepté comme alternative. Essais, abonnement préalable et carte requise non éligibles ; conditions inconnues non validées. Respecter restrictions d'accès et publicités. Aucun contournement.
4. Vérifier HTTPS, domaine exact autorisé, redirections contrôlées, sécurité, disponibilité dans pays sélectionné. Une réponse HTTP 200 ne prouve ni lecture effective ni gratuité. Autorisation d'intégration distincte ; sans preuve d'embed autorisé, lien officiel externe seulement si éligible.
5. Vérifier fraîcheur, révocations et disponibilité. Si expiration ou danger : événement conservé, lecture désactivée. Ne jamais réactiver une source sans preuve nouvelle. Statuts proposés : candidate, announced, quarantined, verified, unavailable, expired, revoked ; états d'accès et de sécurité séparés du statut sportif.

## Classement
Ordre lexicographique Q24 après critères éliminatoires : sans compte > fiabilité technique agrégée > lecteur intégré autorisé > qualité connue. Préférences FR/EN et compatibilité comme départage proposé, puis identifiant stable. Une source avec compte ne dépasse pas une source fiable sans compte sur simple résolution vidéo. Les inconnues ne gagnent pas sur une donnée confirmée. Réduire les fluctuations ; aucun signal individuel conservé. En cas d'échec, proposer une alternative éligible sans bascule forcée. Les sources dangereuses sont éliminées même si mieux classées.

## Identité et dates
ID interne stable et mapping des ID fournisseurs ; utiliser compétition/saison/participants/session et fenêtre temporelle, jamais uniquement le titre. Report met à jour le même ID ; fusion ambiguë → revue. UTC comme instant et zone IANA de l'événement ; format local via Intl. Décalage = offset spectateur moins offset lieu au moment du match ; si lieu/zone inconnu afficher inconnu, pas estimation. Tester DST États-Unis/Europe et changement de date. Événement composé regroupe ses sessions ; pas de doublon de diffusion.

## Actualisation
Adaptation à proximité, quotas, santé source ; priorité imminent/direct. Les tâches partagent résultat, cache et budget ; pas de recherche Internet par clic Core. L'interface affiche dernière publication/dernière vérification par source, prochaine vérification estimée, et conserve les derniers événements valides. Signalement local = masquage réversible sur cet appareil, pas d'effet sur les autres ; transmission Dynamic uniquement. Les incidents de sécurité confirmés priment sur la continuité de lecture.

## Historique et découverte
Archiver les anciens événements pertinents, replays expirés non jouables, éviter stockage sans limite. Découverte automatisée limitée à fournisseurs et données autorisés, veille assistée pour recherche web élargie ; aucune promesse de couverture exhaustive. Sources candidates conservées séparément des sources publiées. Règles versionnées, révisions et tests obligatoires.
