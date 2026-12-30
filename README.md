# JobBoard · chapitre 8

Saber Filali · [Ateliers](https://github.com/saberfilali/JobBoard-AWD)

## Exécution locale

Docker Compose v2 et Node 22 ou plus récent. Depuis la racine, dans PowerShell, avec un projet Compose distinct par chapitre :

~~~powershell
$env:COMPOSE_PROJECT_NAME="jobboard08"
$env:GATEWAY_CLIENT_SECRET=[guid]::NewGuid().ToString("N")
$env:KC_ADMIN_PASSWORD=[guid]::NewGuid().ToString("N")
docker compose up -d --build
docker compose ps
node verify.mjs
~~~

Attendre que les instances soient UP dans [Eureka](http://localhost:18761). Les services partagent les ports entre chapitres. Exécuter **docker compose down** avant de changer de branche. Les données de démonstration MySQL persistent dans deux volumes distincts.

## Registre et observabilité

| Service | Port local | Contrôle |
|---|---:|---|
| CANDIDAT | 28081 | /actuator/health et /actuator/info |
| JOB | 28082 | /actuator/health et /actuator/info |
| MEETING | 28083 et 8093 | /api/meetings/hello |
| NOTIFICATION | 8084 | /api/notifications/hello |

Les services Express et FastAPI exposent /health et /info. Examiner les liens dans **GET /eureka/apps/NOTIFICATION** et **GET /eureka/apps/MEETING** avec Accept: application/json. Les noms internes Docker sont résolus dans le réseau Compose. Depuis le PC utiliser localhost et le port publié. Les services Java exposent aussi /actuator/metrics et /actuator/loggers avec authentification.

Le profil Spring candidat héberge les candidats, adresses et candidatures. Le profil job expose les offres et catégories. Chaque processus a son port, ses routes et son identifiant Eureka. Deux conteneurs utilisent le même JAR avec des profils différents. Chacun dispose de son propre serveur MySQL, de ses identifiants et de son volume. Aucune connexion SQL entre les deux domaines.

| Service | Serveur MySQL | Schéma | Tables |
|---|---|---|---|
| Candidat | mysql-candidat | candidat_db | address, candidate, application |
| Job | mysql-job | job_db | category, job |

Candidat conserve job_id et interroge Job par HTTP pour connaître les détails et la disponibilité. Job interroge Candidat avant de supprimer une offre. Un service indisponible bloque l’écriture. Ces vérifications ne constituent pas une transaction distribuée entre des opérations concurrentes.

**Données** — Les scripts [candidat.sql](awd-monolith/database/candidat.sql) et [job.sql](awd-monolith/database/job.sql) initialisent les nouveaux volumes de démonstration. L’ancien volume mysql_data n’est ni importé ni supprimé. Garder les valeurs de CANDIDAT_DB_PASSWORD et JOB_DB_PASSWORD stables après initialisation. Les valeurs par défaut sont réservées aux essais locaux.

**Test fonctionnel** — Sur des données de démonstration neuves, exécuter **node cross.mjs** dans la même session après le contrôle HTTP. Le script teste les erreurs 404 et 409, crée une offre et une candidature, vérifie la fermeture et la protection contre la suppression, puis retire ces deux enregistrements.

## Routage et répartition

[Swagger unifié](http://localhost:9999/swagger-ui.html) · [Collection Postman](api-gateway/postman/JobBoard-API-Gateway.postman_collection.json)

En mode dynamique, /candidat et /candidature ciblent lb://candidat, /jobs cible lb://job. Pour les services Java hors Docker, le profil static utilise les ports 8081 et 8082. Pour tester la répartition, démarrer **docker compose --profile balance up -d candidat2** après la construction du premier service.

Spring Cloud LoadBalancer utilise Round Robin par défaut, soit une rotation entre les instances disponibles. Random sélectionne une instance indépendamment à chaque appel, donc des répétitions sont possibles. Seul le client candidat utilise Random. Comparer les requêtes répétées vers /candidat aux journaux SQL de **docker compose logs candidat candidat2**. La pondération et la préférence de zone sont deux autres stratégies.

## File jobQueue

Ouvrir [RabbitMQ](http://localhost:25674) avec awd et la valeur RABBITMQ_PASSWORD (localdev par défaut, développement local uniquement). Arrêter candidat2 si actif. Après une première vérification, arrêter candidat, créer une offre via POST /jobs avec le corps suivant, puis vérifier le compteur Ready avant de relancer candidat.

~~~json
{"name":"TP RabbitMQ","available":true,"date":"2026-01-01","categoryId":1}
~~~

Relancer **docker compose start candidat** et chercher « TP RabbitMQ » dans les journaux du consommateur. La file durable est déclarée dans les deux processus. Seul candidat consomme.

## Keycloak

[Console](http://localhost:8089) · realm JobBoardKeycloack · client confidentiel gateway. Le secret injecté au démarrage doit rester dans la session. Le compte de service reçoit le rôle client user pour la lecture. Le test demande un jeton par client_credentials et vérifie que POST /candidat est interdit. Pour tester les écritures créer un utilisateur de démonstration et attribuer le rôle client admin via la console. Utiliser Authorization Code et un URI de redirection autorisé. Ne pas committer de secret ni de jeton. L’import du realm est destiné aux tests et les changements de console sont perdus à la recréation du conteneur.

Dans Postman sélectionner OAuth 2.0, Client Credentials, authentification Basic, URL http://localhost:8089/realms/JobBoardKeycloack/protocol/openid-connect/token, client gateway et secret de la session. Renseigner accessToken localement.

## Docker Hub et KillerCoda

Le manifeste [compose.cloud.yml](compose.cloud.yml) utilise les images du compte **saberfilali** étiquetées **0.8-split1**. Le fichier compose.cloud.yml ne contient aucune étape de compilation. Les deux services Java utilisent la même image jobboard-awd-monolith avec deux profils Spring.

Dans une session Ubuntu avec Docker Compose v2, Git et OpenSSL :

~~~bash
git clone --single-branch -b chapter-08 https://github.com/saberfilali/JobBoard-AWD.git jobboard-lab
cd jobboard-lab
docker compose version || (apt-get update && apt-get install -y docker-compose-v2)
# Uniquement sur la VM temporaire Ubuntu de 2 Go avec 1 Go de swap
free -h
sysctl -w vm.swappiness=100
export COMPOSE_PROJECT_NAME=jobboarddemo
bash killercoda.sh
~~~

Le script crée un fichier de secrets local exclu de Git, démarre les services, contrôle les tables et teste les routes. Garder le même dossier pour la suite de la session. Utiliser **bash killercoda.sh stop** pour arrêter les conteneurs. Les services sont liés à la boucle locale. Aucune console d’administration n’est publiée sur Internet.

### Contrôle automatisé RabbitMQ

Sur une base de test, après démarrage complet et sans deuxième instance candidat, exécuter dans la même session :

~~~powershell
docker compose stop candidat
node queue.mjs
docker compose start candidat
# Attendre le retour du consommateur
node queue.mjs --drained
docker compose logs candidat | Select-String "TP RabbitMQ"
~~~

Le script contacte Job directement pendant la coupure pour isoler le test du courtier. Il ajoute une offre de démonstration.

## Vérification sur la pile intégrée du chapitre 8

### Déploiement sur KillerCoda

Sur Ubuntu 24.04, les onze conteneurs ont démarré avec les images Docker Hub du chapitre 8. Le script [verify.mjs](verify.mjs) a terminé avec le message **JobBoard OK**. La session est temporaire. Sur cette VM de 1,9 Gio de RAM, le réglage de mémoire d’échange ci-dessus a permis de démarrer les services sans plafonds individuels.

| Capture | Résultat observé |
| --- | --- |
| [Clonage](preuves/killercoda-clone.png) | Branche chapter-08, révision 8568c6e. Le test a désactivé les plafonds mémoire et utilisé le projet jobboarddemo. La révision 0c33115 intègre ces ajustements dans le script et la procédure. |
| [Docker](preuves/killercoda-docker.png) | Onze conteneurs actifs, dont deux instances Meeting et deux serveurs MySQL. |
| [MySQL et Eureka](preuves/killercoda-mysql.png) | Trois tables dans candidat_db et deux dans job_db. Les six instances enregistrées sont UP. |
| [HTTP et Keycloak](preuves/killercoda-http.png) | La Gateway refuse la requête anonyme (401) et l’écriture interdite (403). Les lectures autorisées répondent 200. Les routes de l’autre domaine répondent 404 sur chaque service. |

### Relevé local antérieur

Le relevé ci-dessous utilise les JAR Maven montés dans un environnement Java 17 et un stockage temporaire pour RabbitMQ.

[Relevé HTTP](verification.txt) · [Registre Eureka](https://github.com/saberfilali/JobBoard-AWD/blob/chapter-04/eureka.png)
