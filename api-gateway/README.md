# API Gateway

[Configuration, ports et vérifications](../README.md)
## Routage et répartition

[Swagger unifié](http://localhost:9999/swagger-ui.html) · [Collection Postman](api-gateway/postman/JobBoard-API-Gateway.postman_collection.json)

En mode dynamique, /candidat et /candidature ciblent lb://candidat, /jobs cible lb://job. Pour les services Java hors Docker, le profil static utilise les ports 8081 et 8082. Pour tester la répartition, démarrer **docker compose --profile balance up -d candidat2** après la construction du premier service.

Spring Cloud LoadBalancer utilise Round Robin par défaut, soit une rotation entre les instances disponibles. Random sélectionne une instance indépendamment à chaque appel, donc des répétitions sont possibles. Seul le client candidat utilise Random. Comparer les requêtes répétées vers /candidat aux journaux SQL de **docker compose logs candidat candidat2**. La pondération et la préférence de zone sont deux autres stratégies.
