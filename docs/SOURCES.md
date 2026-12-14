# Sources, licences et étude préalable Q106
**Contexte : protocole et pistes de préproduction du 8 décembre 2026.** La V1 développée utilise désormais des sources et licences identifiées dans le [rapport V1](../audit/V1.md), le [README](../README.md) et les [attributions du catalogue](../public/data/ATTRIBUTION.txt). Le rapport déclare que les preuves brutes de Q106 sont conservées chez le propriétaire ; cette maintenance ne les a pas consultées et ne certifie donc pas indépendamment l’étude des 50 événements. Les tableaux de candidats et le protocole ci-dessous restent des références de recherche, pas des autorisations ni une couverture entièrement livrée. La lecture effective des directs et les embeds ne sont pas validés. Ne pas inventer de résultats ni présenter un candidat comme confirmé.

## Pistes à examiner
| Compétition | Calendrier candidat | Diffusion à examiner |
|---|---|---|
| NBA | nba.com/schedule | NBA, diffuseurs belges autorisés ; gratuité intégrale à prouver |
| EuroLeague | euroleaguebasketball.net | EuroLeague TV et partenaires ; aucune gratuité systématique présumée |
| Premier League / Liga / Serie A / Bundesliga / Ligue 1 | sites officiels des ligues, API Football-Data ou API-Sports | diffuseurs locaux selon droits ; généralement payants, exceptions à confirmer |
| Champions League / Europa League | uefa.com | RTL/VTM, RTBF/VRT selon droits et rencontres ; streaming gratuit distinct de diffusion TV |
| F1 / F2 | formula1.com / fiaformula2.com | RTBF Auvio pour F1, F2 à vérifier |
| Formula E | fiaformulae.com | diffuseurs annoncés par compétition/pays/saison |
| NASCAR | nascar.com | partenaires officiels et éventuels directs gratuits |
| WRC | wrc.com | RTBF Auvio, autres partenaires officiels selon spéciales |

Une page calendrier publique n'est pas une autorisation de réutilisation. Vérifier conditions contractuelles/API, licence de stockage, redistribution, attribution, fréquence, durée de conservation, droits des bases de données, images/logos. Respecter robots et restrictions, ne pas scraper si interdit. Pour chaque fournisseur documenter URL officielle, preuve, date, territoire, limites, licence et statut d'approbation. Réserver les secrets aux workflows autorisés ; les fournisseurs nécessitant paiement sont hors MVP sauf décision explicite.

## Protocole d'échantillonnage proposé
56 événements distincts (4 par strate sur 14 compétitions ci-dessus, sous réserve de disponibilité des données officielles). Sélection avant recherche de gratuité pour éviter le biais ; répartir dates, popularité et équipes ; inclure des événements récents (p. ex. 90 jours), et prochains (p. ex. 30 jours), étendre fenêtre pour compétitions hors saison. Si saison inactive : dernières épreuves pertinentes et statut temporel documenté. Ne pas compter plusieurs sessions d'une même épreuve comme plusieurs événements. Si un groupe manque de données, consigner le motif et faire valider l'ajustement ; minimum 50 événements réels. Les grandes ligues exactes sont une proposition de travail, à expliciter dans le rapport.

Pour chaque événement : ID/nom/date UTC, lieu et zone si disponibles, calendrier et licence, URL de preuve officielle de droits, diffuseur, pays BE, type de contenu, gratuité, inscription/carte, restrictions, intégration et preuve, résultat HTTP, test de lecture (non testé / réussi / échec / indisponible), date de vérification, statut et raison. Ne pas utiliser de VPN, authentification payante ou contournement. Si match passé, ne pas prétendre avoir testé le direct ; documenter annonce archivée distinctement et tester replay séparément. Si futur, ne pas présumer que le lecteur est opérationnel. Vérifier sur appareil belge réel lorsque possible, sinon expliciter impossibilité. Enregistrer plusieurs sources par événement dans un tableau séparé si nécessaire ; pas de double comptage.

Mesures par compétition et globalement : couverture calendrier licenciée / N, direct gratuit confirmé documentaire / N, sans compte / N, compte gratuit sans carte / N, intégrable autorisé / N, lecture testée réussie / N et / nombre de tests, replay / N, résumé / N ; inconnus distincts. Séparer preuves documentaires des tests réels ; expliquer biais et intervalle temporel. Aucun seuil de couverture minimum n'a été validé : présenter résultats, compromis et recommandation go/no-go au propriétaire avant développement. Au minimum une source de calendrier réutilisable et une source vidéo légale effectivement exploitable doivent être établies pour justifier une première tranche produit ; c'est un critère d'ingénierie proposé, non un nouveau choix utilisateur.

## Références documentaires initiales (consultées le 8 décembre 2026)
- GitHub Pages limits : https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
- GitHub déclenchement manuel : https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow (permissions écriture)
- GitHub workflows : https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax ; événements : https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows
- YouTube API : https://developers.google.com/youtube/data/getting-started ; https://developers.google.com/youtube/data/reference/rest/v3/search/list (filtre embed/région, 100 recherches/jour par défaut selon documentation consultée ; ne prouve pas les droits). Vérifier politiques API et player avant usage.
- RTBF support WRC : https://support.rtbf.be/hc/fr-fr/articles/24445836513681-Diffusion-lin%C3%A9aire-ou-sur-Auvio (indique que certaines spéciales sont sur Auvio ; ne confirme pas chaque événement).
- Pistes droits belges, source secondaire : https://callmepower.be/fr/telecom/guides/comprendre/droit-tv ; https://callmepower.be/fr/telecom/guides/comprendre/football ; https://callmepower.be/fr/telecom/guides/comprendre/regarder-formule-1. Vérifier avec les titulaires de droits.
- CSP : https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP ; Permissions Policy : https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Permissions_Policy
