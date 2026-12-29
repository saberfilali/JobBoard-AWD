# JobBoard · chapitre 5

Saber Filali · [Ateliers](https://github.com/saberfilali/JobBoard-AWD)

## Exécution locale

Docker Compose v2 et Node 22 ou plus récent. Depuis la racine, dans PowerShell, avec un projet Compose distinct par chapitre :

~~~powershell
$env:COMPOSE_PROJECT_NAME="jobboard05"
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

Les services Express et FastAPI exposent /health et /info. Examiner les liens dans **GET /eureka/apps/NOTIFICATION** et **GET /eureka/apps/MEETING** avec Accept: application/json. Les noms internes Docker sont résolus dans le réseau Compose. Depuis le PC utiliser localhost et le port publié. Les services Java exposent aussi /actuator/metrics et /actuator/loggers.

Le profil Spring candidat héberge les candidats, adresses et candidatures. Le profil job expose les offres et catégories. Chaque processus a son port, ses routes et son identifiant Eureka. Ils conservent le même JAR et la base MySQL commune pour les contraintes entre candidatures et offres. Cette étape de migration ne réalise pas encore l’isolation des données du Prosit 2.

## Routage et répartition

[Swagger unifié](http://localhost:9999/swagger-ui.html) · [Collection Postman](api-gateway/postman/JobBoard-API-Gateway.postman_collection.json)

En mode dynamique, /candidat et /candidature ciblent lb://candidat, /jobs cible lb://job. Pour les services Java hors Docker, le profil static utilise les ports 8081 et 8082. Pour tester la répartition, démarrer **docker compose --profile balance up -d candidat2** après la construction du premier service.

Spring Cloud LoadBalancer utilise Round Robin par défaut, soit une rotation entre les instances disponibles. Random sélectionne une instance indépendamment à chaque appel, donc des répétitions sont possibles. Seul le client candidat utilise Random. Comparer les requêtes répétées vers /candidat aux journaux SQL de **docker compose logs candidat candidat2**. La pondération et la préférence de zone sont deux autres stratégies.

## Vérification sur la pile intégrée du chapitre 8

Ces observations proviennent de la pile intégrée, avec les JAR Maven montés dans un environnement Java 17 et un stockage temporaire pour RabbitMQ. Les tests Maven de chaque branche sont exécutés séparément.

![Portail Swagger via la Gateway](swagger.png)

Après convergence du registre, 24 GET /candidat ont renvoyé 200. Les journaux SQL montrent 8 lectures sur candidat et 16 sur candidat2. Ce relevé est compatible avec Random, sans démontrer une distribution uniforme. Lors du redémarrage, une instance indisponible restait temporairement dans le cache et certains appels ont renvoyé 500. Attendre la stabilisation avant les mesures.
