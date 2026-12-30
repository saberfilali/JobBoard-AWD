# JobBoard · chapitre 4

Saber Filali · [Ateliers](https://github.com/saberfilali/JobBoard-AWD)

## Exécution locale

Docker Compose v2 et Node 22 ou plus récent. Depuis la racine, dans PowerShell, avec un projet Compose distinct par chapitre :

~~~powershell
$env:COMPOSE_PROJECT_NAME="jobboard04"
docker compose up -d --build
docker compose ps
node verify.mjs --registry
~~~

Attendre que les instances soient UP dans [Eureka](http://localhost:18761). Les services partagent les ports entre chapitres. Exécuter **docker compose down** avant de changer de branche. Les données de démonstration MySQL persistent dans deux volumes distincts.

## Registre et observabilité

| Service | Port local | Contrôle |
|---|---:|---|
| CANDIDAT | 28081 | /actuator/health et /actuator/info |
| JOB | 28082 | /actuator/health et /actuator/info |
| MEETING | 28083 et 8093 | /api/meetings/hello |
| NOTIFICATION | 8084 | /api/notifications/hello |

Les services Express et FastAPI exposent /health et /info. Examiner les liens dans **GET /eureka/apps/NOTIFICATION** et **GET /eureka/apps/MEETING** avec Accept: application/json. Les noms internes Docker sont résolus dans le réseau Compose. Depuis le PC utiliser localhost et le port publié. Les services Java exposent aussi /actuator/metrics et /actuator/loggers.

Le profil Spring candidat héberge les candidats, adresses et candidatures. Le profil job expose les offres et catégories. Chaque processus a son port, ses routes et son identifiant Eureka. Deux conteneurs utilisent le même JAR avec des profils différents. Chacun dispose de son propre serveur MySQL, de ses identifiants et de son volume. Aucune connexion SQL entre les deux domaines.

| Service | Serveur MySQL | Schéma | Tables |
|---|---|---|---|
| Candidat | mysql-candidat | candidat_db | address, candidate, application |
| Job | mysql-job | job_db | category, job |

Candidat conserve job_id et interroge Job par HTTP pour connaître les détails et la disponibilité. Job interroge Candidat avant de supprimer une offre. Un service indisponible bloque l’écriture. Ces vérifications ne constituent pas une transaction distribuée entre des opérations concurrentes.

**Données** — Les scripts [candidat.sql](awd-monolith/database/candidat.sql) et [job.sql](awd-monolith/database/job.sql) initialisent les nouveaux volumes de démonstration. L’ancien volume mysql_data n’est ni importé ni supprimé. Garder les valeurs de CANDIDAT_DB_PASSWORD et JOB_DB_PASSWORD stables après initialisation. Les valeurs par défaut sont réservées aux essais locaux.

**Test fonctionnel** — Sur des données de démonstration neuves, exécuter **node cross.mjs** dans la même session après le contrôle HTTP. Le script teste les erreurs 404 et 409, crée une offre et une candidature, vérifie la fermeture et la protection contre la suppression, puis retire ces deux enregistrements.

## Vérification sur la pile intégrée du chapitre 8

Ces observations proviennent de la pile intégrée, avec les JAR Maven montés dans un environnement Java 17 et un stockage temporaire pour RabbitMQ. Les tests Maven de chaque branche sont exécutés séparément.

![Registre et deux instances Meeting](eureka.png)

Les deux réponses /health et /info ont renvoyé 200 pour chaque instance Meeting et pour Notification. Les métriques HTTP de Job et les loggers de Candidat ont répondu 200. Un appel direct à /api/jobs sur Candidat ou à /api/candidates sur Job renvoie 404, ce qui vérifie la séparation des contrôleurs.

[Résultats Docker de cette branche sur les deux bases isolées](verification.txt)
