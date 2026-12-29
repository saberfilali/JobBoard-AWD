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

Attendre que les instances soient UP dans [Eureka](http://localhost:18761). Les services partagent les ports entre chapitres. Exécuter **docker compose down** avant de changer de branche. Les données de démonstration MySQL persistent dans le volume du projet.

## Registre et observabilité

| Service | Port local | Contrôle |
|---|---:|---|
| CANDIDAT | 28081 | /actuator/health et /actuator/info |
| JOB | 28082 | /actuator/health et /actuator/info |
| MEETING | 28083 et 8093 | /api/meetings/hello |
| NOTIFICATION | 8084 | /api/notifications/hello |

Les services Express et FastAPI exposent /health et /info. Examiner les liens dans **GET /eureka/apps/NOTIFICATION** et **GET /eureka/apps/MEETING** avec Accept: application/json. Les noms internes Docker sont résolus dans le réseau Compose. Depuis le PC utiliser localhost et le port publié. Les services Java exposent aussi /actuator/metrics et /actuator/loggers avec authentification.

Le profil Spring candidat héberge les candidats, adresses et candidatures. Le profil job expose les offres et catégories. Chaque processus a son port, ses routes et son identifiant Eureka. Ils conservent le même JAR et la base MySQL commune pour les contraintes entre candidatures et offres. Cette étape de migration ne réalise pas encore l’isolation des données du Prosit 2.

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

Définir DOCKERHUB_USER avec le compte autorisé. Se connecter avec docker login, lancer docker compose build puis docker compose push eureka-server candidat meeting notification api-gateway. Le même artefact Spring sert aux deux profils. Sur la machine de test, récupérer le dépôt pour conserver les fichiers SQL et JSON montés, définir les mêmes variables de namespace et de nouveaux secrets, puis utiliser :

~~~sh
docker compose -f compose.cloud.yml pull
docker compose -f compose.cloud.yml up -d
docker compose -f compose.cloud.yml ps
node verify.mjs
~~~

Le fichier cloud référence les images sans compilation. Garder les ports locaux et utiliser un tunnel privé. Vérifier le registre sur 18761 et la Gateway sur 9999. Cette procédure nécessite des images déjà publiées.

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

Ces observations proviennent de la pile intégrée, avec les JAR Maven montés dans un environnement Java 17 et un stockage temporaire pour RabbitMQ. Les tests Maven de chaque branche sont exécutés séparément.

[Relevé HTTP](verification.txt) · [Registre Eureka](https://github.com/saberfilali/JobBoard-AWD/blob/chapter-04/eureka.png)
