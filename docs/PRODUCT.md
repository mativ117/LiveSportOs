# Spécifications produit

Ce document conserve le périmètre produit et ses cibles. Il ne constitue pas une liste de fonctionnalités toutes livrées. Le code de la V1 propose le calendrier, la recherche, les favoris locaux facultatifs et un répertoire de liens officiels ouverts volontairement sur les sites des diffuseurs. Les directs et lecteurs intégrés ne sont pas validés ; Dynamic et Arena+ restent des étapes futures. Le [README](../README.md) et le [rapport V1](../audit/V1.md) décrivent la couverture des données, les contrôles réellement effectués et la disponibilité publique non confirmée lors du contrôle du 14 décembre.

## Valeur et périmètre
Trouver, regarder, partager une retransmission officielle gratuite, sans devoir rechercher sur plusieurs sites. Un calendrier reste utile quand aucun direct gratuit n'existe. Périmètre Q107 : NBA, EuroLeague, grandes ligues européennes (proposition de travail : Premier League, Liga, Serie A, Bundesliga, Ligue 1 ; liste exacte à documenter), Champions League, Europa League, F1, F2, Formula E, NASCAR et WRC. Pas de collecte exhaustive des autres sports ; section découverte discrète et extensions graduelles. Séparer événements, sessions, diffusions, replays et résumés. Belgique par défaut, pays modifiable sans GPS ; langue d'interface FR/EN distincte de celle du contenu.

## Core (MVP)
- Accueil : directs puis événements importants du jour ; liste compacte, cartes à la une ; mention « aucune diffusion gratuite confirmée » quand nécessaire. Résultats/score masqués par défaut jusque dans les titres, images et notifications maîtrisés ; les lecteurs tiers peuvent révéler le résultat.
- Calendrier jour/semaine/mois, filtres, regroupement des sessions, saison si disponible sinon 30 jours. Heure du spectateur, heure de l'événement et décalage à la date effective ; nuit regroupable ; report/annulation explicites. Recherche textuelle tolérante aux accents et variantes, filtres sport/compétition/langue/accès/pays.
- Fiche événement : statut, source principale, alternatives, conditions d'accès, langue, compatibilité et fraîcheur, détails repliables ; source annoncée non validée sans lecture. Partage par URL événement/session sans suivi.
- Lecture : action volontaire, intégration officielle quand autorisée, sinon site/application du diffuseur. Qualité adaptative, plein écran, mini-lecteur, cast selon possibilités réelles ; reconnexion bornée puis alternative proposée. Pas de proxy vidéo ni de retransmission. Pas de publicité propre, respect des annonces du diffuseur.
- Actualiser : télécharger uniquement le catalogue publié ; montrer fraîcheur et prochaine vérification indicative. Aucune promesse de recherche serveur ou instantanéité. Signalement/masquage local, clairement identifié comme non transmis. Aucun effet sur les autres utilisateurs.
- Favoris/préférences facultatifs effaçables ; calendrier hors ligne ; PWA PC/mobile ; mode TV manuel + auto si fiable, Xbox via Edge en priorité ; aucun engagement d'installation Xbox native.
- Centre de confidentialité ; mode renforcé ; désactivation des sources révoquées ou expirées. Pas de lecture tiers hors ligne.
- Automatisation par règles, GitHub Actions, administration GitHub restreinte. Quarantaine et contrôles, traces techniques minimisées.

## Dynamic (V1.1, report validé)
Recherche serveur par événement, signalements anonymes centralisés, coordination de demandes équivalentes, révocation plus réactive. Migration éventuelle selon Q110 ; ne pas activer un backend payant ni lancer une demande de recherche par visiteur au MVP.

## Arena+ (V2)
Multiview jusqu'à quatre lecteurs compatibles (audio unique par défaut proposé), Arena Control privé, extension progressive des compétitions, découverte avancée ; applications natives uniquement si justifiées. IA optionnelle, jamais indispensable.

## Non-objectifs
Pas de sites pirates, contournement de paiement/DRM/géoblocage, compte bancaire, téléchargement de matchs, paris, réseau social, publicités internes ou collecte d'identité. Le site ne garantit pas de direct gratuit pour chaque événement. Aucune promesse d'anonymat absolu, de compatibilité vidéo universelle ou de disponibilité permanente.
