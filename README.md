# LiveSportOS

Calendrier sportif et accès aux retransmissions officielles selon le pays. Le code de la version 1.0.0 est maintenu dans `mativ117/LiveSportOs`. La Belgique est sélectionnée par défaut. L’interface est disponible en français et en anglais, avec des favoris et préférences facultatives sur l’appareil.

[Adresse Pages annoncée](https://mativ117.github.io/LiveSportOs/)

**Disponibilité vérifiée le 14 décembre 2026 :** cette adresse, le catalogue et le registre répondent HTTP 404, malgré le [workflow Pages terminé avec succès](https://github.com/mativ117/LiveSportOs/actions/runs/49045825126) au commit `0370b3413e52b767c181addda08dada0d9d29f89`. Le code est disponible et peut être exécuté localement ; l’accès public à l’application n’est pas confirmé par ce contrôle.

Le catalogue du dépôt comporte 2 139 rencontres et épreuves issues de 11 compétitions. OpenLigaDB fournit quatre calendriers, OpenFootball ajoute la Liga, la Serie A et la Ligue 1, F1DB fournit la F1 et Wikidata couvre un historique partiel EuroLeague, NASCAR et WRC. Les journées OpenFootball sans coup d’envoi confirmé apparaissent comme indicatives. Les liens Auvio et les résumés sont des références éditoriales distinctes. En Belgique, Auvio s’ouvre sur le site officiel de la RTBF avec l’indication « Gratuit · compte requis ». Les champs d’inscription publiés ne comprennent pas de carte bancaire. Les droits hors Belgique sont évalués séparément. [Attribution OpenLigaDB](public/data/ATTRIBUTION.txt) · [Conditions Auvio](https://support.rtbf.be/hc/fr-fr/articles/15711012839441)

Le filtre Basketball contient les calendriers officiels NBA et EuroLeague, les références de diffusion par pays et l’historique EuroLeague réutilisable. Les rencontres NBA restent consultables chez la NBA. Le répertoire identifie les offres payantes et l’aide Auvio pour les résidents belges en déplacement temporaire dans l’UE ou l’EEE. [Calendrier NBA](https://www.nba.com/schedule) · [EuroLeague Game Center](https://www.euroleaguebasketball.net/euroleague/game-center/) · [Portabilité Auvio](https://support.rtbf.be/hc/fr-fr/articles/15808652188817)

## Exécution locale

Node.js 24 ou supérieur avec npm.

```bash
npm ci
npm run dev
npm run lint
npm run data:verify
npm test
npm run build
npm run serve
```

Le build statique est généré dans `dist/`. Les routes à fragment et chemins relatifs fonctionnent sous `/LiveSportOs/`. Le service worker de production permet de rouvrir le dernier calendrier validé hors ligne. Pour exécuter les essais Chromium après le build, utiliser un Chromium installé avec `LSO_CHROMIUM=/chemin/vers/chromium npm run test:browser`, ou installer le navigateur de test avec `npx playwright install chromium` puis lancer `npm run test:browser`.

## Données et exploitation

- `npm run data:refresh` collecte uniquement OpenLigaDB avec les conditions, quotas et limites de taille des adaptateurs. La commande écrit un catalogue atomique après validation et conserve la dernière copie valide si un fournisseur échoue. Elle n’effectue aucune publication.
- `npm run data:extend` reconstruit les données supplémentaires depuis les instantanés OpenFootball épinglés et les références F1DB et Wikidata versionnées. L’actualisation OpenLigaDB préserve ces autres sources.
- Le bouton « Actualiser » recharge le catalogue publié sur la même origine. Le calendrier indique son horodatage et l’échéance estimée de revue. Les tâches planifiées s’inscrivent dans les jalons d’exploitation.
- Les liens présents dans `config/editorial-guides.json` ont un identifiant, une destination, des conditions d’accès, des pays et une échéance de vérification. Pour ajouter ou prolonger une source, vérifier la page officielle, ses conditions et sa disponibilité, puis faire relire le changement. Les anciens liens se désactivent à échéance.
- Le registre `public/revocations.json` est indépendant du catalogue. Conserver et republier le registre le plus récent lors d’une restauration, incrémenter sa révision et maintenir les identifiants révoqués. Son expiration ou indisponibilité bloque l’ouverture d’un lien. Le registre n’est pas disponible hors ligne.
- La CI versionnée valide les données et le code en lecture seule. Le workflow GitHub Pages se lance manuellement sur main. Un déploiement de la V1 est enregistré sur GitHub Pages, avec la disponibilité constatée ci-dessus ; il ne certifie pas les critères Q112 ni les essais physiques iPhone, Xbox et cast encore ouverts. Les contrôles réalisés et les limites sont distingués dans [le rapport V1](audit/V1.md).

## Dossier et preuves

Les licences des polices et des bibliothèques livrées sont incluses sous [public/licenses](public/licenses/).

- [Rapport public V1](audit/V1.md)
- [112 décisions validées](docs/DECISIONS.md) · [Produit](docs/PRODUCT.md) · [Architecture](docs/ARCHITECTURE.md) · [Roadmap](docs/ROADMAP.md)
- [Règles métier](docs/BUSINESS_RULES.md) · [Sources](docs/SOURCES.md) · [Design Arena](docs/DESIGN_SYSTEM.md)
- [Sécurité](docs/SECURITY.md) · [Confidentialité](docs/PRIVACY.md) · [Critères d’acceptation](docs/TEST_PLAN.md) · [Exploitation](docs/OPERATIONS.md)
